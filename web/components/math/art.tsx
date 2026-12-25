// Hình tự vẽ: mười hai món để dựng đề, và sáu kiểu chuyện (hạt chuyển động một lần rồi đứng yên).
import type { CSSProperties, ReactNode } from "react";
import type { ItemId } from "@/lib/math-story";
import type { StoryKind } from "@/lib/math-act";
import c from "./story.module.css";

const INK = "#253653";
const ITEM: Record<ItemId, ReactNode> = {
  keo: <><path d="M20 32 6 20q-3 12 0 24zM44 32l14-12q3 12 0 24z" fill="#ffc53d" /><circle cx="32" cy="32" r="15" fill="#ff7a8a" /><path d="M24 24q14 2 16 16" stroke="#fff" /></>,
  bi: <><circle cx="32" cy="33" r="22" fill="#6db6f2" /><path d="M14 38q14 10 30-6t6-14q-8 16-20 14t-16 6z" fill="#ffc53d" /><circle cx="23" cy="23" r="5" fill="#fff" stroke="none" /></>,
  cam: <><circle cx="32" cy="36" r="21" fill="#ff9d2e" /><path d="M32 15q2-10 14-9-2 11-14 9z" fill="#4cb477" /><circle cx="24" cy="29" r="4" fill="#fff" stroke="none" opacity=".7" /></>,
  tao: <><path d="M32 20c-9-8-23-2-21 14s12 26 21 20c9 6 19-4 21-20s-12-22-21-14z" fill="#ef5350" /><path d="M32 20q-1-9 4-13" /><path d="M36 13q4-9 15-5-5 9-15 5z" fill="#4cb477" /></>,
  but: <g transform="rotate(45 32 32)"><rect x="25" y="6" width="14" height="40" rx="3" fill="#4b93e0" /><path d="M25 46h14l-7 14z" fill="#ffe0b8" /><path d="M29 54h6l-3 6z" fill={INK} /><path d="M25 14h14M32 16v28" /></g>,
  sach: <><rect x="12" y="8" width="40" height="48" rx="5" fill="#7b6fd6" /><path d="M20 8v48" /><rect x="27" y="18" width="18" height="11" rx="3" fill="#fff" /><path d="M20 49h32" stroke="#fff" /></>,
  ca: <><path d="M42 32q8-12 18-14-4 14 0 28-10-2-18-14z" fill="#ffc53d" /><ellipse cx="27" cy="32" rx="22" ry="17" fill="#ff8a4c" /><circle cx="17" cy="28" r="4.5" fill="#fff" /><circle cx="17" cy="28" r="2" fill={INK} /><path d="M9 38q4 3 8 0M30 19q8 13 0 26" /></>,
  hoa: <><path d="M32 40v20M32 52q10 0 14-8-11-2-14 8" fill="#4cb477" />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="32" cy="12" rx="9" ry="11" fill="#ff8ab3" transform={`rotate(${a} 32 25)`} />)}<circle cx="32" cy="25" r="8" fill="#ffc53d" /></>,
  banh: <><path d="M14 34h36l-5 24H19z" fill="#e0a15c" /><path d="M24 36l2 20M32 36v20M40 36l-2 20" /><path d="M11 34c-2-10 8-12 9-12 0-14 24-14 24 0 1 0 11 2 9 12z" fill="#ffb3c6" /><circle cx="32" cy="11" r="5" fill="#ef5350" /></>,
  sao: <path d="m32 6 8 16 18 3-13 13 3 18-16-9-16 9 3-18L6 25l18-3z" fill="#ffd34d" />,
  bong: <><circle cx="32" cy="32" r="24" fill="#fff" /><path d="M32 8q-20 24 0 48-30 0-24-32 6-16 24-16zM32 8q20 24 0 48 30 0 24-32-6-16-24-16z" fill="#ef5350" /><path d="M8 32h48" /></>,
  la: <><path d="M10 54C8 26 26 8 56 8c2 30-16 48-46 46z" fill="#6cc24a" /><path d="M8 58 44 20M24 42h14M32 34V22" /></>,
};
export function ItemArt({ id }: { id: ItemId }) {
  return <svg className={c.item} viewBox="0 0 64 64" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ITEM[id]}</svg>;
}

