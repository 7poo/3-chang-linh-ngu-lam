/**
 * StatusChip: icon + màu + chữ ngắn (<= 3 từ) cho trạng thái việc.
 * Props: status (help|working|paused|reported|confirmed|idle|deleting|draft|cancelled), size (sm|md|lg),
 *        iconOnly (chỉ icon, vẫn có nhãn đọc màn hình + title), label (ghi đè chữ, tự cắt còn 3 từ).
 * Không dựa vào màu: mỗi trạng thái có icon riêng; nháp/hủy thêm viền đứt nét.
 */
import { Icon } from "../Icon";
import { STATUS_META, statusText, type ChipStatus } from "./visualLogic";
import s from "./visual.module.css";

export type { ChipStatus };

export function StatusChip({ status, size = "md", iconOnly = false, label }: {
  status: ChipStatus; size?: "sm" | "md" | "lg"; iconOnly?: boolean; label?: string;
}) {
  const m = STATUS_META[status];
  const text = statusText(status, label);
  const px = size === "lg" ? 22 : size === "sm" ? 14 : 18;
  const cls = [s.chip, s[`tone_${m.tone}`], s[`size_${size}`], m.dashed ? s.dashed : "", iconOnly ? s.chipIcon : ""].filter(Boolean).join(" ");
  return (
    <span className={cls} data-status={status} {...(iconOnly ? { role: "img", "aria-label": text, title: text } : {})}>
      <Icon name={m.icon} size={px} strokeWidth={2.1} />
      {iconOnly ? null : <span>{text}</span>}
    </span>
  );
}
