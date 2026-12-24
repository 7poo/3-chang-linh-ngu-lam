import test from "node:test";
import assert from "node:assert/strict";
import { bagDraft, draftProblems, isUntouchedBag, manualDraft, moveStep, newStep, stepsOut, suggestedDraft, draftNeedsAdult } from "../app/phu-huynh/giao-viec/draft.ts";

const suggestion = { title: "Dọn phòng", category: "viec_nha" as const, needs_adult: true, source: "template" as const, steps: [{ label: "A", hint: "a" }, { label: "B", hint: "b" }, { label: "C", hint: "c" }] };

test("giao việc: thẻ từ gợi ý giữ nguồn, nhắc người lớn, câu đã hỏi; loại ba mẹ đã chạm được ưu tiên", () => {
  const d = suggestedDraft(suggestion, "dọn phòng", 1);
  assert.deepEqual([d.category, d.source, d.needsAdult, d.phrase, d.variant], ["viec_nha", "template", true, "dọn phòng", 1]);
  assert.deepEqual(stepsOut(d), suggestion.steps);
  assert.equal(new Set(d.steps.map((x) => x.uid)).size, 3);
  assert.equal(suggestedDraft(suggestion, "x", 0, "gia_dinh").category, "gia_dinh");
});

test("giao việc: đổi thứ tự bước, ra ngoài mép thì giữ nguyên", () => {
  const { steps } = suggestedDraft(suggestion, "x", 0);
  assert.deepEqual(moveStep(steps, 0, 1).map((x) => x.label), ["B", "A", "C"]);
  assert.equal(moveStep(steps, 0, -1), steps);
  assert.equal(moveStep(steps, 2, 1), steps);
});

test("giao việc: cặp cần 3–7 bước, loại khác tối đa 7, không có bước trống hay tên trống", () => {
  assert.deepEqual(draftProblems(bagDraft()), []);
  assert.ok(draftProblems({ ...bagDraft(), steps: [newStep("A")] }).includes("Việc cặp cần 3–7 bước."));
  assert.deepEqual(draftProblems(manualDraft("khac", "Tưới cây")), []);
  assert.deepEqual(draftProblems(manualDraft("khac")), ["Cần nhập tên việc."]);
  assert.ok(draftProblems({ ...manualDraft("khac", "x"), steps: Array.from({ length: 8 }, () => newStep("A")) }).includes("Tối đa 7 bước."));
  assert.ok(draftProblems({ ...manualDraft("khac", "x"), steps: [newStep("  ")] }).includes("Có bước còn trống."));
});

test("giao việc: mẫu cặp chưa sửa dùng bước mẫu của máy chủ; sửa rồi thì gửi bước đã sửa", () => {
  const d = bagDraft();
  assert.equal(isUntouchedBag(d), true);
  assert.equal(isUntouchedBag({ ...d, steps: d.steps.map((x, i) => (i ? x : { ...x, hint: "khác" })) }), false);
  assert.equal(isUntouchedBag({ ...d, category: "khac" }), false);
});

test("cảnh báo ba mẹ ở cạnh được tính lại khi sửa tên hay bước, không gỡ cờ của máy chủ", () => {
  const plain = { ...manualDraft("viec_nha", "Dọn phòng"), steps: [newStep("Xếp sách", "Từng quyển một")] };
  assert.equal(draftNeedsAdult(plain), false);
  for (const title of ["Là áo đi học", "Lấy nồi canh xuống", "Gọt hoa quả"]) assert.equal(draftNeedsAdult({ ...plain, title }), true, title);
  assert.equal(draftNeedsAdult({ ...plain, steps: [newStep("Đun nước sôi", "")] }), true);
  assert.equal(draftNeedsAdult({ ...plain, needsAdult: true }), true);
  assert.equal(draftNeedsAdult({ ...plain, title: "Cái bàn là của em" }), false);
});
