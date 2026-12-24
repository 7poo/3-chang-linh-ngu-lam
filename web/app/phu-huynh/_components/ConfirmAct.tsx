"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/Icon";
import a from "../phA.module.css";

/**
 * Thao tác khó hoàn tác bằng biểu tượng: chạm mở khung xác nhận ngay tại chỗ (câu hỏi nêu đúng tên bé và phạm vi),
 * nút xác nhận chỉ hiện trong khung này. Esc hoặc "Không, giữ nguyên" đóng và trả tiêu điểm về nút mở.
 * Khi mở, khung chiếm cả hàng của lưới (grid-column: 1 / -1).
 */
export function ConfirmAct({ icon, label, ariaLabel, question, confirmLabel, danger = false, disabled = false, onConfirm, children }: {
  icon: IconName; label: string; ariaLabel?: string; question: string; confirmLabel: string; danger?: boolean; disabled?: boolean; onConfirm(): void; children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => { if (wasOpen.current && !open) trigger.current?.focus(); wasOpen.current = open; }, [open]);
  if (!open) {
    return (
      <button type="button" ref={trigger} className={`${a.iconAct} ${danger ? a.iconActDanger : ""}`} aria-label={ariaLabel} disabled={disabled} onClick={() => setOpen(true)}>
        <Icon name={icon} size={28} /><span>{label}</span>
      </button>
    );
  }
  return (
    <div className={a.confirmBox} style={{ gridColumn: "1 / -1" }} role="group" aria-label={ariaLabel ?? label} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } }}>
      <p>{question}</p>
      {children}
      <div className={a.confirmBtns}>
        <button type="button" className="btn" autoFocus onClick={() => setOpen(false)}>Không, giữ nguyên</button>
        <button type="button" className={`btn primary ${danger ? "danger" : ""}`} onClick={() => { setOpen(false); onConfirm(); }}>{confirmLabel}</button>
      </div>
    </div>
  );
}
