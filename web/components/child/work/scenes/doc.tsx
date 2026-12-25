// Đọc sách: góc đọc đêm có đèn lồng. Dải đánh dấu đi dần qua sách; từ trang sách bay ra thêm một hình mỗi phần.
import { Amb, Glint, Glow, INK, Pop, Room, line, mix, starPath, type Ctx, type Scene } from "./kit";

/** Bảy hình bước ra từ truyện, gốc ở giữa mỗi hình. */
const WONDERS: { x: number; y: number; art: React.ReactNode }[] = [
  { x: 216, y: 186, art: ( // cá voi
    <g>
      <path d="M-30 2C-30-18 6-22 18-4Q24-6 26-16Q34-12 35-18Q40-6 28 2Q20 18-6 18Q-28 18-30 2Z" fill="#58aee0" {...line} />
      <path d="M-28 7Q-6 14 18 6Q10 18-8 18Q-24 17-28 7Z" fill="#cfeafa" />
      <circle cx="-17" cy="-2" r="2.6" fill={INK} />
      <path d="M-20 7q5 3 10 0M-10-17q-2-9-8-9M-10-17q2-10 9-9" fill="none" {...line} />
    </g>) },
  { x: 222, y: 122, art: ( // mây cười
    <g>
      <path d="M-28 10C-38 10-36-6-24-5C-24-19-2-23 4-11C12-19 28-13 24-2C36-2 36 10 26 10Z" fill="#fff" {...line} />
      <path d="M-10-1h.1M8-1h.1M-5 3q4 4 8 0" fill="none" {...line} strokeWidth="3" />
    </g>) },
  { x: 290, y: 190, art: ( // lâu đài
    <g>
      <path d="M-24 20V-8h12V2h24V-8h12v28Z" fill="#f6c7d8" {...line} />
      <path d="M-26-8L-18-24L-10-8ZM10-8L18-24L26-8Z" fill="#8c68c4" {...line} />
      <path d="M-8 2V-12h16V2" fill="#f6c7d8" {...line} />
      <path d="M-11-12L0-30L11-12Z" fill="#e8564a" {...line} />
      <path d="M-5 20v-7a5 5 0 0 1 10 0v7Z" fill="#8a5636" {...line} strokeWidth="2" />
    </g>) },
  { x: 294, y: 122, art: ( // cầu vồng
    <g fill="none">
      <path d="M-27 14a27 27 0 0 1 54 0" stroke={INK} strokeWidth="21" />
      <path d="M-27 14a27 27 0 0 1 54 0" stroke="#e8564a" strokeWidth="16" />
      <path d="M-22 14a22 22 0 0 1 44 0" stroke="#ffc53d" strokeWidth="6" />
      <path d="M-17 14a17 17 0 0 1 34 0" stroke="#4cab6d" strokeWidth="6" />
    </g>) },
  { x: 152, y: 126, art: <path d={starPath(0, 0, 19)} fill="#ffd257" {...line} /> },
  { x: 262, y: 150, art: ( // khinh khí cầu
    <g>
      <path d="M0-24C22-24 20 2 5 12H-5C-20 2-22-24 0-24Z" fill="#f4883c" {...line} />
      <path d="M0-24C-9-14-9 2-3 12H3C9 2 9-14 0-24Z" fill="#ffd257" {...line} strokeWidth="1.8" />
      <path d="M-5 12l1 8M5 12l-1 8" {...line} strokeWidth="1.8" />
      <rect x="-6" y="19" width="12" height="8" rx="2" fill="#a96c3f" {...line} strokeWidth="2" />
    </g>) },
  { x: 176, y: 168, art: ( // tên lửa
    <g transform="rotate(32)">
      <path d="M-4 15Q0 30 4 15Z" fill="#ffd257" {...line} strokeWidth="2" />
      <path d="M-8 6L-15 17H-6ZM8 6L15 17H6Z" fill="#e8564a" {...line} />
      <path d="M0-21C11-12 10 4 7 15H-7C-10 4-11-12 0-21Z" fill="#fff" {...line} />
      <circle cy="-4" r="4.6" fill="#7ec8ee" {...line} strokeWidth="2" />
    </g>) },
];

