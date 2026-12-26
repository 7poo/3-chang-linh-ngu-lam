// B13a: thu hồi chặn ngay theo mục đích, hủy job, xóa lan truyền có trạng thái và retry không trùng.
import { randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import { AI_PURPOSES, isPurpose, providerTag, PURPOSES, staleConsents, type Principal, type Purpose } from "../auth/principal.ts";
import { assertSessionLive, checkAccess } from "../auth/guard.ts";
import { assertChildInFamily, assertChildInFamilyAny, revokeChildSessions, setConsent } from "../auth/service.ts";
import { closeLearningGrant } from "../learning/generation.ts";
import { residualDetailSql } from "../learning/detail-codes.ts";
import { COMPANION_TABLES } from "../companion/purge.ts";
import { companionAiConfig } from "../companion/ai/config.ts";
import { purgeTaskPhotos } from "../tasks/task-photo.ts";
import { defaultRegistry, ModuleMissing, SCOPE_STEPS, type DeletionScope, type Registry } from "./purge.ts";

export const MAX_ATTEMPTS = 5;
export const RUNNING_STALE_MS = 10 * 60_000;
const iso = (t: number) => new Date(t).toISOString();

function parentOnly(p: Principal): void {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh được dùng chức năng này");
}
function audit(db: Db, p: Principal, childId: string, action: string, ref: string | null): void {
  run(db, "INSERT INTO consent_audit (family_id, child_id, action, ref, actor, created_at) VALUES (?, ?, ?, ?, ?, ?)", p.familyId, childId, action, ref, p.sessionId, now());
}

// ---------- đồng ý ----------

export function getConsentState(db: Db, p: Principal, childId: string) {
  parentOnly(p);
  assertChildInFamily(db, p.familyId, childId);
  const epoch = get<{ access_epoch: number }>(db, "SELECT access_epoch FROM children WHERE id = ?", childId)!.access_epoch;
  const stale = new Set(staleConsents(db, childId));
  const purposes = PURPOSES.map((purpose) => {
    const l = get<{ status: string; policy_version: string; sequence: number }>(db, "SELECT status, policy_version, sequence FROM consent_ledger WHERE child_id = ? AND purpose = ? ORDER BY sequence DESC LIMIT 1", childId, purpose);
    const c = get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = ?", childId, purpose);
    // bảng consents là nguồn sự thật cho quyền; sổ cái là lịch sử chỉ thêm.
    return { purpose, status: c?.granted === 1 ? "granted" : "revoked", policy_version: l?.policy_version ?? "p0.1", sequence: l?.sequence ?? 0, needs_reconfirm: stale.has(purpose) };
  });
  const ai = companionAiConfig();
  return { child_id: childId, access_epoch: epoch, purposes, ai_available: ai !== null, ai_provider: ai?.provider ?? null };
}

/** Đổi đồng ý. Thu hồi: tăng access_epoch (qua setConsent của auth) nên mọi lượt/phiên đang chạy bị chặn ở lần kiểm kế tiếp, và hủy job của mục đích đó. */
export function updateConsent(db: Db, p: Principal, childId: string, o: { purpose: unknown; status: unknown; policyVersion: unknown; aiProvider?: unknown }) {
  parentOnly(p);
  if (!isPurpose(o.purpose)) throw errors.unprocessable("validation_failed", "purpose không hợp lệ");
  if (o.status !== "granted" && o.status !== "revoked") throw errors.unprocessable("validation_failed", "status không hợp lệ");
  if (typeof o.policyVersion !== "string" || !/^[\w.-]{1,32}$/.test(o.policyVersion)) throw errors.unprocessable("validation_failed", "policy_version không hợp lệ");
  const purpose: Purpose = o.purpose, granted = o.status === "granted", policy = o.policyVersion;
  assertChildInFamily(db, p.familyId, childId);
  // docs/38: đồng ý AI ghi kèm nhà cung cấp đang dùng. Màn của ba mẹ gửi tên đã hiện; lệch (máy chủ vừa đổi) thì không ghi.
  const tag = granted && AI_PURPOSES.includes(purpose) ? providerTag() : null;
  if (tag && o.aiProvider !== undefined && `@${String(o.aiProvider)}` !== tag) throw errors.conflict("provider_changed", "Máy chủ vừa đổi công ty AI. Ba mẹ đọc lại rồi bật lại nhé.");
  tx(db, () => {
    assertSessionLive(db, p); // N-02: phiên có thể đã bị thu hồi từ lúc route xác thực tới lúc ghi
    assertChildInFamily(db, p.familyId, childId);
    const cur = get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = ?", childId, purpose);
    if ((cur?.granted === 1) === granted && !(tag && staleConsents(db, childId).includes(purpose))) return; // không đổi: không tăng epoch, gửi lại an toàn
    setConsent(db, p, childId, purpose, granted);
    const seq = (get<{ s: number | null }>(db, "SELECT MAX(sequence) AS s FROM consent_ledger WHERE child_id = ? AND purpose = ?", childId, purpose)?.s ?? 0) + 1;
    run(db, "INSERT INTO consent_ledger (family_id, child_id, purpose, status, policy_version, sequence, actor_session, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", p.familyId, childId, purpose, granted ? "granted" : "revoked", policy + (tag ?? ""), seq, p.sessionId, now());
    if (!granted) cancelJobs(db, childId, purpose);
    audit(db, p, childId, granted ? "consent_granted" : "consent_revoked", purpose);
  });
  return getConsentState(db, p, childId);
}

export function enqueueJob(db: Db, p: Principal, o: { purpose: Purpose; kind: string }): string {
  if (!p.childId) throw errors.forbidden("forbidden_role", "Job gắn với phiên trẻ");
  const childId = p.childId;
  // N-04: kiểm lại principal ngay lúc enqueue (phiên cũ/epoch cũ/mục đích đã thu hồi bị từ chối) và gắn job với phiên bản đồng ý của đúng mục đích.
  return tx(db, () => {
    checkAccess(db, p, { purpose: o.purpose }, "before_write");
    const ch = get<{ version: number }>(db, "SELECT version FROM consents WHERE child_id = ? AND purpose = ? AND granted = 1", childId, o.purpose);
    if (!ch) throw errors.forbidden("purpose_denied", `Không còn đồng ý cho ${o.purpose}`);
    const id = randomUUID(), t = now();
    run(db, "INSERT INTO purpose_jobs (id, family_id, child_id, purpose, kind, status, access_epoch, purpose_version, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'queued', ?, ?, ?, ?)", id, p.familyId, childId, o.purpose, o.kind, p.accessEpoch, ch.version, t, t);
    return id;
  });
}
/**
 * Worker phải kiểm trạng thái này trước khi chạy và trước khi ghi kết quả.
 * Không chỉ tin cột status: đọc lại đồng ý hiện hành của mục đích và trạng thái xóa của trẻ (BL-02).
 */
export function isJobLive(db: Db, jobId: string): boolean {
  const j = get<{ status: string; child_id: string; purpose: string; purpose_version: number }>(db, "SELECT status, child_id, purpose, purpose_version FROM purpose_jobs WHERE id = ?", jobId);
  if (!j || (j.status !== "queued" && j.status !== "running")) return false;
  if (!(j.purpose_version > 0)) return false; // R3-02: thiếu bằng chứng phiên bản đồng ý ban đầu = không sống
  const ok = get<{ x: number }>(db, "SELECT 1 AS x FROM consents c JOIN children ch ON ch.id = c.child_id WHERE c.child_id = ? AND c.purpose = ? AND c.granted = 1 AND c.version = ? AND ch.deleting_at IS NULL", j.child_id, j.purpose, j.purpose_version);
  return !!ok;
}
export function cancelJobs(db: Db, childId: string, purpose?: Purpose): number {
  return purpose
    ? run(db, "UPDATE purpose_jobs SET status = 'cancelled', updated_at = ? WHERE child_id = ? AND purpose = ? AND status IN ('queued','running')", now(), childId, purpose).changes
    : run(db, "UPDATE purpose_jobs SET status = 'cancelled', updated_at = ? WHERE child_id = ? AND status IN ('queued','running')", now(), childId).changes;
}

// ---------- xóa lan truyền ----------

interface ReqRow { id: string; family_id: string; child_id: string; scope: DeletionScope; status: string; attempts: number; created_at: number; completed_at: number | null }

export function createDeletionRequest(db: Db, p: Principal, childId: string, o: { scope: unknown; idempotencyKey?: string | null }) {
  parentOnly(p);
  if (typeof o.scope !== "string" || !(o.scope in SCOPE_STEPS)) throw errors.unprocessable("validation_failed", "scope không hợp lệ");
  const scope = o.scope as DeletionScope;
  assertChildInFamilyAny(db, p.familyId, childId);
  return tx(db, () => {
    assertSessionLive(db, p); // N-02: kiểm lại phiên phụ huynh trong giao dịch tạo yêu cầu (phiên bị thu hồi giữa chừng không được xóa)
    if (o.idempotencyKey) {
      const same = get<ReqRow>(db, "SELECT * FROM deletion_requests WHERE family_id = ? AND idempotency_key = ?", p.familyId, o.idempotencyKey);
      if (same) {
        if (same.child_id !== childId || same.scope !== scope) throw errors.conflict("idempotency_conflict", "Idempotency-Key đã dùng cho yêu cầu khác");
        return viewRequest(db, same);
      }
    }
    const open = get<ReqRow>(db, "SELECT * FROM deletion_requests WHERE child_id = ? AND scope = ? AND status <> 'done'", childId, scope);
    if (open) return viewRequest(db, open); // không tạo trùng khi đang xử lý
    const gone = get<{ deleted_at: number | null }>(db, "SELECT deleted_at FROM children WHERE id = ?", childId);
    if (gone?.deleted_at) { // hồ sơ đã xóa xong: trả yêu cầu hoàn tất gần nhất, không mở lại
      const last = get<ReqRow>(db, "SELECT * FROM deletion_requests WHERE child_id = ? AND scope = 'child_all' AND status = 'done' ORDER BY created_at DESC LIMIT 1", childId);
      if (last) return viewRequest(db, last);
    }
    const id = randomUUID(), t = now();
    run(db, "INSERT INTO deletion_requests (id, family_id, child_id, scope, status, requested_by, idempotency_key, created_at, updated_at) VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?)", id, p.familyId, childId, scope, p.sessionId, o.idempotencyKey ?? null, t, t);
    for (const step of SCOPE_STEPS[scope]) run(db, "INSERT INTO deletion_steps (request_id, step, status, updated_at) VALUES (?, ?, 'pending', ?)", id, step, t);
    // Chặn đọc ngay: thu hồi phiên trẻ và tăng access_epoch (code auth sẵn có), hủy job.
    revokeChildSessions(db, p.familyId, childId, "deletion_requested");
    cancelJobs(db, childId, scope === "child_all" ? undefined : scope === "media" ? "photo" : "learning_profile");
    if (scope === "child_all" || scope === "media") purgeTaskPhotos(p.familyId, childId);
    // BL-01: xóa toàn bộ thì đánh dấu hồ sơ đang xóa ngay lúc tiếp nhận, chặn mọi phiên mới và mọi đọc/ghi sau đó.
    if (scope === "child_all") run(db, "UPDATE children SET deleting_at = COALESCE(deleting_at, ?) WHERE id = ?", t, childId);
    audit(db, p, childId, "deletion_requested", id);
    return viewRequest(db, get<ReqRow>(db, "SELECT * FROM deletion_requests WHERE id = ?", id)!);
  });
}

/**
 * R3-05: worker chết sau khi nhận lượt cuối (attempts = MAX_ATTEMPTS) để lại yêu cầu `running` mà không ai nhận lại (maintenance chỉ chọn attempts < MAX).
 * Yêu cầu running đã stale và hết lượt chuyển sang `failed` (thu token để worker cũ không ghi được nữa) để phụ huynh có nút Thử lại.
 */
export function settleStaleDeletions(db: Db, familyId?: string): number {
  const t = now();
  const base = "UPDATE deletion_requests SET status = 'failed', run_token = NULL, updated_at = ? WHERE status = 'running' AND attempts >= ? AND updated_at <= ?";
  return familyId
    ? run(db, base + " AND family_id = ?", t, MAX_ATTEMPTS, t - RUNNING_STALE_MS, familyId).changes
    : run(db, base, t, MAX_ATTEMPTS, t - RUNNING_STALE_MS).changes;
}

function viewRequest(db: Db, r: ReqRow) {
  const steps = all<{ step: string; status: string; error_code: string | null }>(db, "SELECT step, status, error_code FROM deletion_steps WHERE request_id = ? ORDER BY rowid", r.id);
  const prov = steps.find((s) => s.step === "provider");
  return {
    id: r.id, scope: r.scope, status: r.status, requested_at: iso(r.created_at), completed_at: r.completed_at ? iso(r.completed_at) : null, attempts: r.attempts,
    provider_confirmation: prov ? (prov.status === "unconfirmed" ? "unconfirmed" : "pending") : "not_applicable",
    steps: steps.map((s) => ({ step: s.step, status: s.status, error_code: s.error_code })),
  };
}

export function getDeletionRequest(db: Db, p: Principal, requestId: string) {
  parentOnly(p);
  settleStaleDeletions(db, p.familyId);
  const r = get<ReqRow>(db, "SELECT * FROM deletion_requests WHERE id = ? AND family_id = ?", requestId, p.familyId);
  if (!r) throw errors.notFound("Không tìm thấy yêu cầu xóa");
  return viewRequest(db, r);
}

/**
 * N-06: liệt kê yêu cầu xóa của gia đình, độc lập danh sách trẻ (trẻ đang xóa đã bị ẩn khỏi listChildren) để FE khôi phục
 * panel xóa sau khi tải lại. Mặc định chỉ yêu cầu chưa xong; includeDone thêm cả yêu cầu đã hoàn tất.
 */
export function listDeletionRequests(db: Db, p: Principal, o: { includeDone?: boolean } = {}) {
  parentOnly(p);
  settleStaleDeletions(db, p.familyId);
  const rows = all<ReqRow & { child_nickname: string; child_deleted_at: number | null }>(db,
    `SELECT r.*, c.nickname AS child_nickname, c.deleted_at AS child_deleted_at FROM deletion_requests r JOIN children c ON c.id = r.child_id
     WHERE r.family_id = ?${o.includeDone ? "" : " AND r.status <> 'done'"} ORDER BY r.created_at DESC, r.id`, p.familyId);
  return rows.map((r) => ({ ...viewRequest(db, r), child_id: r.child_id, child_nickname: r.child_deleted_at ? null : r.child_nickname }));
}

/**
 * Chạy (hoặc chạy lại) các bước chưa xong, tuần tự. Bước đã xong không chạy lại nên retry không trùng.
 * done chỉ khi mọi bước cục bộ xong; bước nhà cung cấp ghi "unconfirmed" chứ không giả vờ đã xóa.
 */
export async function processDeletion(db: Db, requestId: string, registry: Registry = defaultRegistry()) {
  // N-12: mỗi lượt nhận một token sở hữu. Mọi ghi sau đó có điều kiện run_token = token; worker cũ bị worker khác giành lại sẽ không ghi được gì.
  const token = randomUUID();
  const claimed = tx(db, () => {
    const r = get<ReqRow>(db, "SELECT * FROM deletion_requests WHERE id = ?", requestId);
    if (!r) throw errors.notFound("Không tìm thấy yêu cầu xóa");
    const t = now();
    const upd = run(db, "UPDATE deletion_requests SET status = 'running', attempts = attempts + 1, updated_at = ?, run_token = ? WHERE id = ? AND (status IN ('pending','partial') OR (status = 'running' AND updated_at <= ?))", t, token, requestId, t - RUNNING_STALE_MS);
    return upd.changes === 1 ? r : null;
  });
  const current = () => viewRequest(db, get<ReqRow>(db, "SELECT * FROM deletion_requests WHERE id = ?", requestId)!);
  if (!claimed) return current();

  const mine = "EXISTS (SELECT 1 FROM deletion_requests WHERE id = ? AND run_token = ?)";
  const stepWrite = (set: string, ...p: (string | number | null)[]) =>
    run(db, `UPDATE deletion_steps SET ${set} WHERE request_id = ? AND step = ? AND ${mine}`, ...p.slice(0, -1), requestId, p[p.length - 1] as string, requestId, token).changes === 1;
  /** Làm mới thời điểm hoạt động để không bị coi là stale khi bước dài; mất token nghĩa là đã bị giành lại. */
  const heartbeat = () => run(db, "UPDATE deletion_requests SET updated_at = ? WHERE id = ? AND run_token = ?", now(), requestId, token).changes === 1;

  const args = { childId: claimed.child_id, familyId: claimed.family_id };
  const steps = all<{ step: string; status: string }>(db, "SELECT step, status FROM deletion_steps WHERE request_id = ? ORDER BY rowid", requestId);
  for (const s of steps) {
    if (s.status === "done" || s.status === "unconfirmed") continue;
    if (!stepWrite("status = 'running', attempts = attempts + 1, updated_at = ?", now(), s.step)) return current();
    let write: () => boolean;
    try {
      const fn = registry[s.step];
      if (!fn) throw new ModuleMissing(s.step);
      const res = await fn(db, args);
      write = "unconfirmed" in res
        ? () => stepWrite("status = 'unconfirmed', error_code = NULL, updated_at = ?", now(), s.step)
        : () => stepWrite("status = 'done', deleted_count = ?, error_code = NULL, updated_at = ?", res.deleted, now(), s.step);
    } catch (e) {
      const code = e instanceof ModuleMissing ? "module_missing" : "step_error"; // không lưu thông điệp lỗi (có thể chứa nội dung)
      write = () => stepWrite("status = 'failed', error_code = ?, updated_at = ?", code, now(), s.step);
    }
    if (!write() || !heartbeat()) return current(); // đã mất quyền sở hữu: bỏ, không ghi đè
  }
  // Kiểm hậu điều kiện: bước nào khai báo xong mà còn dữ liệu của trẻ thì chuyển lại failed để thử lại, không báo done.
  for (const s of all<{ step: string; status: string }>(db, "SELECT step, status FROM deletion_steps WHERE request_id = ?", requestId)) {
    if (s.status === "done" && residual(db, s.step, args) > 0) stepWrite("status = 'failed', error_code = 'residual_data', updated_at = ?", now(), s.step);
  }
  const failed = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM deletion_steps WHERE request_id = ? AND status IN ('failed','pending','running')", requestId)!.n;
  const t = now();
  if (failed === 0) {
    const finished = tx(db, () => {
      if (run(db, "UPDATE deletion_requests SET status = 'done', completed_at = ?, updated_at = ? WHERE id = ? AND run_token = ?", t, t, requestId, token).changes !== 1) return false;
      if (claimed.scope === "child_all") finalizeChildDeletion(db, claimed.child_id, t);
      return true;
    });
    if (finished) run(db, "INSERT INTO consent_audit (family_id, child_id, action, ref, actor, created_at) VALUES (?, ?, 'deletion_done', ?, 'system', ?)", claimed.family_id, claimed.child_id, requestId, t);
  } else {
    const attempts = get<{ attempts: number }>(db, "SELECT attempts FROM deletion_requests WHERE id = ?", requestId)!.attempts;
    const wrote = run(db, "UPDATE deletion_requests SET status = ?, updated_at = ? WHERE id = ? AND run_token = ?", attempts >= MAX_ATTEMPTS ? "failed" : "partial", t, requestId, token).changes === 1;
    if (wrote) run(db, "INSERT INTO consent_audit (family_id, child_id, action, ref, actor, created_at) VALUES (?, ?, 'deletion_incomplete', ?, 'system', ?)", claimed.family_id, claimed.child_id, requestId, t);
  }
  return current();
}

/** Số dòng còn lại của trẻ trong bảng do từng bước chịu trách nhiệm xóa. */
const RESIDUAL_TABLES: Record<string, { table: string; col: string }[]> = {
  media: [{ table: "uploads", col: "child_id" }, { table: "problem_versions", col: "child_id" }, { table: "study_sessions", col: "child_id" },
    // R7-03: dữ liệu dẫn xuất từ media (kể cả mồ côi khi phiên nguồn đã mất) cũng phải hết trước khi báo xong
    { table: "lrn_observations", col: "child_id" }, { table: "lrn_attempts", col: "child_id" }, { table: "lrn_opportunities", col: "child_id" }, { table: "lrn_problem_versions", col: "child_id" }, { table: "lrn_snapshots", col: "child_id" }],
  context: [{ table: "declared_context", col: "child_id" }],
  journal: [{ table: "journal_entries", col: "child_id" }, { table: "private_diary_entries", col: "child_id" }, { table: "journal_idempotency", col: "child_id" }, { table: "lac_activity", col: "child_id" }, { table: "lac_play", col: "child_id" }, { table: "lac_study_time", col: "child_id" },
    ...COMPANION_TABLES.map((table) => ({ table, col: "child_id" }))],
  tasks: [{ table: "tasks", col: "child_id" }, { table: "task_events", col: "child_id" }, { table: "task_idempotency", col: "child_id" }],
  learning: [{ table: "lrn_observations", col: "child_id" }, { table: "lrn_attempts", col: "child_id" }, { table: "lrn_problem_versions", col: "child_id" }, { table: "lrn_snapshots", col: "child_id" }],
};
function residual(db: Db, step: string, a: { childId: string; familyId: string }): number {
  let n = 0;
  for (const t of RESIDUAL_TABLES[step] ?? []) n += get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM ${t.table} WHERE ${t.col} = ?`, a.childId)?.n ?? 0;
  // R4-05: dữ liệu chấm trong sự kiện attempt thuộc mục đích học tập; còn sót thì bước chưa xong.
  if (step === "learning") n += get<{ n: number }>(db, `SELECT COUNT(*) AS n FROM study_events e JOIN study_sessions ss ON ss.id = e.session_id WHERE ss.child_id = ? AND (e.graded_hash IS NOT NULL OR e.graded_outcome IS NOT NULL OR e.graded_step IS NOT NULL OR e.req_hash IS NOT NULL OR ${residualDetailSql("e")})`, a.childId)?.n ?? 0;
  return n;
}

/** Xóa toàn bộ xong: ẩn danh hồ sơ, tắt mọi đồng ý, xóa phiên. Dòng children còn lại chỉ làm mốc (khóa ngoại của yêu cầu và sổ cái), không còn định danh. */
function finalizeChildDeletion(db: Db, childId: string, t: number): void {
  run(db, "UPDATE children SET nickname = 'Đã xóa', age = 8, deleting_at = COALESCE(deleting_at, ?), deleted_at = ?, access_epoch = access_epoch + 1 WHERE id = ?", t, t, childId);
  run(db, "UPDATE consents SET granted = 0, version = version + 1, updated_at = ?, updated_by = 'system' WHERE child_id = ?", t, childId);
  const fam = get<{ family_id: string }>(db, "SELECT family_id FROM children WHERE id = ?", childId);
  if (fam) closeLearningGrant(db, fam.family_id, childId, "child_deleted"); // R6-01: xóa toàn bộ đóng grant và tăng thế hệ cùng giao dịch
  run(db, "UPDATE child_sessions SET revoked_at = COALESCE(revoked_at, ?), revoked_reason = COALESCE(revoked_reason, 'child_deleted') WHERE child_id = ?", t, childId);
  cancelJobs(db, childId);
}

/** Phụ huynh thử lại yêu cầu partial/failed. Request failed được mở lại (reset đếm). */
export async function retryDeletion(db: Db, p: Principal, requestId: string, registry?: Registry) {
  parentOnly(p);
  assertSessionLive(db, p); // N-02
  settleStaleDeletions(db, p.familyId);
  const r = get<ReqRow>(db, "SELECT * FROM deletion_requests WHERE id = ? AND family_id = ?", requestId, p.familyId);
  if (!r) throw errors.notFound("Không tìm thấy yêu cầu xóa");
  if (r.status === "failed") run(db, "UPDATE deletion_requests SET status = 'partial', attempts = 0, updated_at = ? WHERE id = ?", now(), requestId);
  return processDeletion(db, requestId, registry);
}
