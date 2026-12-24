import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route, str } from "../../../../server/http.ts";
import { authenticateParent, createParentSession } from "../../../../server/auth/service.ts";
import { sessionCookie, signToken } from "../../../../server/auth/crypto.ts";
import { now } from "../../../../server/clock.ts";

export const dynamic = "force-dynamic";

export const POST = route(async (req) => {
  const b = await readJson(req);
  const login = str(b, "login", { min: 1, max: 40 });
  const pin = str(b, "pin", { min: 1, max: 32 });
  const db = getDb();
  const { familyId, parentId } = await authenticateParent(db, login, pin);
  const s = createParentSession(db, familyId, parentId);
  const cookie = sessionCookie(signToken({ r: "parent", sid: s.sessionId, exp: s.expiresAt }), (s.expiresAt - now()) / 1000);
  return json({ familyId, role: "parent", expiresAt: s.expiresAt }, { cookies: [cookie] });
});
