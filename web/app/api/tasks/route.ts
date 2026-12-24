import { getDb } from "../../../server/db/index.ts";
import { errors, json, readJson, route, str } from "../../../server/http.ts";
import { requirePrincipal } from "../../../server/auth/principal.ts";
import { createTask, listTasks } from "../../../server/tasks/service.ts";
import { stepLabels, taskCategory } from "../../../server/tasks/input.ts";

export const dynamic = "force-dynamic";

export const GET = route((req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: ["parent", "child"] }, db);
  const q = new URL(req.url).searchParams;
  const date = q.get("date") ?? undefined, from = q.get("from") ?? undefined, to = q.get("to") ?? undefined;
  const tasks = listTasks(db, p, { date, from, to, childId: p.role === "parent" ? q.get("child_id") ?? undefined : undefined });
  return json(from !== undefined || to !== undefined ? { from, to, tasks } : { date, tasks });
});

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const b = await readJson(req);
  const kind = b.kind; // bỏ trống: suy từ category, mặc định "hoc"
  if (kind !== undefined && kind !== "hoc" && kind !== "cap") throw errors.badRequest("invalid_field", "kind không hợp lệ");
  const out = createTask(db, p, req.headers.get("idempotency-key") ?? "", {
    childId: str(b, "child_id", { max: 100 }), title: str(b, "title", { max: 120 }), kind, dueDate: str(b, "due_date", { max: 10 }),
    steps: stepLabels(b.steps), assign: b.assign === true, category: taskCategory(b.category),
    ...(b.subject === undefined || b.subject === null ? {} : { subject: str(b, "subject", { max: 30 }) }),
  });
  return json(out.task, { status: out.replayed ? 200 : out.status });
});
