// Đồ dùng chung của chín cảnh: khung vẽ 400×300 (phần chắc chắn thấy: x 76–324, y 100–298), nét cùng public/companion.
import type { CSSProperties, ReactNode } from "react";
import s from "../scene.module.css";

export const INK = "#253653";
export type Ctx = { /** số món đã xong, 0–7 */ n: number; /** 0–1 */ p: number; paused: boolean; uid: string };
export type Scene = {
  art: ReactNode;
  /** Chỗ Lạc đứng: mép trái, mặt sàn, bề ngang. */
  lac: { x: number; floor: number; w: number };
  /** Đạo cụ Lạc cầm, theo tọa độ của Lạc (gốc ở góc trên trái ảnh). */
  held?: ReactNode;
};

export const line = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Trộn hai màu #rrggbb. */
export function mix(a: string, b: string, t: number): string {
  const at = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(at(a, i) + (at(b, i) - at(a, i)) * t).toString(16).padStart(2, "0")).join("");
}

/** Vật đổi chỗ: trượt 300 ms tới vị trí mới. */
export function Move({ x, y, r = 0, k = 1, children }: { x: number; y: number; r?: number; k?: number; children: ReactNode }) {
  return <g className={s.move} style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${k})` }}>{children}</g>;
}
/** Vật mới hiện: nảy một lần. */
export const Pop = ({ children }: { children: ReactNode }) => <g className={s.pop}>{children}</g>;

/** Chuyển động nền rất nhẹ; chỉ chạy lúc sẵn sàng hoặc đang làm. Mỗi cảnh dùng tối đa hai. */
export function Amb({ type, delay = 0, children }: { type: "glow" | "float"; delay?: number; children: ReactNode }) {
  return <g className={s[type]} style={{ animationDelay: `${delay}s` } as CSSProperties}>{children}</g>;
}

export function Glow({ id, x, y, r, color, o }: { id: string; x: number; y: number; r: number; color: string; o: number }) {
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={color} stopOpacity="1" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={o} />
    </g>
  );
}

export const starPath = (x: number, y: number, r: number) =>
  "M" + Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, d = i % 2 ? r * 0.46 : r;
    return `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
  }).join("L") + "Z";

/** Lấp lánh bốn cánh. */
export const Glint = ({ x, y, r = 7, fill = "#fff" }: { x: number; y: number; r?: number; fill?: string }) => (
  <path d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} fill={fill} />
);

export const Tick = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r="10" fill="#2f9e5b" {...line} strokeWidth="2.2" />
    <path d="M-4.6 .4L-1.4 3.6L4.8 -3.2" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export function Cloud({ x, y, k = 1, fill = "#fff" }: { x: number; y: number; k?: number; fill?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${k})`} d="M-30 10C-38 10-38-4-26-4C-26-18-4-22 2-10C10-18 26-12 24-2C36-2 36 10 26 10Z" fill={fill} />;
}

/** Tường và sàn gỗ trong nhà. */
export function Room({ wall, floor, at, plank = true }: { wall: string; floor: string; at: number; plank?: boolean }) {
  return (
    <g>
      <rect width="400" height={at} fill={wall} />
      <rect y={at} width="400" height={300 - at} fill={floor} />
      {plank && <path d={`M0 ${at + 22}H400M0 ${at + 48}H400M62 ${at}v22M190 ${at + 22}v26M300 ${at}v22M110 ${at + 48}v30M352 ${at + 48}v30`} stroke={INK} strokeOpacity=".16" strokeWidth="2" fill="none" />}
      <path d={`M0 ${at}H400`} stroke={INK} strokeOpacity=".45" strokeWidth="3" />
    </g>
  );
}
