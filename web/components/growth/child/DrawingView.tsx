// Vẽ lại một bức tranh từ nét vẽ (docs/34 mục 5): dùng chung cho kệ, phòng và giấy vẽ. Không lưu ảnh.
import { memo } from "react";
import { DRAW_COLORS, DRAW_H, DRAW_W, DRAW_WIDTHS, type Stroke } from "../../../lib/companion/room.ts";

/** Đường cong mượt qua trung điểm các cạnh; một điểm thì thành một chấm tròn. */
function path(p: number[]): string {
  if (p.length < 4) return `M${p[0]} ${p[1]}l0.1 0`;
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`;
  return `${d}L${p[p.length - 2]} ${p[p.length - 1]}`;
}

const Line = memo(function Line({ s }: { s: Stroke }) {
  return <path d={path(s.p)} stroke={DRAW_COLORS[s.c] ?? DRAW_COLORS[0]} strokeWidth={DRAW_WIDTHS[s.w] ?? DRAW_WIDTHS[1]} />;
});

export function DrawingView({ strokes, title, className }: { strokes: Stroke[]; title?: string; className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${DRAW_W} ${DRAW_H}`} width="100%" height="100%" fill="none" strokeLinecap="round" strokeLinejoin="round"
      role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} data-drawing="">
      {strokes.map((s, i) => <Line key={i} s={s} />)}
    </svg>
  );
}
