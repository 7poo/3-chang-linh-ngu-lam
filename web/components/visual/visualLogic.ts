// Logic thuần (không JSX, không CSS) của StatusChip, BigNumberTile: để kiểm bằng node --test.
import type { IconName } from "../Icon.tsx";

export type ChipStatus =
  | "help" | "working" | "paused" | "reported" | "confirmed" | "idle" | "deleting" | "draft" | "cancelled";

export interface StatusMeta { icon: IconName; label: string; tone: string; dashed?: boolean }

// Nhãn <= 3 từ. Mỗi trạng thái một icon riêng, nên vẫn phân biệt được khi bỏ màu.
export const STATUS_META: Record<ChipStatus, StatusMeta> = {
  help: { icon: "hand", label: "Cần giúp", tone: "help" },
  working: { icon: "ring", label: "Đang làm", tone: "working" },
  paused: { icon: "pause", label: "Tạm nghỉ", tone: "paused" },
  reported: { icon: "clock", label: "Chờ ba mẹ", tone: "reported" },
  confirmed: { icon: "shield", label: "Đã xác nhận", tone: "confirmed" },
  idle: { icon: "circle", label: "Chưa làm", tone: "idle" },
  deleting: { icon: "trash", label: "Đang xóa", tone: "deleting" },
  draft: { icon: "edit", label: "Nháp", tone: "idle", dashed: true },
  cancelled: { icon: "close", label: "Đã hủy", tone: "paused", dashed: true },
};

export const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/** Cắt nhãn còn tối đa n từ (quy chuẩn: nhãn chip <= 3 từ, nhãn ô số <= 2 từ). */
export function clampWords(s: string, n: number): string {
  return s.trim().split(/\s+/).filter(Boolean).slice(0, n).join(" ");
}

export function statusText(status: ChipStatus, label?: string): string {
  return clampWords(label ?? STATUS_META[status].label, 3);
}

/** Số lớn: số nguyên không âm, giới hạn 99+ để không tràn ô. */
export function formatBigNumber(v: number | string): string {
  if (typeof v === "string") return v;
  if (!Number.isFinite(v) || v < 0) return "0";
  return v > 99 ? "99+" : String(Math.trunc(v));
}
