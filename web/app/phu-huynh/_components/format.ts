import { today } from "@/lib/store";
import type { ChipStatus } from "@/components/visual/StatusChip";
import type { Task } from "@/lib/tasks";
import { pickUntil } from "@/lib/self-pick";

export const formatDay = (day: string) => day.split("-").reverse().join("/");
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
export const formatClock = (iso: string) => new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
export const kindLabel = { hoc: "Học", cap: "Chuẩn bị cặp" } as const;
// Việc con tự chọn hẹn "cuối tuần" chưa bị coi là quá hạn trước khi hết Chủ nhật.
export const isOverdue = (t: Task) => (t.status === "assigned" || t.status === "in_progress") && (t.origin === "child" ? pickUntil(t.dueDate, t.plan) : t.dueDate) < today();

/** Câu tóm tắt theo mẫu cố định, chỉ từ sự kiện của việc. Không dùng model. */
export function summarize(task: Task, name: string): string | null {
  if (task.status === "cancelled" || !task.events.some((e) => e.actor === "child" && e.type !== "create" && e.type !== "assign" && e.type !== "set_plan")) return null;
  const what = task.kind === "cap" ? "chuẩn bị cặp" : `làm xong “${task.title}”`;
  const parts: string[] = [];
  if (task.status === "child_reported_done" || task.status === "parent_confirmed") {
    parts.push(`${name} tự báo đã ${what}.`);
  } else {
    const done = task.steps.filter((s) => s.done).length;
    const steps = task.steps.length ? `, đã đánh dấu ${done}/${task.steps.length} bước` : "";
    parts.push(`${name} đang làm “${task.title}”${steps}${task.paused ? " và đang tạm dừng" : ""}.`);
  }
  const asked = task.events.filter((e) => e.type === "ask_help").length;
  const next = task.steps.find((s) => !s.done);
  const hinted = [...new Set(task.events.filter((e) => e.type === "ask_hint").map((e) => `“${e.detail}”`))];
  if (hinted.length) parts.push(`Con xem thêm gợi ý ở bước ${hinted.join(", ")}.`);
  if (task.needsHelp) parts.push(`Con đang cần người lớn${next ? `; bước chưa đánh dấu đầu tiên là “${next.label}”` : ""}.`);
  else if (asked) parts.push(`Con đã báo cần người lớn ${asked} lần.`);

  if (task.status === "parent_confirmed") parts.push("Ba mẹ đã xác nhận.");
  else if (task.needsHelp) parts.push("Ba mẹ có thể hỏi con đang vướng ở đâu.");
  else if (task.status === "child_reported_done")
    parts.push(task.kind === "cap" ? "Ba mẹ có thể hỏi con có thiếu món nào không." : "Ba mẹ có thể nhờ con kể lại con đã làm thế nào.");
  return parts.join(" ");
}

/** Trạng thái hiển thị của một việc (chip có biểu tượng riêng). "Con báo" tự báo khác "Xác nhận" của ba mẹ. */
export function chipOf(t: Task): ChipStatus {
  if (t.needsHelp && t.status !== "parent_confirmed") return "help";
  if (t.status === "child_reported_done") return "reported";
  if (t.status === "parent_confirmed") return "confirmed";
  if (t.status === "in_progress") return t.paused ? "paused" : "working";
  if (t.status === "draft") return "draft";
  if (t.status === "cancelled") return "cancelled";
  return "idle";
}

/** PH16: tên trạng thái cho ba mẹ. Nói rõ ai cần làm gì; "con tự báo" khác "ba mẹ xác nhận". (Phía của con giữ nhãn riêng.) */
export const PARENT_LABEL: Partial<Record<ChipStatus, string>> = { help: "Cần ba mẹ", reported: "Chờ xác nhận", confirmed: "Đã xác nhận", idle: "Chưa xong" };
