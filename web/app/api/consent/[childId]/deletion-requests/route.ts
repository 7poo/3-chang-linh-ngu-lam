import { getDb } from "../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { createDeletionRequest, processDeletion } from "../../../../../server/consent/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  const b = await readJson(req);
  const created = createDeletionRequest(db, p, childId, { scope: b.scope, idempotencyKey: req.headers.get("idempotency-key") });
  const r = created.status === "pending" || created.status === "partial" ? await processDeletion(db, created.id) : created;
  return json(r, { status: 202 });
});
