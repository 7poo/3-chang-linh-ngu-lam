// Vòng 19/20: mỗi lượt Lạc nói <= 8 từ (BE11). Từ = cụm có chữ hoặc số; ký hiệu phép tính (+ − × =) không tính.
import test from "node:test";
import assert from "node:assert/strict";
import { bank, photos } from "../lib/math.ts";
import { hints, understandingCheck, ops } from "../server/learning/lesson-content.ts";

const words = (s: string) => s.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter(Boolean);

test("BE11: mức gợi ý 1-3 mỗi lượt <= 8 từ; mức 4 tối đa 2 câu, mỗi câu <= 8 từ (toàn kho, cả hai kỹ năng)", () => {
  for (const it of [...bank, ...photos]) for (const skill of [0, 1] as const) {
    const h = hints(it, skill);
    h.slice(0, 3).forEach((t, k) => assert.ok(words(t) <= 8, `đề ${it.id} kỹ năng ${skill} mức ${k + 1}: ${words(t)} từ: ${t}`));
    const s4 = sentences(h[3]);
    assert.ok(s4.length <= 2, `đề ${it.id} kỹ năng ${skill} mức 4 có ${s4.length} câu`);
    s4.forEach((t) => assert.ok(words(t) <= 8, `đề ${it.id} kỹ năng ${skill} mức 4: ${words(t)} từ: ${t}`));
  }
});

test("BE11: câu kiểm tra hiểu nhẹ mỗi câu <= 8 từ", () => {
  for (const [op] of ops) {
    const c = understandingCheck({ op } as never);
    for (const t of [...sentences(c.question), ...sentences(c.why)]) assert.ok(words(t) <= 8, `${op}: ${words(t)} từ: ${t}`);
  }
});
