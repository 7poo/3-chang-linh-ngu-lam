import { RIDDLES_RAW } from "./caudo-data.ts";
import { plain, pickByLevel, shuffle, type Level, type Rand } from "./common.ts";

export type Riddle = { id: string; level: Level; q: string; answer: string; alts: string[]; art: string; hints: string[] };
export const RIDDLES: Riddle[] = RIDDLES_RAW.map(([id, level, q, answer, alts, art, ...hints]) => ({ id, level, q, answer, alts: alts ? alts.split("|") : [], art, hints }));
export const ROUND = 5;

// Chữ đứng trước tên không đổi nghĩa đáp án: "con mèo" và "mèo" là một.
const LEAD = /^(la |do la |chac la )?((con|cai|qua|trai|chiec|cay|hoa|bong|quyen|cuon|doi|ham|la|ngon|tam|cuc) )?/;
const core = (s: string) => { const p = plain(s); return p.replace(LEAD, "") || p; };

export function isRight(r: Riddle, said: string): boolean {
  const full = plain(said), c = core(said);
  if (!full) return false;
  return [r.answer, ...r.alts].some((a) => plain(a) === full || core(a) === c);
}
export const roundOf = (seen: readonly string[], level: Level, rand: Rand, n = 1, skip: string[] = []): Riddle[] =>
  pickByLevel(RIDDLES.filter((r) => !skip.includes(r.id)), seen, level, n, rand);
/** Ba đáp án để chạm khi bé ngại gõ: một đúng, hai của câu khác. */
export function ideasFor(r: Riddle, rand: Rand): string[] {
  const others = shuffle(RIDDLES.filter((x) => x.id !== r.id && !isRight(r, x.answer) && x.level <= r.level), rand).slice(0, 2);
  return shuffle([r, ...others], rand).map((x) => x.answer);
}
