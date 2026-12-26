// Tài khoản riêng của bé: tên đăng nhập + PIN ngắn, đăng nhập trên thiết bị của bé (cookie riêng), độc lập với phiên phụ huynh.
// Quyền vẫn do máy chủ suy ra: đường này chỉ cấp phiên role=child cho đúng trẻ của tài khoản; không bao giờ cấp phiên phụ huynh.
import { randomInt, randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import { hashPin, verifyPin } from "./crypto.ts";
import { assertSessionLive } from "./guard.ts";
import { assertChildInFamily, CHILD_TTL_DEFAULT_MIN, CHILD_TTL_MAX_MIN, revokeChildSessions } from "./service.ts";
import { type Principal, type Purpose, livePurposes } from "./principal.ts";

export const LOGIN_RE = /^[a-z0-9][a-z0-9._-]{2,29}$/;
export const PIN_RE = /^\d{4,6}$/;
const MAX_FAILS = 5;
const LOCK_MS = 5 * 60_000;
export const IP_FAILS = 10;
export const IP_WINDOW_MS = 10 * 60_000;
const DUMMY = "scrypt$16384$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";

const BAD_MARK = Symbol("bad");
const LOCKED_MARK = Symbol("locked");
const BAD = () => errors.unauthenticated("bad_credentials", "Sai tên đăng nhập hoặc PIN");

/** PIN quá dễ đoán: toàn một chữ số, hoặc dãy tăng/giảm liên tiếp (1234, 4321). */
export function weakPin(pin: string): boolean {
  if (/^(\d)\1+$/.test(pin)) return true;
  const d = [...pin].map(Number);
  return d.every((x, i) => i === 0 || x - d[i - 1] === 1) || d.every((x, i) => i === 0 || d[i - 1] - x === 1);
}
const randomPin = (): string => { for (;;) { const p = String(randomInt(0, 1_000_000)).padStart(6, "0"); if (!weakPin(p)) return p; } };

function audit(db: Db, familyId: string, childId: string, action: string, actor: string): void {
  run(db, "INSERT INTO consent_audit (family_id, child_id, action, ref, actor, created_at) VALUES (?, ?, ?, NULL, ?, ?)", familyId, childId, action, actor, now());
}
const needParent = (p: Principal) => { if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh quản lý tài khoản của bé"); };

function suggestLogin(db: Db): string {
  for (let i = 0; i < 50; i++) {
    const l = `be-${randomInt(1000, 10000)}`;
    if (!loginTaken(db, l)) return l;
  }
  return `be-${randomUUID().slice(0, 8)}`;
}
const loginTaken = (db: Db, l: string): boolean =>
  !!get(db, "SELECT 1 AS x FROM child_accounts WHERE login = ?", l) || !!get(db, "SELECT 1 AS x FROM parents WHERE login = ?", l);

function ttlOf(v: unknown): number {
  const ttl = v ?? CHILD_TTL_DEFAULT_MIN;
  if (typeof ttl !== "number" || !Number.isInteger(ttl) || ttl < 1 || ttl > CHILD_TTL_MAX_MIN) throw errors.badRequest("invalid_field", "sessionMinutes ngoài giới hạn");
  return ttl;
}
function pinOf(v: unknown): string {
  if (v === undefined || v === null || v === "") return randomPin();
  if (typeof v !== "string" || !PIN_RE.test(v)) throw errors.unprocessable("invalid_pin", "PIN của bé gồm 4–6 chữ số");
  if (weakPin(v)) throw errors.unprocessable("weak_pin", "PIN quá dễ đoán (như 1234 hoặc 1111). Hãy chọn PIN khác hoặc để Lạc tạo giúp.");
  return v;
}

/** Tạo tài khoản cho bé. PIN (và tên đăng nhập gợi ý) chỉ trả đúng một lần ở đây. */
export async function createChildAccount(db: Db, p: Principal, childId: string, o: { login?: unknown; pin?: unknown; sessionMinutes?: unknown }) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  let login: string;
  if (o.login === undefined || o.login === null || o.login === "") login = suggestLogin(db);
  else {
    login = typeof o.login === "string" ? o.login.trim().toLowerCase() : "";
    if (!LOGIN_RE.test(login)) throw errors.unprocessable("invalid_login", "Tên đăng nhập 3–30 ký tự: chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang. Đừng dùng tên thật của bé.");
  }
  const pin = pinOf(o.pin), minutes = ttlOf(o.sessionMinutes);
  const pinHash = await hashPin(pin);
  tx(db, () => {
    assertSessionLive(db, p);
    if (get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ?", childId)) throw errors.conflict("account_exists", "Bé đã có tài khoản. Hãy đặt lại PIN nếu cần.");
    if (loginTaken(db, login)) throw errors.conflict("login_taken", "Tên đăng nhập này đã có người dùng. Hãy chọn tên khác.");
    const t = now();
    run(db, "INSERT INTO child_accounts (child_id, family_id, login, pin_hash, session_minutes, created_at, pin_changed_at) VALUES (?, ?, ?, ?, ?, ?, ?)", childId, p.familyId, login, pinHash, minutes, t, t);
    audit(db, p.familyId, childId, "child_account_created", p.sessionId);
  });
  return { childId, login, pin, sessionMinutes: minutes };
}

/** Đặt lại PIN: PIN mới hiện một lần, mọi phiên đang mở của bé bị cắt, mở khóa đếm sai. */
export async function resetChildPin(db: Db, p: Principal, childId: string, o: { pin?: unknown }) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  const pin = pinOf(o.pin);
  const pinHash = await hashPin(pin);
  const login = tx(db, () => {
    assertSessionLive(db, p);
    const a = get<{ login: string }>(db, "SELECT login FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId);
    if (!a) throw errors.notFound("Bé chưa có tài khoản");
    run(db, "UPDATE child_accounts SET pin_hash = ?, failed_attempts = 0, locked_until = 0, pin_changed_at = ? WHERE child_id = ?", pinHash, now(), childId);
    revokeChildSessions(db, p.familyId, childId, "pin_reset", p);
    audit(db, p.familyId, childId, "child_pin_reset", p.sessionId);
    return a.login;
  });
  return { childId, login, pin };
}

/** Tạm khóa/bật lại và đổi thời lượng phiên. Tạm khóa cắt phiên đang mở ngay. */
export function updateChildAccount(db: Db, p: Principal, childId: string, o: { disabled?: unknown; sessionMinutes?: unknown }) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  if (o.disabled === undefined && o.sessionMinutes === undefined) throw errors.badRequest("empty_update", "Không có gì để sửa");
  if (o.disabled !== undefined && typeof o.disabled !== "boolean") throw errors.badRequest("invalid_field", "disabled phải là true/false");
  const minutes = o.sessionMinutes === undefined ? undefined : ttlOf(o.sessionMinutes);
  tx(db, () => {
    assertSessionLive(db, p);
    if (!get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId)) throw errors.notFound("Bé chưa có tài khoản");
    if (minutes !== undefined) run(db, "UPDATE child_accounts SET session_minutes = ? WHERE child_id = ?", minutes, childId);
    if (o.disabled !== undefined) {
      run(db, "UPDATE child_accounts SET disabled = ?, failed_attempts = 0, locked_until = 0 WHERE child_id = ?", o.disabled ? 1 : 0, childId);
      if (o.disabled) revokeChildSessions(db, p.familyId, childId, "account_disabled", p);
      audit(db, p.familyId, childId, o.disabled ? "child_account_disabled" : "child_account_enabled", p.sessionId);
    }
  });
  return childAccountStatus(db, p, childId);
}

