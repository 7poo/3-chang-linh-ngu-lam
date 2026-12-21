"use client";
import { useState, type ReactNode } from "react";

/** Nút cần xác nhận ngay trong trang trước khi làm thao tác khó hoàn tác. */
export function ConfirmButton({ label, question, confirmLabel, onConfirm, children }: {
  label: string; question: string; confirmLabel: string; onConfirm(): void; children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (!open) return <div><button type="button" className="btn" onClick={() => setOpen(true)}>{label}</button></div>;
  return (
    <div className="note stack" role="group" aria-label={label}>
      <p>{question}</p>
      {children}
      <div className="row">
        <button type="button" className="btn primary" onClick={() => { setOpen(false); onConfirm(); }}>{confirmLabel}</button>
        <button type="button" className="btn" autoFocus onClick={() => setOpen(false)}>Không, giữ nguyên</button>
      </div>
    </div>
  );
}
