// docs/33: bốn trò của Đố vui. Dữ liệu đủ và nhất quán, máy chơi tất định, lời Lạc qua bộ câu cấm.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { propSrc } from "../lib/companion/arts.ts";
import { bannedIn, syllables } from "../lib/companion/check.ts";
import { guardInput } from "../lib/companion/guard.ts";
import { ideasFor, isRight, RIDDLES, roundOf } from "../lib/companion/games/caudo.ts";
import { adapt, pickFresh, plain, rng, tune } from "../lib/companion/games/common.ts";
import {
  answerWith, askLac, ATTRS, candidates, MAX_ASK, newGuesser, nextStep, offerQuestions, pickSecret, rejectGuess, THINGS, type Answer, type Hunt,
} from "../lib/companion/games/doanvat.ts";
import { QUESTIONS, THINGS_RAW } from "../lib/companion/games/doanvat-data.ts";
import { LINES } from "../lib/companion/games/lines.ts";
import { clean, hintWord, isRude, judge, lacWord, last, options, starter, WORDS } from "../lib/companion/games/noitu.ts";
import { FACTS, nextFact, statements } from "../lib/companion/games/thathaybia.ts";

const unique = (a: unknown[]) => new Set(a).size === a.length;
const artExists = (name: string) => existsSync(new URL(`../public${propSrc(name)}`, import.meta.url));

test("đoán vật: bảng đủ lớn, không hai vật trùng hết thuộc tính, không có đặc điểm lạ", () => {
  assert.ok(THINGS.length >= 60 && QUESTIONS.length >= 20);
  assert.ok(unique(THINGS.map((t) => t.id)) && unique(THINGS.map((t) => t.name)));
  const rows = new Map<string, string>();
  for (const t of THINGS) {
    const row = ATTRS.map((a) => t.values[a]).join();
    assert.equal(rows.get(row), undefined, `${t.name} trùng ${rows.get(row)}`);
    rows.set(row, t.name);
  }
  for (const [id, , , , has] of THINGS_RAW) for (const tag of has.split(" ")) assert.ok((ATTRS as string[]).includes(tag.replace("?", "")), `${id}: ${tag}`);
  for (const t of THINGS) if (t.art) assert.ok(artExists(t.art), `thiếu hình ${t.art}`);
});

/** Chơi một ván Lạc đoán; `flip` là câu thứ mấy bé trả lời lệch. */
function lacPlays(id: string, seed: number, flip = -1) {
  const t = THINGS.find((x) => x.id === id)!;
  const rand = rng(seed);
  let g = newGuesser();
  const asked: string[] = [];
  for (let i = 0; i < 30; i++) {
    const s = nextStep(g, rand);
    if (s.kind === "giveup") return { won: false, asked };
    if (s.kind === "guess") {
      if (s.thing.id === id) return { won: true, asked };
      g = rejectGuess(g, s.thing.id);
      continue;
    }
    asked.push(s.attr);
    let a: Answer = t.values[s.attr];
    if (asked.length - 1 === flip) a = a === "co" ? "khong" : "co";
    g = answerWith(g, s.attr, a);
  }
  throw new Error("không kết thúc");
}

test("đoán vật: trả lời đúng thì Lạc tìm ra trong 10 câu; lệch một câu vẫn thường tìm ra", () => {
  let right = 0, bent = 0, total = 0;
  for (const t of THINGS) for (const seed of [1, 7]) {
    const a = lacPlays(t.id, seed);
    assert.ok(a.asked.length <= MAX_ASK && unique(a.asked));
    right += +a.won;
    bent += +lacPlays(t.id, seed, 2).won;
    total++;
  }
  assert.ok(right / total >= 0.97, `đúng ${right}/${total}`);
  assert.ok(bent / total >= 0.75, `lệch một câu ${bent}/${total}`);
  assert.deepEqual(lacPlays("meo", 5), lacPlays("meo", 5), "cùng seed cùng ván");
  assert.ok(new Set([1, 2, 3, 4, 5, 6, 7, 8].map((s) => lacPlays("meo", s).asked[0])).size > 1, "ván sau khác ván trước");
});

test("đoán vật: Lạc nghĩ, con đoán luôn thu hẹp và không loại mất đáp án", () => {
  for (let seed = 0; seed < 40; seed++) {
    const rand = rng(seed);
    let h: Hunt = { secret: pickSecret([], 3, rand).id, asked: [], wrong: [] };
    for (let i = 0; i < 40; i++) {
      const offer = offerQuestions(h, rand);
      if (!offer.length) break;
      assert.ok(offer.length <= 4 && unique(offer));
      const before = candidates(h).length;
      h = askLac(h, offer[0]);
      assert.ok(candidates(h).length <= before && candidates(h).some((t) => t.id === h.secret));
    }
    assert.equal(candidates(h).length, 1);
  }
  assert.ok(pickSecret([], 1, rng(3)).level === 1);
});

