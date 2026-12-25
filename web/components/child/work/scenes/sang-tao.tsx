// Sáng tạo: giá vẽ. Bức tranh lên màu dần từng mảng; chỗ chưa vẽ chỉ có nét chì.
import { Amb, Glint, Glow, INK, Pop, Room, line, mix, starPath, type Ctx, type Scene } from "./kit";

/** Bảy mảng của bức tranh trong khung 170–326 × 104–218. `fill` null là nét phụ chỉ hiện khi đã tô. */
const PARTS: [string, string][][] = [
  [["M172 104H326V176H172Z", "#8fd4f7"]],
  [["M292 112a13 13 0 1 1-.1 0Z", "#ffd257"]],
  [["M172 178L214 128L242 162L268 136L326 178Z", "#8c7fc4"], ["M203 141L214 128L225 141L218 139L213 144L209 139Z", "#fff"]],
  [["M172 172Q210 156 250 176Q290 160 326 170V218H172Z", "#7cc36a"]],
  [["M244 176Q262 190 240 200Q220 208 226 218H272Q262 208 280 198Q296 186 244 176Z", "#4aa9e0"]],
  [["M184 176H218V204H184Z", "#ffd9a0"], ["M179 178L201 158L223 178Z", "#e8564a"], ["M196 204V188H206V204Z", "#8a5636"]],
  [["M302 208V184H309V208Z", "#8a5636"], ["M305 146a22 22 0 1 1-.1 0Z", "#3f9e57"], [starPath(286, 206, 7), "#ef7f9a"], [starPath(184, 212, 6), "#ffd257"]],
];
const POTS = ["#e8564a", "#ffc53d", "#3f8fd2", "#4cab6d"];

export function sangTao({ n, paused, p, uid }: Ctx): Scene {
  return {
    lac: { x: 62, floor: 294, w: 112 },
    art: (
      <>
        <Room wall={paused ? "#b9aec4" : "#fbe3c8"} floor={paused ? "#9a7f72" : "#d99f6c"} at={240} />
        {/* dây treo giấy màu */}
        <path d="M-10 62Q100 104 200 74T410 66" fill="none" {...line} strokeWidth="2" />
        {[[46, 78, "#e8564a"], [104, 88, "#4cab6d"], [152, 84, "#ffc53d"], [252, 72, "#3f8fd2"], [330, 78, "#9a7bd0"]].map(([x, y, c]) => (
          <path key={x} d={`M${x} ${y}h24l-12 26Z`} fill={c as string} {...line} />
        ))}
        {/* chân giá */}
        <g fill="none" stroke="#a96c3f" strokeWidth="9" strokeLinecap="round">
          <path d="M200 222L180 292M296 222L318 292M249 222v62" />
        </g>
        <path d="M243 90h12v18h-12Z" fill="#a96c3f" {...line} />
        <rect x="164" y="98" width="168" height="126" rx="6" fill="#c98a54" {...line} strokeWidth="3" />
        <clipPath id={`${uid}c`}><rect x="172" y="105" width="152" height="112" /></clipPath>
        <rect x="172" y="105" width="152" height="112" fill="#fffdf7" />
        <g clipPath={`url(#${uid}c)`}>
          {PARTS.map((shapes, i) => (i < n
            ? <Pop key={i}>{shapes.map(([d, c]) => <path key={d} d={d} fill={c} {...line} strokeWidth="2.2" />)}</Pop>
            : <g key={i} />))}
          {/* nét chì của phần chưa tô, luôn nằm trên */}
          {PARTS.slice(n).flat().map(([d]) => <path key={d} d={d} fill="none" stroke="#9aa3b5" strokeWidth="1.6" strokeDasharray="4 4" />)}
        </g>
        <rect x="172" y="105" width="152" height="112" fill="none" {...line} />
        <rect x="160" y="220" width="176" height="10" rx="4" fill="#a96c3f" {...line} />
        {POTS.map((c, i) => (
          <g key={c} transform={`translate(${184 + i * 34 + (i > 1 ? 14 : 0)} 270)`}>
            <path d="M0 4H24L21 24Q12 28 3 24Z" fill="#eef3f8" {...line} />
            <path d="M2 11H22L21 22Q12 25 3 22Z" fill={c} />
            <ellipse cx="12" cy="4" rx="12" ry="4" fill={c} {...line} />
          </g>
        ))}
        <path d="M330 292q8-10 18-2q10 2 4 9h-22Z" fill="#ef7f9a" /><circle cx="52" cy="272" r="8" fill="#3f8fd2" /><circle cx="64" cy="282" r="4" fill="#3f8fd2" />
        {n === 7 && <g><Amb type="glow"><Glint x={338} y={100} r={13} fill="#ffc53d" /><Glint x={156} y={112} r={9} fill="#ffc53d" /><Glint x={340} y={190} r={8} fill="#ffc53d" /></Amb></g>}
        <Amb type="glow"><Glow id={`${uid}l`} x={248} y={150} r={130} color="#fff6c8" o={paused ? 0 : 0.35 * p} /></Amb>
      </>
    ),
    held: (
      <g transform="translate(22 36) rotate(40)">
        <rect x="-3.5" y="-14" width="7" height="36" rx="3" fill="#ffc53d" {...line} strokeWidth="2" />
        <rect x="-4.5" y="-21" width="9" height="8" fill="#cfd8e0" {...line} strokeWidth="2" />
        <path d="M-5-21Q-8-33 1-38Q8-29 5-21Z" fill={mix("#e8564a", "#4cab6d", p)} {...line} strokeWidth="2" />
        <path d="M0 22v3" stroke={INK} strokeWidth="3" />
      </g>
    ),
  };
}
