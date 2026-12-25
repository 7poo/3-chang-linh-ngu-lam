import test from "node:test";
import assert from "node:assert/strict";
import { ITEMS, itemsDone, progressOf } from "../components/child/work/scenes/progress.ts";

test("cảnh việc: total 1 tới 7 bước, bước nào cảnh cũng đổi, chia đều", () => {
  for (let total = 1; total <= 7; total++) {
    const seen = Array.from({ length: total + 1 }, (_, done) => itemsDone(progressOf(done, total, "working")));
    assert.equal(seen[0], 0);
    assert.equal(seen[total], ITEMS);
    const jumps = seen.slice(1).map((n, i) => n - seen[i]);
    assert.ok(Math.min(...jumps) >= 1, `total ${total}: ${seen}`);
    assert.ok(Math.max(...jumps) - Math.min(...jumps) <= 1, `total ${total}: ${seen}`);
  }
});

test("cảnh việc: total 0 thì theo trạng thái; số lạ được kẹp", () => {
  assert.equal(progressOf(0, 0, "ready"), 0);
  assert.equal(progressOf(0, 0, "working"), 0.5);
  assert.equal(progressOf(0, 0, "paused"), 0.5);
  assert.equal(progressOf(0, 0, "finished"), 1);
  assert.equal(progressOf(9, 3, "working"), 1);
  assert.equal(progressOf(-1, 3, "working"), 0);
  assert.ok(itemsDone(progressOf(19, 20, "working")) < ITEMS);
});
