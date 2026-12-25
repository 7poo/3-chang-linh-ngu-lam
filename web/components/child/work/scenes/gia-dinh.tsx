// Cùng gia đình: mâm cơm trên hiên. Người lần lượt ngồi vào, món lần lượt lên mâm, đèn ấm dần.
import { Amb, Glint, Glow, INK, Pop, Room, line, mix, type Ctx, type Scene } from "./kit";

/** Thứ tự xen kẽ người và món. `at` là số món đã xong khi vật này có mặt. */
const PEOPLE = [
  { at: 1, src: "ong-ba", x: 203, w: 82 },
  { at: 3, src: "me", x: 254, w: 66 },
  { at: 5, src: "ba", x: 295, w: 66 },
  { at: 7, src: "em-be", x: 331, w: 48 },
];
const steam = (x: number, y: number) => <path d={`M${x - 8} ${y}q-6-8 0-15M${x + 6} ${y}q-6-8 0-15`} fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />;

export function giaDinh({ n, p, paused, uid }: Ctx): Scene {
  const warm = paused ? p * 0.3 : p;
  return {
    lac: { x: 64, floor: 297, w: 106 },
    art: (
      <>
        <Room wall={mix("#4a5585", "#7a5f8f", warm)} floor={mix("#7d5a50", "#c5855a", warm)} at={250} />
        {[[46, 76], [96, 116], [150, 66], [286, 82], [356, 120]].map(([x, y]) => <Glint key={x} x={x} y={y} r={4} fill="#ffe9a3" />)}
        {/* mái hiên và cột */}
        <path d="M0 0H400V52Q300 70 200 56T0 58Z" fill="#b5503f" {...line} />
        <path d="M20 56V250M380 56V250" stroke="#8a5636" strokeWidth="14" />
        {/* đèn lồng */}
        <Amb type="glow"><Glow id={`${uid}l`} x={256} y={126} r={90 + 50 * warm} color="#ffd27a" o={paused ? 0.2 : 0.3 + 0.65 * p} /></Amb>
        <path d="M256 56V100" {...line} />
        <ellipse cx="256" cy="119" rx="22" ry="18" fill={mix("#96545a", "#f2543b", warm)} {...line} />
        <path d="M256 101v36M244 104q-8 15 0 30M268 104q8 15 0 30" fill="none" stroke="#ffc53d" strokeWidth="2" />
        <rect x="246" y="96" width="20" height="7" rx="2" fill="#ffc53d" {...line} /><rect x="246" y="136" width="20" height="7" rx="2" fill="#ffc53d" {...line} />
        <path d="M256 143v12" stroke="#ffc53d" strokeWidth="3" strokeLinecap="round" />
        {PEOPLE.map((m) => {
          const back = `M${m.x - 17} 236V${m.w < 60 ? 190 : 172}q17-11 34 0V236`;
          return (
            <g key={m.src}>
              {/* ghế chờ người ngồi */}
              <g fill="none" strokeLinecap="round">
                <path d={back} stroke={INK} strokeWidth="8" />
                <path d={back} stroke="#d99f6c" strokeWidth="4" />
                <path d={`M${m.x - 15} 200h30`} stroke="#d99f6c" strokeWidth="5" />
              </g>
              {n >= m.at && <Pop><image href={`/companion/props/${m.src}.svg`} x={m.x - m.w / 2} y={236 - m.w * 0.92} width={m.w} height={m.w} /></Pop>}
            </g>
          );
        })}
        {/* bàn */}
        <path d="M184 262v32M336 262v32" stroke="#8a5636" strokeWidth="10" strokeLinecap="round" />
        <path d="M174 234H346L358 264H162Z" fill="#f3c98b" {...line} />
        <rect x="162" y="264" width="196" height="10" rx="3" fill="#c98a54" {...line} />
        {[198, 242, 286, 327].map((x) => <ellipse key={x} cx={x} cy="251" rx="17" ry="6" fill="#fff" {...line} strokeWidth="2" />)}
        {n >= 2 && <Pop>{steam(220, 232)}<path d="M203 246h34q-2 15-17 15t-17-15Z" fill="#fff" {...line} /><path d="M204 246q16-13 32 0Z" fill="#fffdf0" {...line} /><path d="M208 253h24" stroke="#3f8fd2" strokeWidth="3" /></Pop>}
        {n >= 4 && <Pop>{steam(264, 228)}<path d="M242 245h44q-2 18-22 18t-22-18Z" fill="#e8564a" {...line} /><path d="M240 245q24-14 48 0Z" fill="#c43f33" {...line} /><circle cx="264" cy="236" r="3.6" fill="#ffc53d" {...line} strokeWidth="2" /></Pop>}
        {n >= 6 && <Pop><circle cx="300" cy="248" r="8" fill="#f4883c" {...line} /><circle cx="316" cy="248" r="8" fill="#ffd257" {...line} /><circle cx="308" cy="239" r="8" fill="#4cab6d" {...line} /><path d="M286 252h44q-4 11-22 11t-22-11Z" fill="#7ec8ee" {...line} /></Pop>}
      </>
    ),
  };
}
