import test from "node:test";
import assert from "node:assert/strict";
import { applyAction, bagSteps, type Actor, type Task, type TaskAction } from "../lib/tasks.ts";
import { bank, observe, photos, recommend } from "../lib/math.ts";

const task = (): Task => ({ id: "t", title: "Cặp", kind: "cap", status: "assigned", needsHelp: false, paused: false,
  steps: bagSteps(), dueDate: "2026-12-20", version: 1, feedback: [], events: [] });
const must = (t: Task, actor: Actor, action: TaskAction) => {
  const r = applyAction(t, actor, action);
  assert.ok(r.ok, r.ok ? "" : r.error);
  return r.task;
};

test("Trẻ không tự xác nhận; báo xong cần đủ bước và không đang tạm dừng", () => {
  let t = must(task(), "child", { type: "start" });
  assert.equal(applyAction(t, "child", { type: "child_report_done" }).ok, false);
  for (const s of t.steps) t = must(t, "child", { type: "mark_step_done", stepId: s.id });
  t = must(t, "child", { type: "pause" });
  assert.equal(applyAction(t, "child", { type: "child_report_done" }).ok, false);
  t = must(must(t, "child", { type: "resume" }), "child", { type: "child_report_done" });
  assert.equal(t.status, "child_reported_done");
  assert.equal(applyAction(t, "child", { type: "confirm" }).ok, false);
  t = must(t, "parent", { type: "confirm" });
  assert.equal(t.status, "parent_confirmed");
  assert.equal(applyAction(t, "parent", { type: "reopen_confirmed", reason: " " }).ok, false);
  const reopened = must(t, "parent", { type: "reopen_confirmed", reason: "Thiếu thước", stepId: "s3" });
  assert.ok(reopened.events.some((e) => e.type === "confirm"), "giữ lịch sử xác nhận");
  assert.equal(reopened.steps.find((s) => s.id === "s3")?.done, false);
});

test("Gợi ý ôn: tối đa 3 thẻ, cùng dạng và độ khó", () => {
  assert.deepEqual(recommend([]), []);
  const log = [observe(photos[0], 0, "×", "+"), observe(photos[1], 1, "36", "26"),
    observe(photos[2], 0, "×"), observe(photos[3], 0, "+")];
  const picks = recommend(log);
  assert.equal(picks.length, 3);
  for (const p of picks) {
    assert.ok(bank.includes(p.task));
    assert.equal(p.task.level, p.group[0].task.level);
    assert.equal(p.task.topic, p.group[0].task.topic);
  }
});

test("Chỉ phụ huynh sửa việc; bước giữ nguyên nội dung thì giữ tiến độ", () => {
  let t = must(task(), "child", { type: "start" });
  t = must(t, "child", { type: "mark_step_done", stepId: "s1" });
  const edit: TaskAction = { type: "edit", title: "Cặp thứ hai", dueDate: "2026-12-21",
    stepLabels: [t.steps[0].label, "Bỏ bình nước vào cặp", "Kiểm tra lại"] };
  assert.equal(applyAction(t, "child", edit).ok, false);
  t = must(t, "parent", edit);
  assert.deepEqual(t.steps.map((s) => s.done), [true, false, false]);
  assert.equal(new Set(t.steps.map((s) => s.id)).size, 3);
  assert.equal(applyAction(t, "parent", { ...edit, stepLabels: ["một"] }).ok, false);
});
