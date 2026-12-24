import test from "node:test";
import assert from "node:assert/strict";
import { dateLabels, groupOf, groupTasks, todayProgress } from "../app/(child)/viec-hom-nay/groups.ts";
import type { Task } from "../lib/tasks.ts";

const mk = (id: string, status: Task["status"], dueDate: string, over: Partial<Task> = {}): Task => ({
  id, title: "Viec " + id, kind: "hoc", status, needsHelp: false, paused: false, steps: [], dueDate, version: 1, feedback: [], events: [], ...over,
});
const T = "2026-12-22";

test("mỗi việc hợp lệ thuộc đúng một nhóm; nháp và hủy không thuộc nhóm nào", () => {
  const all = [mk("a", "assigned", T), mk("b", "in_progress", "2026-12-20"), mk("c", "child_reported_done", T), mk("d", "parent_confirmed", "2026-12-01"),
    mk("e", "assigned", "2026-12-23"), mk("f", "draft", T), mk("g", "cancelled", T)];
  const g = groupTasks(all, T);
  assert.deepEqual(Object.values(g).map((x) => x.length), [1, 1, 1, 1, 1]);
  assert.equal(groupOf(all[5], T), null); assert.equal(groupOf(all[6], T), null);
});
test("việc con tự báo không vào nhóm ba mẹ duyệt và không tính vào tiến độ đã xác nhận", () => {
  const t = [mk("a", "child_reported_done", T), mk("b", "parent_confirmed", T), mk("c", "assigned", T)];
  assert.equal(groupOf(t[0], T), "reported");
  assert.deepEqual(todayProgress(t, T), { confirmed: 1, total: 3 });
});
test("nhóm hôm nay: đang làm, tạm nghỉ, rồi đã giao; nhóm cũ: ngày mới nhất trước", () => {
  const g = groupTasks([mk("a", "assigned", T), mk("b", "in_progress", T, { paused: true }), mk("c", "in_progress", T), mk("o1", "assigned", "2026-12-18"), mk("o2", "assigned", "2026-12-20")], T);
  assert.deepEqual(g.today.map((x) => x.id), ["c", "b", "a"]);
  assert.deepEqual(g.earlier.map((x) => x.id), ["o2", "o1"]);
});
test("cùng tên cùng ngày có nhãn phân biệt, khác thì chỉ ngày dd/MM", () => {
  const a = { ...mk("a", "parent_confirmed", "2026-12-20"), title: "Đọc" }, b = { ...mk("b", "parent_confirmed", "2026-12-20"), title: "Đọc" }, c = { ...mk("c", "parent_confirmed", "2026-12-19"), title: "Đọc" };
  const l = dateLabels([a, b, c]);
  assert.equal(l[2], "19/12"); assert.notEqual(l[0], l[1]); assert.ok(l[0].startsWith("20/12"));
});
