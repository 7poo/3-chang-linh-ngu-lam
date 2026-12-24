"use client";
import { useId, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { illustrationSrc, limitItems, type IllustrationName } from "@/components/visual/logic-b";
import css from "./viec.module.css";

/**
 * Nhóm gấp của bé: tiêu đề + số đếm; mở ra tối đa `initialLimit` việc, "+N" cho thêm.
 * Biểu tượng hoặc là icon trạng thái (đồng hồ "con báo", khiên "ba mẹ xác nhận" — cùng bộ với phía ba mẹ) hoặc hình minh họa.
 * Cấu trúc DOM (nút aria-expanded, nhãn số, danh sách ngay sau) giữ nguyên như ListGroup để e2e và trình đọc màn hình không đổi.
 */
export function TaskGroup<T>({ title, icon, illustration, tone, items, renderItem, keyOf, initialLimit = 5, step = 5, quietCount = false }: {
  title: string; icon?: IconName; illustration?: IllustrationName; tone?: "reported" | "confirmed";
  items: readonly T[]; renderItem: (item: T) => ReactNode; keyOf: (item: T) => string; initialLimit?: number; step?: number;
  /** docs/30: không khoe tổng số (ba mẹ duyệt càng nhiều không phải là điểm). */
  quietCount?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [limit, setLimit] = useState(initialLimit);
  const id = useId();
  const { shown, more } = limitItems(items, limit);
  if (!items.length) return null;
  return (
    <section className={css.group}>
      <button type="button" className={css.groupHead} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {icon
          ? <span className={`${css.groupIcon} ${tone ? css[tone] : ""}`} aria-hidden="true"><Icon name={icon} size={22} strokeWidth={2.1} /></span>
          : illustration ? <img src={illustrationSrc(illustration)} alt="" aria-hidden="true" /> : null}
        <span className={css.groupTitle}>{title}</span>
        {!quietCount && <span className={css.count} aria-label={`${items.length} mục`}>{items.length}</span>}
        <span aria-hidden="true" className={`${css.chev} ${quietCount ? css.chevEnd : ""} ${open ? css.chevOpen : ""}`}>›</span>
      </button>
      <div id={id} hidden={!open}>
        <ul className={css.groupList}>{shown.map((it) => <li key={keyOf(it)}>{renderItem(it)}</li>)}</ul>
        {more > 0 && <button type="button" className={css.more} onClick={() => setLimit(limit + step)}>{quietCount ? "Xem thêm" : `+${more}`}</button>}
      </div>
    </section>
  );
}