export function deleteChildAccount(db: Db, p: Principal, childId: string) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  return tx(db, () => {
    assertSessionLive(db, p);
    if (!get(db, "SELECT 1 AS x FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId)) throw errors.notFound("Bé chưa có tài khoản");
    revokeChildSessions(db, p.familyId, childId, "account_deleted", p);
    run(db, "DELETE FROM child_accounts WHERE child_id = ?", childId);
    audit(db, p.familyId, childId, "child_account_deleted", p.sessionId);
    return { deleted: true };
  });
}

/** Trạng thái cho phụ huynh: có tài khoản chưa, tên đăng nhập (không có PIN), tạm khóa, máy đang đăng nhập. */
export function childAccountStatus(db: Db, p: Principal, childId: string) {
  needParent(p);
  assertChildInFamily(db, p.familyId, childId);
  const a = get<{ login: string; disabled: number; session_minutes: number; locked_until: number; created_at: number; pin_changed_at: number }>(
    db, "SELECT login, disabled, session_minutes, locked_until, created_at, pin_changed_at FROM child_accounts WHERE child_id = ? AND family_id = ?", childId, p.familyId);
  if (!a) return { childId, exists: false as const };
  const t = now();
  const devices = all<{ created_at: number; expires_at: number }>(db,
    "SELECT s.created_at, s.expires_at FROM child_sessions s JOIN children c ON c.id = s.child_id WHERE s.child_id = ? AND s.via_account = 1 AND s.revoked_at IS NULL AND s.expires_at > ? AND s.access_epoch = c.access_epoch ORDER BY s.created_at", childId, t)
    .map((r) => ({ signedInAt: r.created_at, expiresAt: r.expires_at }));
  return { childId, exists: true as const, login: a.login, disabled: a.disabled === 1, sessionMinutes: a.session_minutes, locked: a.locked_until > t, createdAt: a.created_at, pinChangedAt: a.pin_changed_at, devices };
}

const ipFails = (db: Db, ip: string, since: number) => get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM child_login_attempts WHERE key = ? AND at > ?", `ip:${ip}`, since)!.n;

/**
 * Con nhập lại mã của chính mình (mở trang nhật ký cũ). Cùng bộ đếm và khóa với đăng nhập: giữ chỗ một lượt TRƯỚC khi băm,
 * sai 5 lần thì khóa 5 phút (cả đăng nhập). Sai trả 403 chứ không 401: phiên đang mở vẫn còn.
 */
export async function checkChildPin(db: Db, childId: string, pin: string): Promise<void> {
  const LOCKED = () => new HttpError(429, "login_locked", "Nhập sai nhiều lần rồi. Con chờ vài phút rồi thử lại nhé.");
  const read = () => get<{ pin_hash: string; disabled: number; locked_until: number; failed_attempts: number }>(db, "SELECT pin_hash, disabled, locked_until, failed_attempts FROM child_accounts WHERE child_id = ?", childId);
  const a = tx(db, () => {
    const cur = read();
    if (!cur || cur.disabled === 1) throw new HttpError(409, "no_child_pin", "Con chưa có mã riêng. Nhờ ba mẹ tạo tài khoản cho con nhé.");
    if (cur.locked_until > now()) throw LOCKED();
    if (cur.failed_attempts >= MAX_FAILS) {
      run(db, "UPDATE child_accounts SET locked_until = ?, failed_attempts = 0 WHERE child_id = ?", now() + LOCK_MS, childId);
      return LOCKED_MARK;
    }
    run(db, "UPDATE child_accounts SET failed_attempts = failed_attempts + 1 WHERE child_id = ?", childId);
    return { ...cur, failed_attempts: cur.failed_attempts + 1 };
  });
  if (a === LOCKED_MARK) throw LOCKED();
  const ok = await verifyPin(pin, a.pin_hash);
  const result = tx(db, () => {
    const cur = read();
    if (!cur || cur.disabled === 1 || cur.pin_hash !== a.pin_hash) return "bad";
    if (cur.locked_until > now()) return "locked";
    if (ok) { run(db, "UPDATE child_accounts SET failed_attempts = MAX(0, failed_attempts - ?) WHERE child_id = ?", a.failed_attempts, childId); return "ok"; }
    run(db, "UPDATE child_accounts SET locked_until = CASE WHEN failed_attempts >= ? THEN ? ELSE locked_until END, failed_attempts = CASE WHEN failed_attempts >= ? THEN 0 ELSE failed_attempts END WHERE child_id = ?", MAX_FAILS, now() + LOCK_MS, MAX_FAILS, childId);
    return "bad";
  });
  if (result === "locked") throw LOCKED();
  if (result !== "ok") throw errors.forbidden("bad_pin", "Mã chưa đúng. Con thử lại nhé.");
}

/**
 * Máy của bé đăng nhập. Sai (tên lạ, PIN sai, tài khoản tạm khóa/đã tắt, trẻ đang xóa) đều trả cùng 401 bad_credentials, trừ khóa tốc độ (429 login_locked).
 * Khóa theo IP (10 lần sai/10 phút) và theo tài khoản (5 lần sai thì khóa 5 phút); đang khóa thì kể cả PIN đúng cũng bị từ chối.
 */
export async function authenticateChild(db: Db, loginRaw: string, pin: string, o: { ip: string; cookiePrincipal?: Principal | null }) {
  const t0 = now(), since = t0 - IP_WINDOW_MS;
  if (ipFails(db, o.ip, since) >= IP_FAILS) throw new HttpError(429, "login_locked", "Nhập sai nhiều lần rồi. Con chờ vài phút rồi thử lại, hoặc nhờ ba mẹ giúp nhé.");
  // Máy đang đăng nhập tài khoản ba mẹ: không đè phiên ba mẹ bằng phiên của bé.
  if (o.cookiePrincipal?.role === "parent") throw new HttpError(409, "device_has_parent", "Máy này đang đăng nhập tài khoản ba mẹ. Con hãy dùng máy của con, hoặc ba mẹ đăng xuất trước.");
  const login = loginRaw.trim().toLowerCase();
  const LOCKED = () => new HttpError(429, "login_locked", "Nhập sai nhiều lần rồi. Con chờ vài phút rồi thử lại, hoặc nhờ ba mẹ giúp nhé.");
  type Acc = { child_id: string; family_id: string; pin_hash: string; disabled: number; session_minutes: number; locked_until: number; failed_attempts: number };
  const readAcc = () => get<Acc>(db, "SELECT child_id, family_id, pin_hash, disabled, session_minutes, locked_until, failed_attempts FROM child_accounts WHERE login = ?", login);
  // Bước 1 (giao dịch ghi, TRƯỚC khi băm): kiểm khóa và giữ chỗ một lượt thử. Số lượt đang chạy + đã sai không bao giờ vượt MAX_FAILS,
  // nên yêu cầu đồng thời không thể dò quá giới hạn trong lúc chờ băm PIN.
  const pre = tx(db, () => {
    const cur = readAcc();
    if (!cur) return undefined;
    if (cur.locked_until > now()) throw LOCKED();
    if (cur.disabled === 1) return cur;
    if (cur.failed_attempts >= MAX_FAILS) {
      run(db, "UPDATE child_accounts SET locked_until = ?, failed_attempts = 0 WHERE child_id = ?", now() + LOCK_MS, cur.child_id);
      return LOCKED_MARK;
    }
    run(db, "UPDATE child_accounts SET failed_attempts = failed_attempts + 1 WHERE child_id = ?", cur.child_id);
    return { ...cur, failed_attempts: cur.failed_attempts + 1 };
  });
  if (pre === LOCKED_MARK) throw LOCKED();
  const a = pre;
  const reserved = !!a && a.disabled === 0;
  const ok = await verifyPin(pin, a?.pin_hash ?? DUMMY);
  // Bước 2 (giao dịch ghi, SAU khi băm): kiểm lại khóa/trạng thái hiện hành rồi mới ghi sai hoặc cấp phiên.
  const res = tx(db, () => {
    const t = now();
    const cur = a ? readAcc() : undefined;
    const kid = cur ? get<{ access_epoch: number; deleting_at: number | null }>(db, "SELECT access_epoch, deleting_at FROM children WHERE id = ?", cur.child_id) : undefined;
    const valid = !!a && !!cur && cur.child_id === a.child_id && cur.pin_hash === a.pin_hash && cur.disabled === 0 && !!kid && kid.deleting_at === null;
    if (cur && cur.locked_until > t) throw LOCKED(); // bị khóa trong lúc băm: kể cả PIN đúng cũng từ chối
    if (!ok || !valid || !a || !cur || !kid) {
      run(db, "INSERT INTO child_login_attempts (key, at) VALUES (?, ?)", `ip:${o.ip}`, t);
      run(db, "DELETE FROM child_login_attempts WHERE at <= ?", t - 2 * IP_WINDOW_MS);
      if (cur && reserved && a && cur.pin_hash === a.pin_hash) {
        if (ok) run(db, "UPDATE child_accounts SET failed_attempts = MAX(0, failed_attempts - 1) WHERE child_id = ?", cur.child_id); // PIN đúng nhưng tài khoản tắt/xóa: trả lại lượt giữ chỗ
        else run(db, "UPDATE child_accounts SET locked_until = CASE WHEN failed_attempts >= ? THEN ? ELSE locked_until END, failed_attempts = CASE WHEN failed_attempts >= ? THEN 0 ELSE failed_attempts END WHERE child_id = ?", MAX_FAILS, t + LOCK_MS, MAX_FAILS, cur.child_id);
      }
      // Phải commit bộ đếm trước khi báo lỗi, nên trả dấu hiệu thay vì ném trong giao dịch.
      return BAD_MARK;
    }
    const c = kid;
    // Thành công: chỉ trả lại lượt của chính mình và các lần sai trước đó của nó.
    run(db, "UPDATE child_accounts SET failed_attempts = MAX(0, failed_attempts - ?) WHERE child_id = ?", a.failed_attempts, a.child_id);
    const purposes = livePurposes(db, a.child_id);
    // Mỗi bé một máy đang đăng nhập: đăng nhập lại thay máy cũ.
    run(db, "UPDATE child_sessions SET revoked_at = ?, revoked_reason = 'relogin' WHERE child_id = ? AND via_account = 1 AND revoked_at IS NULL", t, a.child_id);
    const sid = randomUUID(), exp = t + a.session_minutes * 60_000;
    run(db, "INSERT INTO child_sessions (id, child_id, family_id, created_by, purposes, access_epoch, created_at, expires_at, via_account) VALUES (?, ?, ?, 'child-account', ?, ?, ?, ?, 1)",
      sid, a.child_id, a.family_id, JSON.stringify(purposes), c.access_epoch, t, exp);
    audit(db, a.family_id, a.child_id, "child_login", "child-account");
    return { sessionId: sid, expiresAt: exp, purposes, childId: a.child_id };
  });
  if (res === BAD_MARK) throw BAD();
  return res;
}
