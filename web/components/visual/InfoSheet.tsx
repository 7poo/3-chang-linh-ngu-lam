"use client";
/**
 * InfoSheet: tờ nhỏ chứa chi tiết (mở bằng nút ⓘ). Props: title, children, open, onClose.
 * Dialog modal: focus vào tờ khi mở, Tab xoay vòng trong tờ (focus trap), Escape/chạm nền/nút đóng để đóng,
 * trả tiêu điểm về phần tử đã mở. Khóa cuộn nền khi mở.
 * InfoButton: nút ⓘ (44px) tự quản trạng thái mở, dùng cho IconToggle và nơi khác.
 */
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../Icon";
import s from "./visual.module.css";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function InfoSheet({ title, children, open, onClose }: {
  title: string; children: ReactNode; open: boolean; onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== "Tab" || !ref.current) return;
      const els = Array.from(ref.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!els.length) { e.preventDefault(); return; }
      const first = els[0], last = els[els.length - 1], cur = document.activeElement;
      if (e.shiftKey && (cur === first || cur === ref.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className={s.sheetBackdrop} onClick={onClose}>
      <div ref={ref} className={s.sheet} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        onClick={(e) => e.stopPropagation()}>
        <div className={s.sheetHead}>
          <h2 id={titleId} className={s.sheetTitle}>{title}</h2>
          <button type="button" className={s.infoBtn} onClick={onClose} aria-label="Đóng"><Icon name="close" size={22} /></button>
        </div>
        <div className={s.sheetBody}>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function InfoButton({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" className={s.infoBtn} aria-label={`Chi tiết: ${title}`} aria-haspopup="dialog" aria-expanded={open}
        onClick={() => setOpen(true)}><Icon name="info" size={22} /></button>
      <InfoSheet title={title} open={open} onClose={close}>{children}</InfoSheet>
    </>
  );
}
