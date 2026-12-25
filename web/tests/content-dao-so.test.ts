import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { daoSo } from "../lib/companion/content/dao-so.ts";
import { checkScript } from "../lib/companion/check.ts";
import { begin, step, view, carryOf } from "../lib/companion/engine.ts";
import { PROPS, SCENES } from "../lib/companion/arts.ts";
import type { Move, RunState, Script, Slots } from "../lib/companion/types.ts";

const illus = readdirSync(new URL("../public/illustrations/", import.meta.url)).map((f) => f.replace(/\.svg$/, ""));
const arts = new Set<string>([...SCENES, ...PROPS, ...illus]);
type Base = { slots?: Slots; flags?: string[] };

// Mọi bộ mang sang: rỗng, và mỗi tổ hợp bạn đi cùng × món đồ × có rủ Mực Tím hay không.
const bases: Base[] = [{}];
for (const b of ["co_cua", "co_meo", "co_raica"]) for (const d of ["co_den", "co_day", "co_sao"]) for (const m of [[], ["muc_di_cho"]]) bases.push({ flags: [b, d, ...m] });

/** Duyệt mọi đường đi; câu bé gõ là một chữ đánh dấu theo tên ô. */
function walk(s: Script, base: Base, done: (st: RunState, seen: string[]) => void) {
  const go = (st: RunState, seen: string[]) => {
    const v = view(s, st);
    const shown = [v.say, v.who ?? "", ...v.choices.map((c) => c.label), v.end?.title ?? "", v.end?.offscreen ?? "", v.end?.tease ?? ""];
    for (const t of shown) assert.ok(!/[{}]| {2}/.test(t), `${s.id}/${v.node.id}: ${t}`);
    const all = [...seen, v.say];
    if (st.done) return done(st, all);
    const moves: Move[] = v.node.ask ? [{ type: "say", text: `zz-${v.node.ask.slot}` }] : v.node.choices ? v.choices.map((c) => ({ type: "choose", id: c.id })) : [{ type: "next" }];
    for (const m of moves) { const to = step(s, st, m); assert.notEqual(to, st); go(to, all); }
  };
  go(begin(s, base), []);
}

test("đảo Sò: bốn tập qua bộ kiểm", () => {
  assert.deepEqual(daoSo.map((s) => s.id), ["dao-so-1", "dao-so-2", "dao-so-3", "dao-so-4"]);
  assert.equal(new Set(daoSo.map((s) => s.cover)).size, 4);
  for (const s of daoSo) {
    assert.deepEqual(checkScript(s, arts), []);
    assert.ok(s.nodes.length >= 14 && s.nodes.length <= 26, `${s.id}: ${s.nodes.length} nút`);
    assert.ok(s.nodes.filter((n) => n.ask).length >= 2, `${s.id}: thiếu câu tự nghĩ`);
  }
});

test("đảo Sò: mọi đường đi tới kết, 5–9 lượt, lời bé hiện lại", () => {
  for (const s of daoSo) for (const base of s.series!.no === 1 ? [{}] : bases) {
    const asks = s.nodes.filter((n) => n.ask).map((n) => n.ask!.slot);
    walk(s, base, (st, seen) => {
      assert.ok(st.acts >= 5 && st.acts <= 9, `${s.id}: ${st.acts} lượt`);
      const text = seen.join("\n");
      for (const slot of asks) assert.ok(text.includes(`zz-${slot}`), `${s.id}: không dùng lại ${slot} (${st.path.join(">")})`);
    });
  }
});

test("đảo Sò: tên và đồ đi theo từ tập 1 tới tập 4", () => {
  let base: Base = {};
  for (const s of daoSo) {
    let st = begin(s, base);
    while (!st.done) {
      const v = view(s, st);
      st = step(s, st, v.node.ask ? { type: "say", text: `zz-${v.node.ask.slot}` } : v.node.choices ? { type: "choose", id: v.choices.at(-1)!.id } : { type: "next" });
    }
    base = carryOf(s, st);
  }
  assert.equal(base.slots?.ten_nhan_vat, "zz-ten_nhan_vat");
  assert.equal(base.slots?.cau_ho, "zz-cau_ho");
  assert.ok(base.flags?.includes("co_raica") && base.flags.includes("co_sao"));
});
