// Trần lượt gọi AI, đếm trong bộ nhớ tiến trình: khởi động lại là về 0, nhiều tiến trình thì mỗi tiến trình đếm riêng.
import { now } from "../../clock.ts";

export const DAILY_LIMIT = 40;
const used = new Map<string, { day: number; n: number }>();
const busy = new Set<string>();
/** Ngày theo giờ Việt Nam (UTC+7). */
const today = () => Math.floor((now() + 7 * 3_600_000) / 86_400_000);

/** Trả hàm nhả lượt, hoặc null nếu bé đang có yêu cầu khác hay đã hết lượt hôm nay. */
export function admit(childId: string): (() => void) | null {
  const day = today();
  const u = used.get(childId);
  const n = u?.day === day ? u.n : 0;
  if (busy.has(childId) || n >= DAILY_LIMIT) return null;
  used.set(childId, { day, n: n + 1 });
  busy.add(childId);
  return () => { busy.delete(childId); };
}
