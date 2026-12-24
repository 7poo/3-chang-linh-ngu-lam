import test from "node:test";
import assert from "node:assert/strict";
import { bucketOf, carriedOver, countDay, listFor, needList, overviewHref, parseDay, perDay, safeBack, stepDay } from "../lib/overview.ts";
import type { Task } from "../lib/tasks.ts";

const NOW = new Date("2026-12-22T09:00:00");
const mk = (id: string, status: Task["status"], over: Partial<Task> = {}): Task => ({
  id, title: id, kind: "cap", status, needsHelp: false, paused: false, steps: [], dueDate: "2026-12-22", version: 1, feedback: [], events: [], ...over,
});

test("đếm mỗi việc đúng một lần, không cộng nháp và việc hủy", () => {
  const tasks = [mk("a", "assigned"), mk("b", "child_reported_done"), mk("c", "parent_confirmed"), mk("d", "draft"), mk("e", "cancelled"),
    mk("f", "in_progress", { needsHelp: true }), mk("g", "child_reported_done", { needsHelp: true })];
  const c = countDay(tasks, "2026-12-22");
  // Đổi theo quy tắc mới (docs/reports/ux-it-chu-dac-ta.md E, P0): việc thường rơi vào "other" nên bốn nhóm cộng lại đúng bằng tổng (trước đây chỉ <=).
  assert.deepEqual(c, { help: 2, wait: 1, done: 1, other: 1, total: 5 });
  assert.equal(c.help + c.wait + c.done + c.other, c.total);
});
test("mở lại rời nhóm Đã xác nhận, không cộng dồn", () => {
  const confirmed = mk("a", "parent_confirmed");
  assert.equal(countDay([confirmed], "2026-12-22").done, 1);
  const reopened = { ...confirmed, status: "in_progress" as const };
  const c = countDay([reopened], "2026-12-22");
  assert.equal(c.done, 0); assert.equal(c.total, 1); assert.equal(bucketOf(reopened), "other"); // rời Đã xác nhận, vào Còn lại
});
test("việc ngày khác không vào số của ngày đang xem; yêu cầu giúp còn mở hiện riêng", () => {
  const tasks = [mk("a", "assigned", { dueDate: "2026-12-20", needsHelp: true }), mk("b", "child_reported_done", { dueDate: "2026-12-23" }), mk("c", "assigned")];
  assert.deepEqual(countDay(tasks, "2026-12-22"), { help: 0, wait: 0, done: 0, other: 1, total: 1 });
  assert.deepEqual(carriedOver(tasks, "2026-12-22").map((t) => t.id).sort(), ["a", "b"]);
  assert.deepEqual(needList(tasks, "2026-12-22").map((t) => t.id), ["a", "b"]); // giúp trước, rồi chờ xác nhận
});
test("bộ lọc dùng cùng điều kiện đếm", () => {
  const tasks = [mk("a", "child_reported_done"), mk("b", "parent_confirmed"), mk("c", "assigned")];
  assert.deepEqual(listFor(tasks, "2026-12-22", "wait").map((t) => t.id), ["a"]);
  assert.equal(listFor(tasks, "2026-12-22", null).length, 3);
});
test("ngày và địa chỉ quay lại hợp lệ", () => {
  assert.equal(parseDay("rác", NOW), "2026-12-22");
  assert.equal(parseDay("2026-12-24", NOW), "2026-12-24");
  assert.equal(parseDay("2030-01-01", NOW), "2026-12-22");
  assert.equal(overviewHref("2026-12-22", null, NOW), "/phu-huynh");
  assert.equal(overviewHref("2026-12-23", "wait", NOW), "/phu-huynh?ngay=2026-12-23&loc=cho");
  assert.equal(stepDay("2026-12-22", 1, NOW), "2026-12-23");
  assert.equal(safeBack("/phu-huynh?ngay=2026-12-23&loc=cho"), "/phu-huynh?ngay=2026-12-23&loc=cho");
  for (const bad of ["//evil.com", "https://evil.com", "/phu-huynhx", "/\\evil", "/phu-huynh/../x", "", null, undefined, "/"]) assert.equal(safeBack(bad as string), "/phu-huynh");
});
test("biểu đồ theo ngày: đủ số ngày, kể cả ngày không có lần nào", () => {
  const bars = perDay(["2026-12-22", "2026-12-22", "2026-12-20", "2026-01-01"], 7, NOW);
  assert.equal(bars.length, 7); assert.equal(bars.at(-1)?.n, 2); assert.equal(bars.find((b) => b.day === "2026-12-20")?.n, 1);
  assert.equal(bars.reduce((a, b) => a + b.n, 0), 3);
});
