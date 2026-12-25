// B10i: kho ảnh đề, phiên bản đề, phiên hỏi bài. Quyền suy ra từ Principal, mọi ghi đều qua checkAccess.
import { createHash, randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import { checkAccess } from "../auth/guard.ts";
import type { Principal, Purpose } from "../auth/principal.ts";
import { detectMime, isAllowedMime } from "./mime.ts";
import { listMedia, mediaAgeMs, readMedia, removeMedia, writeMedia } from "./store.ts";
import { excludeProblemVersion } from "../learning/service.ts";
import { currentGeneration, evidenceGrant } from "../learning/generation.ts";
import { bank } from "../../lib/math.ts";
import { DETAIL_CODES } from "../learning/detail-codes.ts";
import { answerHash, gradeAnswer, isGradeStep, requestHash } from "../learning/grade.ts";
import { gradingView, resolveProblemSpec } from "../learning/lesson-core.ts";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const UPLOAD_TTL_MS = 24 * 3600_000; // ADR-005: ảnh đề tối đa 24 giờ
export const PROBLEM_TTL_MS = 30 * 24 * 3600_000; // đề và lời giải 30 ngày
export const MAX_ACTIVE_UPLOADS = 10;
/** Tệp chưa có dòng DB chỉ bị coi là mồ côi sau thời gian này: ghi tệp trước, DB sau nên tiến trình khác không được xóa tệp đang nhận (M-03). */
export const ORPHAN_GRACE_MS = 10 * 60_000;
/** Số lần thử đã chấm tối đa cho mỗi bước của mỗi phiên (chống dò đáp án qua sự kiện). */
export const MAX_GRADED_PER_STEP = 40;
export const EVENT_TYPES = ["started", "hint", "attempt", "solution_viewed", "stopped", "problem_edited"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export interface UploadRow {
  id: string; family_id: string; child_id: string; session_id: string; access_epoch: number; status: string;
  declared_mime: string; mime: string | null; size_bytes: number; sha256: string | null; file_name: string | null; error_code: string | null;
  extraction_version: number; extraction_json: string | null; problem_key: string | null; created_at: number; expires_at: number; verified_at: number | null;
}
export interface Problem { quantities: { role: string; value: number | null; unit: string; uncertain?: boolean }[]; text: string }

function childOnly(p: Principal): string {
  if (p.role !== "child" || !p.childId) throw errors.forbidden("forbidden_role", "Chỉ phiên trẻ dùng chức năng này");
  return p.childId;
}
const iso = (t: number) => new Date(t).toISOString();

export function uploadView(u: UploadRow) {
  return { id: u.id, status: u.status, upload_url: `/api/media/uploads/${u.id}/content`, expires_at: iso(u.expires_at), error_code: u.error_code };
}

/** Ảnh của trẻ khác hoặc nhà khác trả 404; ảnh hết hạn bị dọn ngay và trả 410. */
function loadOwned(db: Db, p: Principal, uploadId: string): UploadRow {
  const childId = childOnly(p);
  const u = get<UploadRow>(db, "SELECT * FROM uploads WHERE id = ? AND family_id = ? AND child_id = ?", uploadId, p.familyId, childId);
  if (!u) throw errors.notFound("Không tìm thấy ảnh");
  if (u.expires_at <= now()) {
    expireUpload(db, u);
    throw new HttpError(410, "expired", "Ảnh đã hết hạn");
  }
  return u;
}

/** Trả false nếu không xóa được tệp: giữ nguyên dòng DB (còn file_name) để lượt dọn sau thử lại, không báo đã dọn (N-09). */
function expireUpload(db: Db, u: Pick<UploadRow, "id" | "file_name">): boolean {
  if (u.file_name) {
    try { removeMedia(u.file_name); } catch { return false; }
  }
  run(db, "UPDATE uploads SET status = 'expired', file_name = NULL, extraction_json = NULL, sha256 = NULL WHERE id = ?", u.id);
  return true;
}

export function createUpload(db: Db, p: Principal, o: { contentType: unknown; sizeBytes: unknown; idempotencyKey?: string | null }) {
  const childId = childOnly(p);
  const contentType = o.contentType;
  if (!isAllowedMime(contentType)) throw errors.unprocessable("validation_failed", "Chỉ nhận ảnh png, jpeg hoặc webp");
  if (typeof o.sizeBytes !== "number" || !Number.isInteger(o.sizeBytes) || o.sizeBytes < 1) throw errors.unprocessable("validation_failed", "size_bytes không hợp lệ");
  const size = o.sizeBytes;
  if (size > MAX_IMAGE_BYTES) throw new HttpError(413, "payload_too_large", "Ảnh quá lớn");
  sweepExpired(db);
  return tx(db, () => {
    checkAccess(db, p, { purpose: "photo" }, "before_write");
    if (o.idempotencyKey) {
      const prev = get<UploadRow>(db, "SELECT * FROM uploads WHERE child_id = ? AND idempotency_key = ?", childId, o.idempotencyKey);
      if (prev) {
        // M-02: cùng khóa mà nội dung khai báo khác là xung đột, không âm thầm trả bản ghi cũ.
        if (prev.declared_mime !== contentType || prev.size_bytes !== size) throw errors.conflict("idempotency_conflict", "Idempotency-Key đã dùng cho ảnh khác");
        return uploadView(prev);
      }
    }
    const active = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM uploads WHERE child_id = ? AND status IN ('pending','quarantined','verified') AND expires_at > ?", childId, now())!.n;
    if (active >= MAX_ACTIVE_UPLOADS) throw new HttpError(429, "quota_exceeded", "Quá nhiều ảnh đang giữ");
    const id = randomUUID(), t = now();
    run(db, "INSERT INTO uploads (id, family_id, child_id, session_id, access_epoch, status, declared_mime, size_bytes, idempotency_key, created_at, expires_at) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)",
      id, p.familyId, childId, p.sessionId, p.accessEpoch, contentType, size, o.idempotencyKey ?? null, t, t + UPLOAD_TTL_MS);
    return uploadView(get<UploadRow>(db, "SELECT * FROM uploads WHERE id = ?", id)!);
  });
}

/** Nhận byte ảnh vào vùng cách ly. MIME xác định theo chữ ký byte; khai sai thì từ chối và không lưu tệp. */
export function storeContent(db: Db, p: Principal, uploadId: string, bytes: Uint8Array) {
  const u = loadOwned(db, p, uploadId);
  if (u.status !== "pending") throw errors.conflict("invalid_state", "Ảnh đã được nhận");
  function reject(code: string, status: number, msg: string): never {
    // N-10: chỉ từ chối upload còn 'pending'; upload đã được tiến trình khác nhận hợp lệ thì không bị ghi đè.
    run(db, "UPDATE uploads SET status = 'rejected', error_code = ? WHERE id = ? AND status = 'pending'", code, u.id);
    throw new HttpError(status, code, msg);
  }
  if (bytes.byteLength > MAX_IMAGE_BYTES) reject("payload_too_large", 413, "Ảnh quá lớn");
  if (bytes.byteLength !== u.size_bytes) reject("size_mismatch", 422, "Kích thước không khớp khai báo");
  const mime = detectMime(bytes);
  if (!mime) reject("mime_unsupported", 422, "Không phải ảnh png, jpeg hoặc webp");
  if (mime !== u.declared_mime) reject("mime_mismatch", 422, "Loại tệp không khớp nội dung");
  const name = randomUUID();
  writeMedia(name, bytes);
  try {
    tx(db, () => {
      checkAccess(db, p, { purpose: "photo" }, "before_write");
      // M-03: chuyển trạng thái có điều kiện; tiến trình khác đã nhận trước thì không ghi đè.
      const r = run(db, "UPDATE uploads SET status = 'quarantined', mime = ?, sha256 = ?, file_name = ? WHERE id = ? AND status = 'pending'", mime, createHash("sha256").update(bytes).digest("hex"), name, u.id);
      if (r.changes !== 1) throw errors.conflict("invalid_state", "Ảnh đã được nhận");
    });
  } catch (e) {
    removeMedia(name); // thu hồi giữa lượt: không để tệp mồ côi
    throw e;
  }
  return uploadView(get<UploadRow>(db, "SELECT * FROM uploads WHERE id = ?", u.id)!);
}

/** Xác minh lại tệp đã lưu rồi mở extraction_version 1. Gọi lặp trả cùng kết quả. */
export function completeUpload(db: Db, p: Principal, uploadId: string) {
  const u = loadOwned(db, p, uploadId);
  if (u.status === "verified") return extractionView(u);
  if (u.status !== "quarantined" || !u.file_name) throw errors.conflict("invalid_state", "Ảnh chưa ở trạng thái chờ xác minh");
  const bytes = readMedia(u.file_name);
  const ok = bytes !== null && bytes.byteLength === u.size_bytes && detectMime(bytes) === u.mime;
  tx(db, () => {
    checkAccess(db, p, { purpose: "photo" }, "before_write");
    if (!ok) {
      if (u.file_name) removeMedia(u.file_name);
      run(db, "UPDATE uploads SET status = 'rejected', error_code = 'verify_failed', file_name = NULL WHERE id = ? AND status = 'quarantined'", u.id);
    } else {
      run(db, "UPDATE uploads SET status = 'verified', verified_at = ?, extraction_version = 1 WHERE id = ?", now(), u.id);
    }
  });
  if (!ok) throw errors.unprocessable("verify_failed", "Tệp không qua xác minh");
  return extractionView(get<UploadRow>(db, "SELECT * FROM uploads WHERE id = ?", u.id)!);
}

/** Trạng thái trích xuất để FE hỏi lại (polling). Chỉ phiên trẻ chủ ảnh; không trả ảnh. */
export function getExtraction(db: Db, p: Principal, uploadId: string) {
  const u = loadOwned(db, p, uploadId);
  checkAccess(db, p, { purpose: "photo" }, "before_return");
  if (u.status !== "verified") throw errors.conflict("invalid_state", "Ảnh chưa xác minh");
  return extractionView(u);
}

function extractionView(u: UploadRow) {
  const ex = u.extraction_json ? (JSON.parse(u.extraction_json) as { questions?: unknown[]; status?: string; error_code?: string | null }) : null;
  return { upload_id: u.id, extraction_version: u.extraction_version, status: ex?.status ?? "awaiting_extraction", error_code: ex?.error_code ?? null, questions: ex?.questions ?? [] };
}

export function getUploadBytes(db: Db, p: Principal, uploadId: string): { bytes: Buffer; mime: string } {
  const u = loadOwned(db, p, uploadId);
  checkAccess(db, p, { purpose: "photo" }, "before_return");
  if (!u.file_name || !u.mime || (u.status !== "quarantined" && u.status !== "verified")) throw errors.notFound("Ảnh không còn");
  const bytes = readMedia(u.file_name);
  if (!bytes) throw errors.notFound("Ảnh không còn");
  return { bytes, mime: u.mime };
}

/** Mở lượt trích xuất mới: kết quả của lượt cũ đến muộn sẽ bị bỏ. */
export function bumpExtraction(db: Db, p: Principal, uploadId: string): number {
  const u = loadOwned(db, p, uploadId);
  if (u.status !== "verified") throw errors.conflict("invalid_state", "Ảnh chưa xác minh");
  return tx(db, () => {
    checkAccess(db, p, { purpose: "photo" }, "before_write");
    run(db, "UPDATE uploads SET extraction_version = extraction_version + 1, extraction_json = NULL WHERE id = ?", u.id);
    return u.extraction_version + 1;
  });
}

/** Callback của Reader. Phiên bản cũ, ảnh hết hạn hoặc đã xóa thì bỏ, không ghi. Quyền đổi giữa lượt thì ném lỗi. */
export function acceptExtraction(db: Db, p: Principal, uploadId: string, extractionVersion: number, extraction: { status: string; error_code?: string | null; questions: unknown[] }):
  { accepted: true } | { accepted: false; reason: "stale_extraction" | "upload_gone" } {
  const childId = childOnly(p);
  return tx(db, () => {
    checkAccess(db, p, { purpose: "photo" }, "before_write");
    const u = get<UploadRow>(db, "SELECT * FROM uploads WHERE id = ? AND family_id = ? AND child_id = ?", uploadId, p.familyId, childId);
    if (!u || u.status !== "verified" || u.expires_at <= now()) return { accepted: false, reason: "upload_gone" } as const;
    if (u.extraction_version !== extractionVersion) return { accepted: false, reason: "stale_extraction" } as const;
    const text = JSON.stringify(extraction);
    if (text.length > 16 * 1024) throw new HttpError(413, "payload_too_large", "Kết quả quá lớn");
    run(db, "UPDATE uploads SET extraction_json = ? WHERE id = ?", text, u.id);
    return { accepted: true } as const;
  });
}

// ---------- phiên bản đề ----------

export function currentProblemVersion(db: Db, problemKey: string): number | null {
  return get<{ version: number }>(db, "SELECT version FROM problem_versions WHERE problem_key = ? AND status = 'current'", problemKey)?.version ?? null;
}
/** Dùng với runGuarded: { problemVersion: problemVersionGuard(key, v) }. */
export function problemVersionGuard(problemKey: string, expected: number) {
  return { expected, current: (db: Db) => currentProblemVersion(db, problemKey) };
}

function validateProblem(text: unknown, quantities: unknown): Problem {
  if (typeof text !== "string" || text.trim().length < 1 || text.length > 600) throw errors.unprocessable("validation_failed", "Đề bài không hợp lệ");
  if (!Array.isArray(quantities) || quantities.length > 12) throw errors.unprocessable("validation_failed", "Danh sách số không hợp lệ");
  const qs = quantities.map((q) => {
    const o = q as { role?: unknown; value?: unknown; unit?: unknown; uncertain?: unknown };
    if (typeof o?.role !== "string" || o.role.length < 1 || o.role.length > 40) throw errors.unprocessable("validation_failed", "Vai trò số không hợp lệ");
    if (o.value === null || o.value === undefined) throw errors.unprocessable("missing_number", "Còn thiếu số, trẻ cần nhập");
    if (typeof o.value !== "number" || !Number.isFinite(o.value)) throw errors.unprocessable("validation_failed", "Số không hợp lệ");
    if (typeof o.unit !== "string" || o.unit.length > 40) throw errors.unprocessable("validation_failed", "Đơn vị không hợp lệ");
    return { role: o.role, value: o.value, unit: o.unit, uncertain: false };
  });
  return { text: text.trim(), quantities: qs };
}

function commitVersion(db: Db, p: Principal, o: { problemKey?: string | null; expectedVersion?: number | null; uploadId?: string | null; source: "photo" | "text"; content: Problem; bankItemId?: string | null }) {
  const childId = childOnly(p);
  return tx(db, () => {
    checkAccess(db, p, { purpose: o.source === "photo" ? "photo" : "guidance" }, "before_write");
    const t = now();
    let key = o.problemKey ?? null, version = 1;
    if (key) {
      const cur = get<{ version: number; child_id: string }>(db, "SELECT version, child_id FROM problem_versions WHERE problem_key = ? AND status = 'current'", key);
      if (!cur || cur.child_id !== childId) throw errors.notFound("Không tìm thấy đề");
      if (o.expectedVersion !== undefined && o.expectedVersion !== null && o.expectedVersion !== cur.version) {
        throw new HttpError(409, "version_conflict", `Đề đã được sửa, phiên bản hiện hành là ${cur.version}`);
      }
      version = cur.version + 1;
      run(db, "UPDATE problem_versions SET status = 'superseded', content_json = '{}' WHERE problem_key = ? AND version = ?", key, cur.version);
      run(db, "UPDATE problem_results SET status = 'invalidated', payload_json = '{}' WHERE problem_key = ? AND problem_version = ?", key, cur.version);
      // H-02: bằng chứng học của phiên bản đề cũ bị loại khỏi hồ sơ (cùng giao dịch).
      excludeProblemVersion(db, { familyId: p.familyId, childId, problemVersionId: `${key}:v${cur.version}`, reason: "problem_edited", status: "superseded" });
      for (const s of all<{ id: string; next_seq: number }>(db, "SELECT id, next_seq FROM study_sessions WHERE problem_key = ? AND status = 'active'", key)) {
        run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at) VALUES (?, ?, 'problem_edited', ?, NULL, ?)", s.id, s.next_seq, version, t);
        run(db, "UPDATE study_sessions SET next_seq = next_seq + 1, problem_version = ? WHERE id = ?", version, s.id);
      }
    } else key = randomUUID();
    run(db, "INSERT INTO problem_versions (id, family_id, child_id, problem_key, version, upload_id, source, status, content_json, access_epoch, created_at, expires_at, bank_item_id) VALUES (?, ?, ?, ?, ?, ?, ?, 'current', ?, ?, ?, ?, ?)",
      randomUUID(), p.familyId, childId, key, version, o.uploadId ?? null, o.source, JSON.stringify(o.content), p.accessEpoch, t, t + PROBLEM_TTL_MS, o.bankItemId ?? null);
    if (o.uploadId) run(db, "UPDATE uploads SET problem_key = ? WHERE id = ?", key, o.uploadId);
    // FIX-00 mục 1: máy chủ phân tích đề ngay lúc xác nhận; chỉ trả "chấm được không" và nhãn chung, không trả phép tính/kết quả.
    return { problem_key: key, version, ...o.content, grading: gradingView(resolveProblemSpec(o.content.text, o.bankItemId ?? null)) };
  });
}

/** Trẻ xác nhận (hoặc sửa) đề từ ảnh ở extraction_version hiện hành. Số thiếu phải do trẻ nhập qua corrections. */
export function confirmProblem(db: Db, p: Principal, uploadId: string, o: { extractionVersion: unknown; selectedQuestionIndex: unknown; corrections?: unknown; expectedVersion?: number | null }) {
  const u = loadOwned(db, p, uploadId);
  if (u.status !== "verified") throw errors.conflict("invalid_state", "Ảnh chưa xác minh");
  if (o.extractionVersion !== u.extraction_version) throw new HttpError(409, "version_conflict", `Bản trích xuất đã đổi, phiên bản hiện hành là ${u.extraction_version}`);
  if (!u.extraction_json) throw errors.conflict("invalid_state", "Chưa có kết quả trích xuất");
  const qs = (JSON.parse(u.extraction_json) as { questions?: { index: number; text: string; quantities: { role: string; value: number | null; unit: string }[] }[] }).questions ?? [];
  const q = qs.find((x) => x.index === o.selectedQuestionIndex);
  if (!q) throw errors.unprocessable("validation_failed", "Không có câu được chọn");
  const quantities = q.quantities.map((x) => ({ ...x }));
  let text = q.text;
  if (o.corrections !== undefined) {
    if (!Array.isArray(o.corrections) || o.corrections.length > 12) throw errors.unprocessable("validation_failed", "corrections không hợp lệ");
    for (const c of o.corrections as { role?: unknown; value?: unknown; text?: unknown }[]) {
      if (typeof c?.text === "string") text = c.text;
      if (typeof c?.role === "string") {
        const target = quantities.find((x) => x.role === c.role);
        if (!target) throw errors.unprocessable("validation_failed", "Vai trò số không có trong đề");
        target.value = c.value as number;
      }
    }
  }
  // Ảnh đọc chưa chắc để "___" trong đề: điền số bé vừa nhập vào đúng chỗ, theo thứ tự.
  q.quantities.forEach((x, i) => { if (x.value === null && typeof quantities[i].value === "number") text = text.replace("___", String(quantities[i].value)); });
  const content = validateProblem(text, quantities);
  return commitVersion(db, p, { problemKey: u.problem_key, expectedVersion: o.expectedVersion, uploadId: u.id, source: "photo", content });
}

/** Đề gõ chữ (không qua ảnh). Có problemKey thì là sửa đề: version tăng, kết quả cũ bị vô hiệu. */
export function confirmTextProblem(db: Db, p: Principal, o: { text: unknown; quantities: unknown; problemKey?: string | null; expectedVersion?: number | null; bankItemId?: unknown }) {
  // N-05: nguồn "bài trong kho" do server cấp từ mã bài trong kho (lib/math bank), đề lấy từ chính kho; nội dung gõ trùng đề kho KHÔNG tự thành bài chuẩn.
  if (o.bankItemId !== undefined && o.bankItemId !== null) {
    const item = typeof o.bankItemId === "string" ? bank.find((b) => b.id === o.bankItemId) : undefined;
    if (!item) throw errors.unprocessable("validation_failed", "bank_item_id không có trong kho bài");
    return commitVersion(db, p, { problemKey: o.problemKey, expectedVersion: o.expectedVersion, source: "text", content: validateProblem(item.question, o.quantities ?? []), bankItemId: item.id });
  }
  return commitVersion(db, p, { problemKey: o.problemKey, expectedVersion: o.expectedVersion, source: "text", content: validateProblem(o.text, o.quantities) });
}

export function getCurrentProblem(db: Db, p: Principal, problemKey: string) {
  const childId = childOnly(p);
  const r = get<{ version: number; content_json: string; expires_at: number }>(db, "SELECT version, content_json, expires_at FROM problem_versions WHERE problem_key = ? AND child_id = ? AND family_id = ? AND status = 'current'", problemKey, childId, p.familyId);
  if (!r || r.expires_at <= now()) throw errors.notFound("Không tìm thấy đề");
  return { problem_key: problemKey, version: r.version, ...(JSON.parse(r.content_json) as Problem) };
}

/** Kết quả (lời giải, chấm...) gắn vào một phiên bản đề. Version cũ hoặc đã bị thay: bỏ, không ghi. */
export function recordResult(db: Db, p: Principal, o: { problemKey: string; problemVersion: number; kind: string; payload: unknown }):
  { accepted: true; id: string } | { accepted: false; reason: "stale_problem_version" } {
  const childId = childOnly(p);
  if (!/^[a-z_]{1,32}$/.test(o.kind)) throw errors.unprocessable("validation_failed", "kind không hợp lệ");
  const payload = JSON.stringify(o.payload ?? {});
  if (payload.length > 16 * 1024) throw new HttpError(413, "payload_too_large", "Kết quả quá lớn");
  return tx(db, () => {
    checkAccess(db, p, { purpose: "guidance" }, "before_write");
    const row = get<{ version: number; child_id: string; family_id: string; expires_at: number }>(db, "SELECT version, child_id, family_id, expires_at FROM problem_versions WHERE problem_key = ? AND status = 'current'", o.problemKey);
    if (!row || row.child_id !== childId || row.family_id !== p.familyId) throw errors.notFound("Không tìm thấy đề");
    if (row.version !== o.problemVersion || row.expires_at <= now()) return { accepted: false, reason: "stale_problem_version" } as const;
    const id = randomUUID();
    run(db, "INSERT INTO problem_results (id, problem_key, problem_version, child_id, kind, payload_json, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'valid', ?)", id, o.problemKey, o.problemVersion, childId, o.kind, payload, now());
    return { accepted: true, id } as const;
  });
}

export function listResults(db: Db, p: Principal, problemKey: string) {
  const childId = childOnly(p);
  return all<{ problem_version: number; kind: string; status: string }>(db, "SELECT problem_version, kind, status FROM problem_results WHERE problem_key = ? AND child_id = ? ORDER BY created_at, rowid", problemKey, childId);
}

// ---------- phiên hỏi bài ----------

export function startStudySession(db: Db, p: Principal, problemKey: string) {
  const childId = childOnly(p);
  return tx(db, () => {
    checkAccess(db, p, { purpose: "guidance" }, "before_write");
    const pv = get<{ version: number; expires_at: number }>(db, "SELECT version, expires_at FROM problem_versions WHERE problem_key = ? AND child_id = ? AND family_id = ? AND status = 'current'", problemKey, childId, p.familyId);
    if (!pv || pv.expires_at <= now()) throw errors.notFound("Không tìm thấy đề");
    const id = randomUUID(), t = now();
    // R6-02: đủ điều kiện hồ sơ = grant đang mở VÀ phiên hiện tại có purpose learning_profile (không chỉ bảng consents).
    const g = evidenceGrant(db, p), gen = currentGeneration(db, childId), elig = g ? 1 : 0;
    run(db, "INSERT INTO study_sessions (id, family_id, child_id, problem_key, problem_version, status, next_seq, access_epoch, started_at, expires_at, generation, profile_eligible, grant_id) VALUES (?, ?, ?, ?, ?, 'active', 2, ?, ?, ?, ?, ?, ?)", id, p.familyId, childId, problemKey, pv.version, p.accessEpoch, t, t + PROBLEM_TTL_MS, gen, elig, g?.id ?? null);
    run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, created_at, generation, profile_eligible, grant_id) VALUES (?, 1, 'started', ?, NULL, ?, ?, ?, ?)", id, pv.version, t, gen, elig, g?.id ?? null);
    return { id, problem_key: problemKey, problem_version: pv.version };
  });
}

