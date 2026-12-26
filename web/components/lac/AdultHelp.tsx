"use client";
// "Tìm người lớn": mở tại chỗ, không gửi gì cho ai.
import { Dialog } from "./Dialog";
import css from "./lac.module.css";

export function AdultHelp({ onClose }: { onClose: () => void }) {
  return (
    <Dialog label="Tìm người lớn" className={css.sheet} onClose={onClose}>
      <img src="/illustrations/raised-hand.svg" alt="" aria-hidden="true" />
      <h2>Gọi ba mẹ hoặc thầy cô</h2>
      <a className={css.call} href="tel:111">Gọi 111, tổng đài trẻ em</a>
      <p>Lạc không tự gọi ai được.</p>
      <button type="button" className={css.action} onClick={onClose}>Quay lại</button>
    </Dialog>
  );
}
