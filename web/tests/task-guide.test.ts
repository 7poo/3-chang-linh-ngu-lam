import test from "node:test";
import assert from "node:assert/strict";
import { isBagTask, momNotes } from "../components/journey/task-guide.ts";
import { bagGuide, choreGuide } from "../lib/chores/guides.ts";
import type { Task } from "../lib/tasks.ts";

const task = (title: string, extra: Partial<Task> = {}): Task => ({
  id: "synthetic", title, kind: "hoc", category: "khac", status: "assigned", needsHelp: false, paused: false,
  steps: [], dueDate: "2026-12-26", version: 1, feedback: [], events: [], ...extra,
});

test("việc soạn cặp bằng chữ tự do mở đúng hướng dẫn, không đổi loại việc", () => {
  const t = task("Chuẩn bị cặp sách");
  assert.equal(isBagTask(t), true);
  assert.equal(t.category, "khac");
  assert.equal(isBagTask(task("Chuẩn bị ba lô đi chơi")), false);
  assert.equal(isBagTask(task("Gấp quần áo")), false);
});

test("việc quen có kịch bản riêng, việc chưa biết vẫn có các bước", () => {
  assert.ok(choreGuide(task("Gấp quần áo")).screens.some((x) => /Gấp từng cái/.test(x.say)));
  assert.ok(choreGuide(task("Việc đặc biệt chưa có mẫu")).screens.length >= 3);
});

test("giữ bước ba mẹ giao cho việc tự đặt và nhắc người lớn cho việc cần hỗ trợ", () => {
  const steps = [{ id: "1", label: "Xếp giày lên giá", hint: "Đi từng đôi", done: false }];
  assert.deepEqual(choreGuide(task("Việc ở cửa", { steps })).screens.map((x) => x.say), ["Xếp giày lên giá"]);
  assert.equal(choreGuide(task("Dùng dao cắt trái cây")).adult, true);
  assert.equal(choreGuide(task("Gấp quần áo", { needsAdult: true })).adult, true);
});

test("soạn cặp: từng môn đúng đồ của môn, cuối cùng hộp bút và bình nước", () => {
  const g = bagGuide(["Toán", "Mỹ thuật"], { weekday: "2", known: false });
  assert.deepEqual(g.screens.map((x) => x.id), ["mon", "sach-1", "sach-2", "do-dung"]);
  assert.ok(g.screens[1].art.some((a) => a.label === "Thước"));
});

test("soạn cặp: chỉ dòng ba mẹ ghi khác bước mẫu mới thành lời dặn thêm", () => {
  const step = (label: string, i: number) => ({ id: `s${i}`, label, hint: "", done: false });
  const sample = ["Xem danh sách đồ cần mang", "Lấy sách vở", "Đặt vào cặp"].map(step);
  assert.deepEqual(momNotes(task("Soạn cặp", { steps: sample })), []);
  assert.deepEqual(momNotes(task("Soạn cặp", { steps: [...sample, step("Mang áo mưa", 9)] })), ["Mang áo mưa"]);
});
