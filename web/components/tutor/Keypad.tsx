"use client";
// Phím số của bước hỏi: 5 cột để trên máy 360 px phím vẫn đủ to mà không đẩy câu hỏi khỏi màn.
import { Icon } from "@/components/Icon";
import css from "./tutor.module.css";

/** Ghép thêm một phím vào ô: tối đa 12 ký tự, không để số 0 đứng đầu, chỉ một dấu. */
export function typeKey(value: string, k: string): string {
  if ((k === "," || k === "/") && (!value || /[,/]/.test(value))) return value;
  return (value + k).replace(/^0+(?=\d)/, "").slice(0, 12);
}

export function Keypad({ value, onChange, onSubmit, disabled, comma, slash }: { value: string; onChange: (v: string) => void; onSubmit: () => void; disabled?: boolean; comma: boolean; slash: boolean }) {
  const key = (k: string, label = k) => (
    <button key={k} type="button" className={css.key} disabled={disabled} aria-label={label} onClick={() => onChange(typeKey(value, k))}>{k}</button>
  );
  return (
    <div className={css.keys} role="group" aria-label="Bàn phím số" onMouseDown={(e) => e.preventDefault() /* giữ tiêu điểm ở ô số */}>
      {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((d) => key(d))}
      {comma && key(",", "Dấu phẩy")}
      {slash && key("/", "Gạch phân số")}
      <button type="button" className={css.key} disabled={disabled || !value} aria-label="Xóa" onClick={() => onChange(value.slice(0, -1))}><span aria-hidden="true">⌫</span></button>
      <button type="button" className={`${css.key} ${css.keyGo}`} style={{ gridColumn: `span ${5 - (([comma, slash].filter(Boolean).length + 1) % 5)}` }} disabled={disabled || !value} aria-label="Trả lời" onClick={onSubmit}>
        <Icon name="check" size={28} strokeWidth={2.8} />
      </button>
    </div>
  );
}
