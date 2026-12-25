// Danh sách bộ giải. Bài nào không qua checkLesson thì coi như không giải được.
import type { Lesson, SolveResult, Solver } from "../contract.ts";
import { checkLesson } from "../check.ts";
import { solvers as calc } from "./calc.ts";
import { solvers as words } from "./words.ts";
import { solvers as geometry } from "./geometry.ts";
import { solvers as measure } from "./measure.ts";

export const solvers: Solver[] = [...calc, ...words, ...geometry, ...measure];

function lessonOf(s: Solver, text: string): Exclude<SolveResult, null> | null {
  try {
    const r = s.solve(text);
    return r && "lesson" in r && checkLesson(r.lesson).length ? null : r;
  } catch { return null; } // đề lạ làm hỏng một bộ giải thì nhường bộ khác
}

/** Đề "bài giống thế" phải giải được thật, không thì bỏ. */
const withTwin = (s: Solver, l: Lesson): Lesson => {
  if (l.twin === undefined) return l;
  const t = lessonOf(s, l.twin);
  if (t && "lesson" in t) return l;
  const { twin: _, ...rest } = l;
  return rest;
};

/** Bộ đầu tiên trả lời được thắng; nhưng có bài thì luôn hơn hỏi lại. */
export function solve(text: string): SolveResult {
  let ask: SolveResult = null;
  for (const s of solvers) {
    const r = lessonOf(s, text);
    if (r && "lesson" in r) return { lesson: withTwin(s, r.lesson) };
    ask ??= r;
  }
  return ask;
}
