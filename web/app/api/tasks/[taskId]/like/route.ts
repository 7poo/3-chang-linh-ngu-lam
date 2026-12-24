import { getDb } from "../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { setLiked } from "../../../../../server/journal/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ taskId: string }> };

export const PUT = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db);
  const { taskId } = await ctx.params;
  return json(setLiked(db, p, taskId, (await readJson(req)).liked));
});