/**
 * R8-02: tập `detail` cố định theo từng loại sự kiện (mã ngắn, không phải văn bản tự do). Mã ngoài tập bị từ chối 422 để máy chủ không bao giờ
 * lưu một giá trị kết quả tùy ý (vd "correct", "answer:17") mà bước xóa hồ sơ không nhận ra.
 */
export { DETAIL_CODES };
/** Khi không có grant: mọi mã kết quả của lần thử (ok/wrong/after_solution) không được lưu; hướng dẫn chỉ cần biết có lần thử. */
const storedDetail = (type: string, detail: string | null): string | null => (type === "attempt" ? null : detail);

/** Thứ tự sự kiện do server gán trong giao dịch. Sự kiện cho phiên bản đề cũ bị 409. */
export function appendEvent(db: Db, p: Principal, sessionId: string, o: { type: unknown; problemVersion: unknown; detail?: unknown; idempotencyKey?: string | null; answer?: unknown; stepKey?: unknown }) {
  const childId = childOnly(p);
  const type = o.type;
  if (typeof type !== "string" || !(EVENT_TYPES as readonly string[]).includes(type) || type === "problem_edited" || type === "started") throw errors.unprocessable("validation_failed", "Loại sự kiện không hợp lệ");
  if (typeof o.problemVersion !== "number" || !Number.isInteger(o.problemVersion)) throw errors.unprocessable("validation_failed", "problem_version không hợp lệ");
  if (o.detail !== undefined && o.detail !== null && (typeof o.detail !== "string" || !/^[\w.:-]{1,64}$/.test(o.detail))) throw errors.unprocessable("validation_failed", "detail chỉ là mã ngắn");
  if (typeof o.detail === "string" && !(DETAIL_CODES[type] ?? []).includes(o.detail)) throw errors.unprocessable("validation_failed", "detail không thuộc tập mã của loại sự kiện này");
  return tx(db, () => {
    checkAccess(db, p, { purpose: "guidance" }, "before_write");
    const s = get<{ id: string; problem_key: string; status: string; next_seq: number; expires_at: number }>(db, "SELECT id, problem_key, status, next_seq, expires_at FROM study_sessions WHERE id = ? AND family_id = ? AND child_id = ?", sessionId, p.familyId, childId);
    if (!s) throw errors.notFound("Không tìm thấy phiên");
    const detail = (o.detail as string | null | undefined) ?? null;
    if (o.idempotencyKey) {
      // M-01: gửi lại cùng khóa thì trả seq cũ, không ghi thêm. Khóa dùng cho nội dung khác là xung đột.
      const prev = get<{ seq: number; type: string; problem_version: number; detail: string | null; req_hash: string | null; graded_hash: string | null; profile_eligible: number }>(db, "SELECT seq, type, problem_version, detail, req_hash, graded_hash, profile_eligible FROM study_events WHERE session_id = ? AND idempotency_key = ?", s.id, o.idempotencyKey);
      if (prev) {
        // R4-04: so cả đáp án và bước (qua dấu vân tay bất biến). Dòng cũ chưa có dấu vân tay: so các trường cũ và coi việc kèm đáp án mới là nội dung khác.
        // R6-04: sự kiện tạo khi không có grant không lưu req_hash và detail đúng/sai; so theo dạng đã loại bỏ.
        const same = prev.type === type && prev.problem_version === o.problemVersion && prev.detail === (prev.profile_eligible === 1 ? detail : storedDetail(type, detail))
          && (prev.req_hash === null && prev.profile_eligible !== 1 ? true : prev.req_hash !== null ? prev.req_hash === requestHash(s.id, { type, problemVersion: o.problemVersion, detail, stepKey: o.stepKey, answer: o.answer })
            : (o.answer === undefined || o.answer === null) && (o.stepKey === undefined || o.stepKey === null));
        if (!same) throw errors.conflict("idempotency_conflict", "Idempotency-Key đã dùng cho sự kiện khác");
        return { seq: prev.seq };
      }
    }
    if (s.status !== "active" || s.expires_at <= now()) throw errors.conflict("invalid_state", "Phiên đã kết thúc");
    const cur = currentProblemVersion(db, s.problem_key);
    if (cur !== o.problemVersion) throw new HttpError(409, "version_conflict", `Đề đã đổi, phiên bản hiện hành là ${cur}`);
    // R3-04: chấm đáp án (nếu có) ngay lúc tạo sự kiện attempt và gắn bất biến vào sự kiện; sau đó không khai lại được.
    // R5-02: quyền hướng dẫn tách khỏi quyền lưu bằng chứng. Tắt learning_profile thì vẫn học tiếp nhưng không lưu bản chấm và sự kiện bị đánh dấu không đủ điều kiện hồ sơ (kể cả sau khi cấp lại quyền).
    const g = evidenceGrant(db, p), gen = currentGeneration(db, childId), elig = g !== null;
    let gStep: string | null = null, gOutcome: string | null = null, gHash: string | null = null;
    if (type === "attempt" && elig && o.answer !== undefined && o.answer !== null) {
      if (typeof o.answer !== "string" || o.answer.trim() === "" || o.answer.length > 40 || !isGradeStep(o.stepKey)) throw errors.unprocessable("validation_failed", "answer/step_key không hợp lệ");
      // Chống dò đáp án bằng cách tạo hàng loạt sự kiện attempt: giới hạn số lần chấm cho mỗi bước của mỗi phiên.
      const graded = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM study_events WHERE session_id = ? AND type = 'attempt' AND graded_step = ?", s.id, o.stepKey)!.n;
      if (graded >= MAX_GRADED_PER_STEP) throw new HttpError(429, "check_limit", "Con đã thử nhiều lần ở bước này rồi. Mình cùng xem cách làm nhé.");
      const pv = get<{ bank_item_id: string | null; status: string; content_json: string }>(db, "SELECT bank_item_id, status, content_json FROM problem_versions WHERE problem_key = ? AND version = ? AND child_id = ? AND family_id = ?", s.problem_key, cur, childId, p.familyId);
      let text = "";
      try { text = pv?.status === "current" ? (JSON.parse(pv.content_json) as { text?: string }).text ?? "" : ""; } catch { /* rỗng */ }
      // FIX-00 mục 4: chấm cho CẢ đề tự gõ/ảnh giải được (cùng resolveProblemSpec với lessonAction/verify). Kết quả chấm là của máy chủ; đề không phải bài kho chỉ là bằng chứng hỗ trợ ở bước verify.
      const r = text ? resolveProblemSpec(text, pv?.bank_item_id ?? null) : null;
      if (r?.ok) {
        gStep = o.stepKey; gOutcome = gradeAnswer(r.spec.item, o.stepKey, o.answer); gHash = answerHash(`${s.id}#${s.next_seq}`, o.stepKey, o.answer);
      }
    }
    // R6-04: không có grant thì không lưu req_hash (băm đáp án) và không lưu detail đúng/sai.
    const reqHash = elig ? requestHash(s.id, { type, problemVersion: o.problemVersion as number, detail, stepKey: o.stepKey, answer: o.answer }) : null;
    run(db, "INSERT INTO study_events (session_id, seq, type, problem_version, detail, idempotency_key, created_at, graded_step, graded_outcome, graded_hash, req_hash, generation, profile_eligible, grant_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", s.id, s.next_seq, type, cur, elig ? detail : storedDetail(type, detail), o.idempotencyKey ?? null, now(), gStep, gOutcome, gHash, reqHash, gen, elig ? 1 : 0, g?.id ?? null);
    run(db, "UPDATE study_sessions SET next_seq = next_seq + 1" + (type === "stopped" ? ", status = 'ended', ended_at = " + now() : "") + " WHERE id = ?", s.id);
    return { seq: s.next_seq };
  });
}

