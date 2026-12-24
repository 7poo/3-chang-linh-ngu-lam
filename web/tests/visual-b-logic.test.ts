import test from "node:test";
import assert from "node:assert/strict";
import { stepStates, percent, shortText, limitItems, groupBy, kindIllustration, taskIllustration, ILLUSTRATIONS } from "../components/visual/logic-b.ts";
import { CATEGORY_INFO, TASK_CATEGORIES } from "../lib/task-catalog.ts";
import { existsSync } from "node:fs";

test("stepStates: xong/hiện tại/chưa, kẹp biên", () => {
  assert.deepEqual(stepStates(4, 1), ["done", "current", "todo", "todo"]);
  assert.deepEqual(stepStates(3, 9), ["done", "done", "done"]);
  assert.equal(stepStates(20, 0).length, 7);
  assert.deepEqual(stepStates(0, 0), []);
});
test("percent an toàn", () => {
  assert.equal(percent(1, 0), 0); assert.equal(percent(5, 4), 100); assert.equal(percent(-1, 4), 0); assert.equal(percent(1, 4), 25);
});
test("shortText và limitItems", () => {
  assert.equal(shortText("a b c d", 3), "a b c…"); assert.equal(shortText("a b", 3), "a b");
  assert.deepEqual(limitItems([1, 2, 3, 4], 3), { shown: [1, 2, 3], more: 1 });
  assert.deepEqual(limitItems([1], 3), { shown: [1], more: 0 });
});
test("groupBy theo thứ tự cho trước, bỏ nhóm rỗng", () => {
  const g = groupBy([{ s: "b" }, { s: "a" }, { s: "b" }, { s: "z" }], (x) => x.s, ["a", "c", "b"]);
  assert.deepEqual(g.map((x) => [x.key, x.items.length]), [["a", 1], ["b", 2], ["z", 1]]);
});
test("hình theo loại việc và file SVG tồn tại", () => {
  assert.equal(kindIllustration("cap"), "bag"); assert.equal(kindIllustration("hoc"), "notebook");
  assert.equal(taskIllustration({ kind: "hoc" }), "notebook"); assert.equal(taskIllustration({ kind: "cap" }), "bag");
  assert.equal(taskIllustration({ kind: "hoc", category: "viec_nha" }), "broom");
  for (const id of TASK_CATEGORIES) assert.ok((ILLUSTRATIONS as readonly string[]).includes(CATEGORY_INFO[id].art), id);
  for (const n of ILLUSTRATIONS) assert.ok(existsSync(new URL(`../public/illustrations/${n}.svg`, import.meta.url)), n);
});
