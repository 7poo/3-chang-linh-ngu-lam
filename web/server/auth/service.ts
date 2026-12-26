import { randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import { hashPin, verifyPin } from "./crypto.ts";
import { assertSessionLive } from "./guard.ts";
import { purgeChild as purgeJournal } from "../journal/purge.ts";
import { purgeChild as purgeCompanion } from "../companion/purge.ts";
import { purgeTaskPhotos } from "../tasks/task-photo.ts";
import { closeLearningGrant, openLearningGrant } from "../learning/generation.ts";
import { isPurpose, PURPOSES, type Principal, type Purpose, staleConsents } from "./principal.ts";

export const PARENT_TTL_MS = 12 * 3600_000;
export const CHILD_TTL_DEFAULT_MIN = 30;
export const CHILD_TTL_MAX_MIN = 120;
const MAX_FAILS = 5;
const LOCK_MS = 5 * 60_000;
// Hash giả để thời gian xử lý không lộ tài khoản có tồn tại hay không.
const DUMMY = "scrypt$16384$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";

export async function registerFamily(db: Db, o: { login: string; pin: string; familyName: string }) {
  const pinHash = await hashPin(o.pin);
  const familyId = randomUUID(), parentId = randomUUID(), t = now();
  try {
    tx(db, () => {
      run(db, "INSERT INTO families (id, name, created_at) VALUES (?, ?, ?)", familyId, o.familyName, t);
      run(db, "INSERT INTO parents (id, family_id, login, pin_hash, created_at) VALUES (?, ?, ?, ?, ?)", parentId, familyId, o.login, pinHash, t);
    });
  } catch (e) {
    if (e instanceof Error && /UNIQUE/i.test(e.message)) throw errors.conflict("login_taken", "Tên đăng nhập đã tồn tại");
    throw e;
  }
  return { familyId, parentId };
}

export async function authenticateParent(db: Db, login: string, pin: string) {
  const p = get<{ id: string; family_id: string; pin_hash: string; failed_attempts: number; locked_until: number }>(
    db, "SELECT id, family_id, pin_hash, failed_attempts, locked_until FROM parents WHERE login = ?", login);
  if (p && p.locked_until > now()) throw new HttpError(429, "login_locked", "Tạm khóa do nhập sai nhiều lần");
  const ok = await verifyPin(pin, p?.pin_hash ?? DUMMY);
  if (!p || !ok) {
    if (p) {
      // M-04: tăng bộ đếm nguyên tử trong một câu lệnh (không đọc-rồi-ghi qua await); đang khóa thì không đổi gì.
      const t = now();
      run(db, "UPDATE parents SET failed_attempts = CASE WHEN failed_attempts + 1 >= ? THEN 0 ELSE failed_attempts + 1 END, locked_until = CASE WHEN failed_attempts + 1 >= ? THEN ? ELSE locked_until END WHERE id = ? AND locked_until <= ?", MAX_FAILS, MAX_FAILS, t + LOCK_MS, p.id, t);
    }
    throw errors.unauthenticated("bad_credentials", "Sai tên đăng nhập hoặc PIN");
  }
  run(db, "UPDATE parents SET failed_attempts = 0, locked_until = 0 WHERE id = ?", p.id);
  return { parentId: p.id, familyId: p.family_id };
}

export function createParentSession(db: Db, familyId: string, parentId: string) {
  const fam = get<{ access_epoch: number }>(db, "SELECT access_epoch FROM families WHERE id = ?", familyId);
  if (!fam) throw errors.notFound();
  const id = randomUUID(), t = now(), exp = t + PARENT_TTL_MS;
  run(db, "INSERT INTO parent_sessions (id, parent_id, family_id, access_epoch, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)", id, parentId, familyId, fam.access_epoch, t, exp);
  return { sessionId: id, expiresAt: exp };
}

export function revokeParentSession(db: Db, sid: string): void {
  run(db, "UPDATE parent_sessions SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL", now(), sid);
}

const CREATE_KEY_RE = /^[A-Za-z0-9_-]{8,100}$/;

/**
 * Tạo hồ sơ bé. `createKey` (Idempotency-Key, tùy chọn): cùng gia đình + cùng khóa + cùng nội dung thì trả lại hồ sơ đã tạo (replayed),
 * không INSERT lần hai, nên mất phản hồi POST rồi thử lại vẫn đúng một hồ sơ. Cùng khóa nhưng khác nội dung: 409 idempotency_conflict.
 */
export function createChild(db: Db, p: Principal, o: { nickname: string; age: number }, createKey?: string | null) {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh tạo hồ sơ trẻ");
  if (createKey != null && !CREATE_KEY_RE.test(createKey)) throw errors.badRequest("idempotency_key_invalid", "Idempotency-Key không hợp lệ");
  const familyId = p.familyId;
  const id = randomUUID(), t = now();
  return tx(db, () => {
    assertSessionLive(db, p); // R3-03: phiên phụ huynh có thể đã bị thu hồi từ lúc route xác thực (trước khi đọc body) tới lúc ghi
    if (createKey) {
      const prev = get<{ id: string; nickname: string; age: number; deleting_at: number | null }>(db, "SELECT id, nickname, age, deleting_at FROM children WHERE family_id = ? AND create_key = ?", familyId, createKey);
      if (prev) {
        if (prev.nickname !== o.nickname || prev.age !== o.age || prev.deleting_at !== null) throw errors.conflict("idempotency_conflict", "Khóa gửi lại đã dùng cho yêu cầu khác");
        return { id: prev.id, nickname: prev.nickname, age: prev.age, replayed: true };
      }
    }
    run(db, "INSERT INTO children (id, family_id, nickname, age, created_at, create_key) VALUES (?, ?, ?, ?, ?, ?)", id, familyId, o.nickname, o.age, t, createKey ?? null);
    for (const p of PURPOSES) run(db, "INSERT INTO consents (child_id, purpose, granted, version, updated_at, updated_by) VALUES (?, ?, 0, 1, ?, 'system')", id, p, t);
    return { id, nickname: o.nickname, age: o.age, replayed: false };
  });
}

/** Trẻ phải thuộc gia đình của principal, nếu không trả 404 (không lộ tồn tại chéo gia đình). */
export function assertChildInFamily(db: Db, familyId: string, childId: string): void {
  // Trẻ đang hoặc đã bị xóa coi như không tồn tại (BL-01).
  if (!get(db, "SELECT 1 AS x FROM children WHERE id = ? AND family_id = ? AND deleting_at IS NULL", childId, familyId)) throw errors.notFound("Không tìm thấy hồ sơ trẻ");
}
/** Như trên nhưng cho cả trẻ đang xóa: chỉ dùng cho luồng xóa (tạo/xem/thử lại yêu cầu). */
export function assertChildInFamilyAny(db: Db, familyId: string, childId: string): void {
  if (!get(db, "SELECT 1 AS x FROM children WHERE id = ? AND family_id = ?", childId, familyId)) throw errors.notFound("Không tìm thấy hồ sơ trẻ");
}

export function listChildren(db: Db, familyId: string) {
  const isDemo = !!get<{ is_demo: number }>(db, "SELECT is_demo FROM families WHERE id = ?", familyId)?.is_demo;
  return all<{ id: string; nickname: string; age: number }>(db, "SELECT id, nickname, age FROM children WHERE family_id = ? AND deleting_at IS NULL ORDER BY created_at, id", familyId).map((c) => ({
    ...c,
    isDemo,
    consents: Object.fromEntries(
      all<{ purpose: string; granted: number; version: number }>(db, "SELECT purpose, granted, version FROM consents WHERE child_id = ?", c.id).map((r) => [r.purpose, { granted: r.granted === 1, version: r.version }]),
    ),
  }));
}

/** Đổi đồng ý: tăng version, tăng access_epoch của trẻ (vô hiệu mọi phiên/lượt đang chạy). */
export function setConsent(db: Db, p: Principal, childId: string, purpose: Purpose, granted: boolean) {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh được đổi đồng ý");
  assertChildInFamily(db, p.familyId, childId);
  tx(db, () => {
    assertSessionLive(db, p); // N-02: kiểm lại phiên phụ huynh ngay trong giao dịch ghi
    run(db, "UPDATE consents SET granted = ?, version = version + 1, updated_at = ?, updated_by = ? WHERE child_id = ? AND purpose = ?", granted ? 1 : 0, now(), p.sessionId, childId, purpose);
    run(db, "UPDATE children SET access_epoch = access_epoch + 1 WHERE id = ?", childId);
    // R6-01: mỗi lần cấp learning_profile sinh grant mới; thu hồi đóng grant và tăng thế hệ trong CÙNG giao dịch.
    if (purpose === "learning_profile") { if (granted) openLearningGrant(db, p.familyId, childId); else closeLearningGrant(db, p.familyId, childId, "revoked"); }
    // docs/28: thu hồi nhật ký thì xóa ngay, trong cùng giao dịch, cho mọi đường đổi đồng ý.
    if (purpose === "growth_journal" && !granted) purgeJournal(db, { childId, familyId: p.familyId });
    if (purpose === "photo" && !granted) purgeTaskPhotos(p.familyId, childId);
    if (purpose === "guidance" && !granted) run(db, "DELETE FROM lac_study_time WHERE family_id = ? AND child_id = ?", p.familyId, childId);
    // docs/33: tắt "Lạc nhớ khi chơi" là quên hết, cùng giao dịch.
    if (purpose === "companion" && !granted) purgeCompanion(db, { childId, familyId: p.familyId });
    // BL-02: mọi đường đổi đồng ý đều hủy job của mục đích bị thu hồi, không chỉ đường có sổ cái.
    if (!granted) run(db, "UPDATE purpose_jobs SET status = 'cancelled', updated_at = ? WHERE child_id = ? AND purpose = ? AND status IN ('queued','running')", now(), childId, purpose);
  });
}

export function issueChildSession(db: Db, p: Principal, childId: string, o: { ttlMinutes?: number; purposes?: unknown }) {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh được cấp phiên trẻ");
  assertChildInFamily(db, p.familyId, childId);
  const ttl = o.ttlMinutes ?? CHILD_TTL_DEFAULT_MIN;
  if (!Number.isInteger(ttl) || ttl < 1 || ttl > CHILD_TTL_MAX_MIN) throw errors.badRequest("invalid_field", "ttlMinutes ngoài giới hạn");
  const granted = all<{ purpose: string }>(db, "SELECT purpose FROM consents WHERE child_id = ? AND granted = 1", childId).map((r) => r.purpose as Purpose);
  let purposes: Purpose[] = granted;
  if (o.purposes !== undefined) {
    if (!Array.isArray(o.purposes) || !o.purposes.every(isPurpose)) throw errors.badRequest("invalid_field", "purposes không hợp lệ");
    for (const x of o.purposes) if (!granted.includes(x)) throw errors.forbidden("consent_missing", `Chưa có đồng ý cho ${x}`);
    purposes = [...new Set(o.purposes)];
  }
  const stale = new Set(staleConsents(db, childId)); // đồng ý AI của nhà cung cấp cũ không vào phiên
  purposes = purposes.filter((x) => !stale.has(x));
  return tx(db, () => {
    assertSessionLive(db, p); // N-02
    const c = get<{ access_epoch: number; deleting_at: number | null }>(db, "SELECT access_epoch, deleting_at FROM children WHERE id = ?", childId);
    if (!c || c.deleting_at !== null) throw errors.notFound("Không tìm thấy hồ sơ trẻ");
    const epoch = c.access_epoch;
    const id = randomUUID(), t = now(), exp = t + ttl * 60_000;
    run(db, "INSERT INTO child_sessions (id, child_id, family_id, created_by, purposes, access_epoch, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", id, childId, p.familyId, p.sessionId, JSON.stringify(purposes), epoch, t, exp);
    return { sessionId: id, expiresAt: exp, purposes, childId };
  });
}

/** Thu hồi mọi phiên trẻ: đánh dấu thu hồi và tăng access_epoch để chặn lượt đang chạy. */
export function revokeChildSessions(db: Db, familyId: string, childId: string, reason: string, actor?: Principal): number {
  assertChildInFamily(db, familyId, childId);
  return tx(db, () => {
    if (actor) assertSessionLive(db, actor); // R3-03: thao tác ghi của phụ huynh kiểm lại phiên trong giao dịch
    const n = run(db, "UPDATE child_sessions SET revoked_at = ?, revoked_reason = ? WHERE child_id = ? AND revoked_at IS NULL", now(), reason, childId).changes;
    run(db, "UPDATE children SET access_epoch = access_epoch + 1 WHERE id = ?", childId);
    return n;
  });
}

export type AgeBand = "8–9" | "10–12";
export const ageBandOf = (age: number): AgeBand => (age <= 9 ? "8–9" : "10–12");
const BANDS: Record<string, AgeBand> = { "8–9": "8–9", "8-9": "8–9", "10–12": "10–12", "10-12": "10–12" };

export function getChildProfile(db: Db, familyId: string, childId: string): { id: string; nickname: string; ageBand: AgeBand } {
  const c = get<{ id: string; nickname: string; age: number }>(db, "SELECT id, nickname, age FROM children WHERE id = ? AND family_id = ? AND deleting_at IS NULL", childId, familyId);
  if (!c) throw errors.notFound("Không tìm thấy hồ sơ trẻ");
  return { id: c.id, nickname: c.nickname, ageBand: ageBandOf(c.age) };
}

/** Phụ huynh cùng nhà sửa biệt danh / nhóm tuổi. Đổi nhóm tuổi chỉ đổi tuổi khi tuổi hiện tại chưa nằm trong nhóm mới. */
export function updateChild(db: Db, p: Principal, childId: string, o: { nickname?: unknown; ageBand?: unknown }) {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh sửa hồ sơ trẻ");
  assertChildInFamily(db, p.familyId, childId);
  if (o.nickname === undefined && o.ageBand === undefined) throw errors.badRequest("empty_update", "Không có gì để sửa");
  return tx(db, () => {
    assertSessionLive(db, p); // N-02
    const cur = get<{ nickname: string; age: number }>(db, "SELECT nickname, age FROM children WHERE id = ? AND family_id = ?", childId, p.familyId)!;
    let nickname = cur.nickname, age = cur.age;
    if (o.nickname !== undefined) {
      const n = typeof o.nickname === "string" ? o.nickname.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim() : "";
      if (n.length < 1 || n.length > 30) throw errors.unprocessable("invalid_field", "nickname cần 1–30 ký tự");
      nickname = n;
    }
    if (o.ageBand !== undefined) {
      const band = typeof o.ageBand === "string" ? BANDS[o.ageBand] : undefined;
      if (!band) throw errors.unprocessable("invalid_field", "ageBand phải là 8–9 hoặc 10–12");
      if (ageBandOf(age) !== band) age = band === "8–9" ? 9 : 10;
    }
    run(db, "UPDATE children SET nickname = ?, age = ? WHERE id = ? AND family_id = ?", nickname, age, childId, p.familyId);
    return { id: childId, nickname, age, ageBand: ageBandOf(age) };
  });
}
