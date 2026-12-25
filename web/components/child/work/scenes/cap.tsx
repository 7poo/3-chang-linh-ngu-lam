// Chuẩn bị cặp: đồ trên kệ lần lượt vào cặp đặt trên giường; đủ thì khóa kéo đóng.
import { Amb, Cloud, Glint, INK, Move, Pop, Room, Tick, line, type Ctx, type Scene } from "./kit";

/** Bảy món, gốc ở giữa đáy, rộng ~30, cao ~44. */
const THINGS: React.ReactNode[] = [
  <g key="sach"><rect x="-14" y="-40" width="28" height="40" rx="3" fill="#e8564a" {...line} /><path d="M-8-40v40" {...line} /><rect x="-3" y="-31" width="13" height="9" rx="2" fill="#fff" {...line} strokeWidth="2" /></g>,
  <g key="vo"><rect x="-13" y="-36" width="26" height="36" rx="3" fill="#3f8fd2" {...line} /><path d="M-6-27h13M-6-20h13" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></g>,
  <g key="but"><path d="M-9-28L-9-42L-4-34ZM3-28V-45L9-45V-28" fill="#ffc53d" {...line} strokeWidth="2" /><rect x="-15" y="-30" width="30" height="30" rx="9" fill="#9a7bd0" {...line} /><path d="M-15-20h30" {...line} /><circle cx="0" cy="-10" r="4" fill="#ffc53d" {...line} strokeWidth="2" /></g>,
  <g key="nuoc"><rect x="-7" y="-46" width="14" height="10" rx="3" fill="#e8564a" {...line} /><rect x="-12" y="-37" width="24" height="37" rx="8" fill="#7ec8ee" {...line} /><path d="M-12-22h24v9h-24Z" fill="#fff" {...line} strokeWidth="2" /></g>,
  <g key="thuoc"><rect x="-9" y="-46" width="18" height="46" rx="3" fill="#ffc53d" {...line} /><path d="M-9-38h8M-9-30h11M-9-22h8M-9-14h11M-9-6h8" {...line} strokeWidth="2" /></g>,
  <g key="com"><path d="M-9-26q9-12 18 0" fill="none" {...line} /><rect x="-15" y="-26" width="30" height="26" rx="6" fill="#4cab6d" {...line} /><path d="M-15-16h30" {...line} /><rect x="-4" y="-20" width="8" height="8" rx="2" fill="#fff" {...line} strokeWidth="2" /></g>,
  <g key="mu"><path d="M-15-8C-15-34 13-34 13-8Z" fill="#f4883c" {...line} /><path d="M2-10Q18-12 19-3Q8 1-2-2L-15-2V-9Z" fill="#e8564a" {...line} /><circle cx="-1" cy="-28" r="3.4" fill="#ffc53d" {...line} strokeWidth="2" /></g>,
];
/** Chỗ mỗi món thò đầu khỏi miệng cặp. */
const IN = [[226, 232, -16], [246, 224, -5], [282, 234, 16], [268, 222, 8], [236, 226, -10], [258, 236, 2], [254, 214, 0]];

export function cap({ n, paused }: Ctx): Scene {
  const full = n === 7;
  return {
    lac: { x: 68, floor: 296, w: 112 },
    art: (
      <>
        <Room wall={paused ? "#aab3c9" : "#cfe6ee"} floor={paused ? "#a7877a" : "#e2ad76"} at={244} />
        {[40, 120, 200, 280, 360].map((x) => <path key={x} d={`M${x} 0V244`} stroke="#fff" strokeOpacity=".4" strokeWidth="14" />)}
        {/* cửa sổ, thấy khi khung cao */}
        <rect x="152" y="24" width="96" height="74" rx="10" fill={paused ? "#56628f" : "#8fd4f7"} {...line} strokeWidth="3" />
        <Cloud x={188} y={58} k={0.6} />
        <circle cx="228" cy="46" r="10" fill="#ffd257" />
        <path d="M200 24v74M152 62h96" {...line} />
        {/* kệ */}
        <path d="M98 173v13l15-13M306 173v13l-15-13" fill="none" {...line} strokeWidth="4" />
        <rect x="68" y="164" width="264" height="10" rx="4" fill="#b97b4a" {...line} />
        {/* giường */}
        <rect x="334" y="196" width="22" height="94" rx="9" fill="#a96c3f" {...line} />
        <rect x="166" y="250" width="180" height="34" rx="10" fill="#fff" {...line} />
        <path d="M166 266Q200 260 236 266T346 264V280q0 8-10 8H176q-10 0-10-8Z" fill="#f08a6c" {...line} />
        <path d="M176 288v8M330 288v8" {...line} strokeWidth="6" />
        {/* quai và lưng cặp */}
        <path d="M236 206q0-24 20-24t20 24" fill="none" stroke={INK} strokeWidth="11" />
        <path d="M236 206q0-24 20-24t20 24" fill="none" stroke="#c43f33" strokeWidth="6" />
        {!full && <path d="M213 228Q212 196 256 196T299 228V240H213Z" fill="#8f2d2a" {...line} />}
        {THINGS.map((t, i) => {
          const inBag = i < n, [x, y, r] = IN[i];
          return full
            ? <Move key={i} x={256} y={258} k={0.5}><g opacity="0">{t}</g></Move>
            : <Move key={i} x={inBag ? x : 92 + i * 36} y={inBag ? y : 164} r={inBag ? r : 0}>{t}</Move>;
        })}
        {/* thân cặp */}
        <path d={full ? "M208 232Q208 194 256 194T304 232V262Q304 276 290 276H222Q208 276 208 262Z" : "M209 228Q232 220 256 226T303 228V262Q303 276 289 276H223Q209 276 209 262Z"} fill="#e8564a" {...line} strokeWidth="3" />
        <rect x="226" y="244" width="60" height="26" rx="9" fill="#ffc53d" {...line} />
        <path d="M232 252h48" {...line} strokeWidth="2.2" strokeDasharray="3 4" />
        <circle cx="256" cy="262" r="4.5" fill="#fff" {...line} strokeWidth="2" />
        {full ? (
          <Pop>
            <path d="M214 232Q220 206 256 206T298 232" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <path d="M214 232Q220 206 256 206T298 232" fill="none" stroke="#ffe39a" strokeWidth="2.6" strokeDasharray="2 4" />
            <path d="M296 230l8 12" {...line} />
            <rect x="299" y="240" width="10" height="14" rx="4" fill="#ffc53d" {...line} strokeWidth="2.2" />
            <Tick x={296} y={200} k={1.7} />
          </Pop>
        ) : <path d="M214 229Q234 222 256 228T298 229" fill="none" stroke="#ffe39a" strokeWidth="3" strokeDasharray="4 4" />}
        <Amb type="glow"><Glint x={318} y={118} r={9} fill="#ffd257" /><Glint x={90} y={110} r={6} fill="#ffd257" /></Amb>
      </>
    ),
  };
}
