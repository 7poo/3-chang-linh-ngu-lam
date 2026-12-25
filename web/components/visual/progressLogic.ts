// Logic thuần cho màn Tiến bộ / Của tớ (không React, kiểm được bằng node --test).
import { opOf, type Operation } from "../../lib/activity-series.ts";
import { shiftDay, type ApiProfile } from "../../lib/api.ts";
import { CATEGORY_INFO, categoryOf, type TaskCategory } from "../../lib/task-catalog.ts";
import type { Task } from "../../lib/tasks.ts";
import { taskArt } from "../../lib/task-art.ts";

const WD = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const at = (day: string) => new Date(`${day}T00:00:00`);
/** "T4", "CN"… từ ngày yyyy-mm-dd. */
export const weekdayShort = (day: string): string => WD[at(day).getDay()];
/** "22/12" từ yyyy-mm-dd. */
export const dateShort = (day: string): string => `${day.slice(8, 10)}/${day.slice(5, 7)}`;
export const OP_SYMBOL: Record<Operation, string> = { add: "+", sub: "−", mul: "×", div: ":" };
export const OP_NAME: Record<Operation, string> = { add: "Cộng", sub: "Trừ", mul: "Nhân", div: "Chia" };
/** Tối đa bốn vạch trục Y: bỏ bớt cách một vạch khi có hơn bốn (luôn giữ 0 và vạch lớn nhất). */
export function displayTicks(ticks: number[]): number[] {
  if (ticks.length <= 4) return ticks;
  const out = ticks.filter((_, i) => i % 2 === 0);
  return out.length <= 4 ? out : [out[0], out[Math.floor(out.length / 2)], out[out.length - 1]];
}
/** Nhãn trục X: 7 ngày hiện thứ; 28 ngày hiện dd/MM mỗi 5 cột và cột cuối. */
export function xLabel(day: string, index: number, count: number, range: 7 | 28): string {
  if (range === 7) return weekdayShort(day);
  return index % 5 === 0 || index === count - 1 ? dateShort(day) : "";
}

// ---------- "Của tớ": kệ những điều bé đã làm ----------

/** Khung ngày hiện cho bé: bằng cửa sổ máy chủ trả việc cho bé (14 ngày trước) cộng hôm nay. */
export const GARDEN_DAYS = 15;
/** Loại việc thuộc việc học: tắt đồng ý hồ sơ học tập thì không đưa vào vườn. */
const LEARNING: ReadonlySet<TaskCategory> = new Set<TaskCategory>(["hoc", "doc"]);
export type GardenItem = {
  /** "drawing", "story", "note" (chuyện "Món tớ thích") do trang Kệ ghép thêm, không qua gardenDays. */
  id: string; day: string; type: "task" | "lesson" | "drawing" | "story" | "note"; art: string;
  /** Tên trên thẻ phóng to; ref là mã để đặt vào phòng. */
  title?: string;
  ref?: string;
  /** Tên loại việc (hoặc "Toán"): dùng cho nhãn đọc màn hình. */
  label: string;
  /** Bé làm gì, nói bằng lời của bé. */
  say: string;
  op: Operation | null;
  /** Lời ba mẹ nhắn ở việc này (mới nhất). */
  note: string | null;
};
export type GardenDay = { day: string; items: GardenItem[] };

/**
 * Mỗi việc bé đã làm xong (báo xong hoặc ba mẹ đã xác nhận, không phân biệt) và mỗi bài Hỏi bài đã thử là một hình.
 * Gom theo ngày, mới nhất trước; ngày không có gì thì không xuất hiện (không phải ngày xấu). Không đếm, không điểm, không chuỗi ngày.
 * `learning` false: chỉ còn việc không thuộc học tập, không đọc hồ sơ.
 */
export function gardenDays(tasks: Task[], profile: ApiProfile | null | undefined, o: { learning: boolean; now?: Date }): GardenDay[] {
  const now = o.now ?? new Date();
  const today = shiftDay(now, 0), from = shiftDay(now, 1 - GARDEN_DAYS);
  const items: GardenItem[] = [];
  for (const t of tasks) {
    if (t.status !== "child_reported_done" && t.status !== "parent_confirmed") continue;
    const category = categoryOf(t);
    if (!o.learning && LEARNING.has(category)) continue;
    const reported = [...t.events].reverse().find((e) => e.type === "child_report_done");
    const day = reported ? new Date(reported.at).toLocaleDateString("en-CA") : t.dueDate;
    const info = CATEGORY_INFO[category];
    items.push({ id: `task-${t.id}`, day, type: "task", ref: `viec:${t.id}`, title: t.title, art: taskArt(t), label: info.label, say: `Tớ đã làm: ${t.title}`, op: null, note: t.feedback.at(-1)?.text ?? null });
  }
  if (o.learning && profile) {
    // Máy chủ không gửi mã bài hay mã phiên cho bé. Một bài có nhiều nhất một kết quả ở mỗi bước (PLAN, CALC), nên số bài
    // của một ngày, một phép, một mức = số kết quả ở bước có nhiều kết quả hơn.
    const groups = new Map<string, { day: string; op: Operation | null; steps: Map<string, Set<string>> }>();
    for (const t of profile.tracks) for (const h of t.history) {
      const [step, , level] = t.track_id.split(".");
      const op = opOf(t.track_id);
      const key = `${h.local_day}-${op ?? "khac"}-${level ?? ""}`;
      const g = groups.get(key) ?? { day: h.local_day, op, steps: new Map<string, Set<string>>() };
      groups.set(key, g);
      g.steps.set(step, (g.steps.get(step) ?? new Set<string>()).add(h.observation_id));
    }
    for (const [key, g] of groups) {
      const count = Math.max(...[...g.steps.values()].map((x) => x.size));
      const say = g.op ? `Tớ đã thử một bài toán ${OP_NAME[g.op].toLowerCase()}.` : "Tớ đã thử một bài toán.";
      for (let i = 0; i < count; i++) items.push({ id: `lesson-${key}-${i}`, day: g.day, type: "lesson", art: "math-blocks", label: "Toán", say, op: g.op, note: null });
    }
  }
  return groupDays(items.filter((i) => i.day >= from && i.day <= today));
}

const groupDays = (items: GardenItem[]): GardenDay[] => {
  const byDay = new Map<string, GardenItem[]>();
  for (const i of items) byDay.set(i.day, [...(byDay.get(i.day) ?? []), i]);
  return [...byDay].sort(([a], [b]) => b.localeCompare(a)).map(([day, list]) => ({ day, items: list }));
};

export const SHELF_FILTERS = ["tat-ca", "tranh", "truyen", "thich"] as const;
export type ShelfFilter = (typeof SHELF_FILTERS)[number];
/** Vật trên kệ: việc và bài trong vườn, cộng tranh, truyện, chuyện món thích (không giới hạn khung ngày); rồi lọc. */
export function shelfDays(garden: GardenDay[], extra: GardenItem[], filter: ShelfFilter, liked: ReadonlySet<string>): GardenDay[] {
  const all = [...extra, ...garden.flatMap((d) => d.items)];
  return groupDays(all.filter((i) => filter === "tat-ca" || (filter === "tranh" ? i.type === "drawing" : filter === "truyen" ? i.type === "story" : i.type === "note" || liked.has(i.id))));
}

/** "Hôm nay", "Hôm qua", hoặc "T3 16/12". */
export const gardenDayName = (day: string, now: Date = new Date()): string =>
  day === shiftDay(now, 0) ? "Hôm nay" : day === shiftDay(now, -1) ? "Hôm qua" : `${weekdayShort(day)} ${dateShort(day)}`;
