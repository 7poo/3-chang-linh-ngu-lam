// Mức mở đầu của một ván, nhớ trên máy này RIÊNG theo từng con và từng kiểu suy nghĩ (brain): giỏi thám tử không đẩy khó trò cân.
import type { Brain } from "../lac/contract.ts";

export type Store = Pick<Storage, "getItem" | "setItem">;
/** `level`: mức vừa chơi. `runs`: hai ván gần nhất Ở MỨC ĐÓ (1 thắng, 0 thua). */
type Memo = { level: number; runs: string };

/** Hai kiểu có luật lạ: lần đầu bắt đầu mức 1, và các lần sau đi tiếp từ mức đang tập chứ không theo mức ghi trong trò. */
const fromOne = (t: Brain["t"]) => t === "mat_ma" || t === "can";
const key = (child: string, brain: Brain["t"]) => `lac-xuong-muc:${child}:${brain}`;

function read(store: Store | null, child: string, brain: Brain["t"]): Memo | null {
  try {
    const m = JSON.parse(store?.getItem(key(child, brain)) ?? "null") as Memo | null;
    return m && Number.isInteger(m.level) && typeof m.runs === "string" ? m : null;
  } catch { return null; /* chế độ riêng tư, dữ liệu hỏng */ }
}

/** Thắng hai ván thì khó thêm một mức, thua hai ván thì dễ bớt. */
export function openingLevel(store: Store | null, child: string, brain: Brain["t"], specLevel: number): number {
  const m = read(store, child, brain);
  const base = fromOne(brain) ? m?.level ?? 1 : specLevel;
  const move = m?.runs === "11" ? 1 : m?.runs === "00" ? -1 : 0;
  return Math.min(5, Math.max(1, base + move));
}

export function rememberRun(store: Store | null, child: string, brain: Brain["t"], level: number, win: boolean): void {
  const m = read(store, child, brain);
  const runs = ((m?.level === level ? m.runs : "") + (win ? "1" : "0")).slice(-2);
  try { store?.setItem(key(child, brain), JSON.stringify({ level, runs })); } catch { /* chế độ riêng tư */ }
}
