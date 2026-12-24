import { getDb } from "../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { addFeedback } from "../../../../../server/tasks/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ taskId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["parent", "child"] }, db);
  const b = await readJson(req);
  const out = addFeedback(db, p, (await ctx.params).taskId, req.headers.get("idempotency-key") ?? "", b.text);
  return json(out.task, { status: out.replayed ? 200 : out.status });
});