export function doc({ n, p, paused, uid }: Ctx): Scene {
  const ribbon = 204 + p * 98;
  return {
    lac: { x: 66, floor: 293, w: 112 },
    art: (
      <>
        <Room wall={mix("#27466b", "#40608c", p)} floor="#8a5c4e" at={240} />
        {[[40, 70], [120, 60], [190, 84], [260, 66], [350, 90], [330, 140], [60, 168]].map(([x, y]) => <Glint key={x} x={x} y={y} r={4} fill="#ffe9a3" />)}
        {/* kệ sách lấp ló bên phải */}
        <path d="M334 96h66v144h-66ZM334 144h66M334 192h66" fill="#6e4738" {...line} />
        {["#e8564a", "#ffc53d", "#4cab6d", "#9a7bd0"].map((c, i) => <g key={c}><rect x={340 + i * 12} y={110 + (i % 2) * 5} width="11" height={34 - (i % 2) * 5} fill={c} {...line} strokeWidth="2" /><rect x={340 + i * 12} y={162} width="11" height="30" fill={c} {...line} strokeWidth="2" /></g>)}
        <ellipse cx="200" cy="272" rx="150" ry="26" fill="#c0504a" />
        <ellipse cx="200" cy="272" rx="118" ry="18" fill="none" stroke="#f3c98b" strokeWidth="4" strokeDasharray="10 9" />
        {/* đèn lồng */}
        <g transform="translate(0 -10)">
        <Amb type="glow"><Glow id={`${uid}l`} x={98} y={134} r={80} color="#ffc76b" o={paused ? 0.18 : 0.45 + 0.4 * p} /></Amb>
        <path d="M98 0V112" stroke={INK} strokeWidth="2.4" />
        <rect x="88" y="110" width="20" height="8" rx="2" fill="#ffc53d" {...line} />
        <ellipse cx="98" cy="136" rx="21" ry="19" fill={paused ? "#a9514a" : "#ee4a36"} {...line} />
        <path d="M98 117v38M87 120q-9 16 0 32M109 120q9 16 0 32" fill="none" stroke="#ffc53d" strokeWidth="2" />
        <rect x="88" y="153" width="20" height="7" rx="2" fill="#ffc53d" {...line} />
        <path d="M92 160v12M98 160v15M104 160v12" stroke="#ffc53d" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        {n > 0 && <Glow id={`${uid}b`} x={252} y={238} r={66} color="#fff2b0" o={paused ? 0.2 : 0.35 + 0.5 * p} />}
        <Amb type="float">
          {WONDERS.slice(0, n).map((w) => (
            <g key={`${w.x}-${w.y}`} transform={`translate(${w.x} ${w.y})`}><Pop>{w.art}</Pop></g>
          ))}
        </Amb>
        {/* sách mở: trang bên trái dày dần, bên phải mỏng dần */}
        <path d={`M178 ${262 + 2}L190 ${284}Q222 276 253 ${286}Q284 276 316 284L328 264Z`} fill="#2f7f86" {...line} />
        <path d={`M253 ${246}Q222 230 190 240L178 264Q214 ${260 - p * 6} 253 278Z`} fill="#fff8e6" {...line} />
        <path d={`M253 246Q284 230 316 240L328 264Q292 ${254 + p * 6} 253 278Z`} fill="#fffdf6" {...line} />
        <path d="M205 244q20-4 36 6M200 252q22-4 42 8M265 250q18-10 40-6M265 260q18-10 43-4" fill="none" stroke="#8a7f9c" strokeWidth="2.4" strokeLinecap="round" />
        <g className="bookmark">
          <path d={`M${ribbon - 6} 232h12v34l-6-7l-6 7Z`} fill="#e8564a" {...line} />
          <circle cx={ribbon} cy="232" r="6" fill="#ffc53d" {...line} strokeWidth="2.2" />
        </g>
      </>
    ),
  };
}
