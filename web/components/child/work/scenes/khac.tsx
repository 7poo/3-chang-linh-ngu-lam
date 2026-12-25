// Việc khác: con đường qua đồi. Trời sáng dần, mỗi chặng xong cắm thêm một cờ và nở thêm hoa.
import { Amb, Cloud, Glint, Glow, INK, Pop, line, mix, starPath, type Ctx, type Scene } from "./kit";

/** Bảy mốc dọc đường, gần tới xa: [x, y chân cọc, tỉ lệ]. */
const MARKS = [[180, 290, 1.1], [276, 272, 1.02], [314, 240, 0.94], [240, 227, 0.86], [184, 211, 0.78], [228, 188, 0.72], [284, 176, 0.68]];
const COLORS = ["#e8564a", "#ffc53d", "#3f8fd2", "#9a7bd0", "#f4883c", "#ef7f9a", "#35b3ad"];

export function khac({ n, p, paused, uid }: Ctx): Scene {
  const day = paused ? p * 0.35 : p;
  const sunY = 168 - 56 * day;
  return {
    lac: { x: 66, floor: 294, w: 110 },
    art: (
      <>
        <rect width="400" height="300" fill={mix("#56628f", "#93d5f5", day)} />
        <rect y="90" width="400" height="90" fill={mix("#8b6f9a", "#ffe9b8", day)} opacity=".6" />
        <Glow id={`${uid}s`} x={132} y={sunY} r={70} color="#ffe48a" o={0.3 + 0.6 * day} />
        <circle cx="132" cy={sunY} r="22" fill="#ffd257" {...line} strokeOpacity=".35" />
        <Amb type="float"><Cloud x={222} y={112} fill={mix("#a9b0d0", "#ffffff", day)} /><Cloud x={70} y={96} k={0.7} fill={mix("#a9b0d0", "#ffffff", day)} /></Amb>
        <path d="M-10 190Q70 128 160 178Q260 108 410 172V300H-10Z" fill={mix("#4f7a6e", "#a9d68f", day)} />
        <path d="M-10 224Q110 166 230 196Q320 150 410 190V300H-10Z" fill={mix("#3f6a5c", "#7cc36a", day)} />
        {/* đường đi */}
        <path d="M160 310C200 280 340 278 320 244C300 222 190 236 184 214C180 194 270 196 292 172" fill="none" stroke="#f0d9a6" strokeWidth="24" strokeLinecap="round" />
        <path d="M160 310C200 280 340 278 320 244C300 222 190 236 184 214C180 194 270 196 292 172" fill="none" stroke="#c9a56b" strokeWidth="3" strokeDasharray="8 10" />
        {/* nhà trên đỉnh: đích đến */}
        <g transform="translate(308 164)">
          <path d="M-18 0V-24H18V0Z" fill="#ffe0b0" {...line} /><path d="M-24-22L0-44L24-22Z" fill="#e8564a" {...line} />
          <path d="M-6 0v-13h12V0Z" fill={n === 7 ? "#ffd257" : "#8a5636"} {...line} strokeWidth="2" />
        </g>
        {[...MARKS].reverse().map(([x, y, k]) => {
          const i = MARKS.findIndex((m) => m[0] === x);
          return (
            <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
              <ellipse rx="13" ry="4" fill={INK} opacity=".2" />
              <path d="M0 0V-44" stroke={INK} strokeWidth="7" strokeLinecap="round" />
              <path d="M0 0V-44" stroke="#c98a54" strokeWidth="3" strokeLinecap="round" />
              {i < n ? (
                <Pop>
                  <path d="M3-44H32L25-34L32-24H3Z" fill={COLORS[i]} {...line} />
                  <path d={starPath(0, -51, 9)} fill="#ffd257" {...line} strokeWidth="2" />
                  <g fill="#fff"><path d={starPath(-13, -2, 7)} {...line} strokeWidth="1.6" /><path d={starPath(14, 2, 6)} {...line} strokeWidth="1.6" /></g>
                </Pop>
              ) : <circle cy="-48" r="7" fill="#c3c9d6" {...line} />}
            </g>
          );
        })}
        {n === 7 && <Pop><Glint x={272} y={118} r={10} fill="#fff6b0" /><Glint x={340} y={130} r={8} fill="#fff6b0" /></Pop>}
      </>
    ),
  };
}
