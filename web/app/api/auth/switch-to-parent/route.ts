import { getDb, run } from "../../../../server/db/index.ts";
import { json, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { clearSessionCookie } from "../../../../server/auth/crypto.ts";
import { now } from "../../../../server/clock.ts";

export const dynamic = "force-dynamic";

// Chuyển về phụ huynh: kết thúc phiên trẻ, xóa cookie. Phụ huynh phải đăng nhập lại bằng PIN.
export const POST = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child" }, db);
  run(db, "UPDATE child_sessions SET revoked_at = ?, revoked_reason = 'switch_to_parent' WHERE id = ? AND revoked_at IS NULL", now(), p.sessionId);
  return json({ ok: true, next: "parent_login_required" }, { cookies: [clearSessionCookie()] });
});
