import { test } from "node:test";
import assert from "node:assert/strict";
import { answerFits } from "../server/lac/answer.ts";
import { q } from "../lib/tutor/num.ts";

const one = (line: string, finals: ReturnType<typeof q>[], problem: string) => answerFits(line, finals, problem);

test("dòng đáp số của mô hình: số lạ hay sai đơn vị thì coi là lệch", () => {
  assert.equal(one("24 cái", [q(24)], "Có 4 hộp, mỗi hộp 6 cái"), true);
  assert.equal(one("24 hoặc 36", [q(24)], "Có 4 hộp, mỗi hộp 6 cái"), false);
  assert.equal(one("4 × 6 = 24", [q(24)], "Có 4 hộp, mỗi hộp 6 cái"), true);
  assert.equal(one("9 giờ 30 phút", [q(19, 2)], "đi từ 8 giờ, mất 90 phút thì đến lúc mấy giờ"), true);
  assert.equal(one("9 giờ 30", [q(19, 2)], "mấy giờ thì đến"), true);
  assert.equal(one("9 giờ 30 hoặc 11", [q(19, 2)], "mấy giờ thì đến"), false);
  assert.equal(one("20%", [q(1, 5)], "bao nhiêu phần trăm"), true);
  assert.equal(one("20%", [q(20)], "giảm mấy phần trăm"), true);
  assert.equal(one("60 cm²", [q(60)], "hình chữ nhật dài 12 cm rộng 5 cm, diện tích?"), true);
  assert.equal(one("26 kg", [q(26)], "hình chữ nhật dài 8 cm rộng 5 cm, chu vi?"), false);
  assert.equal(one("26 đồng", [q(26)], "có 20 cái kẹo thêm 6 cái"), false);
  assert.equal(answerFits("số bé 15, số lớn 45", [q(45), q(15), q(45)], "tổng 60, gấp 3 lần", false), true);
  assert.equal(answerFits("24 hoặc 36", [q(24)], "4 hộp mỗi hộp 6 cái", false), false);
});
