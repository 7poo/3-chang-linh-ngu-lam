// docs/39 mục 5, "Mật mã": đoán dãy hình bí mật, mỗi lần đoán được báo từng ô. Thuần: sinh đề, chấm, giải.
import { int, shuffle, type Seeded } from "./rng.ts";

/** 2: đúng chỗ. 1: có trong dãy nhưng sai chỗ. 0: không có (hoặc đã đủ). */
export type Mark = 0 | 1 | 2;
export type CodeRule = { n: 4 | 5 | 6; len: 3 | 4; repeat: boolean; budget: number };

/** Mức tăng số hình, độ dài, rồi cho lặp hình. Số lần đoán đo bằng máy giải trong tests/xuong-kieu-moi. */
export const codeRule = (level: number): CodeRule => ([
  { n: 4, len: 3, repeat: false, budget: 4 },
  { n: 5, len: 3, repeat: false, budget: 5 },
  { n: 5, len: 4, repeat: false, budget: 5 },
  { n: 6, len: 4, repeat: false, budget: 6 },
  { n: 6, len: 4, repeat: true, budget: 7 },
] as const)[Math.min(5, Math.max(1, level)) - 1];

export function makeSecret(s: Seeded, r: Pick<CodeRule, "n" | "len" | "repeat">): number[] {
  if (r.repeat) return Array.from({ length: r.len }, () => int(s, 0, r.n - 1));
  return shuffle(s, Array.from({ length: r.n }, (_, i) => i)).slice(0, r.len);
}

/** Đúng chỗ được tính trước; hình còn lại trong đề mới được báo "sai chỗ", mỗi hình một lần. */
export function scoreGuess(secret: number[], guess: number[]): Mark[] {
  const marks: Mark[] = guess.map((g, i) => (g === secret[i] ? 2 : 0));
  const left = secret.filter((_, i) => marks[i] !== 2);
  guess.forEach((g, i) => {
    if (marks[i] === 2) return;
    const at = left.indexOf(g);
    if (at >= 0) { marks[i] = 1; left.splice(at, 1); }
  });
  return marks;
}

export function allCodes(r: Pick<CodeRule, "n" | "len" | "repeat">): number[][] {
  let out: number[][] = [[]];
  for (let k = 0; k < r.len; k++) out = out.flatMap((c) => Array.from({ length: r.n }, (_, i) => i).filter((i) => r.repeat || !c.includes(i)).map((i) => [...c, i]));
  return out;
}

export type Row = { guess: number[]; marks: Mark[] };
/** Những dãy còn khớp mọi phản hồi đã nhận. */
export const consistent = (codes: number[][], rows: Row[]): number[][] =>
  codes.filter((c) => rows.every((r) => scoreGuess(c, r.guess).every((m, i) => m === r.marks[i])));
