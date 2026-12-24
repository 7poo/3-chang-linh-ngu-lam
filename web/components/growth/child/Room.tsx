"use client";
// Căn phòng của tớ (docs/30 mục 4): một bức vẽ liền; mỗi đồ vật là một liên kết thật có nhãn chữ.
// Mỗi đồ vật vẽ bằng cùng hệ tọa độ của phòng (360×540) nên chỗ hẹp hoặc chữ 200% thì tách ra thành danh sách dọc có hình.
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useNarrow } from "../useBook";
import r from "./room.module.css";

const W = 360, H = 540;
const INK = "#253653";
type Box = { x: number; y: number; w: number; h: number };
const BOX: Record<"garden" | "tell" | "mail" | "shelf" | "back", Box> = {
  garden: { x: 8, y: 14, w: 196, h: 228 },
  back: { x: 212, y: 0, w: 144, h: 134 },
  shelf: { x: 212, y: 142, w: 144, h: 110 },
  tell: { x: 6, y: 314, w: 186, h: 156 },
  mail: { x: 198, y: 266, w: 86, h: 162 },
};
const pos = (b: Box) => ({ left: `${(b.x / W) * 100}%`, top: `${(b.y / H) * 100}%`, width: `${(b.w / W) * 100}%`, height: `${(b.h / H) * 100}%` });
const Draw = ({ box, children }: { box: Box; children: ReactNode }) => (
  <svg className={r.art} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} aria-hidden="true">
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">{children}</g>
  </svg>
);

function Thing({ id, href, label, extra, children }: { id: keyof typeof BOX; href: string; label: string; extra?: string; children: ReactNode }) {
  return (
    <Link href={href} className={r.thing} style={pos(BOX[id])} data-thing={id}>
      <Draw box={BOX[id]}>{children}</Draw>
      <span className={r.label}>{label}{extra && <span className="sr-only">, {extra}</span>}</span>
    </Link>
  );
}

const Book = ({ x, y, h, fill, w = 12 }: { x: number; y: number; h: number; fill: string; w?: number }) => (
  <g><rect x={x} y={y - h} width={w} height={h} rx="2" fill={fill} /><path d={`M${x} ${y - h + 7}h${w}M${x} ${y - 8}h${w}`} strokeWidth="1.5" /></g>
);
const Plant = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -26C-2-40-18-42-22-52c14-4 24 8 22 26zM0-26C2-46 12-56 24-58c2 16-8 30-24 32z" fill="#7cc48a" />
    <path d="M0-26c-4-22 0-36 4-44 8 12 8 30-4 44z" fill="#a5da9c" />
    <path d="M-17-26h34l-5 26h-24z" fill="#ef8b5b" /><path d="M-19-26h38v7h-38z" fill="#f6a97d" />
  </g>
);

