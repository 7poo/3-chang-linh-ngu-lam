import type { ReactNode } from "react";
import s from "./visualB.module.css";
import { illustrationSrc, shortText, type IllustrationName } from "./logic-b.ts";

/** Trạng thái trống bằng hình + tiêu đề ≤6 từ + (tùy chọn) một hành động. */
export function EmptyState({ illustration = "star", title, action }: { illustration?: IllustrationName; title: string; action?: ReactNode }) {
  return (
    <div className={s.empty}>
      <img src={illustrationSrc(illustration)} alt="" aria-hidden="true" />
      <p className={s.emptyTitle}>{shortText(title, 6)}</p>
      {action}
    </div>
  );
}
