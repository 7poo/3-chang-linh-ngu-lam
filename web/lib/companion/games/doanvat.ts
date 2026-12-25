// Đoán vật, hai chiều. Lạc chọn câu hỏi chia đôi tập còn lại tốt nhất; một câu trả lời lệch chỉ làm tụt hạng, không loại hẳn.
import { QUESTIONS, THINGS_RAW, type Attr } from "./doanvat-data.ts";
import { pick, pickFresh, shuffle, type Level, type Rand } from "./common.ts";

export type Answer = "co" | "khong" | "luc";
export type Thing = { id: string; name: string; level: Level; art: string; values: Record<Attr, Answer> };
export { QUESTIONS, type Attr };
export const ATTRS = QUESTIONS.map((q) => q[0]) as Attr[];
export const questionText = (a: Attr): string => QUESTIONS.find((q) => q[0] === a)![1];
export const questionShort = (a: Attr): string => QUESTIONS.find((q) => q[0] === a)![2];

export const THINGS: Thing[] = THINGS_RAW.map(([id, name, level, art, has]) => {
  const tags = new Set(has.split(" "));
  const values = Object.fromEntries(ATTRS.map((a) => [a, tags.has(a) ? "co" : tags.has(a + "?") ? "luc" : "khong"])) as Record<Attr, Answer>;
  return { id, name, level, art, values };
});

/** Xác suất bé trả lời `said` khi bảng ghi `truth`; không bao giờ bằng 0 nên một câu lệch không giết đáp án. */
const LIKE: Record<Answer, Record<Answer, number>> = {
  co: { co: 0.9, luc: 0.07, khong: 0.03 },
  khong: { co: 0.03, luc: 0.05, khong: 0.92 },
  luc: { co: 0.45, luc: 0.3, khong: 0.25 },
};

export const MAX_ASK = 10;
export const MAX_GUESS = 2;
export type Guesser = { asked: { attr: Attr; answer: Answer }[]; wrong: string[] };
export const newGuesser = (): Guesser => ({ asked: [], wrong: [] });

/** Xếp hạng mọi vật theo xác suất. */
export function ranking(g: Guesser, things: Thing[] = THINGS): { thing: Thing; p: number }[] {
  const scored = things.filter((t) => !g.wrong.includes(t.id))
    .map((thing) => ({ thing, p: g.asked.reduce((p, q) => p * LIKE[thing.values[q.attr]][q.answer], 1) }));
  const sum = scored.reduce((s, x) => s + x.p, 0) || 1;
  return scored.map((x) => ({ thing: x.thing, p: x.p / sum })).sort((a, b) => b.p - a.p);
}

const entropy = (ps: number[]) => ps.reduce((h, p) => (p > 0 ? h - p * Math.log2(p) : h), 0);
function gain(rank: { thing: Thing; p: number }[], attr: Attr): number {
  let after = 0;
  for (const answer of ["co", "khong", "luc"] as const) {
    const joint = rank.map((x) => x.p * LIKE[x.thing.values[attr]][answer]);
    const pa = joint.reduce((s, v) => s + v, 0);
    if (pa > 0) after += pa * entropy(joint.map((v) => v / pa));
  }
  return entropy(rank.map((x) => x.p)) - after;
}

export type GuessStep = { kind: "ask"; attr: Attr } | { kind: "guess"; thing: Thing } | { kind: "giveup" };

/** Bước kế tiếp của Lạc. `rand` xoay nhẹ giữa các câu gần tốt nhất để ván sau khác ván trước. */
export function nextStep(g: Guesser, rand: Rand): GuessStep {
  if (g.wrong.length >= MAX_GUESS) return { kind: "giveup" };
  const rank = ranking(g);
  const left = ATTRS.filter((a) => !g.asked.some((q) => q.attr === a));
  const sure = rank[0].p >= 0.85 && (g.asked.length >= 5 || rank[0].p >= 0.97);
  if (sure || g.asked.length >= MAX_ASK || !left.length) return { kind: "guess", thing: rank[0].thing };
  const gains = left.map((attr) => ({ attr, g: gain(rank, attr) })).sort((a, b) => b.g - a.g);
  const slack = g.asked.length === 0 ? 0.75 : 0.93;
  return { kind: "ask", attr: pick(gains.filter((x) => x.g >= gains[0].g * slack), rand).attr };
}
export const answerWith = (g: Guesser, attr: Attr, answer: Answer): Guesser => ({ ...g, asked: [...g.asked, { attr, answer }] });
export const rejectGuess = (g: Guesser, id: string): Guesser => ({ ...g, wrong: [...g.wrong, id] });

// ---------- Lạc nghĩ, con đoán ----------
export function pickSecret(seen: readonly string[], level: Level, rand: Rand): Thing {
  return pickFresh(THINGS.filter((t) => t.level <= level), seen, 1, rand)[0];
}
export type Hunt = { secret: string; asked: { attr: Attr; answer: Answer }[]; wrong: string[] };
export const thingById = (id: string): Thing => THINGS.find((t) => t.id === id)!;
export const ANSWER_SAY: Record<Answer, string> = { co: "Có", khong: "Không", luc: "Lúc có, lúc không" };

/** Các vật còn hợp với mọi điều Lạc đã đáp. */
export function candidates(h: Hunt): Thing[] {
  const secret = thingById(h.secret);
  return THINGS.filter((t) => !h.wrong.includes(t.id) && h.asked.every((q) => t.values[q.attr] === secret.values[q.attr]));
}
/** 3 đến 4 câu hữu ích nhất còn lại, xáo nhẹ để câu tốt nhất không luôn nằm đầu. Hết câu chia được thì rỗng. */
export function offerQuestions(h: Hunt, rand: Rand, n = 3): Attr[] {
  const rank = candidates(h).map((thing, _, all) => ({ thing, p: 1 / all.length }));
  if (rank.length <= 1) return [];
  return shuffle(ATTRS.filter((a) => !h.asked.some((q) => q.attr === a))
    .map((attr) => ({ attr, g: gain(rank, attr) }))
    .filter((x) => rank.some((r) => r.thing.values[x.attr] !== rank[0].thing.values[x.attr]))
    .sort((a, b) => b.g - a.g)
    .slice(0, n + 1), rand).slice(0, n).map((x) => x.attr);
}
export const askLac = (h: Hunt, attr: Attr): Hunt => ({ ...h, asked: [...h.asked, { attr, answer: thingById(h.secret).values[attr] }] });