export function listEvents(db: Db, p: Principal, sessionId: string) {
  const childId = childOnly(p);
  if (!get(db, "SELECT 1 AS x FROM study_sessions WHERE id = ? AND family_id = ? AND child_id = ?", sessionId, p.familyId, childId)) throw errors.notFound("Không tìm thấy phiên");
  return all<{ seq: number; type: string; problem_version: number; detail: string | null }>(db, "SELECT seq, type, problem_version, detail FROM study_events WHERE session_id = ? ORDER BY seq", sessionId);
}

// ---------- hết hạn ----------

/** Dọn mọi thứ quá hạn: xóa tệp ảnh, nội dung trích xuất, đề và phiên cũ, tệp mồ côi. Không giữ gì sau hạn. */
export function sweepExpired(db: Db): { uploads: number; problems: number; sessions: number; orphans: number; failed: number } {
  const t = now();
  const stale = all<{ id: string; file_name: string | null }>(db, "SELECT id, file_name FROM uploads WHERE expires_at <= ? AND (file_name IS NOT NULL OR extraction_json IS NOT NULL)", t);
  let failed = 0;
  for (const u of stale) if (!expireUpload(db, u)) failed++; // N-09: một tệp lỗi không dừng cả lượt dọn
  const problems = run(db, "DELETE FROM problem_versions WHERE expires_at <= ?", t).changes;
  const sessions = run(db, "DELETE FROM study_sessions WHERE expires_at <= ?", t).changes;
  const known = new Set(all<{ file_name: string }>(db, "SELECT file_name FROM uploads WHERE file_name IS NOT NULL").map((r) => r.file_name));
  let orphans = 0;
  for (const name of listMedia()) {
    if (known.has(name)) continue;
    const age = mediaAgeMs(name);
    if (age === null || age < ORPHAN_GRACE_MS) continue; // tệp vừa ghi: có thể tiến trình khác chưa kịp cập nhật DB
    try { removeMedia(name); orphans++; } catch { failed++; }
  }
  return { uploads: stale.length - failed, problems, sessions, orphans, failed };
}
