// Sáu khuôn mặt tâm trạng (lib/growth-catalog MOODS). Mỗi mặt khác cả màu lẫn nét, không dựa vào màu để phân biệt.
import { MOOD_LABEL, type Mood } from "@/lib/growth-catalog";
import { Art, INK, type ArtProps } from "./base";

const FILL: Record<Mood, string> = { vui: "#ffd45c", hao_hung: "#ff9d4d", binh_thuong: "#c9e59a", met: "#c8bdea", buon: "#9dcbee", lo: "#a9ded3" };

const line = { fill: "none", stroke: INK, strokeWidth: 3.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const eyes = (y = 27, r = 3.8) => (<><circle cx="23" cy={y} r={r} fill={INK} /><circle cx="41" cy={y} r={r} fill={INK} /></>);

const FACE: Record<Mood, React.ReactNode> = {
  vui: (<>{eyes()}<path d="M20 39q12 13 24 0" {...line} /></>),
  hao_hung: (<><path d="M17 28l6-6 6 6M35 28l6-6 6 6" {...line} /><path d="M19 37h26q-2 15-13 15T19 37Z" fill="#8f1a12" stroke={INK} strokeWidth="3" strokeLinejoin="round" /></>),
  binh_thuong: (<>{eyes()}<path d="M22 43h20" {...line} /></>),
  met: (<><path d="M17 28h12M35 28h12" {...line} /><ellipse cx="32" cy="44" rx="5" ry="6" fill="#6a3a5a" stroke={INK} strokeWidth="2.5" /><path d="M44 8h8l-8 9h8" {...line} strokeWidth="2.5" /></>),
  buon: (<>{eyes(29)}<path d="M21 46q11-11 22 0" {...line} /><path d="M19 34q-6 9 0 11t0-11Z" fill="#3a86ff" stroke={INK} strokeWidth="2" /></>),
  lo: (<>{eyes(30, 3.4)}<path d="M17 22l11-5M47 22l-11-5M21 45q4-6 7 0t7 0t7-1" {...line} /></>),
};

export function MoodFace({ mood, size = 48, title = MOOD_LABEL[mood], ...p }: ArtProps & { mood: Mood }) {
  return (
    <Art {...p} size={size} title={title} data-mood={mood}>
      <circle cx="32" cy="32" r="29.5" fill={FILL[mood]} stroke={INK} strokeWidth="3" />
      {FACE[mood]}
    </Art>
  );
}
