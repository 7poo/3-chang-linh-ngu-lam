import { lapsedSelfPick } from "../../../lib/self-pick.ts";
import { planOrder } from "../../../lib/tasks.ts";
import type { Task } from "@/lib/tasks";

/** Mỗi việc hợp lệ (không nháp/hủy) thuộc ĐÚNG một nhóm. Việc con tự báo ≠ ba mẹ xác nhận: hai nhóm riêng. */
export type GroupKey = "today" | "earlier" | "reported" | "confirmed" | "upcoming";
export const GROUP_ORDER: GroupKey[] = ["today", "earlier", "reported", "confirmed", "upcoming"];

const isOpen = (t: Task) => t.status === "assigned" || t.status === "in_progress";

export function groupOf(t: Task, now: string): GroupKey | null {
  if (t.status === "draft" || t.status === "cancelled" || lapsedSelfPick(t, now)) return null;
  if (t.status === "child_reported_done") return "reported";
  if (t.status === "parent_confirmed") return "confirmed";
  if (!isOpen(t)) return null;
  // Việc con tự chọn hẹn "cuối tuần" vẫn là việc đang chờ con, không dồn xuống "Việc trước".
  if (t.origin === "child" && t.plan === "weekend" && t.dueDate < now) return "today";
  return t.dueDate === now ? "today" : t.dueDate < now ? "earlier" : "upcoming";
}

const rank = (t: Task) => (t.status === "in_progress" ? (t.paused ? 1 : 0) : 2);
/** Việc hôm nay: đầu tiên là việc kế tiếp (đang làm, tạm nghỉ, rồi mới giao; cùng mức thì theo giờ con hẹn), các việc còn lại theo giờ hẹn sáng tới tối, chưa hẹn ở sau. Các nhóm khác: ngày mới nhất trước (sắp tới: ngày gần nhất trước). */
export function groupTasks(tasks: Task[], now: string): Record<GroupKey, Task[]> {
  const out: Record<GroupKey, Task[]> = { today: [], earlier: [], reported: [], confirmed: [], upcoming: [] };
  for (const t of tasks) { const k = groupOf(t, now); if (k) out[k].push(t); }
  const byPlan = (a: Task, b: Task) => planOrder(a.plan) - planOrder(b.plan);
  const next = [...out.today].sort((a, b) => rank(a) - rank(b) || byPlan(a, b))[0];
  if (next) out.today = [next, ...out.today.filter((t) => t !== next).sort((a, b) => byPlan(a, b) || rank(a) - rank(b))];
  for (const k of ["earlier", "reported", "confirmed"] as const) out[k].sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  out.upcoming.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return out;
}

export const shortDate = (d: string) => d.split("-").reverse().slice(0, 2).join("/");

/** Nhãn ngày cho hàng ngoài nhóm hôm nay. Cùng tên cùng ngày: thêm giờ tạo (nếu có) hoặc số thứ tự để phân biệt. */
export function dateLabels(items: Task[]): string[] {
  const seen = new Map<string, number>();
  const total = new Map<string, number>();
  for (const t of items) total.set(t.title + "|" + t.dueDate, (total.get(t.title + "|" + t.dueDate) ?? 0) + 1);
  return items.map((t) => {
    const key = t.title + "|" + t.dueDate;
    const base = shortDate(t.dueDate);
    if ((total.get(key) ?? 0) < 2) return base;
    const n = (seen.get(key) ?? 0) + 1; seen.set(key, n);
    const made = t.events?.[0]?.at;
    const hm = made && !Number.isNaN(Date.parse(made)) ? new Date(made).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false }) : "";
    return `${base} · ${hm || "#" + n}`;
  });
}

/** Số đã xác nhận / tổng việc ngày `now` (không tính nháp, hủy). Chỉ ba mẹ xác nhận mới tính là xong. */
export function todayProgress(tasks: Task[], now: string): { confirmed: number; total: number } {
  const day = tasks.filter((t) => t.dueDate === now && t.status !== "draft" && t.status !== "cancelled");
  return { confirmed: day.filter((t) => t.status === "parent_confirmed").length, total: day.length };
}
