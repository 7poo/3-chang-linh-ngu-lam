import type { Task } from "./tasks.ts";
import { lapsedSelfPick } from "./self-pick.ts";
import type { ApiSummary } from "./api.ts";
import type { BagStatus } from "./bag.ts";

const open = (t: Task) => t.status === "assigned" || t.status === "in_progress";

/**
 * Việc nổi bật ở Nhà bé (docs/reports/ux-it-chu-dac-ta.md, mục E). Thứ tự: đang làm hôm nay, tạm nghỉ hôm nay, đã giao hôm nay,
 * rồi việc cũ còn mở (gần hôm nay nhất trước). Việc tương lai, nháp, hủy, đã xác nhận và việc con đã tự báo (chờ ba mẹ) không được chọn.
 * Chỉ chọn, không bắt đầu việc.
 */
export function pickPriority(tasks: Task[], today: string): Task | undefined {
  const rank = (t: Task) => {
    if (!open(t) || t.dueDate > today || lapsedSelfPick(t, today)) return 9;
    if (t.dueDate < today) return 3;
    return t.status === "in_progress" ? (t.paused ? 1 : 0) : 2;
  };
  return tasks.filter((t) => rank(t) < 9).sort((a, b) => rank(a) - rank(b) || (rank(a) === 3 ? b.dueDate.localeCompare(a.dueDate) : 0))[0];
}

export const EVENING_HOUR = 18;
export type HomeFocus = { kind: "task"; task: Task } | { kind: "ask" | "bag" | "tell" };
/**
 * Đúng MỘT việc nổi bật ở Nhà theo buổi (docs/31 phần C). Tất định: cùng giờ gia đình và cùng dữ liệu thì cùng kết quả.
 * Đang làm dở luôn đứng trước. Ban ngày: việc học còn mở, không có thì Hỏi bài. Từ 18 giờ: soạn cặp nếu cặp ngày mai chưa xong,
 * rồi Kể chuyện (chỉ khi Sổ lớn lên bật); hết thì như ban ngày. `bag` null = chưa xem được, coi như chưa xong.
 */
export function homeFocus(o: { hour: number; tasks: Task[]; today: string; bag: BagStatus | null; journal: boolean }): HomeFocus {
  const top = pickPriority(o.tasks, o.today);
  if (top?.status === "in_progress") return { kind: "task", task: top };
  if (o.hour >= EVENING_HOUR) {
    if (o.bag !== "done" && o.bag !== "off") return { kind: "bag" };
    if (o.journal) return { kind: "tell" };
  }
  const study = pickPriority(o.tasks.filter((t) => t.kind !== "cap"), o.today);
  return study ? { kind: "task", task: study } : { kind: "ask" };
}

/** Số việc còn phải làm đến hôm nay, gồm cả quá hạn (cùng tập với trang Việc cũ). Dùng `todayOpenCount` cho con số "Việc hôm nay". */
export const dueCount = (tasks: Task[], today: string) => tasks.filter((t) => open(t) && t.dueDate <= today && !lapsedSelfPick(t, today)).length;
/** Việc còn mở có ngày dự kiến ĐÚNG hôm nay. */
export const todayOpenCount = (tasks: Task[], today: string) => tasks.filter((t) => open(t) && t.dueDate === today).length;
/** Việc còn mở đã quá ngày dự kiến, ngày gần nhất trước. Tách riêng khỏi việc hôm nay. */
export const overdueOpen = (tasks: Task[], today: string): Task[] => tasks.filter((t) => open(t) && t.dueDate < today && !lapsedSelfPick(t, today)).sort((a, b) => b.dueDate.localeCompare(a.dueDate));

export type HomeSummary = { top: Task | undefined; todayOpen: number; overdue: number; waiting: number; needHelp: number };
/** Một nguồn cho Nhà bé. Chưa tải (null/undefined) trả null: giao diện hiện trạng thái đang tải, không hiện 0. */
export function homeSummary(tasks: Task[] | null | undefined, today: string): HomeSummary | null {
  if (!tasks) return null;
  return {
    top: pickPriority(tasks, today),
    todayOpen: todayOpenCount(tasks, today),
    overdue: overdueOpen(tasks, today).length,
    waiting: tasks.filter((t) => t.status === "child_reported_done").length,
    needHelp: tasks.filter((t) => t.needsHelp && open(t) && !lapsedSelfPick(t, today)).length,
  };
}

/** Số phiên Hỏi bài của ngày do MÁY CHỦ đếm (phía ba mẹ). Chưa tải hoặc máy chủ chưa cung cấp: null (ẩn số), không phải 0. */
export const practiceCount = (s: ApiSummary | null | undefined): number | null => s?.practice?.sessions ?? null;
