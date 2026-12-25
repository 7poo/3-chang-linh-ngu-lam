// docs/33: phần thuần của màn chơi (đi lại một đường đã qua).
import assert from "node:assert/strict";
import { test } from "node:test";
import { ideasOf, isPrivate, replay } from "../components/companion/play.ts";
import { begin, step } from "../lib/companion/engine.ts";
import { ALL } from "../lib/companion/content/all.ts";
import type { Move, RunState, Script } from "../lib/companion/types.ts";

const S: Script = {
  id: "thu", activity: "phieu-luu", title: "Thử", invite: "Thử nhé?", cover: "star", minutes: 2, start: "a",
  nodes: [
    { id: "a", say: "A", choices: [{ id: "x", label: "Một", to: "b" }, { id: "y", label: "Hai", to: "b", set: ["hai"] }] },
    { id: "b", say: "B", ask: { slot: "vat", placeholder: "p", ideas: ["1", "2", "3"], to: "c" } },
    { id: "c", say: "C", tool: { id: "tho", to: "d" } },
    { id: "d", say: "D", next: "e" },
    { id: "e", say: "E", end: { title: "Hết" } },
  ],
};
const run = (moves: Move[]) => moves.reduce((st, m) => step(S, st, m), begin(S));

test("quay lại một bước: trạng thái giống hệt lúc trước, chọn lại được đường khác", () => {
  const states = [begin(S)];
  for (const m of [{ type: "choose", id: "y" }, { type: "say", text: "Sao" }, { type: "tool" }, { type: "next" }] as Move[]) states.push(step(S, states.at(-1)!, m));
  const last = states.at(-1)!;
  for (let n = 1; n <= last.path.length; n++) {
    const got = replay(S, {}, last, n)!;
    assert.deepEqual(got.path, states[n - 1].path);
    assert.deepEqual(got.flags, states[n - 1].flags);
    assert.equal(got.node, states[n - 1].node);
  }
  assert.equal(replay(S, {}, last, 0), null);
  assert.equal(replay(S, {}, run([{ type: "choose", id: "x" }]), 1)!.flags.length, 0);
});

test("đường đã lưu không khớp kịch bản thì không dựng lại", () => {
  const bad: RunState = { ...begin(S), node: "e", path: ["a", "e"] };
  assert.equal(replay(S, {}, bad, 2), null);
});

test("nội dung thật: mọi bước trên đường đầu tiên đều đi lại được", () => {
  for (const s of ALL) {
    let st = begin(s);
    while (!st.done) {
      const n = s.nodes.find((x) => x.id === st.node)!;
      const open = n.choices?.find((c) => !c.if || st.flags.includes(c.if));
      const m: Move = open ? { type: "choose", id: open.id } : n.ask ? { type: "say", text: "Sao" } : n.tool ? { type: "tool" } : { type: "next" };
      const next = step(s, st, m);
      assert.notEqual(next, st, `${s.id} kẹt ở ${st.node}`);
      st = next;
      assert.ok(replay(s, {}, st, st.path.length - 1), `${s.id}: không quay lại được từ ${st.node}`);
    }
  }
});

test("Nói với Lạc và Tập nói là riêng tư", () => {
  assert.ok(isPrivate("noi-voi-lac") && isPrivate("tap-noi"));
  assert.ok(!isPrivate("phieu-luu"));
});

test("điều bé kể ở 'Lạc nhớ gì?' thành gợi ý đầu tiên; chưa kể thì giữ ba gợi ý soạn sẵn", () => {
  const ask = { slot: "x", placeholder: "…", ideas: ["A", "B", "C"], to: "b", like: { key: "con_vat" as const, idea: "{} mê trượt ván" } };
  assert.deepEqual(ideasOf(ask, []), ["A", "B", "C"]);
  assert.deepEqual(ideasOf(ask, [{ key: "mau", value: "tím" }]), ["A", "B", "C"]);
  assert.deepEqual(ideasOf(ask, [{ key: "con_vat", value: "mèo $& mun" }]), ["Mèo $& mun mê trượt ván", "A", "B"]);
  const used = new Set(ALL.flatMap((s) => s.nodes.flatMap((n) => (n.ask?.like ? [n.ask.like.key] : []))));
  for (const k of ["con_vat", "mau", "mon_an", "tro_choi"] as const) assert.ok(used.has(k), `hỏi ${k} mà không dùng ở đâu`);
});
