import test from "node:test";
import assert from "node:assert/strict";
import { stepStates } from "../components/visual/logic-b.ts";

test("stepStates: xong/hiện tại/chưa, kẹp biên", () => {
  assert.deepEqual(stepStates(4, 1), ["done", "current", "todo", "todo"]);
  assert.deepEqual(stepStates(3, 9), ["done", "done", "done"]);
  assert.equal(stepStates(20, 0).length, 7);
  assert.deepEqual(stepStates(0, 0), []);
});
