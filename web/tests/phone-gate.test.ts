// Cổng riêng tư: phép trừ số lớn không phải số điện thoại; số điện thoại thật vẫn bị chặn.
import { test } from "node:test";
import assert from "node:assert/strict";
import { guardInput } from "../lib/companion/guard.ts";
import { openText } from "../lib/tutor/open.ts";
import { scrub } from "../server/tutor/ai/text.ts";

const SUMS = [
  "8206 - 3068 = ?", "8206-3068 = ?", "8206 - 3068", "8206-3068", "8206 – 3068", "8206 − 3068 =", "45000 - 12500", "45000-12500 = ?",
  "123456 - 65432", "123456-65432", "900000 - 123456 = ?", "8 206 - 3 068", "52.300 - 18.750", "tính 7005 - 2998", "con không biết làm 6000-1234", "1000 - 999",
];
const PHONES = [
  "0912 345 678", "0912-345-678", "0912345678", "84912345678", "+84 912 345 678", "0912 - 345 - 678", "0912-345678", "091 234 5678", "0283 825 4567",
  "84912 - 345678", "912-345-678", "gọi cho 3825-4567", "số điện thoại 3825 - 4567", "sdt 9123 - 4567", "zalo của con 9123-4567", "số của mẹ 9123 - 4567", "goi cho me 8206 - 3068",
  "8206 - 3068 rồi gọi 0912345678",
];

test("phép trừ 4 đến 6 chữ số đi qua cổng", () => {
  for (const t of SUMS) assert.equal(guardInput(t), "ok", t);
});

test("phép trừ ấy còn mở được bài và không bị che khi gửi mô hình", () => {
  for (const t of ["8206 - 3068 = ?", "8206-3068", "45000 - 12500"]) {
    assert.equal(openText(t)?.kind, "lesson", t);
    assert.equal(scrub(t), t);
  }
});

test("số điện thoại vẫn bị chặn và bị che", () => {
  for (const t of PHONES) {
    assert.equal(guardInput(t), "private", t);
    assert.notEqual(scrub(t), t, t);
  }
});
