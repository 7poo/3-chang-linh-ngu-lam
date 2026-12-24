"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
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
/** Đang tải: có chữ cho trình đọc màn hình; sau 4 giây báo là mạng đang chậm để người dùng biết app không treo. */
export function Loading({ children = "Đang mở…" }: { children?: ReactNode }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSlow(true), 4000); return () => clearTimeout(t); }, []);
  return (
    <div className="loading" role="status">
      <p className="muted">{children}</p>
      {slow && <p className="muted small">Mạng đang chậm hơn thường. Bạn chờ thêm chút nhé, mình vẫn đang tải.</p>}
    </div>
  );
}
/** Chỉ báo bước của một luồng nhiều màn: “Bước 2/4: Tạo hồ sơ cho con”. */
export function StepIndicator({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={`Bước ${current} trên ${total}: ${label}`}>
      <p className="small"><strong>Bước {current}/{total}</strong> · {label}</p>
      <div className="stepper-bar" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => <i key={i} className={i < current ? "on" : ""} />)}
      </div>
    </div>
  );
}
/** Lỗi có đường đi tiếp: thử lại hoặc về nhà. */
export function ErrorBox({ children, onRetry, home = "/" }: { children: ReactNode; onRetry?: () => void; home?: string }) {
  return (
    <div className="error stack" role="alert">
      <p>{children}</p>
      <div className="row">
        {onRetry && <button type="button" className="btn primary" onClick={onRetry}><Icon name="refresh" />Thử lại</button>}
        <Link className="btn" href={home}>Về trang chính</Link>
      </div>
    </div>
  );
}
/** Khung chờ (skeleton) cho trang đang tải: chữ cho trình đọc màn hình, khối xám cho mắt. Không thay dữ liệu chưa tải bằng số 0. */
export function Skeleton({ label = "Đang tải…", rows = 3 }: { label?: string; rows?: number }) {
  return (
    <div className="skel" role="status" aria-busy="true">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => <i key={i} aria-hidden="true" style={{ height: i === 0 ? 72 : 52 }} />)}
    </div>
  );
}
