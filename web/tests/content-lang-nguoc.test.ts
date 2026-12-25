// docs/33: loạt Làng Ngược và Truyện ba món. Đi HẾT mọi đường bằng máy chơi thật.
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { PROPS, SCENES } from "../lib/companion/arts.ts";
import { checkScript } from "../lib/companion/check.ts";
import { langNguoc } from "../lib/companion/content/lang-nguoc.ts";
import { begin, carryOf, step, view } from "../lib/companion/engine.ts";
import type { Move, RunState, Script, Slots } from "../lib/companion/types.ts";

const dir = "public/illustrations";
const arts = new Set<string>([...SCENES, ...PROPS, ...(existsSync(dir) ? readdirSync(dir).map((f) => f.replace(/\.svg$/, "")) : [])]);
type Base = { slots?: Slots; flags?: string[] };
type Path = { end: RunState; lines: string[] };

/** Duyệt mọi đường: mỗi lựa chọn đang hiện, mỗi ô gõ một câu `text(slot)`. */
function walk(s: Script, base: Base, text: (slot: string, ideas: string[]) => string): Path[] {
  const out: Path[] = [];
  const go = (st: RunState, lines: string[]) => {
    const v = view(s, st);
    const shown = [v.who ?? "", v.say, ...v.choices.map((c) => c.label), v.end?.title ?? "", v.end?.offscreen ?? "", v.end?.tease ?? ""];
    for (const t of shown) assert.doesNotMatch(t, /[{}]| {2}/, `${s.id}/${st.node}: ${t}`);
    const here = [...lines, `${v.who ?? "Lạc"}: ${v.say}`];
    if (v.end) { out.push({ end: st, lines: [...here, `[${v.end.title}]`] }); return; }
    const n = v.node;
    const moves: [Move, string][] = n.ask ? [[{ type: "say", text: text(n.ask.slot, n.ask.ideas) }, `> ${text(n.ask.slot, n.ask.ideas)}`]]
      : n.choices ? v.choices.map((c) => [{ type: "choose", id: c.id }, `> ${c.label}`])
      : [[{ type: "next" }, ""]];
    for (const [m, note] of moves) {
      const next = step(s, st, m);
      assert.notEqual(next, st, `${s.id}/${st.node}: kẹt`);
      go(next, note ? [...here, note] : here);
    }
  };
  go(begin(s, base), []);
  return out;
}

const FULL: Base = { slots: { luat_moi: "mèo phải đi học", ten_may: "Xôi", may_nghi: "cái quạt biết ho" }, flags: ["mang_o"] };
const idea = (_: string, ideas: string[]) => ideas[0];

test("Làng Ngược và Truyện ba món đạt bộ kiểm, id và bìa không trùng", () => {
  assert.deepEqual(langNguoc.flatMap((s) => checkScript(s, arts)), []);
  assert.deepEqual(langNguoc.map((s) => s.id), ["lang-nguoc-1", "lang-nguoc-2", "lang-nguoc-3", "truyen-ba-mon"]);
  assert.equal(new Set(langNguoc.map((s) => s.cover)).size, langNguoc.length);
});

test("mọi đường đều tới điểm kết, 5 tới 9 lượt, chơi được cả khi có và không có đồ mang theo", () => {
  for (const s of langNguoc) for (const base of [{}, FULL]) for (const p of walk(s, base, idea)) {
    assert.ok(p.end.done, s.id);
    assert.ok(p.end.acts >= 5 && p.end.acts <= 9, `${s.id}: ${p.end.acts} lượt`);
    // Lời bé gõ ở tập này phải còn xuất hiện nguyên văn ở trang kết (câu cuối hoặc tên trang).
    const v = view(s, p.end), last = `${v.say} ${v.end!.title}`;
    const asked = s.nodes.filter((n) => n.ask && p.end.path.includes(n.id)).map((n) => n.ask!.slot);
    assert.ok(asked.some((k) => last.includes(p.end.slots[k])), `${s.id}/${p.end.node}: trang kết không nhắc lời bé`);
  }
});

test("câu ngay sau ô gõ luôn nhắc lại lời bé", () => {
  for (const s of langNguoc) for (const n of s.nodes) if (n.ask) {
    const next = s.nodes.find((x) => x.id === n.ask!.to)!;
    for (const say of [next.say, ...(next.alt ?? []).map((a) => a.say)]) assert.ok(say.includes(`{${n.ask.slot}`), `${s.id}/${next.id}: ${say}`);
  }
});

test("mang từ tập trước sang tập sau: luật và tên mây đi tới tập cuối", () => {
  const [t1, t2, t3] = langNguoc;
  const c1 = carryOf(t1, walk(t1, {}, idea)[0].end);
  const c2 = carryOf(t2, walk(t2, c1, idea)[0].end);
  assert.equal(c2.slots.luat_moi, c1.slots.luat_moi);
  assert.ok(c2.flags.includes("mang_o"));
  const first = view(t3, begin(t3, c2)).say;
  assert.ok(first.includes(c2.slots.luat_moi) && first.includes(c2.slots.ten_may), first);
});

test("Truyện ba món đọc được với mười bộ ba kỳ quặc, hai hướng kết khác nhau", () => {
  const s = langNguoc[3];
  const sets = [
    ["cái bồn cầu biết hát", "đáy nồi phở", "ai cũng nói bằng mũi"], ["tớ", "nhà tớ", "mất dép"],
    ["số 7", "trong dấu chấm hỏi", "chữ S bị say sóng"], ["mẹ", "trường", "không có gì cả"],
    ["Khủng long ăn chay", "sao Hỏa", "rụng hết răng sữa"], ["a", "b", "c"],
    ["đám mây mặc quần đùi và đi ủng đỏ", "ở dưới gầm giường của anh họ tớ", "đồng hồ chạy giật lùi mãi không dừng"],
    ["🐸 ếch", "Hà Nội", "kẹt xe!!!"], ["Ông {ten} <b>", "  chợ   nổi ", "{rac_roi}"], ["“Vua” bánh mì", "tủ giày", "thối quá"],
  ];
  for (const [nhan_vat, noi_chon, rac_roi] of sets) {
    const fixed: Slots = { nhan_vat, noi_chon, rac_roi, cau_chot: "thôi nhé" };
    const paths = walk(s, {}, (k) => fixed[k]);
    assert.equal(paths.length, 3 * 3 * 2);
    assert.deepEqual([...new Set(paths.map((p) => p.end.node))].sort(), ["het_o", "het_tien"]);
    assert.ok(new Set(paths.map((p) => p.lines.join("\n"))).size === paths.length);
  }
});
