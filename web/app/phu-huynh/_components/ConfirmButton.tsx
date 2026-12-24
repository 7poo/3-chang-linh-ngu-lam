"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Nút cần xác nhận ngay trong trang trước khi làm thao tác khó hoàn tác. */
export function ConfirmButton({ label, question, confirmLabel, onConfirm, children }: {
  label: string; question: string; confirmLabel: string; onConfirm(): void; children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Đóng hộp xác nhận (Không / Esc / sau khi xác nhận) thì trả focus về nút mở, để người dùng bàn phím không mất vị trí (L-02).
  const trigger = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => { if (wasOpen.current && !open) trigger.current?.focus(); wasOpen.current = open; }, [open]);
  if (!open) return <div><button type="button" className="btn" ref={trigger} onClick={() => setOpen(true)}>{label}</button></div>;
  return (
    <div className="note stack" role="group" aria-label={label} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } }}>
      <p>{question}</p>
      {children}
      <div className="row">
        <button type="button" className="btn primary" onClick={() => { setOpen(false); onConfirm(); }}>{confirmLabel}</button>
        <button type="button" className="btn" autoFocus onClick={() => setOpen(false)}>Không, giữ nguyên</button>
      </div>
    </div>
  );
}
