"use client";
// Vẽ bằng ngón tay: lưu dạng nét (lib sổ riêng: { c, w, p } với điểm 0..1000), tối đa 60 KB.
import { useRef, type PointerEvent } from "react";
import s from "./diary.module.css";

export type Stroke = { c: string; w: number; p: number[] };
const COLORS = [["#33170d", "Nâu"], ["#e8392b", "Đỏ"], ["#1c7ed6", "Xanh dương"], ["#2f9e44", "Xanh lá"], ["#f59f00", "Vàng"]] as const;
const MAX = 56 * 1024;

export function Drawing({ strokes, label }: { strokes: Stroke[]; label: string }) {
  return (
    <svg viewBox="0 0 1000 640" role="img" aria-label={label} className={s.drawing}>
      {strokes.map((x, i) => <polyline key={i} points={(x.p.length === 2 ? [...x.p, x.p[0] + 1, x.p[1]] : x.p).join(" ")} fill="none" stroke={x.c} strokeWidth={x.w} strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}

export function DrawPad({ strokes, color, onColor, onChange }: { strokes: Stroke[]; color: string; onColor: (c: string) => void; onChange: (next: Stroke[]) => void }) {
  const drawing = useRef<Stroke[] | null>(null);
  function at(e: PointerEvent<HTMLDivElement>): [number, number] {
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (n: number, hi: number) => Math.max(0, Math.min(hi, Math.round(n)));
    return [clamp(((e.clientX - r.left) / r.width) * 1000, 1000), clamp(((e.clientY - r.top) / r.height) * 640, 640)];
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    if (JSON.stringify(strokes).length > MAX) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = [...strokes, { c: color, w: 12, p: at(e) }];
    onChange(drawing.current);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const all = drawing.current;
    if (!all) return;
    const last = all[all.length - 1], [x, y] = at(e);
    if (Math.hypot(x - last.p[last.p.length - 2], y - last.p[last.p.length - 1]) < 9) return;
    drawing.current = [...all.slice(0, -1), { ...last, p: [...last.p, x, y] }];
    if (JSON.stringify(drawing.current).length > MAX) { drawing.current = null; return; }
    onChange(drawing.current);
  }
  const up = () => { drawing.current = null; };
  return (
    <>
      <div className={s.pad} data-testid="pad" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <Drawing strokes={strokes} label="Tờ giấy để con vẽ" />
      </div>
      <div className={s.tools} role="group" aria-label="Bút vẽ">
        {COLORS.map(([c, name]) => (
          <button key={c} type="button" className={s.color} aria-label={`Màu ${name.toLowerCase()}`} aria-pressed={color === c} onClick={() => onColor(c)}><i style={{ background: c }} /></button>
        ))}
        <button type="button" disabled={!strokes.length} onClick={() => onChange(strokes.slice(0, -1))}>Hoàn tác</button>
        <button type="button" aria-label="Xóa hết" disabled={!strokes.length} onClick={() => onChange([])}>Xóa</button>
      </div>
    </>
  );
}
