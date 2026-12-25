// Vận động: sân công viên. Mỗi chặng xong thêm một cờ dựng lên, Lạc tiến gần đích.
import { Amb, Cloud, Glint, INK, Pop, line, mix, starPath, type Ctx, type Scene } from "./kit";

const FLAGS = ["#e8564a", "#ffc53d", "#3f8fd2", "#9a7bd0", "#f4883c", "#ef7f9a", "#35b3ad"];

export function vanDong({ n, p, paused }: Ctx): Scene {
  return {
    lac: { x: 66 + 150 * p, floor: 291, w: 110 },
    art: (
      <>
        <rect width="400" height="300" fill={paused ? "#8ea0c4" : mix("#a9d8ee", "#8fd4f7", p)} />
        <circle cx="300" cy="62" r="22" fill={paused ? "#f0d9a0" : "#ffd257"} />
        <Amb type="float"><Cloud x={120} y={84} k={1.1} /><Cloud x={252} y={116} k={0.7} /></Amb>
        <path d="M0 196Q60 148 140 182Q240 138 400 184V300H0Z" fill="#a9d68f" />
        <g {...line}>
          <path d="M36 214v-46M366 208v-52" strokeWidth="9" stroke="#8a5636" />
          <circle cx="36" cy="152" r="30" fill="#4f9e5c" /><circle cx="366" cy="138" r="34" fill="#4f9e5c" />
        </g>
        <path d="M0 222Q200 208 400 222V300H0Z" fill="#7cbf6a" />
        <path d="M-10 246Q200 232 410 246V292Q200 280-10 292Z" fill="#e8905c" {...line} />
        <path d="M-10 262Q200 250 410 262M-10 277Q200 266 410 277" fill="none" stroke="#fff" strokeWidth="2.4" strokeDasharray="14 9" />
        {FLAGS.map((c, i) => {
          const x = 90 + i * 31;
          return (
            <g key={c}>
              <path d={`M${x} 240V140`} stroke={INK} strokeWidth="4.4" strokeLinecap="round" />
              {i < n ? (
                <Pop>
                  <path d={`M${x + 2} 141L${x + 28} 152L${x + 2} 165Z`} fill={c} {...line} />
                  <path d={starPath(x, 133, 9)} fill="#ffd257" {...line} strokeWidth="2" />
                </Pop>
              ) : (
                <g>
                  <path d={`M${x + 2} 142q10 8 8 26q-5-6-8-6Z`} fill="#e6e9ee" {...line} strokeWidth="2" />
                  <circle cx={x} cy="139" r="4.5" fill="#cfd6df" {...line} strokeWidth="2" />
                </g>
              )}
            </g>
          );
        })}
        {/* vạch và cờ đích */}
        <g transform="translate(304 244)">
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={(i % 2) * 9 - Math.floor(i / 2) * 1.6} y={Math.floor(i / 2) * 7.6} width="9" height="7.6" fill={(i + Math.floor(i / 2)) % 2 ? INK : "#fff"} />)}
        </g>
        <path d="M320 244V118" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <g transform="translate(320 120)">
          <path d="M0 0H-40V28H0Z" fill="#fff" {...line} />
          <path d="M-40 0h10v9.3h-10ZM-20 0h10v9.3h-10ZM-30 9.3h10v9.4h-10ZM-10 9.3H0v9.4h-10ZM-40 18.7h10V28h-10ZM-20 18.7h10V28h-10Z" fill={INK} />
        </g>
        {n === 7 && <Pop><Glint x={272} y={112} r={11} fill="#fff6b0" /><Glint x={336} y={168} r={9} fill="#fff6b0" /></Pop>}
        <g fill="#fff">{[40, 176, 350].map((x) => <path key={x} d={starPath(x, 296, 5)} />)}</g>
      </>
    ),
  };
}