/** Một hạt: đứng ở (x,y), lúc hiện thì đi từ (x+dx, y+dy) tới. */
const dot = (x: number, y: number, o: { dx?: number; dy?: number; cam?: boolean; wait?: number; faded?: boolean } = {}) => (
  <g key={`${x}.${y}`} className={c.dot} style={{ "--dx": `${o.dx ?? 0}px`, "--dy": `${o.dy ?? 0}px`, animationDelay: `${o.wait ?? 0}ms` } as CSSProperties} opacity={o.faded ? .45 : 1}>
    <circle cx={x} cy={y} r="6.5" fill={o.cam ? "#ff8a3d" : "#4b93e0"} />
    {o.cam && <circle cx={x} cy={y} r="2" fill="#fff" stroke="none" />}
  </g>
);
const tray = (x: number, y: number, w: number, h: number, fill = "#ffe9bf") => <rect key={`t${x}.${y}`} x={x} y={y} width={w} height={h} rx="10" fill={fill} />;

const STORY: Record<StoryKind, () => ReactNode> = {
  join: () => <>{tray(14, 22, 68, 34)}{[0, 1].map((i) => dot(28 + i * 15, 34, { dx: -20, dy: -20 }))}{dot(35, 47, { dx: -26, dy: -30, wait: 80 })}{[0, 1].map((i) => dot(57 + i * 13, 34, { dx: 14, dy: -20, cam: true, wait: 200 }))}</>,
  rest: () => <>{tray(4, 16, 56, 40)}{[0, 1, 2].map((i) => dot(17 + i * 15, 28, {}))}{dot(17, 44)}{[0, 1].map((i) => dot(72 + i * 14, 36 + i * 10, { dx: -40, dy: -4, wait: 150 + i * 150, faded: true }))}</>,
  groups: () => <>{[0, 1, 2].map((i) => <g key={i} className={c.pop} style={{ animationDelay: `${i * 220}ms` }}>{tray(3 + i * 31, 14, 27, 40, "#d9f5e7")}{dot(16.5 + i * 31, 25)}{dot(16.5 + i * 31, 43)}</g>)}</>,
  share: () => <>{[0, 1, 2].map((i) => <ellipse key={i} cx={18 + i * 30} cy="47" rx="14" ry="9" fill="#fff" />)}{[0, 1, 2].map((i) => dot(18 + i * 30, 44, { dx: 30 - i * 30, dy: -30, wait: i * 150 }))}{[0, 1, 2].map((i) => dot(18 + i * 30, 32, { dx: 30 - i * 30, dy: -18, wait: 450 + i * 150 }))}</>,
  fit: () => <>{[0, 1].map((i) => <g key={i} className={c.pop} style={{ animationDelay: `${300 + i * 400}ms` }}>{tray(8 + i * 34, 30, 30, 28, "#d9f5e7")}</g>)}{[0, 1, 2, 3].map((i) => dot(16 + Math.floor(i / 2) * 34 + (i % 2) * 14, 44, { dx: 20, dy: -30, wait: Math.floor(i / 2) * 400 }))}{dot(82, 14)}{dot(68, 14)}</>,
  more: () => <>{[0, 1].map((i) => dot(14 + i * 17, 20))}{[0, 1].map((i) => dot(14 + i * 17, 46, { cam: true }))}{[0, 1].map((i) => dot(54 + i * 17, 46, { cam: true, dx: 22, wait: 200 + i * 180 }))}<path d="M46 34h34" strokeDasharray="4 5" /></>,
  less: () => <>{[0, 1].map((i) => dot(14 + i * 17, 20))}{[0, 1].map((i) => dot(54 + i * 17, 20, { dy: 24, wait: 200 + i * 180 }))}{[0, 1].map((i) => dot(14 + i * 17, 46, { cam: true }))}{[0, 1].map((i) => <circle key={i} cx={54 + i * 17} cy="46" r="6" strokeDasharray="3 4" strokeWidth="2" />)}</>,
};
/** `play` đổi thì chuyển động chạy lại một lần. */
export function StoryArt({ kind, play = 0 }: { kind: StoryKind; play?: number }) {
  return <svg key={play} className={c.art} viewBox="0 0 96 64" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">{STORY[kind]()}</svg>;
}