test("câu đố: đủ câu ba nấc, đáp án không lẫn nhau, so không dấu", () => {
  assert.ok(RIDDLES.length >= 60);
  assert.ok(unique(RIDDLES.map((r) => r.id)) && unique(RIDDLES.map((r) => r.q)) && unique(RIDDLES.map((r) => plain(r.answer)).filter((a) => a !== "bong" && a !== "cai bong")));
  for (const level of [1, 2, 3] as const) assert.ok(RIDDLES.filter((r) => r.level === level).length >= 18);
  for (const r of RIDDLES) {
    assert.equal(r.hints.length, 3, r.id);
    assert.ok(isRight(r, r.answer) && isRight(r, plain(r.answer).toUpperCase()), r.id);
    assert.ok(!isRight(r, "") && !isRight(r, "xyz"));
    for (const h of r.hints) assert.ok(!` ${h.toLowerCase()} `.includes(` ${r.answer.toLowerCase()} `), `${r.id}: gợi ý lộ đáp án`);
    const ideas = ideasFor(r, rng(1));
    assert.equal(ideas.filter((i) => isRight(r, i)).length, 1, `${r.id}: ${ideas}`);
    if (r.art) assert.ok(artExists(r.art), `thiếu hình ${r.art}`);
  }
  const meo = RIDDLES.find((r) => r.id === "meo")!;
  assert.ok(isRight(meo, "Mèo") && isRight(meo, "con meo") && !isRight(meo, "con chó"));
});

test("không lặp câu đã gặp; hết câu mới thì dùng câu cũ nhất", () => {
  const seen: string[] = [];
  const level1 = RIDDLES.filter((r) => r.level === 1).length;
  for (let i = 0; i < level1; i++) {
    const r = roundOf(seen, 1, rng(i))[0];
    assert.ok(!seen.includes(r.id) && r.level === 1);
    seen.push(r.id);
  }
  assert.equal(roundOf(seen, 1, rng(9))[0].level, 2, "hết nấc 1 thì lấy câu mới nấc gần nhất");
  assert.deepEqual(pickFresh([{ id: "a" }, { id: "b" }], ["b", "a"], 1, rng(1)), [{ id: "b" }]);
});

test("nấc khó: trôi ba câu thì lên, bí hai câu thì xuống", () => {
  let t = tune(1);
  t = adapt(adapt(t, true), true);
  assert.equal(t.level, 1);
  assert.equal(adapt(t, true).level, 2);
  assert.equal(adapt(adapt(adapt(t, null), true), true).level, 1);
  assert.equal(adapt(adapt(tune(3), false), false).level, 2);
  assert.equal(adapt(adapt(tune(1), false), false).level, 1);
});

test("nối từ: từ điển đủ lớn, tỉ lệ cụt thấp, Lạc không đẩy bé vào ngõ cụt", () => {
  assert.ok(WORDS.length >= 900 && unique([...WORDS]));
  for (const w of WORDS) assert.equal(w.split(" ").length, 2, w);
  for (const w of WORDS) assert.ok(!isRude(w), w);
  const dead = WORDS.filter((w) => !options(last(w), []).length).length / WORDS.length;
  console.log(`nối từ: ${WORDS.length} từ, cụt ${(dead * 100).toFixed(1)}%`);
  assert.ok(dead < 0.3, String(dead));
  for (let seed = 0; seed < 60; seed++) {
    const rand = rng(seed), used = [starter([], [], rand)];
    assert.ok(options(last(used[0]), used).length >= 5);
    for (const level of [1, 2, 3] as const) {
      const w = lacWord(last(used[0]), used, level, rand)!;
      assert.ok(w.startsWith(`${last(used[0])} `) && !used.includes(w));
      assert.ok(options(last(w), [...used, w]).length > 0, w);
      assert.equal(guardInput(w), "ok", w);
    }
    assert.ok(hintWord(last(used[0]), used, rand));
  }
});

test("nối từ: kiểm từ của bé", () => {
  assert.deepEqual(judge("Học  Sinh", "học", []), { kind: "ok", word: "học sinh" });
  assert.deepEqual(judge("hoc sinh", "học", []), { kind: "ok", word: "học sinh" });
  assert.equal(judge("học sinh", "học", ["học sinh"]).kind, "used");
  assert.equal(judge("sinh vật", "học", []).kind, "start");
  assert.equal(judge("học", "học", []).kind, "shape");
  assert.equal(judge("học lung tung", "học", []).kind, "shape");
  assert.equal(judge("học xyz", "học", []).kind, "unknown");
  assert.equal(judge("chó đẻ", "chó", []).kind, "rude");
  assert.equal(clean("Hoà"), clean("hòa"));
  assert.equal(clean("thuỷ"), clean("thủy"));
});

test("hai thật một bịa: đủ bộ, giải thích ngắn, đúng một câu bịa", () => {
  assert.ok(FACTS.length >= 40 && unique(FACTS.map((f) => f.id)));
  assert.ok(unique(FACTS.flatMap((f) => [...f.truths, f.lie])));
  for (const f of FACTS) {
    assert.ok(syllables(f.why) <= 35, `${f.id}: ${syllables(f.why)} tiếng`);
    assert.equal(statements(f, rng(2)).filter((s) => s.lie).length, 1);
  }
  const seen = FACTS.slice(1).map((f) => f.id);
  assert.equal(nextFact(seen, 3, rng(1)).id, FACTS[0].id);
});

test("lời Lạc: mỗi loại ít nhất sáu câu khác nhau, không câu cấm", () => {
  for (const [kind, list] of Object.entries(LINES)) {
    assert.ok(list.length >= 6 && unique([...list]), kind);
    for (const s of list) assert.equal(bannedIn(s), null, s);
  }
  for (const s of [...RIDDLES.flatMap((r) => [r.q, ...r.hints]), ...FACTS.flatMap((f) => [...f.truths, f.lie, f.why])]) assert.equal(bannedIn(s), null, s);
});
