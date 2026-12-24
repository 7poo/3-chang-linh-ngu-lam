import { getDb } from "../../../../../../server/db/index.ts";
import { errors, json, readJson, route, str } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { disputeObservation } from "../../../../../../server/learning/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ observationId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["parent", "child"] }, db);
  const { observationId } = await ctx.params;
  const key = req.headers.get("idempotency-key");
  if (!key) throw errors.badRequest("idempotency_key_required", "Cần header Idempotency-Key");
  const b = await readJson(req);
  const r = disputeObservation(db, p, observationId, { reasonCode: str(b, "reason_code", { max: 80, pattern: /^[\w.:-]+$/ }), clientActionId: key });
  return json({ observation_id: r.observationId, status: r.status }, { status: 202 });
});
