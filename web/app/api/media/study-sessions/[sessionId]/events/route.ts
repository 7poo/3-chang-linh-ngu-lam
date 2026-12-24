import { getDb } from "../../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { appendEvent, listEvents } from "../../../../../../server/media/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ sessionId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const { sessionId } = await ctx.params;
  const b = await readJson(req);
  return json(appendEvent(db, p, sessionId, { type: b.type, problemVersion: b.problem_version, detail: b.detail, answer: b.answer, stepKey: b.step_key, idempotencyKey: req.headers.get("idempotency-key") }), { status: 201 });
});

export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const { sessionId } = await ctx.params;
  return json({ events: listEvents(db, p, sessionId) });
});
