// "Những gì có trong buổi này" (docs/39): ván con vừa chơi khi sổ hành trình tắt. CHỈ nằm trong bộ nhớ trang:
// tải lại, đổi quyền, đổi trẻ, trả máy là mất. Không sessionStorage, không localStorage, không gửi đi đâu.
import { expectHeader } from "../../lib/api.ts";
import { aloneWin, BRAIN_SKILL, vnDay, type Act, type BrainType } from "../../lib/lac/journey.ts";

/** Danh tính phiên đang giữ máy (đổi trẻ, trả máy, đổi quyền đều ra phiên khác). */
const owner = () => expectHeader() ?? "";
let held: { who: string; acts: Act[] } = { who: "", acts: [] };

export function sessionActs(): Act[] {
  if (held.who !== owner()) held = { who: owner(), acts: [] };
  return held.acts;
}

export function noteSessionPlay(p: { brain: BrainType; level: number; won: boolean; errors: number; seed: number; puzzles: number; label: string; gameId?: string }): void {
  const at = Date.now();
  const act: Act = { id: `buoi_${at}`, kind: "van", at, day: vnDay(at), skill: BRAIN_SKILL[p.brain], label: p.label, ok: p.won, alone: p.won && aloneWin(p.puzzles, p.errors), variant: String(p.seed), level: p.level, by: "app", ...(p.gameId ? { ref: p.gameId } : {}) };
  held = { who: owner(), acts: [...sessionActs(), act].slice(-30) };
}

/** Nhờ trang Lạc làm tiếp một việc: gửi một câu, hoặc mở bài Lạc giảng với đúng đề đó. */
export type ForLac = { send: string } | { problem: string };
let waiting: { who: string; what: ForLac } | null = null;
export function leaveForLac(what: ForLac): void {
  waiting = { who: owner(), what };
  window.dispatchEvent(new Event("lac.next"));
}
export function takeForLac(): ForLac | null {
  const w = waiting;
  waiting = null;
  return w && w.who === owner() ? w.what : null;
}
