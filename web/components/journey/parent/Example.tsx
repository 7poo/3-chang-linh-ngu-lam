"use client";
// Sổ hành trình chưa bật: không để trang trắng, hiện bản ví dụ mờ ghi rõ "Ví dụ" và nút bật.
import { useEnableJournal } from "./hooks";
import s from "./parent.module.css";

export function Example({ childId, children }: { childId: string | null; children: React.ReactNode }) {
  const { enable, busy, error } = useEnableJournal(childId);
  return (
    <section className={s.example} aria-label="Ví dụ hành trình" data-testid="example">
      <div className={s.offer}>
        <p>Muốn thấy con làm gì mỗi ngày?</p>
        <button type="button" className={s.primary} disabled={busy} onClick={() => void enable()}>Ghi lại hành trình của con</button>
        <small>Không lưu lời con nói với Lạc. Tắt là xóa.</small>
        {error && <p className="error" role="alert">{error}</p>}
      </div>
      <div className={s.sampleBox}>
        <b className={s.stamp}>Ví dụ</b>
        <div inert aria-hidden="true">{children}</div>
      </div>
    </section>
  );
}
