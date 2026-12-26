"use client";
// Lớp phủ dùng <dialog> gốc: tiêu điểm bị giữ bên trong, Esc đóng, phần dưới không bấm được, đóng thì tiêu điểm về chỗ cũ.
import { useEffect, useRef, type ReactNode } from "react";

export function Dialog({ label, className, onClose, children }: { label: string; className: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const back = document.activeElement as HTMLElement | null;
    if (!d.open) d.showModal();
    return () => { d.close(); back?.focus?.({ preventScroll: true }); };
  }, []);
  return (
    <dialog ref={ref} className={className} aria-label={label} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {children}
    </dialog>
  );
}
