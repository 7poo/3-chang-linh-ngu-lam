import { get, all, getDb, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import { now } from "../clock.ts";
import { SESSION_COOKIE, verifyToken } from "./crypto.ts";
import { companionAiConfig } from "../companion/ai/config.ts";

export type Role = "parent" | "child";
export const PURPOSES = ["guidance", "photo", "learning_profile", "growth_journal", "companion", "companion_ai", "tutor_ai"] as const;
export type Purpose = (typeof PURPOSES)[number];
export const isPurpose = (v: unknown): v is Purpose => typeof v === "string" && (PURPOSES as readonly string[]).includes(v);

/** docs/38: các mục đích có dữ liệu đi ra nhà cung cấp AI. Đồng ý của ba mẹ gắn với đúng nhà cung cấp đã nêu lúc bật. */
export const AI_PURPOSES: readonly Purpose[] = ["photo", "companion_ai", "tutor_ai"];
/** Đuôi policy_version trong sổ đồng ý khi máy chủ đang dùng một nhà cung cấp; null nếu không có ai nhận dữ liệu. */
export const providerTag = (): string | null => { const ai = companionAiConfig(); return ai ? `@${ai.provider}` : null; };

/** Đồng ý AI đang bật nhưng cấp cho nhà cung cấp khác (hoặc chưa hề nêu nhà cung cấp): chưa có hiệu lực, phải hỏi lại. */
export function staleConsents(db: Db, childId: string): Purpose[] {
  const tag = providerTag();
  if (!tag) return [];
  return AI_PURPOSES.filter((purpose) => {
    if (get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = ?", childId, purpose)?.granted !== 1) return false;
    return !get<{ policy_version: string }>(db, "SELECT policy_version FROM consent_ledger WHERE child_id = ? AND purpose = ? ORDER BY sequence DESC LIMIT 1", childId, purpose)?.policy_version.endsWith(tag);
  });
}

/** Đồng ý đang CÓ HIỆU LỰC của một bé. Mọi nơi tính quyền đi qua đây. */
export function livePurposes(db: Db, childId: string): Purpose[] {
  const stale = new Set(staleConsents(db, childId));
  return all<{ purpose: string }>(db, "SELECT purpose FROM consents WHERE child_id = ? AND granted = 1", childId).map((r) => r.purpose).filter((p): p is Purpose => isPurpose(p) && !stale.has(p));
}

export interface Principal {
  familyId: string;
  role: Role;
  childId?: string;
  sessionId: string;
  purposes: Purpose[];
  accessEpoch: number;
  expiresAt: number;
}

export const EXPECT_HEADER = "x-lac-expect";
/** Dạng chuỗi của danh tính phiên: vai trò|gia đình|trẻ|mốc hết hạn (epoch phiên). FE tạo cùng dạng trong lib/api.ts. */
export const expectString = (p: Pick<Principal, "role" | "familyId" | "childId" | "expiresAt">): string => `${p.role}|${p.familyId}|${p.childId ?? ""}|${p.expiresAt}`;

export type SessionCheck = { ok: true; principal: Principal } | { ok: false; reason: "unknown" | "expired" | "revoked" };

/** Đọc lại phiên từ DB (nguồn sự thật): hết hạn, thu hồi, access_epoch, đồng ý hiện hành. */
export function resolveSession(db: Db, role: Role, sid: string): SessionCheck {
  const t = now();
  if (role === "parent") {
    const s = get<{ family_id: string; access_epoch: number; expires_at: number; revoked_at: number | null; fam_epoch: number }>(
      db,
      "SELECT s.family_id, s.access_epoch, s.expires_at, s.revoked_at, f.access_epoch AS fam_epoch FROM parent_sessions s JOIN families f ON f.id = s.family_id WHERE s.id = ?",
      sid,
    );
    if (!s) return { ok: false, reason: "unknown" };
    if (s.revoked_at !== null || s.access_epoch !== s.fam_epoch) return { ok: false, reason: "revoked" };
    if (s.expires_at <= t) return { ok: false, reason: "expired" };
    return { ok: true, principal: { familyId: s.family_id, role, sessionId: sid, purposes: [], accessEpoch: s.access_epoch, expiresAt: s.expires_at } };
  }
  const s = get<{ child_id: string; family_id: string; purposes: string; access_epoch: number; expires_at: number; revoked_at: number | null; child_epoch: number; deleting_at: number | null }>(
    db,
    "SELECT s.child_id, s.family_id, s.purposes, s.access_epoch, s.expires_at, s.revoked_at, c.access_epoch AS child_epoch, c.deleting_at FROM child_sessions s JOIN children c ON c.id = s.child_id WHERE s.id = ?",
    sid,
  );
  if (!s) return { ok: false, reason: "unknown" };
  if (s.revoked_at !== null || s.access_epoch !== s.child_epoch || s.deleting_at !== null) return { ok: false, reason: "revoked" };
  if (s.expires_at <= t) return { ok: false, reason: "expired" };
  const live = new Set<string>(livePurposes(db, s.child_id));
  let scope: unknown = [];
  try { scope = JSON.parse(s.purposes); } catch { /* rỗng */ }
  const purposes = (Array.isArray(scope) ? scope : []).filter((p): p is Purpose => isPurpose(p) && live.has(p));
  return { ok: true, principal: { familyId: s.family_id, role, childId: s.child_id, sessionId: sid, purposes, accessEpoch: s.access_epoch, expiresAt: s.expires_at } };
}

function cookieToken(req: Request): string | null {
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === SESSION_COOKIE) return part.slice(i + 1).trim() || null;
  }
  return null;
}

/**
 * Principal chỉ suy ra từ cookie phiên đã ký + trạng thái DB.
 * Mọi scope/childId/purpose do client gửi (header, query, body) bị bỏ qua.
 * Principal của phụ huynh không mang purpose trẻ: yêu cầu purpose với vai phụ huynh bị từ chối.
 */
export function requirePrincipal(req: Request, opts: { role: Role | Role[]; purpose?: Purpose }, db: Db = getDb()): Principal {
  const token = cookieToken(req);
  if (!token) throw errors.unauthenticated();
  const p = verifyToken(token);
  if (!p) throw errors.unauthenticated("invalid_session", "Phiên không hợp lệ");
  if (p.exp <= now()) throw errors.unauthenticated("session_expired", "Phiên đã hết hạn");
  const r = resolveSession(db, p.r, p.sid);
  if (!r.ok) {
    if (r.reason === "expired") throw errors.unauthenticated("session_expired", "Phiên đã hết hạn");
    if (r.reason === "revoked") throw errors.unauthenticated("session_revoked", "Phiên đã bị thu hồi");
    throw errors.unauthenticated("invalid_session", "Phiên không hợp lệ");
  }
  // R3-01: cookie phiên dùng chung giữa các tab. Tab gửi danh tính nó tin mình đang có; không khớp principal thực (tab khác đã đổi vai trò/tài khoản/trẻ) thì 409, không trả dữ liệu.
  const expect = req.headers.get(EXPECT_HEADER);
  if (expect !== null && expect !== expectString(r.principal)) throw errors.conflict("session_changed", "Phiên đã đổi ở tab khác. Hãy tải lại để vào đúng chỗ.");
  const roles = Array.isArray(opts.role) ? opts.role : [opts.role];
  if (!roles.includes(r.principal.role)) throw errors.forbidden("forbidden_role", "Vai trò không được phép");
  if (opts.purpose && !r.principal.purposes.includes(opts.purpose)) throw errors.forbidden("purpose_denied", `Chưa có đồng ý cho mục đích ${opts.purpose}`);
  return r.principal;
}
