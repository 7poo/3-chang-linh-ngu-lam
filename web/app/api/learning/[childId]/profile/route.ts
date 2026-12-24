import { getDb } from "../../../../../server/db/index.ts";
import { errors, json, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { buildProfile } from "../../../../../server/learning/profile.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["parent", "child"] }, db);
  const { childId } = await ctx.params;
  const domain = new URL(req.url).searchParams.get("domain");
  if (domain !== null && domain !== "math") throw errors.badRequest("invalid_field", "domain không hỗ trợ");
  return json(buildProfile(db, p, childId));
});
