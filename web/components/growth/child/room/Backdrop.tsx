// Phần nền của phòng: tường, cửa sổ có rèm, ván kệ, sàn, thảm. Chỉ để ngắm.
import { useId } from "react";
import type { RoomView, Rug, Wall } from "@/lib/companion/room";
import { sceneSrc } from "@/lib/companion/arts";
import type { Layout } from "./geometry";
import r from "../room.module.css";

export const INK = "#253653";
export const WALL_LOOK: Record<Wall, { base: string; mark: string; trim: string; curtain: string; fold: string }> = {
  kem: { base: "#fbe0bd", mark: "#f4cd9d", trim: "#c98f5a", curtain: "#e8564a", fold: "#a92f27" },
  troi: { base: "#c9e8fb", mark: "#ffffff", trim: "#6aa6d6", curtain: "#ffb02e", fold: "#c97a06" },
  la: { base: "#d6efd0", mark: "#93cc8f", trim: "#5c9a6a", curtain: "#f2785c", fold: "#b04530" },
  hong: { base: "#ffd9e2", mark: "#f598b0", trim: "#c86b86", curtain: "#4fb3a9", fold: "#2a7a72" },
  dem: { base: "#3d4a86", mark: "#ffe68a", trim: "#222c5c", curtain: "#8a63d2", fold: "#57389a" },
};

const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z`;

/** Một ô họa tiết 72×72 của mỗi loại tường. */
export function WallTile({ wall }: { wall: Wall }) {
  const { mark } = WALL_LOOK[wall];
  if (wall === "kem") return <path d="M18 0V72M54 0V72" stroke={mark} strokeWidth="13" />;
  if (wall === "troi") return <g fill={mark}><path d="M10 30c-9 0-9-13 1-13 3-10 19-10 21-1 11-2 13 14 1 14z" /><path d="M46 64c-6 0-6-9 1-9 2-7 13-7 14 0 8-1 9 9 0 9z" /></g>;
  if (wall === "la") return <g fill={mark}><path d="M14 28c-2-12 6-20 18-20 1 12-7 20-18 20z" /><path d="M58 66c-12 1-19-7-19-18 12-1 19 6 19 18z" /></g>;
  if (wall === "hong") return <g fill={mark}><path d="M18 27c-6-4-10-8-10-13 0-6 8-7 10-2 2-5 10-4 10 2 0 5-4 9-10 13z" /><circle cx="54" cy="52" r="5" /></g>;
  return <g fill={mark}><path d={star(16, 18, 9)} /><path d={star(52, 50, 6)} /><circle cx="58" cy="14" r="2" /><circle cx="14" cy="58" r="2" /></g>;
}

const NIGHT_VIEWS: ReadonlySet<RoomView> = new Set(["troi-sao", "bien-dem"]);

/** Cửa sổ vẽ trong khung 240×164 rồi co theo chỗ đặt. */
export function WindowArt({ view, wall }: { view: RoomView; wall: Wall }) {
  const clip = useId();
  const { curtain, fold } = WALL_LOOK[wall];
  const isNight = NIGHT_VIEWS.has(view);
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M26 154V50c0-20 14-30 34-30h120c20 0 34 10 34 30v104z" fill="#c98f5a" />
      <clipPath id={clip}><path d="M35 148V52c0-15 10-23 27-23h116c17 0 27 8 27 23v96z" /></clipPath>
      <g clipPath={`url(#${clip})`} stroke="none">
        <image href={sceneSrc(view)} x="35" y="29" width="170" height="119" preserveAspectRatio="xMidYMid slice" data-view={view} />
        {isNight ? (
          <g fill="#fff4bd">
            <path className={`${r.skyStar} ${r.starA}`} d={star(64, 48, 4.5)} />
            <path className={`${r.skyStar} ${r.starB}`} d={star(102, 40, 3.5)} />
            <path className={`${r.skyStar} ${r.starC}`} d={star(154, 46, 5)} />
            <circle className={`${r.skyStar} ${r.starB}`} cx="182" cy="62" r="2" />
            <circle className={`${r.skyStar} ${r.starA}`} cx="80" cy="70" r="1.8" />
          </g>
        ) : (
          <g fill="#ffffff" fillOpacity="0.52">
            <path className={r.cloudSlow} d="M58 56c-6 0-6-8 1-8 2-6 12-6 14-1 7-1 8 9 1 9z" />
            <path className={r.cloudDrift} d="M148 48c-5 0-5-7 1-7 2-5 10-5 11 0 6-1 7 7 1 7z" />
          </g>
        )}
      </g>
      <path d="M35 148V52c0-15 10-23 27-23h116c17 0 27 8 27 23v96z" fill="none" />
      <path d="M120 29v119M35 92h170" fill="none" stroke="#c98f5a" strokeWidth="6" />
      <path d="M120 29v119M35 92h170" fill="none" strokeWidth="1" />
      <path d="M10 16h40c-2 36-8 58-28 72 10 16 14 40 8 66H8z" fill={curtain} />
      <path d="M230 16h-40c2 36 8 58 28 72-10 16-14 40-8 66h22z" fill={curtain} />
      <path d="M24 22c0 24-3 44-10 58M216 22c0 24 3 44 10 58M17 104c3 16 3 30 0 44M223 104c-3 16-3 30 0 44" fill="none" stroke={fold} strokeWidth="2" />
      <path d="M9 90l15-5M231 90l-15-5" stroke="#ffd257" strokeWidth="7" />
      <path d="M8 15h224" strokeWidth="7" stroke="#8a5a33" /><circle cx="8" cy="15" r="6" fill="#ffd257" /><circle cx="232" cy="15" r="6" fill="#ffd257" />
      <path d="M16 153h208v11H16z" fill="#e3ae76" />
    </g>
  );
}

