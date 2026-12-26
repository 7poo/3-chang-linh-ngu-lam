"use client";
// Buồn, lo, mệt (docs/39): thở cùng Lạc hoặc vẽ ra. Chạy trên máy, không gửi và không lưu gì.
import { useRef, useState, type PointerEvent } from "react";
import s from "./child.module.css";

export function Calm({ onAdult }: { onAdult: () => void }) {
  const [open, setOpen] = useState<"tho" | "ve" | null>(null);
  return (
    <div className={s.calm}>
      <div className={s.row} role="group" aria-label="Cho dễ chịu hơn">
        <button type="button" className={s.goAlt} aria-expanded={open === "tho"} onClick={() => setOpen(open === "tho" ? null : "tho")}>Thở cùng Lạc</button>
        <button type="button" className={s.goAlt} aria-expanded={open === "ve"} onClick={() => setOpen(open === "ve" ? null : "ve")}>Vẽ ra</button>
        <button type="button" className={s.goAlt} onClick={onAdult}>Kể với người lớn</button>
      </div>
      {open === "tho" && (
        <div className={s.breath} role="status">
          <img src="/lac/avatar.webp" alt="" />
          <p>Vòng tròn to thì hít vào, nhỏ thì thở ra.</p>
        </div>
      )}
      {open === "ve" && <Doodle />}
    </div>
  );
}

function Doodle() {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const at = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget, r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (c.width / r.width), y: (e.clientY - r.top) * (c.height / r.height) };
  };
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const g = ref.current?.getContext("2d");
    if (!g || !last.current) return;
    const p = at(e);
    g.strokeStyle = "#33170d"; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath(); g.moveTo(last.current.x, last.current.y); g.lineTo(p.x, p.y); g.stroke();
    last.current = p;
  }
  return (
    <div className={s.doodle}>
      <canvas ref={ref} width={600} height={360} role="img" aria-label="Tờ giấy để con vẽ, không lưu lại"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = at(e); move(e); }} onPointerMove={move} onPointerUp={() => { last.current = null; }} />
      <button type="button" className={s.textBtn} onClick={() => ref.current?.getContext("2d")?.clearRect(0, 0, 600, 360)}>Vẽ lại</button>
    </div>
  );
}
