import test from "node:test";
import assert from "node:assert/strict";
import { STATUS_META, clampWords, countWords, formatBigNumber, statusText, type ChipStatus } from "../components/visual/visualLogic.ts";
import { readFileSync } from "node:fs";

// Icon.tsx là JSX nên node --test không nạp được: đọc tên icon từ mã nguồn.
const ICON_NAMES = [...readFileSync(new URL("../components/Icon.tsx", import.meta.url), "utf8").matchAll(/^  (\w+): "/gm)].map((m) => m[1]);

test("mọi trạng thái có nhãn <= 3 từ và icon riêng (phân biệt khi bỏ màu)", () => {
  const keys = Object.keys(STATUS_META) as ChipStatus[];
  for (const k of keys) assert.ok(countWords(STATUS_META[k].label) <= 3, k);
  const sig = keys.map((k) => `${STATUS_META[k].icon}|${STATUS_META[k].dashed ? 1 : 0}`);
  assert.equal(new Set(sig).size, keys.length);
  for (const k of keys) assert.ok(ICON_NAMES.includes(STATUS_META[k].icon), k);
});

test("clampWords và statusText cắt đúng số từ", () => {
  assert.equal(clampWords("  một hai ba bốn ", 2), "một hai");
  assert.equal(statusText("help", "rất cần giúp ngay bây giờ"), "rất cần giúp");
  assert.equal(statusText("reported"), "Chờ ba mẹ");
});

test("formatBigNumber không tràn và không âm", () => {
  assert.equal(formatBigNumber(5), "5");
  assert.equal(formatBigNumber(150), "99+");
  assert.equal(formatBigNumber(-3), "0");
  assert.equal(formatBigNumber(NaN), "0");
});
