import { getDb } from "../../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { issueChildSession, revokeChildSessions, revokeParentSession } from "../../../../../../server/auth/service.ts";
import { sessionCookie, signToken } from "../../../../../../server/auth/crypto.ts";
import { now } from "../../../../../../server/clock.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

// Cấp phiên trẻ giới hạn (TTL, purposes ⊆ đồng ý hiện có). Thiết bị chuyển sang trẻ nên phiên phụ huynh bị thu hồi:
// quay lại phụ huynh phải xác thực lại bằng PIN.
export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  const b = await readJson(req);
  const s = issueChildSession(db, p, childId, { ttlMinutes: typeof b.ttlMinutes === "number" ? b.ttlMinutes : undefined, purposes: b.purposes });
  revokeParentSession(db, p.sessionId);
  const cookie = sessionCookie(signToken({ r: "child", sid: s.sessionId, exp: s.expiresAt }), (s.expiresAt - now()) / 1000);
  return json({ childId, role: "child", purposes: s.purposes, expiresAt: s.expiresAt }, { status: 201, cookies: [cookie] });
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  return json({ revoked: revokeChildSessions(db, p.familyId, childId, "parent_revoked", p) });
});
