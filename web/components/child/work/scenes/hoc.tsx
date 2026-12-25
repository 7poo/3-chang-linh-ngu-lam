// Học bài: bàn có đèn. Mỗi phần xong là một trang viết kín dán lên bảng và một quyển vở lên chồng; đèn ấm dần.
import { Amb, Glint, Glow, INK, Pop, Room, Tick, line, mix, type Ctx, type Scene } from "./kit";

const SLOTS = [[94, 104], [149, 104], [204, 104], [259, 104], [121, 143], [176, 143], [231, 143]];
const COVERS = ["#e8564a", "#3f8fd2", "#f4b23c", "#4cab6d", "#9a7bd0", "#ef7f9a", "#35b3ad"];

export function hoc({ n, p, paused, uid }: Ctx): Scene {
  const warm = paused ? p * 0.3 : p;
  return {
    lac: { x: 73, floor: 293, w: 112 },
    art: (
      <>
        <Room wall={mix("#8b90b8", "#ffe0ae", warm)} floor={mix("#8d6a5c", "#d69b62", warm)} at={246} />
        <g>
          <rect x="14" y="84" width="58" height="80" rx="8" fill={mix("#3c4a7c", "#f6a96b", warm)} {...line} />
          <path d="M43 84v80M14 124h58" stroke={INK} strokeWidth="2.4" />
          <circle cx="28" cy="102" r="7" fill="#ffe9a3" />
        </g>
        {/* đồng hồ và kệ nhỏ, thấy khi khung cao */}
        <circle cx="152" cy="50" r="24" fill="#fff" {...line} /><path d="M152 36v14l10 6" fill="none" {...line} />
        <path d="M214 70h92" {...line} strokeWidth="6" />
        <path d="M224 70v-26h11v26ZM235 70v-32h12v32Z" fill="#4cab6d" {...line} /><path d="M247 70v-22h11v22Z" fill="#e8564a" {...line} />
        <path d="M276 54h22l-3 16h-16Z" fill="#f4883c" {...line} /><path d="M287 54q-14-4-12-18q12 2 12 18q2-18 14-18q1 16-14 18" fill="#4cab6d" {...line} strokeWidth="2" />
        <rect x="84" y="94" width="232" height="90" rx="10" fill="#c9925c" {...line} />
        <rect x="90" y="100" width="220" height="78" rx="6" fill="#e0b07a" />
        {SLOTS.map(([x, y], i) => (i < n ? (
          <Pop key={i}>
            <rect x={x} y={y} width="46" height="32" rx="3" fill="#fffdf6" {...line} />
            <path d={`M${x + 7} ${y + 10}h30M${x + 7} ${y + 17}h24M${x + 7} ${y + 24}h18`} stroke="#3f6fb0" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx={x + 23} cy={y + 2} r="3.4" fill="#e8564a" stroke={INK} strokeWidth="1.6" />
            <Tick x={x + 39} y={y + 25} k={0.9} />
          </Pop>
        ) : (
          <rect key={i} x={x} y={y} width="46" height="32" rx="3" fill="#fff" fillOpacity=".25" stroke={INK} strokeOpacity=".4" strokeWidth="1.8" strokeDasharray="5 5" />
        )))}
        <Amb type="glow"><Glow id={`${uid}l`} x={300} y={214} r={70 + 70 * warm} color="#fff0a8" o={paused ? 0.2 : 0.3 + 0.65 * p} /></Amb>
        {/* bàn */}
        <path d="M184 240v50M326 240v50" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <path d="M184 240v50M326 240v50" stroke="#a96c3f" strokeWidth="6" strokeLinecap="round" />
        <rect x="170" y="232" width="170" height="14" rx="5" fill="#c98a54" {...line} />
        {COVERS.slice(0, n).map((c, i) => (
          <Pop key={c}>
            <g transform={`translate(${180 + [0, 4, -2, 3, -3, 2, 0][i]} ${224 - i * 7.6})`}>
              <rect width="46" height="8" rx="2.5" fill={c} {...line} strokeWidth="2.2" />
              <path d="M8 4h34" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </Pop>
        ))}
        {/* quyển đang viết */}
        <path d="M232 232L239 220Q252 216 261 221Q270 216 283 220L290 232Z" fill="#fffdf6" {...line} />
        <path d="M261 221v11" stroke={INK} strokeWidth="1.8" />
        <path d="M243 224h13M242 228h13M266 224h13M267 228h13" stroke="#3f6fb0" strokeWidth="1.8" strokeLinecap="round" strokeDasharray={`${p * 52} 80`} />
        {/* đèn bàn */}
        <ellipse cx="311" cy="231" rx="14" ry="4" fill="#3c7f86" {...line} />
        <path d="M311 229L320 208L308 196" fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M290 206Q292 188 308 188Q322 190 320 202Z" fill="#4aa3a8" {...line} />
        <path d="M292 206L318 202Q308 214 292 206Z" fill={paused ? "#c9b98a" : mix("#e9dcae", "#fff6b8", p)} {...line} strokeWidth="2" />
        {n === 7 && <g><Glint x={176} y={196} r={8} fill="#fff3a8" /><Glint x={244} y={198} r={6} fill="#fff3a8" /></g>}
      </>
    ),
    held: (
      <g transform="translate(20 37) rotate(38)">
        <rect x="-4" y="-22" width="8" height="34" rx="2" fill="#ffc53d" {...line} strokeWidth="2" />
        <path d="M-4 12L0 21L4 12Z" fill="#f4d9b0" {...line} strokeWidth="2" />
        <rect x="-4" y="-26" width="8" height="6" rx="2" fill="#ef7f9a" {...line} strokeWidth="2" />
      </g>
    ),
  };
}
