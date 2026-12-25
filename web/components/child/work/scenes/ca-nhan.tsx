// Tự chăm sóc: phòng tắm. Gương mờ hơi nước trong dần, đồ dùng hiện đủ trên bệ; xong thì gương sáng.
import { Amb, Glint, INK, Pop, line, mix, type Ctx, type Scene } from "./kit";

/** Bảy mảng hơi nước phủ mặt gương. */
const FOG = [[222, 126], [276, 130], [248, 108], [218, 176], [280, 180], [250, 205], [250, 154]];
const THINGS: React.ReactNode[] = [
  <g key="coc"><path d="M190 214L182 188M197 214L204 190" {...line} strokeWidth="4.5" /><rect x="177" y="184" width="11" height="8" rx="2" fill="#7ec8ee" {...line} strokeWidth="2" transform="rotate(-18 182 188)" /><path d="M180 208H206L203 232H183Z" fill="#ffc53d" {...line} /></g>,
  <g key="khan"><path d="M144 144h46" {...line} strokeWidth="5" /><path d="M151 144h32v52q-16 6-32 0Z" fill="#4cab6d" {...line} /><path d="M151 178h32M151 186h32" stroke="#fff" strokeWidth="4" /></g>,
  <g key="kem"><path d="M213 232L216 204H230L233 232Z" fill="#fff" {...line} /><rect x="219" y="196" width="8" height="8" rx="2" fill="#e8564a" {...line} strokeWidth="2" /><path d="M216 218h15" stroke="#3f8fd2" strokeWidth="6" /></g>,
  <g key="vit"><path d="M292 222q-1-9 7-11q-4-14 9-15q11 0 10 12l9 2l-8 4q17 2 13 12q-4 8-20 7q-18 0-20-11Z" fill="#ffd257" {...line} /><path d="M316 207l10 2l-9 4Z" fill="#f4883c" /><path d="M308 204h.1" {...line} strokeWidth="4" /></g>,
  <g key="xaphong"><ellipse cx="272" cy="228" rx="16" ry="5" fill="#fff" {...line} /><rect x="260" y="214" width="24" height="12" rx="6" fill="#ef7f9a" {...line} /></g>,
  <g key="luoc"><rect x="236" y="221" width="20" height="7" rx="3" fill="#9a7bd0" {...line} strokeWidth="2.2" /><path d="M239 228v5M244 228v5M249 228v5M254 228v5" {...line} strokeWidth="2" /></g>,
  <g key="hoa"><path d="M327 196v-18M327 190q-9-1-10-9q9 0 10 9" fill="#4cab6d" {...line} strokeWidth="2.2" /><g fill="#ef7f9a" {...line} strokeWidth="2"><circle cx="327" cy="168" r="5" /><circle cx="319" cy="174" r="5" /><circle cx="335" cy="174" r="5" /><circle cx="327" cy="180" r="5" /></g><circle cx="327" cy="174" r="4" fill="#ffd257" /><path d="M317 192h20l-3 16h-14Z" fill="#f4883c" {...line} /></g>,
];

export function caNhan({ n, p, paused, uid }: Ctx): Scene {
  return {
    lac: { x: 66, floor: 295, w: 110 },
    art: (
      <>
        <rect width="400" height="250" fill={paused ? "#9fb3c4" : mix("#b4d4dc", "#cdf0f2", p)} />
        <path d={[40, 80, 120, 160, 200, 240].map((y) => `M0 ${y}H400`).join("") + [20, 66, 112, 158, 204, 250, 296, 342, 388].map((x) => `M${x} 0V250`).join("")} stroke="#fff" strokeOpacity=".65" strokeWidth="2.5" fill="none" />
        <rect y="250" width="400" height="50" fill={paused ? "#7f8fa6" : "#8ab8c4"} />
        <path d="M0 250H400" stroke={INK} strokeOpacity=".45" strokeWidth="3" />
        <ellipse cx="124" cy="286" rx="66" ry="10" fill="#f6a96b" />
        {/* đèn trên gương, thấy khi khung cao */}
        <path d="M249 0V44" {...line} />
        <path d="M225 66Q227 42 249 42T273 66Z" fill="#4aa3a8" {...line} />
        <ellipse cx="249" cy="68" rx="12" ry="7" fill="#fff6b8" {...line} />
        {/* gương */}
        <ellipse cx="249" cy="153" rx="62" ry="66" fill="#e0a95c" {...line} strokeWidth="3" />
        <clipPath id={`${uid}m`}><ellipse cx="249" cy="153" rx="52" ry="56" /></clipPath>
        <g clipPath={`url(#${uid}m)`}>
          <rect x="190" y="90" width="120" height="126" fill="#8fd4f2" />
          <path d="M190 190q60-20 120 0v30H190Z" fill="#5fb6dc" />
          <image href={`/lac/${n === 7 ? "success" : "welcome"}.webp`} x="211" y="112" width="84" height="92" transform="translate(506 0) scale(-1 1)" />
          {FOG.map(([x, y], i) => (
            <g key={i} style={{ opacity: i < n ? 0 : 1, transition: "opacity .3s" }}>
              <circle cx={x} cy={y} r="35" fill="#eef4f7" />
              <path d={`M${x - 8} ${y - 4}h.1M${x + 10} ${y + 8}h.1`} stroke="#b9ccd8" strokeWidth="5" strokeLinecap="round" />
            </g>
          ))}
          <path d="M214 140q4-26 30-34M222 150q2-10 6-14" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".85" />
        </g>
        <ellipse cx="249" cy="153" rx="52" ry="56" fill="none" {...line} />
        {n === 7 && <Pop><Glint x={300} y={102} r={14} fill="#fff" /><Glint x={196} y={112} r={9} /><Glint x={296} y={200} r={8} /></Pop>}
        {/* bệ rửa */}
        <path d="M250 232v-14h-14v6" fill="none" stroke={INK} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M250 232v-14h-14v6" fill="none" stroke="#cfd8e0" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <rect x="170" y="232" width="176" height="14" rx="6" fill="#fff" {...line} />
        <path d="M184 246h148v50H184Z" fill="#c98a54" {...line} />
        <path d="M258 246v50M246 266v10M270 266v10" {...line} />
        {THINGS.slice(0, n).map((t, i) => <Pop key={i}>{t}</Pop>)}
        <Amb type="float">
          {[[118, 128, 11], [98, 158, 7], [142, 110, 6], [328, 118, 9]].map(([x, y, r]) => (
            <g key={x}><circle cx={x} cy={y} r={r} fill="#fff" fillOpacity=".55" stroke="#5fa8c8" strokeWidth="2" /><path d={`M${x - r * 0.5} ${y - r * 0.1}q0-${r * 0.5} ${r * 0.5}-${r * 0.5}`} fill="none" stroke="#fff" strokeWidth="2" /></g>
          ))}
        </Amb>
      </>
    ),
    held: (
      <g transform="translate(21 37) rotate(30)">
        <rect x="-3.5" y="-18" width="7" height="38" rx="3.5" fill="#3f8fd2" {...line} strokeWidth="2" />
        <rect x="-5" y="-31" width="10" height="14" rx="3" fill="#fff" {...line} strokeWidth="2" />
        <path d="M5-29q9 0 7 7q-6 3-7-1" fill="#8fe0d0" {...line} strokeWidth="1.8" />
      </g>
    ),
  };
}
