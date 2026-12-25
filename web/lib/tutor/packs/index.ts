// Bài soạn sẵn. Cũng phải qua checkLesson như mọi nguồn khác.
import type { SolveResult } from "../contract.ts";
import { checkLesson } from "../check.ts";
import { match } from "./all.ts";

export function findPack(text: string): SolveResult {
  const r = match(text);
  if (!r) return null;
  return "lesson" in r && checkLesson(r.lesson).length ? null : r;
}
