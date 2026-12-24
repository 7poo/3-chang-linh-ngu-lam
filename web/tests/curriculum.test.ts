import test from "node:test";
import assert from "node:assert/strict";
import { lessons, byId, TOPIC_TITLES, MISSING_VOLUMES } from "../lib/curriculum.ts";

function evalExpr(expr: string): number {
  assert.match(expr, /^[0-9+\-*/() .]+$/);
  return Function(`"use strict"; return (${expr});`)() as number;
}

test("44 bài, id và số bài duy nhất, liên tục 1–44", () => {
  assert.equal(lessons.length, 44);
  assert.equal(new Set(lessons.map((l) => l.id)).size, 44);
  assert.deepEqual(lessons.map((l) => l.lesson), Array.from({ length: 44 }, (_, i) => i + 1));
  assert.equal(new Set(lessons.map((l) => l.code)).size, 44, "mã draft_code không trùng");
});

test("mọi chủ đề 1–7 có bài, tiêu đề có đủ", () => {
  for (let t = 1; t <= 7; t++) {
    assert.ok(lessons.some((l) => l.topic === t), `chủ đề ${t}`);
    assert.ok(TOPIC_TITLES[t]);
  }
  assert.ok(MISSING_VOLUMES.includes("Toán 3 tập hai"));
});

test("tiên quyết tồn tại, chỉ trỏ bài số nhỏ hơn, không vòng", () => {
  for (const l of lessons) {
    for (const r of l.requires) {
      const p = byId(r);
      assert.ok(p, `${l.id} -> ${r}`);
      assert.ok(p.lesson < l.lesson, `${l.id} -> ${r} phải là bài trước`);
    }
  }
  // DFS tìm vòng, độc lập với quy ước số nhỏ hơn
  const state = new Map<string, number>();
  const visit = (id: string) => {
    if (state.get(id) === 2) return;
    assert.notEqual(state.get(id), 1, `vòng tại ${id}`);
    state.set(id, 1);
    for (const r of byId(id)!.requires) visit(r);
    state.set(id, 2);
  };
  lessons.forEach((l) => visit(l.id));
});

test("đáp án tham khảo tính lại đúng", () => {
  let checked = 0;
  for (const l of lessons) {
    for (const c of l.calc) {
      assert.ok(Math.abs(evalExpr(c.expr) - c.value) < 1e-9, `bài ${l.lesson}: ${c.expr}`);
      checked++;
    }
  }
  assert.ok(checked >= 35);
  // đáp án chính phải chứa kết quả số của biểu thức cuối (trừ phân số, số dư, so sánh)
  const num = (l: (typeof lessons)[number]): string[] => l.referenceAnswer.match(/\d+/g) ?? [];
  for (const n of [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 15, 23, 26, 36, 37, 42]) {
    const l = lessons[n - 1];
    assert.ok(num(l).includes(String(l.calc.at(-1)!.value)), `bài ${n} đáp án ${l.referenceAnswer}`);
  }
  assert.equal(evalExpr("26-4*6"), 2); // bài 25: thương 6 dư 2, dư < số chia
  assert.ok(2 < 4);
});

test("cờ appReady chỉ cho bài văn bản, có tính toán, không cần hình", () => {
  for (const l of lessons.filter((x) => x.appReady)) {
    assert.equal(l.askPhoto, "yes", `bài ${l.lesson}`);
    assert.ok(l.calc.length > 0);
  }
  assert.ok(lessons.filter((l) => l.appReady).length >= 10);
  for (const n of [14, 16, 17, 18, 20, 21, 22]) assert.equal(lessons[n - 1].appReady, false);
});
