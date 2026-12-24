// Cách đếm và lọc cho màn "Hôm nay" của ba mẹ (docs/23 PH2). Thuần: không React, kiểm được bằng node --test.
// Quy tắc: mỗi việc đếm đúng MỘT lần, theo ngày dự kiến và trạng thái hiện tại. Bản nháp, việc hủy không được đếm.
// Việc mở lại rời "Đã xác nhận" vì nhóm luôn suy ra từ trạng thái hiện tại, không cộng dồn.
import { shiftDay, TASK_WINDOW } from "./api.ts";
import type { Task } from "./tasks.ts";

export type Bucket = "help" | "wait" | "done" | "other";
/** Ba ô số chính. "other" (còn lại) là phần dư để ba ô + còn lại luôn bằng tổng việc trong ngày. */
export const FILTERS: Bucket[] = ["help", "wait", "done"];
export const ALL_BUCKETS: Bucket[] = ["help", "wait", "done", "other"];
export const BUCKET_LABEL: Record<Bucket, string> = { help: "Cần ba mẹ", wait: "Chờ xác nhận", done: "Đã xác nhận", other: "Chưa xong" };

/** Nhóm của một việc, ưu tiên: cần giúp > chờ ba mẹ > đã xác nhận > còn lại (đã giao, đang làm, tạm nghỉ). Nháp và việc hủy là null (không đếm). */
export function bucketOf(t: Task): Bucket | null {
  if (t.status === "draft" || t.status === "cancelled") return null;
  if (t.needsHelp && t.status !== "parent_confirmed") return "help";
  if (t.status === "child_reported_done") return "wait";
  if (t.status === "parent_confirmed") return "done";
  return "other";
}
const counted = (t: Task) => t.status !== "draft" && t.status !== "cancelled";

