import type { ReactNode } from "react";
import s from "./visualB.module.css";
import { illustrationSrc, taskIllustration, type TaskKind } from "./logic-b.ts";
import type { TaskCategory } from "../../lib/task-catalog.ts";

/** Hàng việc gọn: hình theo loại việc + tiêu đề + chip trạng thái (slot) + ngày. `compact` = rút gọn. */
export function TaskVisualRow({ kind, category, title, date, chip, progress, compact = false, onOpen, href }: {
  kind: TaskKind; category?: TaskCategory | null; title: string; date?: string; chip?: ReactNode; progress?: ReactNode; compact?: boolean; onOpen?: () => void; href?: string;
}) {
  const body = (
    <>
      <img className={s.rowImg} src={illustrationSrc(taskIllustration({ kind, category, title }))} alt="" aria-hidden="true" />
      <span className={s.rowMain}>
        <span className={s.rowTitle} title={title} data-user-text="">{title}</span>
        {!compact && date ? <span className={s.rowDate}>{date}</span> : null}
        {!compact && progress ? <span>{progress}</span> : null}
      </span>
      {chip ? <span className={s.rowSide}>{chip}</span> : null}
    </>
  );
  const cls = `${s.row} ${compact ? s.rowCompact : ""}`;
  if (href) return <a className={cls} href={href}>{body}</a>;
  if (onOpen) return <button type="button" className={cls} onClick={onOpen}>{body}</button>;
  return <div className={cls}>{body}</div>;
}
