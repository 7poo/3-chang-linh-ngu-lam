// docs/38: "Xong rồi" trên màn Lạc báo cả việc; không đánh dấu hộ từng bước, ba mẹ vẫn xác nhận. Dữ liệu giả.
import { childCookie, fullSetup, getDb, mkReq, newChild, requirePrincipal } from "./helpers-a.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { applyAction, WHOLE_REPORT, type Task } from "../lib/tasks.ts";

const db = getDb();
const tasks = await import("../server/tasks/service.ts");
const summary = await import("../server/summary/service.ts");
let n = 0;
const key = () => `key-all-done-${++n}-0000`;
const DAY = "2026-12-22";

async function made(steps = ["Gấp áo", "Cất tủ"]) {
  const s = await fullSetup(["guidance"]);
  const par = () => s.parentCookie().then((c) => requirePrincipal(mkReq("GET", undefined, c), { role: "parent" }));
  const task = tasks.createTask(db, await par(), key(), { childId: s.childId, title: "Gấp quần áo", kind: "hoc", dueDate: DAY, steps, assign: true }).task;
  return { s, par, task };
}
const report = (p: Parameters<typeof tasks.performAction>[1], id: string, version: number, clientActionId = key()) =>
  tasks.performAction(db, p, id, { action: "child_report_all_done", expectedVersion: version, clientActionId });
const code = (status: number) => (e: unknown) => (e as { status?: number }).status === status;

test("con báo cả việc: bước giữ nguyên, nhật ký ghi đúng, ba mẹ xác nhận cuối", async () => {
  const { s, par, task } = await made();
  const kid = s.principal(), k = key();
  const done = report(kid, task.id, task.version, k).task;
  assert.equal(done.status, "child_reported_done");
  assert.deepEqual(done.steps.map((x) => x.done), [false, false]);
  assert.equal(report(kid, task.id, task.version, k).task.version, done.version, "gửi lại cùng khóa không ghi thêm");
  const events = db.prepare("SELECT actor, type, detail FROM task_events WHERE task_id = ? AND type LIKE '%done%'").all(task.id).map((e) => ({ ...e }));
  assert.deepEqual(events, [{ actor: "child", type: "child_report_done", detail: WHOLE_REPORT }]);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM task_events WHERE task_id = ? AND type = 'mark_step_done'").get(task.id)!.n, 0);
  const parent = await par();
  assert.ok(summary.buildSummary(db, parent, s.childId, summary.familyDate(Date.now())).items.some((i) => i.type === "child_report_done" && i.group === "child_reported"));
  const ok = tasks.performAction(db, parent, task.id, { action: "parent_confirm", expectedVersion: done.version, clientActionId: key() }).task;
  assert.equal(ok.status, "parent_confirmed");
});

test("phân quyền: ba mẹ không báo thay, anh chị em không chạm được, việc đã báo hay đã hủy không báo lại", async () => {
  const { s, par, task } = await made();
  const parent = await par();
  assert.throws(() => report(parent, task.id, task.version), code(403));
  const other = await newChild(await s.parentCookie(), ["guidance"]);
  const sibling = requirePrincipal(mkReq("GET", undefined, await childCookie(await s.parentCookie(), other)), { role: "child" });
  assert.throws(() => report(sibling, task.id, task.version), code(404));
  const two = await made([]);
  const kid = two.s.principal();
  const done = report(kid, two.task.id, two.task.version).task;
  assert.throws(() => report(kid, two.task.id, done.version), code(409));
  assert.throws(() => tasks.performAction(db, kid, two.task.id, { action: "parent_confirm", expectedVersion: done.version, clientActionId: key() }), code(403));
  const back = tasks.performAction(db, kid, two.task.id, { action: "reopen", expectedVersion: done.version, clientActionId: key() }).task;
  assert.equal(back.status, "in_progress");
  const t = { status: "cancelled", steps: [], events: [], version: 1 } as unknown as Task;
  assert.equal(applyAction(t, "child", { type: "child_report_all_done" }).ok, false);
});