export function RugArt({ rug, cx, cy, rx, ry }: { rug: Rug; cx: number; cy: number; rx: number; ry: number }) {
  const oval = (k: number, fill: string) => <ellipse cx={cx} cy={cy} rx={rx * k} ry={ry * k} fill={fill} />;
  const at = (a: number, k = .84) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as const;
  const ring = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6 + .26);
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" data-rug={rug}>
      {rug === "do" && <>{oval(1, "#c8362b")}{oval(.82, "#ffd257")}{oval(.62, "#fff0d2")}</>}
      {rug === "bien" && <>{oval(1, "#2f6fb3")}{oval(.8, "#8fd0ee")}
        {[-.38, 0, .38].map((d) => <path key={d} d={`M${cx - rx * .5} ${cy + ry * d} q${rx * .0833} ${-ry * .22} ${rx * .1667} 0 t${rx * .1667} 0 t${rx * .1667} 0 t${rx * .1667} 0 t${rx * .1667} 0 t${rx * .1667} 0`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />)}</>}
      {rug === "co" && <>{oval(1, "#4f9e55")}{oval(.86, "#8ccf6a")}
        {ring.map((a, i) => { const [x, y] = at(a, .66); return <g key={i} strokeWidth="1.5"><circle cx={x} cy={y} r={ry * .2} fill={["#fff", "#ff8fab", "#ffd257"][i % 3]} /><circle cx={x} cy={y} r={ry * .07} fill="#ffb02e" stroke="none" /></g>; })}</>}
      {rug === "sao" && <>{oval(1, "#57389a")}{oval(.84, "#8a63d2")}
        {ring.map((a, i) => { const [x, y] = at(a, .62); return <path key={i} d={star(x, y, ry * (i % 2 ? .17 : .27))} fill="#ffe68a" strokeWidth="1.2" />; })}</>}
    </g>
  );
}

export function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={2.5 / s} strokeLinejoin="round">
      <g className={r.plantLeaves}>
        <path d="M0 -26C-2-40-18-42-22-52c14-4 24 8 22 26zM0-26C2-46 12-56 24-58c2 16-8 30-24 32z" fill="#7cc48a" />
        <path d="M0-26c-4-22 0-36 4-44 8 12 8 30-4 44z" fill="#a5da9c" />
      </g>
      <path d="M-17-26h34l-5 26h-24z" fill="#ef8b5b" /><path d="M-19-26h38v7h-38z" fill="#f6a97d" />
    </g>
  );
}

