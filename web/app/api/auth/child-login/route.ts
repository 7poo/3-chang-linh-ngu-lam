import { getDb } from "../../../../server/db/index.ts";
import { HttpError, json, readJson, route, str } from "../../../../server/http.ts";
import { EXPECT_HEADER, requirePrincipal, type Principal } from "../../../../server/auth/principal.ts";
import { authenticateChild } from "../../../../server/auth/child-account.ts";
import { sessionCookie, signToken } from "../../../../server/auth/crypto.ts";
import { now } from "../../../../server/clock.ts";

export const dynamic = "force-dynamic";

const NO_SESSION = new Set(["unauthenticated", "invalid_session", "session_expired", "session_revoked"]);

/** Khóa tốc độ theo máy gọi. Chỉ đáng tin khi sau proxy tin cậy; thiếu header thì mọi yêu cầu chung một khóa (chặt hơn, không lỏng hơn). */
const clientIp = (req: Request) => (req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown").split(",")[0].trim().slice(0, 64) || "unknown";

// Máy của bé đăng nhập bằng tài khoản của bé. Không cấp vai phụ huynh; cookie là của máy này, không đụng phiên phụ huynh ở máy khác.
export const POST = route(async (req) => {
  const b = await readJson(req, 1024);
  const login = str(b, "login", { min: 1, max: 40 });
  const pin = str(b, "pin", { min: 1, max: 32 });
  const db = getDb();
  let cookiePrincipal: Principal | null = null;
  try { cookiePrincipal = requirePrincipal(req, { role: ["parent", "child"] }, db); } catch (e) {
    const code = e instanceof HttpError ? e.code : "";
    if (code === "session_changed") {
      // Tab này giữ danh tính cũ nhưng cookie chung đang có phiên khác còn sống: xác định phiên thật (bỏ so khớp danh tính tab) để vẫn chặn đè phiên phụ huynh.
      const h = new Headers(req.headers);
      h.delete(EXPECT_HEADER);
      cookiePrincipal = requirePrincipal(new Request(req.url, { method: req.method, headers: h }), { role: ["parent", "child"] }, db);
    } else if (!NO_SESSION.has(code)) throw e; // chỉ bỏ qua "không có/không còn phiên"; lỗi khác không được nuốt
  }
  const s = await authenticateChild(db, login, pin, { ip: clientIp(req), cookiePrincipal });
  const cookie = sessionCookie(signToken({ r: "child", sid: s.sessionId, exp: s.expiresAt }), (s.expiresAt - now()) / 1000);
  return json({ role: "child", childId: s.childId, purposes: s.purposes, expiresAt: s.expiresAt }, { status: 201, cookies: [cookie] });
});