export function dayTasks(tasks: Task[], day: string): Task[] {
  return tasks.filter((t) => counted(t) && t.dueDate === day);
}
export type DayCounts = Record<Bucket, number> & { total: number };
export function countDay(tasks: Task[], day: string): DayCounts {
  const out = { help: 0, wait: 0, done: 0, other: 0, total: 0 };
  for (const t of dayTasks(tasks, day)) {
    out.total += 1;
    const b = bucketOf(t);
    if (b) out[b] += 1;
  }
  return out;
}
/** Như countDay nhưng chưa tải (null/undefined) trả null: giao diện hiện trạng thái đang tải, không hiện 0. */
export const countDayLoaded = (tasks: Task[] | null | undefined, day: string): DayCounts | null => (tasks ? countDay(tasks, day) : null);
/** Tiến độ trong ngày: số việc ba mẹ đã xác nhận trên tổng việc của ngày (không tính nháp, việc hủy). Chưa tải: null. */
export function todayProgress(tasks: Task[] | null | undefined, day: string): { confirmed: number; total: number } | null {
  if (!tasks) return null;
  const list = dayTasks(tasks, day);
  return { confirmed: list.filter((t) => t.status === "parent_confirmed").length, total: list.length };
}
export function listFor(tasks: Task[], day: string, filter: Bucket | null): Task[] {
  return dayTasks(tasks, day).filter((t) => !filter || bucketOf(t) === filter);
}
/** Yêu cầu giúp / chờ xác nhận còn mở từ NGÀY KHÁC: hiện riêng kèm ngày, không cộng vào số của ngày đang xem. */
export function carriedOver(tasks: Task[], day: string): Task[] {
  return tasks.filter((t) => counted(t) && t.dueDate !== day && (bucketOf(t) === "help" || bucketOf(t) === "wait"));
}
/** Yêu cầu giúp / chờ xác nhận của ĐÚNG ngày đang xem, giúp trước. Tách khỏi `carriedOver` để không lẫn việc ngày khác. */
export function needToday(tasks: Task[], day: string): Task[] {
  return dayTasks(tasks, day).filter((t) => bucketOf(t) === "help" || bucketOf(t) === "wait").sort((a, b) => (bucketOf(a) === "help" ? 0 : 1) - (bucketOf(b) === "help" ? 0 : 1));
}
/** Thứ tự ưu tiên "Cần ba mẹ": yêu cầu giúp trước, rồi việc chờ xác nhận; trong ngày đang xem trước, rồi ngày khác. */
export function needList(tasks: Task[], day: string): Task[] {
  const rank = (t: Task) => (bucketOf(t) === "help" ? 0 : 2) + (t.dueDate === day ? 0 : 1);
  return tasks.filter((t) => counted(t) && (bucketOf(t) === "help" || bucketOf(t) === "wait")).sort((a, b) => rank(a) - rank(b) || a.dueDate.localeCompare(b.dueDate));
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Ngày hợp lệ trong cửa sổ việc đang tải; ngoài đó quay về hôm nay. */
export function parseDay(raw: string | null | undefined, now: Date = new Date()): string {
  const t = shiftDay(now, 0);
  if (!raw || !DAY.test(raw) || Number.isNaN(Date.parse(raw))) return t;
  return raw < shiftDay(now, -TASK_WINDOW.before) || raw > shiftDay(now, TASK_WINDOW.after) ? t : raw;
}
export function parseFilter(raw: string | null | undefined): Bucket | null {
  return raw === "help" || raw === "wait" || raw === "done" || raw === "other" ? raw : null;
}
const KEY: Record<Bucket, string> = { help: "giup", wait: "cho", done: "xong", other: "khac" };
const FROM_KEY: Record<string, Bucket> = { giup: "help", cho: "wait", xong: "done", khac: "other" };
export const filterFromQuery = (raw: string | null | undefined): Bucket | null => (raw ? FROM_KEY[raw] ?? null : null);
/** Địa chỉ màn Hôm nay đúng ngày và bộ lọc đang xem. Ngày mặc định (hôm nay) và không lọc thì không thêm gì. */
export function overviewHref(day: string, filter: Bucket | null, now: Date = new Date()): string {
  const q = new URLSearchParams();
  if (day !== shiftDay(now, 0)) q.set("ngay", day);
  if (filter) q.set("loc", KEY[filter]);
  const s = q.toString();
  return s ? `/phu-huynh?${s}` : "/phu-huynh";
}
/** Địa chỉ quay lại do trang trước đưa vào query: chỉ nhận đường dẫn nội bộ của khu ba mẹ, nếu không thì về /phu-huynh. */
export function safeBack(raw: string | null | undefined): string {
  if (!raw || raw.length > 200 || /[\\\s]/.test(raw)) return "/phu-huynh";
  if (raw !== "/phu-huynh" && !raw.startsWith("/phu-huynh?") && !raw.startsWith("/phu-huynh/")) return "/phu-huynh";
  if (raw.includes("//") || raw.includes("..")) return "/phu-huynh";
  return raw;
}
export function dayLabel(day: string, now: Date = new Date()): string {
  const [y, m, d] = day.split("-");
  const short = `${d}/${m}`;
  if (day === shiftDay(now, 0)) return `Hôm nay, ${short}`;
  if (day === shiftDay(now, 1)) return `Ngày mai, ${short}`;
  if (day === shiftDay(now, -1)) return `Hôm qua, ${short}`;
  return `${short}/${y}`;
}
export function stepDay(day: string, delta: number, now: Date = new Date()): string {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + delta);
  return parseDay(d.toLocaleDateString("en-CA"), now) === d.toLocaleDateString("en-CA") ? d.toLocaleDateString("en-CA") : day;
}

/** Số quan sát được tính cho từng ngày trong `span` ngày gần nhất (kể cả ngày bằng 0). Thuần, kiểm được. */
export function perDay(days: string[], span: 7 | 28, now: Date = new Date()): { day: string; n: number }[] {
  const out = Array.from({ length: span }, (_, i) => ({ day: shiftDay(now, i - (span - 1)), n: 0 }));
  for (const d of days) { const hit = out.find((x) => x.day === d); if (hit) hit.n += 1; }
  return out;
}


type SessionLike = { startedAt: string; outcome: string; askedAdult: boolean };
/** Ngày theo giờ máy (yyyy-mm-dd) của một mốc ISO. */
export const localDayOf = (iso: string): string => new Date(iso).toLocaleDateString("en-CA");
/** PH2: phiên luyện tập của ĐÚNG ngày đang chọn, để đếm, danh sách và yêu cầu giúp khớp với ngày trên đầu trang. */
export const sessionsOnDay = <S extends SessionLike>(sessions: S[], day: string): S[] => sessions.filter((s) => localDayOf(s.startedAt) === day);
/** Yêu cầu giúp trong ngày chọn; riêng hôm nay còn giữ phiên đang mở dở từ ngày trước (con vẫn đang cần giúp). */
export const helpOnDay = <S extends SessionLike>(sessions: S[], day: string, todayDay: string): S[] =>
  sessions.filter((s) => s.askedAdult && (localDayOf(s.startedAt) === day || (day === todayDay && s.outcome === "active")));


