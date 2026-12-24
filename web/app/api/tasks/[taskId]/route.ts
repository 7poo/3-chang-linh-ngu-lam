import { getDb } from "../../../../server/db/index.ts";
import { errors, int, json, readJson, route, str } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { getTask, updateTask } from "../../../../server/tasks/service.ts";
import { stepLabels, taskCategory } from "../../../../server/tasks/input.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ taskId: string }> };

export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["parent", "child"] }, db);
  return json(getTask(db, p, (await ctx.params).taskId));
});

export const PATCH = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const b = await readJson(req);
  const allowed = new Set(["expected_version", "title", "due_date", "steps", "category"]);
  if (Object.keys(b).some((k) => !allowed.has(k))) throw errors.badRequest("unknown_field", "Có trường không được chấp nhận");
  return json(updateTask(db, p, (await ctx.params).taskId, {
    expectedVersion: int(b, "expected_version", 0, 1_000_000),
    title: b.title === undefined ? undefined : str(b, "title", { max: 120 }),
    dueDate: b.due_date === undefined ? undefined : str(b, "due_date", { max: 10 }),
    steps: stepLabels(b.steps),
    category: taskCategory(b.category),
  }));
});
