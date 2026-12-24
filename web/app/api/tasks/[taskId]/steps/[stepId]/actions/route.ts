import { getDb } from "../../../../../../../server/db/index.ts";
import { errors, int, json, readJson, route, str } from "../../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../../server/auth/principal.ts";
import { performAction, STEP_ACTIONS, isApiAction } from "../../../../../../../server/tasks/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ taskId: string; stepId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["parent", "child"] }, db);
  const b = await readJson(req);
  const allowed = new Set(["action", "expected_version", "client_action_id"]);
  if (Object.keys(b).some((k) => !allowed.has(k))) throw errors.badRequest("unknown_field", "Có trường không được chấp nhận");
  const action = b.action;
  if (!isApiAction(action) || !STEP_ACTIONS.has(action)) throw errors.badRequest("invalid_action", "action phải là mark_step_done, undo_step hoặc ask_hint");
  const { taskId, stepId } = await ctx.params;
  const out = performAction(db, p, taskId, { action, stepId, expectedVersion: int(b, "expected_version", 0, 1_000_000), clientActionId: str(b, "client_action_id", { max: 100 }) });
  return json(out.task);
});
