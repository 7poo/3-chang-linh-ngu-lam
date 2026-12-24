import test from "node:test";
import assert from "node:assert/strict";
import { dueCount, homeFocus, homeSummary, overdueOpen, pickPriority, todayOpenCount } from "../lib/child-home.ts";
import type { Task } from "../lib/tasks.ts";

const mk = (id: string, status: Task["status"], dueDate: string, over: Partial<Task> = {}): Task => ({
  id, title: id, kind: "hoc", status, needsHelp: false, paused: false, steps: [], dueDate, version: 1, feedback: [], events: [], ...over,
});
const T = "2026-12-22";

test("việc đang làm hôm nay được ưu tiên hơn đang tạm nghỉ, rồi việc đã giao", () => {
  const t = [mk("a", "assigned", T), mk("b", "in_progress", T, { paused: true }), mk("c", "in_progress", T)];
  assert.equal(pickPriority(t, T)?.id, "c");
  assert.equal(pickPriority(t.filter((x) => x.id !== "c"), T)?.id, "b");
  assert.equal(pickPriority(t.filter((x) => x.id === "a"), T)?.id, "a");
});
test("việc hôm nay đứng trước việc dở hôm qua (lỗi demo: Nhà bé chỉ hiện việc dở hôm qua)", () => {
  const t = [mk("qua", "in_progress", "2026-12-21", { paused: true }), mk("nay", "assigned", T)];
  assert.equal(pickPriority(t, T)?.id, "nay");
  // không còn việc hôm nay thì mới lấy việc dở gần nhất, có nhãn ngày thật ở phía hiển thị
  const old = [mk("x", "assigned", "2026-12-18"), mk("y", "in_progress", "2026-12-21"), mk("z", "assigned", "2026-12-20")];
  assert.equal(pickPriority(old, T)?.id, "y");
});
test("không chọn việc tương lai, nháp, hủy, đã xác nhận, và việc đã tự báo (thuộc nhóm chờ ba mẹ)", () => {
  const t = [mk("fut", "assigned", "2026-12-30"), mk("d", "draft", T), mk("c", "cancelled", T), mk("ok", "parent_confirmed", T), mk("rep", "child_reported_done", T)];
  assert.equal(pickPriority(t, T), undefined);
});
test("số việc: hôm nay tách khỏi quá hạn; dueCount giữ nghĩa cũ (đến hạn gồm quá hạn)", () => {
  const t = [mk("d", "draft", T), mk("e", "parent_confirmed", T), mk("f", "cancelled", T), mk("g", "assigned", T), mk("h", "in_progress", "2026-12-01"), mk("i", "assigned", "2026-12-30")];
  assert.equal(dueCount(t, T), 2);
  assert.equal(todayOpenCount(t, T), 1);
  assert.deepEqual(overdueOpen(t, T).map((x) => x.id), ["h"]);
});
test("tóm tắt Nhà bé: chưa tải là null, không phải 0", () => {
  assert.equal(homeSummary(null, T), null);
  assert.equal(homeSummary(undefined, T), null);
  const s = homeSummary([mk("a", "assigned", T), mk("b", "child_reported_done", T), mk("c", "in_progress", "2026-12-20"), mk("h", "in_progress", T, { needsHelp: true })], T)!;
  assert.equal(s.top?.id, "h"); assert.equal(s.todayOpen, 2); assert.equal(s.overdue, 1); assert.equal(s.waiting, 1); assert.equal(s.needHelp, 1);
  assert.equal(homeSummary([], T)?.top, undefined);
});

const focus = (hour: number, tasks: Task[], bag: Parameters<typeof homeFocus>[0]["bag"], journal = true) => {
  const f = homeFocus({ hour, tasks, today: T, bag, journal });
  return f.kind === "task" ? `task:${f.task.id}` : f.kind;
};
test("Nhà theo buổi: đang làm dở thì mọi giờ đều là việc đó", () => {
  const t = [mk("h", "assigned", T), mk("dang", "in_progress", T, { kind: "cap" })];
  for (const hour of [7, 17, 18, 22]) assert.equal(focus(hour, t, "todo"), "task:dang");
  assert.equal(focus(20, [mk("nghi", "in_progress", T, { paused: true })], "todo"), "task:nghi");
  assert.equal(focus(20, [mk("cu", "in_progress", "2026-12-21")], "todo"), "task:cu");
});
test("Nhà ban ngày: việc học còn mở, không có thì Hỏi bài (việc soạn cặp chưa tới giờ)", () => {
  assert.equal(focus(9, [mk("c", "assigned", T, { kind: "cap" }), mk("h", "assigned", T)], "todo"), "task:h");
  assert.equal(focus(17, [mk("c", "assigned", T, { kind: "cap" })], "todo"), "ask");
  assert.equal(focus(0, [], null), "ask");
});
test("Nhà buổi tối: từ 18 giờ soạn cặp khi cặp chưa xong, rồi kể chuyện nếu bật Sổ lớn lên", () => {
  const t = [mk("h", "assigned", T)];
  assert.equal(focus(17, t, "todo"), "task:h");
  for (const bag of ["todo", "unset", null] as const) assert.equal(focus(18, t, bag), "bag");
  for (const bag of ["done", "off"] as const) assert.equal(focus(18, t, bag), "tell");
  assert.equal(focus(21, t, "done", false), "task:h");
  assert.equal(focus(21, [], "done", false), "ask");
});