export function Backdrop({ layout: l, wall, view, rug }: { layout: Layout; wall: Wall; view: RoomView; rug: Rug }) {
  const tile = useId();
  const look = WALL_LOOK[wall];
  const wide = l.id === "ngang";
  const k = l.window.w / 240;
  const planks = Math.ceil((l.H - l.floor) / 34);
  return (
    <svg viewBox={`0 0 ${l.W} ${l.H}`} aria-hidden="true" data-wall={wall}>
      <pattern id={tile} width="72" height="72" patternUnits="userSpaceOnUse"><WallTile wall={wall} /></pattern>
      <rect width={l.W} height={l.floor} fill={look.base} />
      <rect width={l.W} height={l.floor} fill={`url(#${tile})`} />
      {wall === "dem" && (
        <g fill="#fff2ad" stroke="none">
          <path className={`${r.skyStar} ${r.starA}`} d={star(l.W * 0.14, l.floor * 0.16, 6)} />
          <path className={`${r.skyStar} ${r.starB}`} d={star(l.W * 0.48, l.floor * 0.12, 5)} />
          <path className={`${r.skyStar} ${r.starC}`} d={star(l.W * 0.78, l.floor * 0.22, 6.5)} />
          <path className={`${r.skyStar} ${r.starB}`} d={star(l.W * 0.34, l.floor * 0.56, 4.5)} />
          <path className={`${r.skyStar} ${r.starA}`} d={star(l.W * 0.88, l.floor * 0.64, 5)} />
        </g>
      )}
      {wall === "troi" && (
        <g fill="#ffffff" fillOpacity="0.48" stroke="none">
          <path className={r.cloudSlow} d={`M${l.W * 0.2} ${l.floor * 0.22}c-10 0-10-14 2-14 3-11 21-11 23-1 12-2 14 15 1 15z`} />
          <path className={r.cloudDrift} d={`M${l.W * 0.68} ${l.floor * 0.18}c-8 0-8-11 1-11 3-9 17-9 18-1 10-1 11 12 1 12z`} />
        </g>
      )}
      <rect y={l.floor} width={l.W} height={l.H - l.floor} fill="#c98a5a" />
      <g stroke="#a86f43" strokeWidth="2" fill="none">
        {Array.from({ length: planks }, (_, i) => {
          const y = l.floor + i * 34;
          return <path key={i} d={`M0 ${y + 34}H${l.W}${Array.from({ length: Math.ceil(l.W / 160) }, (_, j) => `M${(i % 2 ? 40 : 120) + j * 160} ${y}v34`).join("")}`} />;
        })}
      </g>
      <path d={`M0 ${l.floor - 7}H${l.W}`} stroke={look.trim} strokeWidth="12" />
      <path d={`M0 ${l.floor - 13}H${l.W}M0 ${l.floor}H${l.W}`} stroke={INK} strokeWidth="2.5" />
      <g transform={`translate(${l.window.x} ${l.window.y}) scale(${k})`}><WindowArt view={view} wall={wall} /></g>
      {/* ván kệ và hai tay đỡ */}
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <path d={`M${l.plank.x + 20} ${l.plank.y + 10}l10 18v-18zM${l.plank.x + l.plank.w - 20} ${l.plank.y + 10}l-10 18v-18z`} fill="#a86f43" />
        <rect x={l.plank.x} y={l.plank.y} width={l.plank.w} height="11" rx="4" fill="#d9a06a" />
      </g>
      <RugArt rug={rug} {...l.rug} />
      {wide && <>
        {/* đèn cây và chậu cây góc trái */}
        <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
          <path d="M108 516V352" fill="none" stroke="#8a5a33" strokeWidth="8" /><ellipse cx="108" cy="518" rx="34" ry="9" fill="#8a5a33" />
          <path d="M72 362l14-52h44l14 52z" fill="#ffd257" /><path d="M76 350h64" fill="none" />
        </g>
        <Plant x={52} y={556} s={1.6} />
      </>}
      {!wide && <Plant x={26} y={534} s={0.62} />}
    </svg>
  );
}
