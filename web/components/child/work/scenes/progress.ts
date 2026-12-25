// Phần thuần của cảnh việc: từ done/total ra mức tiến và số "món" đã xong. Mỗi cảnh có ITEMS món, chia đều cho 1 tới 7 bước.
export const ITEMS = 7;
export function progressOf(done: number, total: number, state: "ready" | "working" | "paused" | "finished"): number {
  if (total > 0) return Math.min(1, Math.max(0, done / total));
  return state === "finished" ? 1 : state === "ready" ? 0 : 0.5;
}
/** total ≤ ITEMS thì bước nào cũng đổi ít nhất một món; chưa xong hết thì không bao giờ đủ ITEMS. */
export const itemsDone = (p: number): number => (p >= 1 ? ITEMS : Math.min(ITEMS - 1, Math.round(p * ITEMS)));
