import { getDb } from "../../../../../server/db/index.ts";
import { errors, int, json, readJson, route, str } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { isApiAction, performAction, STEP_ACTIONS } from "../../../../../server/tasks/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ taskId: string }> };

// Actor do server suy ra từ cookie phiên; body không có trường vai trò. Agent/mô hình không có đường tới route này.
export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["parent", "child"] }, db);
  const b = await readJson(req);
  const allowed = new Set(["action", "expected_version", "client_action_id", "reason", "step_id", "plan"]);
  if (Object.keys(b).some((k) => !allowed.has(k))) throw errors.badRequest("unknown_field", "Có trường không được chấp nhận");
  const action = b.action;
  if (!isApiAction(action) || STEP_ACTIONS.has(action)) throw errors.badRequest("invalid_action", "action không hợp lệ");
  const out = performAction(db, p, (await ctx.params).taskId, {
    action, expectedVersion: int(b, "expected_version", 0, 1_000_000), clientActionId: str(b, "client_action_id", { max: 100 }),
    reason: b.reason === undefined ? undefined : str(b, "reason", { max: 280 }),
    stepId: b.step_id === undefined ? undefined : str(b, "step_id", { max: 40 }),
    plan: b.plan,
  });
  return json(out.task);
});
