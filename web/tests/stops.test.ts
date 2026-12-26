import { test } from "node:test";
import assert from "node:assert/strict";
import { stops } from "../lib/lac/stops.ts";
import type { Act } from "../lib/lac/journey.ts";

let n = 0;
const act = (kind: Act["kind"], label: string, more: Partial<Act> = {}): Act => ({ id: `a${++n}`, kind, label, at: n, day: "2026-12-26", by: "app", ...more }) as Act;

test("dựng trò rồi qua mức của cùng trò trong ngày gộp thành một trạm, giữ mức cao nhất đã qua", () => {
  const got = stops([act("tro", "Ai Lấy Cá"), act("hoi", "Toán"), act("van", "Ai Lấy Cá", { ok: true, level: 2 }), act("van", "Ai Lấy Cá", { ok: false, level: 3 })]);
  assert.equal(got.length, 2);
  assert.deepEqual([got[0].built, got[0].act.kind, got[0].act.level, got[0].act.ok, got[0].n], [true, "van", 2, true, 2]);
});

test("khác trò hoặc khác ngày thì không gộp", () => {
  assert.equal(stops([act("tro", "Ai Lấy Cá"), act("van", "Mèo Hứng Cá", { ok: true, level: 2 })]).length, 2);
  const two = stops([act("tro", "Ai Lấy Cá", { day: "2026-12-25" }), act("van", "Ai Lấy Cá", { ok: true, level: 2 })]);
  assert.equal(two.length, 2);
  assert.ok(two.every((s) => !s.built));
});
