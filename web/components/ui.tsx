import Link from "next/link";
import type { ReactNode } from "react";
import { statusLabel, type TaskStatus } from "@/lib/tasks";
import { Icon } from "./Icon";

export function PageHeader({ title, sub, back, actions }: { title: string; sub?: ReactNode; back?: string; actions?: ReactNode }) {
  return (
    <header className="page-head">
      {back && <Link href={back} className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>}
      <div className="grow">
        <h1>{title}</h1>
        {sub && <p className="muted">{sub}</p>}
      </div>
      {actions}
    </header>
  );
}
export function StatusChip({ status }: { status: TaskStatus }) {
  const tone = status === "parent_confirmed" ? "ok" : status === "child_reported_done" ? "gold" : status === "cancelled" || status === "draft" ? "" : "brand";
  return <span className={`chip ${tone}`}>{statusLabel[status]}</span>;
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
