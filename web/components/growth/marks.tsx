// Dấu và màu của sáu mảng theo docs/29 mục 1 (dấu luôn đi cùng màu, chữ luôn màu mực). Nhãn lấy từ lib/growth-catalog.
import type { CSSProperties } from "react";
import { ASPECT_INFO, MOOD_LABEL, moodArt, type Aspect, type Mood } from "@/lib/growth-catalog";

export const INK = "#20343b";
export const PALETTE: Record<Aspect, { fill: string; soft: string; deep: string; mark: string }> = {
  hoc_tap: { fill: "#8fc3f2", soft: "#e6f2fd", deep: "#1c4f8b", mark: "quyển sách" },
  tam_tu: { fill: "#c5aef0", soft: "#f0eafc", deep: "#5a3796", mark: "đám mây" },
  ki_nang: { fill: "#8fd3a0", soft: "#e5f6e9", deep: "#17663a", mark: "chiếc lá" },
  so_thich: { fill: "#f7a1c0", soft: "#fdeaf1", deep: "#9c1d55", mark: "trái tim" },
  quan_he: { fill: "#ffb066", soft: "#ffefdf", deep: "#99480b", mark: "hai người" },
  suc_khoe: { fill: "#ffcf3f", soft: "#fff5d6", deep: "#7a5200", mark: "mặt trời" },
};
export const aspectStyle = (a: Aspect) => ({ "--fill": PALETTE[a].fill, "--soft": PALETTE[a].soft, "--deep": PALETTE[a].deep }) as CSSProperties;
export const label = (a: Aspect) => ASPECT_INFO[a].label;

const SHAPES: Record<Aspect, (fill: string) => React.ReactNode> = {
  hoc_tap: (f) => <><path d="M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1z" fill={f} /><path d="M12 6v14" /></>,
  tam_tu: (f) => <path d="M7 19c-3 0-5-2-5-4.500S4 10 6.500 10C7 6.500 9.500 5 12.500 5s5.500 2 5.800 5c2.400.200 3.700 2 3.700 4.300 0 2.500-2 4.700-4.800 4.700z" fill={f} />,
  ki_nang: (f) => <><path d="M4 20C3 10 9 4 21 3c0 11-6 18-16 17z" fill={f} /><path d="M4 20c4-5 7-8 12-11" /></>,
  so_thich: (f) => <path d="M12 21S3 15.500 3 9.200C3 6 5.300 4 8 4c1.800 0 3.200 1 4 2.400C12.800 5 14.200 4 16 4c2.700 0 5 2 5 5.200C21 15.500 12 21 12 21z" fill={f} />,
  quan_he: (f) => <><circle cx="8" cy="7" r="3.200" fill={f} /><circle cx="17" cy="8.500" r="2.800" fill={f} /><path d="M2.500 20c0-5 2.500-7.500 5.500-7.500s5.500 2.500 5.500 7.500z" fill={f} /><path d="M13.500 20c0-4 1.500-6 4-6s4 2 4 6z" fill={f} /></>,
  suc_khoe: (f) => <><circle cx="12" cy="12" r="5" fill={f} /><path d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2 2M17.400 17.400l2 2M19.400 4.600l-2 2M6.600 17.400l-2 2" /></>,
};
export function Mark({ aspect, size = 24, title }: { aspect: Aspect; size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={size < 18 ? 2 : 1.8} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden={title ? undefined : true} role={title ? "img" : undefined} aria-label={title} data-mark={aspect} style={{ flex: "none" }}>
      {SHAPES[aspect](PALETTE[aspect].fill)}
    </svg>
  );
}
export function Face({ mood, size = 32, alt = true }: { mood: Mood; size?: number; alt?: boolean }) {
  return <img src={moodArt(mood)} width={size} height={size} alt={alt ? `Con thấy ${MOOD_LABEL[mood].toLowerCase()}` : ""} data-mood={mood} style={{ flex: "none" }} />;
}
export const Art = ({ name, size = 40 }: { name: string; size?: number }) => <img src={`/illustrations/${name}.svg`} width={size} height={size} alt="" aria-hidden="true" style={{ flex: "none" }} />;
