import { getDb } from "../../../../../server/db/index.ts";
import { json, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { yearSummary } from "../../../../../server/journal/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const q = new URL(req.url).searchParams;
  return json(yearSummary(db, p, (await ctx.params).childId, q.get("year"), q.get("aspect") ?? undefined));
});
