// docs/34 mục 4: kiểu làm và vòng thời gian của MỘT việc. Thuần + sessionStorage (theo taskId).
// Chỉ lưu mã kiểu làm và mốc giờ, không chữ. Hết giờ chỉ là lời mời nghỉ: không bao giờ tự đánh dấu xong.
import type { TaskCategory } from "./task-catalog.ts";

export const MODES = ["t10", "t15", "free", "tham_tu", "thuyen_truong", "thuong", "c10", "c20", "tu"] as const;
export type Mode = (typeof MODES)[number];
/** ring: số phút của vòng (0 = không hẹn giờ). ran: ms đã chạy trước mốc `since`. since: null là đang dừng. */
export type Session = { mode: Mode | null; ring: 0 | 2 | 10 | 15; ran: number; since: number | null };
export const EMPTY_SESSION: Session = { mode: null, ring: 0, ran: 0, since: null };

/** Ba kiểu làm hợp với loại cảnh. Bỏ qua được: không chọn thì cứ làm. */
export function modesFor(kind: TaskCategory): Mode[] {
  if (kind === "hoc" || kind === "doc" || kind === "sang_tao") return ["t10", "t15", "free"];
  if (kind === "van_dong") return ["c10", "c20", "tu"];
  return ["tham_tu", "thuyen_truong", "thuong"];
}
export const countTo = (mode: Mode | null): number => (mode === "c10" ? 10 : mode === "c20" ? 20 : 0);

export const choose = (mode: Mode | null): Session => ({ ...EMPTY_SESSION, mode, ring: mode === "t10" ? 10 : mode === "t15" ? 15 : 0 });
export const elapsed = (s: Session, now: number): number => s.ran + (s.since === null ? 0 : Math.max(0, now - s.since));
export const run = (s: Session, now: number): Session => (s.since === null ? { ...s, since: now } : s);
export const stop = (s: Session, now: number): Session => (s.since === null ? s : { ...s, ran: elapsed(s, now), since: null });
/** Đặt vòng mới (hoặc bỏ vòng với 0), đếm lại từ đầu. */
export const setRing = (s: Session, ring: Session["ring"], now: number): Session => ({ ...s, ring, ran: 0, since: s.since === null ? null : now });
/** Phần vòng còn lại 0..1; null khi không hẹn giờ. */
export const left = (s: Session, now: number): number | null => (s.ring ? Math.max(0, 1 - elapsed(s, now) / (s.ring * 60_000)) : null);
export const due = (s: Session, now: number): boolean => left(s, now) === 0;

const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
/** Đọc chặt: thiếu hay lạ thì coi như chưa có. */
export function parseSession(raw: string | null): Session | null {
  try {
    const v = JSON.parse(raw ?? "null") as Partial<Session> | null;
    if (!v || !(v.mode === null || MODES.includes(v.mode as Mode)) || ![0, 2, 10, 15].includes(v.ring as number)) return null;
    if (!isTime(v.ran) || !(v.since === null || isTime(v.since))) return null;
    return { mode: v.mode as Mode | null, ring: v.ring as Session["ring"], ran: v.ran, since: v.since };
  } catch {
    return null;
  }
}

const key = (taskId: string) => `lac.viec.${taskId}`;
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
// sessionStorage có thể bị chặn (ném khi chỉ truy cập): hỏng thì chỉ mất việc nhớ qua tải lại.
const tab = (): Store | null => { try { return window.sessionStorage; } catch { return null; } };
export function loadSession(taskId: string, store: Store | null = tab()): Session {
  try { return parseSession(store?.getItem(key(taskId)) ?? null) ?? EMPTY_SESSION; } catch { return EMPTY_SESSION; }
}
export function saveSession(taskId: string, s: Session, store: Store | null = tab()): void {
  try { store?.setItem(key(taskId), JSON.stringify({ mode: s.mode, ring: s.ring, ran: s.ran, since: s.since })); } catch { /* không có storage */ }
}
export function clearSession(taskId: string, store: Store | null = tab()): void {
  try { store?.removeItem(key(taskId)); } catch { /* không có storage */ }
}
