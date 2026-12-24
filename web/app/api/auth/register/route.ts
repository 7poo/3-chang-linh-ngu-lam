import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route, str } from "../../../../server/http.ts";
import { createParentSession, registerFamily } from "../../../../server/auth/service.ts";
import { now } from "../../../../server/clock.ts";
import { sessionCookie, signToken } from "../../../../server/auth/crypto.ts";

export const dynamic = "force-dynamic";

export const POST = route(async (req) => {
  const b = await readJson(req);
  const login = str(b, "login", { min: 3, max: 40, pattern: /^[a-zA-Z0-9._-]+$/ });
  const pin = str(b, "pin", { min: 6, max: 12, pattern: /^\d+$/ });
  const familyName = str(b, "familyName", { min: 1, max: 60 });
  const db = getDb();
  const { familyId, parentId } = await registerFamily(db, { login, pin, familyName });
  const s = createParentSession(db, familyId, parentId);
  const cookie = sessionCookie(signToken({ r: "parent", sid: s.sessionId, exp: s.expiresAt }), (s.expiresAt - now()) / 1000);
  return json({ familyId, role: "parent", expiresAt: s.expiresAt }, { status: 201, cookies: [cookie] });
});
