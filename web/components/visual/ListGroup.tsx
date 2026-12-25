"use client";
import { useId, useState, type ReactNode } from "react";
import { Icon } from "../Icon";
import s from "./visualB.module.css";
import { illustrationSrc, limitItems, type IllustrationName } from "./logic-b.ts";

/** Nhóm có tiêu đề, số đếm, thu gọn/mở; hiện `initialLimit` mục, "+N" mở thêm `step` mục. */
export function ListGroup<T>({ title, illustration, items, renderItem, keyOf, initialLimit = 3, step = 5, defaultOpen = true, horizontal = false, moreLabel }: {
  title: string; illustration?: IllustrationName; items: readonly T[]; renderItem: (item: T, index: number) => ReactNode;
  keyOf?: (item: T, index: number) => string; initialLimit?: number; step?: number; defaultOpen?: boolean; horizontal?: boolean;
  /** Có thì nút "xem thêm" là liên kết chữ (không viền đứt), ví dụ n => `Xem thêm ${n}`. Mặc định: nút "+N". */
  moreLabel?: (more: number) => string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [limit, setLimit] = useState(initialLimit);
  const id = useId();
  const { shown, more } = limitItems(items, limit);
  if (!items.length) return null;
  return (
    <section className={s.group}>
      <button type="button" className={s.groupHead} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {illustration ? <img src={illustrationSrc(illustration)} alt="" aria-hidden="true" /> : null}
        <span>{title}</span>
        <span className={s.badge} aria-label={`${items.length} mục`}>{items.length}</span>
        <span aria-hidden="true" className={`${s.chev} ${open ? s.chevOpen : ""}`}>›</span>
      </button>
      <div id={id} className={`${s.collapse} ${open ? s.collapseOpen : ""}`} aria-hidden={!open} inert={!open}>
        <div className={s.collapseInner}>
          <ul className={`${s.list} ${horizontal ? s.scroll : ""}`}>
            {shown.map((it, i) => <li key={keyOf ? keyOf(it, i) : i}>{renderItem(it, i)}</li>)}
          </ul>
          {more > 0 && <button type="button" className={moreLabel ? s.moreLink : s.more} onClick={() => setLimit(limit + step)}>{moreLabel ? <>{moreLabel(more)}<span aria-hidden="true" className={s.moreCaret}><Icon name="chevron" size={16} strokeWidth={3} /></span></> : `+${more}`}</button>}
        </div>
      </div>
    </section>
  );
}