// ---------- Mốc ngày thống nhất với máy chủ ----------
/** Múi giờ gia đình mặc định (UTC+7), trùng server/summary/service.ts. Dùng cho mọi mốc thời gian do máy chủ trả để "Lạc kể" và Nhật ký cùng một ngày. */
export const FAMILY_TZ_OFFSET_MS = 7 * 3600_000;
export const familyDayOf = (iso: string | number): string => new Date((typeof iso === "number" ? iso : Date.parse(iso)) + FAMILY_TZ_OFFSET_MS).toISOString().slice(0, 10);
/** Mục có mốc `at` rơi vào ngày gia đình `day` (cùng cách tính của /api/summary). */
export const summaryItemsOnDay = <I extends { at: string }>(items: I[], day: string): I[] => items.filter((i) => familyDayOf(i.at) === day);

// ---------- Gom danh sách việc dài (màn Việc của bé) ----------
export type GroupKey = "today" | "before" | "reported" | "confirmed" | "upcoming";
export const GROUP_ORDER: GroupKey[] = ["today", "before", "reported", "confirmed", "upcoming"];
/** Số việc hiện ban đầu mỗi nhóm; "xem thêm" tăng thêm GROUP_STEP. */
export const GROUP_LIMIT: Record<GroupKey, number> = { today: 3, before: 5, reported: 5, confirmed: 5, upcoming: 5 };
export const GROUP_STEP = 5;
export type GroupItem = { task: Task; showDate: boolean; dateLabel: string; ordinal?: number };
export type TaskGroup = { key: GroupKey; total: number; items: GroupItem[]; more: number };

/** Mỗi việc thuộc đúng MỘT nhóm: xác nhận > con đã báo > sắp tới (sau hôm nay) > hôm nay > việc trước (quá ngày, còn mở). Nháp, việc hủy bỏ ra. */
export function groupKeyOf(t: Task, today: string): GroupKey | null {
  if (t.status === "draft" || t.status === "cancelled") return null;
  if (t.status === "parent_confirmed") return "confirmed";
  if (t.status === "child_reported_done") return "reported";
  return t.dueDate > today ? "upcoming" : t.dueDate === today ? "today" : "before";
}
const dm = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;
const workRank = (t: Task) => (t.status === "in_progress" && !t.paused ? 0 : t.status === "in_progress" ? 1 : 2);

/**
 * Nhóm việc cho bé, chỉ trả nhóm có việc, theo thứ tự GROUP_ORDER. Mỗi nhóm có tổng, các việc đang hiện (giới hạn `limit`) và `more` = còn bao nhiêu.
 * Hôm nay: việc đang làm trước. Nhóm khác: ngày mới nhất trước. Việc không thuộc hôm nay luôn có `dateLabel` (dd/MM) để khỏi lẫn;
 * tên trùng cùng ngày trong một nhóm được đánh `ordinal` 1..n. Chưa tải (null/undefined) trả null, không phải mảng rỗng.
 */
export function groupTasks(tasks: Task[] | null | undefined, today: string, opts: { limit?: Partial<Record<GroupKey, number>> } = {}): TaskGroup[] | null {
  if (!tasks) return null;
  const buckets = new Map<GroupKey, Task[]>();
  for (const t of tasks) { const k = groupKeyOf(t, today); if (k) buckets.set(k, [...(buckets.get(k) ?? []), t]); }
  const out: TaskGroup[] = [];
  for (const key of GROUP_ORDER) {
    const list = buckets.get(key);
    if (!list?.length) continue;
    const sorted = key === "today" ? [...list].sort((a, b) => workRank(a) - workRank(b)) : [...list].sort((a, b) => b.dueDate.localeCompare(a.dueDate) || a.id.localeCompare(b.id));
    const dup = new Map<string, number>();
    for (const t of sorted) dup.set(`${t.dueDate}|${t.title}`, (dup.get(`${t.dueDate}|${t.title}`) ?? 0) + 1);
    const seen = new Map<string, number>();
    const items: GroupItem[] = sorted.slice(0, opts.limit?.[key] ?? GROUP_LIMIT[key]).map((t) => {
      const k = `${t.dueDate}|${t.title}`;
      const n = (seen.get(k) ?? 0) + 1; seen.set(k, n);
      return { task: t, showDate: t.dueDate !== today, dateLabel: dm(t.dueDate), ...((dup.get(k) ?? 0) > 1 ? { ordinal: n } : {}) };
    });
    out.push({ key, total: sorted.length, items, more: sorted.length - items.length });
  }
  return out;
}
