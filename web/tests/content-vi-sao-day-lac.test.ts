// Nội dung "Vì sao?" và "Dạy Lạc": qua bộ kiểm, mọi đường đi tới trang kết, lời bé được chèn sạch.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { PROPS, SCENES } from "../lib/companion/arts.ts";
import { checkScript } from "../lib/companion/check.ts";
import { scripts as dayLac } from "../lib/companion/content/day-lac.ts";
import { scripts as viSao } from "../lib/companion/content/vi-sao.ts";
import { begin, step, view } from "../lib/companion/engine.ts";
import type { Move, RunState, Script } from "../lib/companion/types.ts";

const arts = new Set<string>([...SCENES, ...PROPS, ...readdirSync(new URL("../public/illustrations/", import.meta.url)).map((f) => f.replace(/\.svg$/, ""))]);

function walk(s: Script, st: RunState, check: (end: RunState) => void) {
  const v = view(s, st);
  for (const t of [v.say, v.end?.title, v.end?.offscreen, v.end?.tease, ...v.choices.map((c) => c.label)]) if (t) assert.ok(!/[{}]| {2}/.test(t), `${s.id}/${st.node}: ${t}`);
  if (st.done) return check(st);
  const moves: Move[] = v.node.choices ? v.choices.map((c) => ({ type: "choose", id: c.id })) : v.node.ask ? v.node.ask.ideas.map((text) => ({ type: "say", text })) : [{ type: "next" }];
  for (const m of moves) {
    const next = step(s, st, m);
    assert.notEqual(next, st, `${s.id}/${st.node}: kẹt`);
    walk(s, next, check);
  }
}

test("đủ 16 câu Vì sao và 12 bài Dạy Lạc, mã không trùng", () => {
  assert.equal(viSao.length, 16);
  assert.equal(dayLac.length, 12);
  assert.equal(new Set([...viSao, ...dayLac].map((s) => s.id)).size, 28);
  assert.ok(viSao.every((s) => s.id.startsWith("vi-sao-")) && dayLac.every((s) => s.id.startsWith("day-lac-")));
});

test("mọi kịch bản qua bộ kiểm và mọi đường đều tới trang kết", () => {
  for (const s of [...viSao, ...dayLac]) {
    assert.deepEqual(checkScript(s, arts), []);
    const min = s.activity === "vi-sao" ? 3 : 4;
    walk(s, begin(s), (end) => assert.ok(end.acts >= min, s.id));
  }
});

test("Vì sao: mỗi cách đoán có nút phản hồi riêng, có lời bé được dùng lại", () => {
  for (const s of viSao) {
    const first = s.nodes.find((n) => n.id === s.start)!.choices!;
    assert.equal(new Set(first.map((c) => c.to)).size, 3, s.id);
    assert.ok(s.nodes.find((n) => n.id === "ket")!.say.includes("{y_con}"), s.id);
  }
});

test("Dạy Lạc: đường nào bé cũng tự dạy được một câu và Lạc nhắc lại nguyên văn", () => {
  for (const s of dayLac) walk(s, begin(s), (end) => {
    assert.ok(end.slots.loi_day, s.id);
    const said = view(s, { ...end, node: "dung", done: false }).say;
    assert.ok(said.includes(end.slots.loi_day), s.id);
  });
});
