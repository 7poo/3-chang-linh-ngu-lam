"use client";
// Thở cùng Lạc (docs/30 3.2): vòng tròn nở 4 giây, thu 4 giây, 5 nhịp. Không âm thanh, không lưu, không gọi mạng, không báo ai.
import { useEffect, useRef, useState } from "react";
import { Lac } from "@/components/Lac";
import c from "./child.module.css";

const BEATS = 10, BEAT_MS = 4000;

export function Breathe({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [beat, setBeat] = useState(0);
  const done = beat >= BEATS;
  useEffect(() => {
    const d = ref.current!, opener = document.activeElement as HTMLElement | null;
    d.showModal();
    return () => { d.close(); opener?.focus(); };
  }, []);
  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => setBeat(beat + 1), BEAT_MS);
    return () => clearTimeout(t);
  }, [beat, done]);
  return (
    <dialog ref={ref} className={c.breathe} aria-labelledby="tho-cung" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <h2 id="tho-cung">Thở cùng Lạc</h2>
      <div className={c.ringBox} aria-hidden="true">
        {!done && <span className={c.ring} />}
        <Lac pose={done ? "success" : "welcome"} size={96} />
      </div>
      <p className={c.beat} aria-live="polite" data-beat={beat}>{done ? "Xong rồi." : beat % 2 === 0 ? "Hít vào" : "Thở ra"}</p>
      <button type="button" className="btn" autoFocus onClick={onClose}>{done ? "Đóng" : "Dừng"}</button>
    </dialog>
  );
}
