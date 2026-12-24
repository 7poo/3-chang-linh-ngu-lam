"use client";
/**
 * IconToggle: công tắc có biểu tượng. Công tắc (role="switch", aria-checked) và nút ⓘ là hai nút độc lập,
 * không lồng nhau. Hàng cao >= 56px, nút ⓘ 44x44px.
 * Props: icon, label (<= 3 từ), checked, pending (đang lưu: khóa bấm, aria-busy), onChange(next), info (nội dung tờ ⓘ, tùy chọn).
 */
import type { ReactNode } from "react";
import { Icon, type IconName } from "../Icon";
import { InfoButton } from "./InfoSheet";
import { clampWords } from "./visualLogic";
import s from "./visual.module.css";

export function IconToggle({ icon, label, checked, pending = false, onChange, info }: {
  icon: IconName; label: string; checked: boolean; pending?: boolean; onChange: (next: boolean) => void; info?: ReactNode;
}) {
  const text = clampWords(label, 3);
  return (
    <div className={s.toggleRow}>
      <button type="button" role="switch" aria-checked={checked} aria-busy={pending || undefined} disabled={pending}
        className={`${s.toggle} ${checked ? s.toggleOn : ""}`} onClick={() => onChange(!checked)}>
        <span className={s.toggleIcon}><Icon name={icon} size={26} /></span>
        <span className={s.toggleLabel}>{text}</span>
        <span className={s.track} aria-hidden="true">
          <span className={s.thumb}>{pending ? <Icon name="refresh" size={14} /> : checked ? <Icon name="check" size={14} strokeWidth={3} /> : null}</span>
        </span>
      </button>
      {info ? <InfoButton title={text}>{info}</InfoButton> : null}
    </div>
  );
}
