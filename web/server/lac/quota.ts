// docs/38: trần lượt gọi AI của màn "Lạc" và "Xưởng trò chơi", mỗi bé mỗi ngày.
// Đếm trong bộ nhớ tiến trình: khởi động lại là về 0, nhiều tiến trình thì mỗi tiến trình đếm riêng.
import { now } from "../clock.ts";

export type LacKind = "chat" | "game" | "sprite";
export const LAC_LIMITS: Record<LacKind, number> = { chat: 150, game: 25, sprite: 120 };
const used = new Map<string, { day: number; n: number }>();
const busy = new Set<string>();
/** Ngày theo giờ Việt Nam (UTC+7). */
const today = () => Math.floor((now() + 7 * 3_600_000) / 86_400_000);

/**
 * Xin một lượt. Trả hàm nhả lượt (gọi nhiều lần cũng được), hoặc null nếu đã hết lượt hôm nay.
 * `chat` và `game` còn trả null khi bé đang có một yêu cầu cùng loại; `sprite` chạy song song được.
 */
export function admitLac(childId: string, kind: LacKind): (() => void) | null {
  const key = `${kind}:${childId}`, day = today(), u = used.get(key), n = u?.day === day ? u.n : 0;
  if (n >= LAC_LIMITS[kind] || busy.has(key)) return null;
  used.set(key, { day, n: n + 1 });
  if (kind === "sprite") return () => {};
  busy.add(key);
  let held = true;
  return () => { if (held) { held = false; busy.delete(key); } };
}

/** Đã hết trần hôm nay (khác với đang bận một yêu cầu cùng loại). */
export function lacFull(childId: string, kind: LacKind): boolean {
  const u = used.get(`${kind}:${childId}`);
  return u?.day === today() && u.n >= LAC_LIMITS[kind];
}
