import test from "node:test";
import assert from "node:assert/strict";
import { lessons, byId, SKILL_LABELS } from "../lib/curriculum.ts";
import { parseMathProblem } from "../lib/math.ts";

const all = new Set(lessons.flatMap((l) => l.codes));

test("M4: mã nhân/chia tách đôi cho các bảng, giữ code gốc", () => {
  for (const n of [4, 5, 6, 9, 10, 11, 12]) {
    const l = lessons[n - 1];
    assert.ok(l.codes.some((c) => c.startsWith("MUL_")) && l.codes.some((c) => c.startsWith("DIV_")), `bài ${n}`);
  }
  assert.equal(lessons[5].code, "DIV_4"); // code gốc không đổi
  assert.ok(lessons.every((l) => l.codes.length > 0));
});

test("M1–M3: tiên quyết đúng hướng phép tính, mã tiên quyết tồn tại", () => {
  assert.deepEqual(byId("k3t1-24")!.prerequisiteCodes, ["MUL_9"]);
  assert.ok(byId("k3t1-38")!.prerequisiteCodes.every((c) => !c.startsWith("DIV_4")));
  assert.ok(byId("k3t1-15")!.prerequisiteCodes.includes("DIV_6"));
  assert.ok(byId("k3t1-13")!.prerequisiteCodes.includes("DIV_7"));
  assert.ok(byId("k3t1-44")!.requires.includes("k3t1-09"));
  for (const l of lessons) for (const c of l.prerequisiteCodes) assert.ok(all.has(c), `${l.id} -> ${c}`);
});

test("M5: nhãn kỹ năng theo kỹ năng đề xuất", () => {
  assert.equal(byId("k3t1-20")!.skill, "PLAN");
  assert.equal(byId("k3t1-20")!.skillLabel, SKILL_LABELS.CHECK);
  assert.equal(byId("k3t1-34")!.skillLabel, SKILL_LABELS.CHECK);
});

test("M6: mẫu PLAN có bước, bước cuối khớp calc và evaluator", () => {
  for (const n of [3, 8, 13, 15, 24, 27, 28, 29, 39, 40, 43, 44]) {
    const l = lessons[n - 1];
    assert.ok(l.planSteps.length >= 1, `bài ${n}`);
    assert.equal(l.planSteps.at(-1)!.value, l.calc.at(-1)!.value, `bài ${n}`);
  }
  assert.equal(lessons[27].planSteps.length, 2);
  // evaluator đồng ý với đáp án tham khảo cho các bài văn bản hai bước/số lần
  for (const n of [15, 24, 27, 28, 29, 39, 40, 44]) {
    const l = lessons[n - 1];
    const r = parseMathProblem(l.question);
    assert.equal(r.status, "ok", `bài ${n}`);
    if (r.status === "ok") assert.equal(r.problem.result, l.calc.at(-1)!.value, `bài ${n}`);
  }
});

test("M7–M9, M12: mẫu bổ sung", () => {
  assert.ok(byId("k3t1-40")!.extraSamples.some((s) => s.calc.some((c) => c.value > 100)));
  assert.ok(byId("k3t1-19")!.extraSamples.length >= 2);
  assert.equal(byId("k3t1-33")!.needsFigure, true);
  assert.ok(!/đồng hồ/i.test(byId("k3t1-18")!.extraSamples[0].question));
});

test("M10: định dạng đáp án có cấu trúc", () => {
  assert.deepEqual(byId("k3t1-07")!.answer, { kind: "number_unit", value: 15, unit: "cm" });
  assert.deepEqual(byId("k3t1-25")!.answer, { kind: "quotient_remainder", quotient: 6, remainder: 2 });
  assert.equal(byId("k3t1-14")!.answer.kind, "fraction");
  assert.equal(byId("k3t1-16")!.answer.kind, "choice");
  assert.deepEqual(byId("k3t1-39")!.answer, { kind: "number_unit", value: 5, unit: "lần" });
  assert.equal(byId("k3t1-02")!.answer.kind, "number");
  for (const l of lessons) {
    const a = l.answer;
    if (a.kind === "number" || a.kind === "number_unit") assert.ok(l.referenceAnswer.includes(String(a.value)), l.id);
  }
});

test("appReady vẫn là cờ ứng viên: không bật thêm so với trước tinh chỉnh", () => {
  const ready = lessons.filter((l) => l.appReady).map((l) => l.lesson);
  assert.deepEqual(ready, [2, 3, 5, 6, 8, 9, 10, 11, 12, 13, 15, 23]);
  for (const l of lessons.filter((x) => x.appReady)) assert.equal(l.needsFigure, false);
});
