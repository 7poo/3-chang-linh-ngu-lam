// docs/38 "Mưu", kiểu thám tử: nghi phạm khác nhau bằng nón, kính, áo, khăn do MÃ vẽ lên hình. Manh mối sinh sao cho đúng một bạn khớp hết.
import { int, shuffle, type Seeded } from "./rng.ts";

export const COLORS = ["đỏ", "xanh", "vàng"] as const;
export const HEX = ["#ff4d5e", "#2f7df6", "#ffc21a"] as const;
/** hat: -1 không đội nón, 0..2 màu nón. shirt: màu áo. */
export type Suspect = { hat: -1 | 0 | 1 | 2; glasses: boolean; shirt: 0 | 1 | 2; scarf: boolean };
export type Clue = { text: string; color?: number; test: (s: Suspect, i: number, all: Suspect[]) => boolean };
/** `lies`: số manh mối nói dối (0 hoặc 1). */
export type Case = { suspects: Suspect[]; clues: Clue[]; culprit: number; lies: 0 | 1 };
export const colsFor = (n: number) => (n <= 4 ? 2 : n <= 6 ? 3 : 4);
/** Các bạn đứng sát trái, phải trong cùng một hàng. */
export const beside = (all: Suspect[], i: number): Suspect[] => {
  const c = colsFor(all.length);
  return [i % c > 0 ? all[i - 1] : undefined, i % c < c - 1 ? all[i + 1] : undefined].filter((x): x is Suspect => !!x);
};
/** Những bạn hợp với manh mối: khớp hết, hoặc khớp đúng số câu thật khi có câu nói dối. */
export const fits = (c: Pick<Case, "suspects" | "clues" | "lies">): number[] =>
  c.suspects.flatMap((x, i) => (c.clues.filter((q) => q.test(x, i, c.suspects)).length === c.clues.length - c.lies ? [i] : []));

function allClues(all: Suspect[], culprit: number, level: number): Clue[] {
  const out: Clue[] = [];
  const add = (text: string, test: Clue["test"], color?: number) => { if (test(all[culprit], culprit, all)) out.push({ text, test, ...(color === undefined ? {} : { color }) }); };
  // Từ mức 4: manh mối phải nhìn sang bạn bên cạnh.
  if (level >= 4) {
    add("Đứng cạnh một bạn đội nón", (_s, i, a) => beside(a, i).some((x) => x.hat >= 0));
    add("Đứng cạnh một bạn đeo kính", (_s, i, a) => beside(a, i).some((x) => x.glasses));
    add("Không đứng cạnh bạn nào quàng khăn", (_s, i, a) => !beside(a, i).some((x) => x.scarf));
    COLORS.forEach((name, k) => add(`Đứng cạnh một bạn áo ${name}`, (_s, i, a) => beside(a, i).some((x) => x.shirt === k), k));
  }
  add("Thủ phạm đội nón", (s) => s.hat >= 0);
  add("Thủ phạm không đội nón", (s) => s.hat < 0);
  add("Thủ phạm đeo kính", (s) => s.glasses);
  add("Thủ phạm không đeo kính", (s) => !s.glasses);
  add("Thủ phạm quàng khăn", (s) => s.scarf);
  add("Thủ phạm không quàng khăn", (s) => !s.scarf);
  COLORS.forEach((name, i) => {
    add(`Áo màu ${name}`, (s) => s.shirt === i, i);
    add(`Nón màu ${name}`, (s) => s.hat === i, i);
    // Câu phủ định phải suy luận thêm một bước: từ mức 3 mới có.
    if (level >= 3) {
      add(`Áo không phải màu ${name}`, (s) => s.shirt !== i, i);
      add(`Không đội nón ${name}`, (s) => s.hat !== i, i);
    }
  });
  return out;
}

/** `n` nghi phạm khác nhau, tái hiện được từ hạt. */
export function suspectsFor(s: Seeded, n: number): Suspect[] {
  const seen = new Set<string>(), out: Suspect[] = [];
  while (out.length < n) {
    const x: Suspect = { hat: (int(s, 0, 3) - 1) as Suspect["hat"], glasses: int(s, 0, 1) === 1, shirt: int(s, 0, 2) as Suspect["shirt"], scarf: int(s, 0, 1) === 1 };
    const key = JSON.stringify(x);
    if (!seen.has(key)) { seen.add(key); out.push(x); }
  }
  return out;
}
/** Mọi manh mối ĐÚNG về thủ phạm mà bé được chọn khi ra đề. */
export const cluesFor = (suspects: Suspect[], culprit: number): Clue[] => allClues(suspects, culprit, 4);

export function makeCase(s: Seeded, n: number, level: number): Case {
  for (;;) {
    const suspects = suspectsFor(s, n);
    const culprit = int(s, 0, n - 1);
    const pool = shuffle(s, allClues(suspects, culprit, level));
    if (level >= 5) {
      // Ba manh mối, đúng một câu nói dối; chỉ một bạn khớp đúng hai câu.
      const lie = shuffle(s, allClues(suspects, int(s, 0, n - 1), level)).find((q) => !q.test(suspects[culprit], culprit, suspects));
      if (!lie || pool.length < 2) continue;
      const clues = shuffle(s, [pool[0], pool[1], lie]);
      const made: Case = { suspects, clues, culprit, lies: 1 };
      if (new Set(clues.map((q) => q.text)).size === 3 && fits(made).length === 1) return made;
      continue;
    }
    let left = suspects.map((_, i) => i);
    const clues: Clue[] = [];
    for (const c of pool) {
      const next = left.filter((i) => c.test(suspects[i], i, suspects));
      if (next.length === left.length) continue;
      // Manh mối đầu không được loại gần hết: phải ghép ít nhất hai manh mối.
      if (next.length === 1 && !clues.length) continue;
      clues.push(c);
      left = next;
      if (left.length === 1) break;
    }
    if (left.length !== 1) continue;
    // Bỏ manh mối thừa.
    for (let i = clues.length - 1; i >= 0; i--) {
      if (fits({ suspects, clues: clues.filter((_, j) => j !== i), lies: 0 }).length === 1) clues.splice(i, 1);
    }
    if (clues.length >= 2 && clues.length <= 4) return { suspects, clues, culprit, lies: 0 };
  }
}