function Window({ night }: { night: boolean }) {
  return (
    <>
      <path d="M30 190V92c0-34 34-58 76-58s76 24 76 58v98z" fill="#c98f5a" />
      <path d="M38 182V94c0-28 30-50 68-50s68 22 68 50v88z" fill={night ? "#34427a" : "#bfe6f7"} />
      <g data-sky={night ? "dem" : "ngay"}>
        {night ? (
          <>
            <path d="M138 68a17 17 0 1 0 17 25c-13 2-22-11-17-25z" fill="#fff0b0" />
            {[[62, 92], [84, 66], [112, 84], [158, 120], [56, 128], [116, 58]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y - 5}l1.6 3.4 3.4 1.6-3.4 1.6-1.6 3.4-1.6-3.4-3.4-1.6 3.4-1.6z`} fill="#fff0b0" strokeWidth="1" />)}
          </>
        ) : (
          <>
            <circle cx="142" cy="84" r="15" fill="#ffd257" />
            <path d="M142 60v-5M142 108v5M118 84h-5M166 84h5M125 67l-4-4M159 101l4 4M159 67l4-4M125 101l-4 4" fill="none" />
            <path d="M58 90c-9 0-9-13 0-13 2-11 20-11 22-2 10-2 13 15 1 15z" fill="#fff" />
          </>
        )}
      </g>
      <path d="M38 148q34-30 70-6 30-24 66-4v44H38z" fill={night ? "#40705f" : "#a9dc8c"} />
      <path d="M38 166q50-18 136 0v16H38z" fill={night ? "#305646" : "#7fc474"} />
      <path d="M96 182c2-12 18-16 12-32" fill="none" stroke="#f3dcb0" strokeWidth="9" />
      <path d="M64 168v-30" stroke="#8a5a33" strokeWidth="6" /><circle cx="64" cy="126" r="18" fill={night ? "#4d8a68" : "#5fae6e"} /><circle cx="76" cy="138" r="11" fill={night ? "#4d8a68" : "#5fae6e"} />
      {[[134, 166, "#ff8fab"], [152, 158, "#ffd257"], [164, 172, "#c5aef0"], [122, 174, "#fff"]].map(([x, y, f]) => <g key={`${x}`}><path d={`M${x} ${+y + 3}v9`} strokeWidth="1.8" /><circle cx={x as number} cy={y as number} r="4.5" fill={f as string} strokeWidth="1.8" /></g>)}
      <path d="M106 44v138M38 116h136" fill="none" stroke="#c98f5a" strokeWidth="6" />
      <path d="M106 44v138M38 116h136" fill="none" strokeWidth="1" />
      {/* rèm vải buộc hai bên */}
      <path d="M18 34h34c-2 40-8 62-26 78 10 18 12 46 6 78H16z" fill="#e8564a" /><path d="M194 34h-34c2 40 8 62 26 78-10 18-12 46-6 78h16z" fill="#e8564a" />
      <path d="M28 40c0 26-3 48-10 62M184 40c0 26 3 48 10 62" fill="none" stroke="#a92f27" strokeWidth="2" />
      <path d="M17 112l14-4M195 112l-14-4" stroke="#ffd257" strokeWidth="7" />
      <path d="M12 34h188" strokeWidth="7" stroke="#8a5a33" /><circle cx="12" cy="34" r="6" fill="#ffd257" /><circle cx="200" cy="34" r="6" fill="#ffd257" />
      <path d="M14 188h184v14H14z" fill="#e3ae76" />
      <Plant x={44} y={188} s={0.55} />
    </>
  );
}

function Lanterns() {
  return (
    <>
      <path d="M214 6q70 26 142 0" fill="none" stroke="#8a5a33" strokeWidth="3" />
      {[[236, 36, "#ff8f80", 15], [284, 58, "#ffd257", 19], [332, 36, "#8fd9c2", 15]].map(([x, y, f, rx], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d={`M0 ${i === 1 ? -40 : -21}V-12`} strokeWidth="2" />
          <ellipse cy="10" rx={rx as number} ry={(rx as number) + 2} fill={f as string} />
          <path d={`M0 ${-8 - (i === 1 ? 4 : 0)}c-10 10-10 28 0 ${i === 1 ? 40 : 34}M0 ${-8 - (i === 1 ? 4 : 0)}c10 10 10 28 0 ${i === 1 ? 40 : 34}`} fill="none" strokeWidth="1.5" />
          <path d="M-8-12H8v7H-8z" fill="#ffc53d" /><path d={`M-8 ${(rx as number) + 9}H8v6H-8z`} fill="#ffc53d" />
          <path d={`M0 ${(rx as number) + 15}v10M-4 ${(rx as number) + 25}h8`} stroke="#c8261b" strokeWidth="3" />
        </g>
      ))}
    </>
  );
}

function Shelf() {
  return (
    <>
      <path d="M226 214l8 16v-16M342 214l-8 16v-16" fill="#a86f43" />
      <path d="M216 204h136v11H216z" fill="#c98f5a" />
      {/* bóng, khối gỗ, gấu bông, lọ sao */}
      <circle cx="233" cy="190" r="14" fill="#fff" /><path d="M220 185q13 10 27 0M233 176v28" fill="none" strokeWidth="1.8" />
      <path d="M250 186h18v18h-18z" fill="#8fc3f2" /><path d="M255 170h16v16h-16z" fill="#ffd257" transform="rotate(8 263 178)" />
      <g fill="#d69a63"><circle cx="287" cy="170" r="5" /><circle cx="307" cy="170" r="5" /><circle cx="297" cy="178" r="12" /><ellipse cx="297" cy="196" rx="12" ry="9" /></g>
      <ellipse cx="297" cy="182" rx="6" ry="4.5" fill="#f6dcb8" strokeWidth="1.5" /><path d="M293 175v1M301 175v1" strokeWidth="3" />
      <path d="M321 176h22c4 6 4 24-2 28h-18c-6-4-6-22-2-28z" fill="#d9f2fb" /><path d="M322 170h20v6h-20z" fill="#ef8b5b" />
      <path d="M332 182l2.5 5 5.5 1-4 3.5 1 5.500-5-3-5 3 1-5.500-4-3.500 5.500-1z" fill="#ffd257" strokeWidth="1.5" />
    </>
  );
}

function Desk({ open }: { open: boolean }) {
  return (
    <>
      <path d="M22 410v54M176 410v54M36 410v38M162 410v38" strokeWidth="10" stroke="#8a5a33" />
      <path d="M12 394h174v18H12z" fill="#b97e4c" /><path d="M8 384h182v11H8z" fill="#d9a06a" />
      {open ? (
        <>
          <path d="M38 378c18-10 38-8 52 2 14-10 34-12 52-2l6 8c-22-8-42-6-58 4-16-10-36-12-58-4z" fill="#e8564a" />
          <path d="M42 374l6-40c16-8 32-6 42 4v42c-12-8-30-10-48-6z" fill="#fffdf5" /><path d="M138 374l-6-40c-16-8-32-6-42 4v42c12-8 30-10 48-6z" fill="#fffdf5" />
          <path d="M55 345q14-3 26 3M54 354q14-3 27 3M53 363q14-3 28 3M99 348q12-7 26-3M99 357q12-7 27-3" fill="none" stroke="#6b87ba" strokeWidth="2" />
          <path d="M113 364c-6-3-6-9-2-10 2-1 3 1 3 2 0-1 2-3 4-2 4 2 2 7-5 10z" fill="#ff8fab" strokeWidth="1.5" />
          <path d="M90 338v46l-5-5" stroke="#c8261b" strokeWidth="3" fill="none" />
        </>
      ) : (
        <>
          <Book x={48} y={384} h={34} fill="#8fc3f2" /><Book x={61} y={384} h={40} fill="#ffd257" /><Book x={74} y={384} h={30} fill="#f7a1c0" />
          <Plant x={120} y={384} s={0.85} />
        </>
      )}
      {/* ống bút và đèn bàn */}
      <path d="M152 360l-3-20M162 360l2-24M170 360l6-18" strokeWidth="4" stroke="#e8893a" /><path d="M147 358h28l-3 26h-22z" fill="#8fd9c2" />
      <path d="M24 384v-30l12-16" fill="none" strokeWidth="4" /><path d="M24 336l22-12 10 20-24 8z" fill="#ffd257" /><path d="M14 384h22" strokeWidth="6" />
    </>
  );
}

function Mailbox({ mail }: { mail: boolean }) {
  return (
    <>
      <path d="M234 352h14v62h-14z" fill="#b97e4c" /><path d="M220 414h42" strokeWidth="6" />
      {mail ? <path d="M262 322h6v-38h16l-6 8 6 8h-16" fill="#ffd257" data-flag="up" /> : <path d="M264 330h20v10h-10" fill="#ffd257" data-flag="down" />}
      {mail && (
        <g transform="rotate(-14 228 300)" data-peek="">
          <path d="M206 282h48v34h-48z" fill="#fffdf5" /><path d="M206 282l24 18 24-18" fill="none" /><circle cx="230" cy="300" r="5" fill="#e8564a" />
        </g>
      )}
      <path d="M208 356v-32c0-30 66-30 66 0v32z" fill="#e8564a" />
      <path d="M208 356v-32c0-30 34-30 34 0v32z" fill="#c8362b" />
      <path d="M214 322h22" strokeWidth="5" />
      <path d="M262 338c-4-3-8-6-8-10 0-5 6-5 8-1 2-4 8-4 8 1 0 4-4 7-8 10z" fill="#fff" strokeWidth="1.5" />
    </>
  );
}

/** Nền phòng: tường, ván ốp, cửa, sàn, thảm. */
function Backdrop() {
  return (
    <svg className={r.backdrop} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <rect width={W} height={H} fill="#fbe0bd" />
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${18 + i * 36} 0V330`} stroke="#f6d3a8" strokeWidth="14" />)}
      <rect y="330" width={W} height="100" fill="#efc08d" />
      <g stroke="#c98f5a" strokeWidth="2" fill="none">{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${12 + i * 47} 342h30v70h-30z`} />)}</g>
      <path d="M0 330h360" stroke={INK} strokeWidth="2.5" /><path d="M0 325h360" stroke="#c98f5a" strokeWidth="7" />
      {/* cửa ra vào */}
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M288 430V300c0-52 68-52 68 0v130z" fill="#8a5a33" />
        <path d="M294 430V301c0-44 56-44 56 0v129z" fill="#5fae9a" />
        <circle cx="322" cy="300" r="13" fill="#d9f2fb" /><path d="M322 287v26M309 300h26" />
        <path d="M302 328h40v36h-40zM302 374h40v44h-40z" fill="none" /><circle cx="300" cy="370" r="4.500" fill="#ffd257" />
      </g>
      <rect y="430" width={W} height="110" fill="#c98a5a" />
      <g stroke="#a86f43" strokeWidth="2" fill="none"><path d="M0 456h360M0 488h360M0 520h360M70 430v26M230 430v26M140 456v32M310 456v32M40 488v32M190 488v32M110 520v20M280 520v20" /></g>
      <path d="M0 430h360" stroke={INK} strokeWidth="2.500" />
      <g stroke={INK} strokeWidth="2.500">
        <ellipse cx="240" cy="506" rx="112" ry="28" fill="#c8362b" />
        <ellipse cx="240" cy="506" rx="92" ry="20" fill="#ffd257" />
        <ellipse cx="240" cy="506" rx="70" ry="13" fill="#fff0d2" />
      </g>
      <path d="M128 506l-12 3M130 516l-10 7M352 506l12 3M350 516l10 7" stroke={INK} strokeWidth="2" />
    </svg>
  );
}

/** Đồ trang trí khi chưa bật sổ: phòng vẫn đẹp, không đồ vật chết, không biển khóa. */
function Decor() {
  return (
    <svg className={r.backdrop} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round">
        <path d="M284 0v34" /><path d="M258 62c0-36 52-36 52 0z" fill="#ffd257" /><ellipse cx="284" cy="63" rx="9" ry="6" fill="#fff6c9" />
        <path d="M216 190h136v11H216z" fill="#c98f5a" /><path d="M226 201l8 16v-16M342 201l-8 16v-16" fill="#a86f43" />
        <Book x={228} y={190} h={44} fill="#8fc3f2" /><Book x={241} y={190} h={38} fill="#f7a1c0" /><Book x={254} y={190} h={48} fill="#8fd9c2" /><Book x={267} y={190} h={34} fill="#ffd257" w={16} />
        <Plant x={320} y={190} />
        <path d="M208 276h62v52h-62z" fill="#c98f5a" /><path d="M215 283h48v38h-48z" fill="#bfe6f7" /><path d="M215 321l16-22 12 14 8-8 12 16z" fill="#8fd3a0" /><circle cx="252" cy="293" r="5" fill="#ffd257" />
        <Desk open={false} />
      </g>
    </svg>
  );
}

export function Room({ journal, hasMail, note }: { journal: boolean; hasMail: boolean; note: string | null }) {
  const [sizer, narrow] = useNarrow();
  const [night, setNight] = useState(false);
  useEffect(() => { const h = new Date().getHours(); setNight(h >= 18 || h < 6); }, []);
  return (
    <div ref={sizer}>
      <nav className={narrow ? r.list : r.room} aria-label="Căn phòng của tớ" data-room={narrow ? "list" : "scene"}>
        {!narrow && <Backdrop />}
        {!narrow && !journal && <Decor />}
        <Thing id="garden" href="/tien-bo/vuon" label="Khu vườn"><Window night={night} /></Thing>
        {journal && (
          <>
            <Thing id="tell" href="/tien-bo/ke" label="Kể chuyện"><Desk open /></Thing>
            <Thing id="mail" href="/tien-bo/thu" label="Thư" extra={hasMail ? "có thư mới" : undefined}><Mailbox mail={hasMail} /></Thing>
            <Thing id="shelf" href="/tien-bo/thich" label="Điều tớ thích"><Shelf /></Thing>
            <Thing id="back" href="/tien-bo/nhin-lai" label="Nhìn lại"><Lanterns /></Thing>
          </>
        )}
        {journal && note && (
          <div className={r.note} data-try-note="">
            <b>Muốn thử</b>
            <p data-user-text="">{note}</p>
          </div>
        )}
        {!narrow && <img className={r.lac} src="/lac/welcome.webp" alt="" aria-hidden="true" />}
        {!narrow && <svg className={r.plant} viewBox="-30 -74 60 76" aria-hidden="true"><g stroke={INK} strokeWidth="2.500" strokeLinejoin="round"><Plant x={0} y={0} /></g></svg>}
      </nav>
    </div>
  );
}
