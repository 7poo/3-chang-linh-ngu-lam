// Việc nhà: phòng bừa gọn dần, từng món về đúng chỗ; xong thì sàn bóng và cửa sổ đầy nắng.
import { Amb, Glint, Glow, INK, Move, Room, line, mix, type Ctx, type Scene } from "./kit";

const teddy = (
  <g>
    <circle cx="-11" cy="-35" r="6" fill="#c98a54" {...line} /><circle cx="11" cy="-35" r="6" fill="#c98a54" {...line} />
    <ellipse cy="-11" rx="14" ry="13" fill="#c98a54" {...line} />
    <circle cy="-27" r="12.5" fill="#d99c66" {...line} />
    <ellipse cy="-23" rx="6" ry="4.6" fill="#fbe3c4" />
    <path d="M-5-30h.1M5-30h.1M0-25h.1" {...line} strokeWidth="3.6" />
    <ellipse cx="-10" cy="-2" rx="7" ry="5" fill="#d99c66" {...line} /><ellipse cx="10" cy="-2" rx="7" ry="5" fill="#d99c66" {...line} />
  </g>
);
const shirt = <path d="M-9-38Q0-31 9-38L24-30L18-17L12-20V2H-12V-20L-18-17L-24-30Z" fill="#3f8fd2" {...line} />;
const books = (
  <g {...line}>
    <rect x="-19" y="-9" width="38" height="9" rx="2" fill="#4cab6d" /><rect x="-16" y="-18" width="34" height="9" rx="2" fill="#e8564a" /><rect x="-18" y="-27" width="32" height="9" rx="2" fill="#ffc53d" />
  </g>
);
const ball = (
  <g>
    <circle cy="-15" r="15" fill="#f4883c" {...line} />
    <path d="M-15-15H15M0-30V0M-10-26q9 11 0 22M10-26q-9 11 0 22" fill="none" {...line} strokeWidth="1.8" />
  </g>
);
const blocks = (
  <g {...line}>
    <rect x="-20" y="-17" width="19" height="17" rx="3" fill="#e8564a" /><rect x="1" y="-17" width="19" height="17" rx="3" fill="#3f8fd2" /><path d="M-11-17L0-35L11-17Z" fill="#ffc53d" />
  </g>
);
const paper = <path d="M-10-6L-7-15L1-17L9-13L11-5L5 0L-5 0Z M-7-15L-1-9L9-13M-1-9L-3 0" fill="#fff" {...line} strokeWidth="2.2" />;
const dust = (x: number, y: number) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-16 0C-22-8-12-14-7-9C-5-19 10-17 9-8C19-12 22 0 14 1Z" fill="#b9a99b" stroke="#6f5f55" strokeWidth="2.2" />
    <path d="M-6-4h.1M4-6h.1M8-2h.1M-20-14l4 3M20-13l-4 3" stroke="#6f5f55" strokeWidth="2.8" strokeLinecap="round" />
  </g>
);

export function viecNha({ n, p, paused, uid }: Ctx): Scene {
  const sun = paused ? p * 0.35 : p;
  const at = (i: number, mess: [number, number, number], home: [number, number], art: React.ReactNode) =>
    <Move x={i < n ? home[0] : mess[0]} y={i < n ? home[1] : mess[1]} r={i < n ? 0 : mess[2]}>{art}</Move>;
  return {
    lac: { x: 80, floor: 292, w: 110 },
    art: (
      <>
        <Room wall={mix("#b3aebb", "#ffe9bd", sun)} floor={mix("#9a7f72", "#e9b477", sun)} at={226} />
        {/* cửa sổ */}
        <rect x="190" y="56" width="92" height="66" rx="8" fill={mix("#9fb0bd", "#8fd4f2", sun)} {...line} strokeWidth="3" />
        <circle cx="258" cy="110" r="14" fill="#ffd257" opacity={0.15 + 0.85 * sun} />
        <path d="M236 56v66M190 92h92" {...line} />
        <path d="M184 52h22q-2 46-22 74ZM288 52h-22q2 46 22 74Z" fill="#ef7f6a" {...line} />
        <path d={`M196 122H276L338 300H176Z`} fill="#fff3b0" opacity={0.5 * sun} />
        {/* móc treo áo */}
        <rect x="122" y="114" width="46" height="9" rx="4" fill="#a96c3f" {...line} />
        <path d="M145 123v7" {...line} />
        {/* kệ */}
        <path d="M180 170v11l13-11M322 170v11l-13-11" fill="none" {...line} strokeWidth="4" />
        <rect x="170" y="162" width="162" height="9" rx="4" fill="#b97b4a" {...line} />
        {at(0, [228, 266, -68], [196, 162], teddy)}
        {at(2, [256, 252, 14], [248, 162], books)}
        {at(5, [302, 294, 20], [301, 162], blocks)}
        {at(1, [252, 280, 112], [145, 168], shirt)}
        {at(3, [202, 296, 0], [300, 244], ball)}
        {/* thùng rác và giỏ đồ chơi */}
        {at(4, [180, 280, 0], [202, 240], paper)}
        {at(4, [296, 284, 30], [198, 242], paper)}
        {at(4, [58, 294, -20], [200, 238], paper)}
        <path d="M187 230H217L213 262H191Z" fill="#6fbf9a" {...line} />
        <path d="M195 236v20M202 236v20M209 236v20M185 230h34" {...line} strokeWidth="2.2" />
        <g transform="translate(-6 0)">
        <path d="M284 236H330L323 268H291Z" fill="#d9a45f" {...line} />
        <path d="M286 246h42M288 256h38M297 236v32M308 236v32M319 236v32" stroke={INK} strokeOpacity=".5" strokeWidth="2" />
        <rect x="280" y="232" width="54" height="8" rx="4" fill="#e8b873" {...line} />
        </g>
        {/* bụi: món cuối cùng được quét */}
        {n < 7 && <g>{dust(284, 262)}{dust(240, 232)}{dust(72, 260)}</g>}
        {n === 7 && (
          <g>
            <path d="M190 280l44-26M204 288l22-13M258 290l48-28" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
            <Glint x={246} y={246} r={10} /><Glint x={306} y={290} r={8} /><Glint x={168} y={206} r={7} />
          </g>
        )}
        <Amb type="glow"><Glow id={`${uid}s`} x={236} y={90} r={96} color="#fff4b8" o={0.65 * sun} /></Amb>
      </>
    ),
    held: (
      <g>
        <path d="M27 24L8 94" stroke={INK} strokeWidth="8" strokeLinecap="round" />
        <path d="M27 24L8 94" stroke="#c98a54" strokeWidth="4" strokeLinecap="round" />
        <path d="M2 89L15 93L19 111L-9 103Z" fill="#ffc53d" {...line} />
        <path d="M2 89L15 93" stroke="#e8564a" strokeWidth="5" />
        <path d="M5 98l-5 8M11 100l-2 9" {...line} strokeWidth="1.8" />
      </g>
    ),
  };
}
