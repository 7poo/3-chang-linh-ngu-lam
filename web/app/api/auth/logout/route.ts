import { getDb } from "../../../../server/db/index.ts";
import { json, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { revokeParentSession } from "../../../../server/auth/service.ts";
import { clearSessionCookie } from "../../../../server/auth/crypto.ts";
import { run } from "../../../../server/db/index.ts";
import { now } from "../../../../server/clock.ts";

export const dynamic = "force-dynamic";

export const POST = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["parent", "child"] }, db);
  if (p.role === "parent") revokeParentSession(db, p.sessionId);
  else run(db, "UPDATE child_sessions SET revoked_at = ?, revoked_reason = 'logout' WHERE id = ? AND revoked_at IS NULL", now(), p.sessionId);
  return json({ ok: true }, { cookies: [clearSessionCookie()] });
});
