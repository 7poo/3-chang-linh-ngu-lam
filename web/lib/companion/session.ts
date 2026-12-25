// docs/33 mục 4: "đã chơi trong phiên". Chỉ đếm, không ghi chơi gì; nằm ở sessionStorage nên đóng máy là quên.
const KEY = "lac.choi.played";
/** Quá chừng này thì lần chơi đó không còn tính là "vừa chơi". */
const WINDOW = 30 * 60_000;

const read = (now: number): number[] => {
  try {
    const v: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((t): t is number => typeof t === "number" && now - t < WINDOW) : [];
  } catch { return []; }
};

/** Gọi MỘT lần khi một kịch bản hoặc một ván vừa xong. Gọi dồn trong 2 giây (effect chạy đôi) chỉ tính một. */
export function markPlayed(now = Date.now()): void {
  const all = read(now);
  if (all.length && now - all[all.length - 1] < 2000) return;
  try { sessionStorage.setItem(KEY, JSON.stringify([...all, now].slice(-10))); } catch { /* không lưu được thì thôi */ }
}
export const playedCount = (now = Date.now()): number => read(now).length;
