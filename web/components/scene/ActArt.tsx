// Hình cho từng loại việc con đã làm (ActKind ở docs/39) và ký hiệu phép tính của một bài Toán.
import { Art, INK, type ArtProps } from "./base";

export type ActArtKind = "hoi" | "bai" | "tro" | "van" | "de" | "viec" | "tam_trang" | "ke" | "ghi";

const BG: Record<ActArtKind, string> = { hoi: "#d6ecff", bai: "#e6f4cf", tro: "#ffe1d6", van: "#fdf0c0", de: "#eee4ff", viec: "#d5f1ee", tam_trang: "#ffe0ea", ke: "#ffe8c9", ghi: "#f3e2cf" };

const DRAWING: Record<ActArtKind, React.ReactNode> = {
  hoi: (<><path d="M9 13h46v32H30L17 55V45H9Z" fill="#fff" /><path d="M25 24q1-7 8-6t5 8q-5 3-6 8" fill="none" /><path d="M32 39v.5" fill="none" strokeWidth="6" /></>),
  bai: (<><path d="M9 14h46v36H9Z" fill="#3f7d5a" /><path d="M17 26h12M23 20v12M38 23l10 10M48 23L38 33M20 42h24" fill="none" stroke="#fff" /></>),
  tro: (<><path d="M17 18h30q12 0 12 18t-9 16q-5 0-10-9H24q-5 9-10 9T5 36q0-18 12-18Z" fill="#e8492f" /><path d="M19 25v12M13 31h12" fill="none" stroke="#fff" /><circle cx="42" cy="28" r="3.5" fill="#ffc53d" /><circle cx="49" cy="35" r="3.5" fill="#ffc53d" /></>),
  van: (<><path d="M19 10h26v16q0 14-13 14T19 26Z" fill="#ffc53d" /><path d="M19 15H9q0 14 12 15M45 15h10q0 14-12 15M32 40v9" fill="none" /><path d="M20 49h24v7H20Z" fill="#c4502f" /></>),
  de: (<><path d="M14 22h12q-5-12 6-12t6 12h12v11q12-5 12 6t-12 6v11H14Z" fill="#a98be8" /></>),
  viec: (<><circle cx="32" cy="32" r="23" fill="#2e9a62" /><path d="M20 33l9 9 16-19" fill="none" stroke="#fff" strokeWidth="7" /></>),
  tam_trang: <path d="M32 54C6 38 8 14 21 13q8 0 11 9q3-9 11-9c13 1 15 25-11 41Z" fill="#e8492f" />,
  ke: (<><path d="M6 12h36v26H24L12 48V38H6Z" fill="#fff" /><path d="M46 25h12v24h-6v8l-10-8H28v-6h18Z" fill="#ffc53d" /></>),
  ghi: (<><path d="M12 8h34v48H12Z" fill="#fff" /><path d="M19 20h20M19 29h20M19 38h10" fill="none" /><path d="M36 46l16-22 7 5-16 22-9 4Z" fill="#ffc53d" /></>),
};

export function ActArt({ kind, ...p }: ArtProps & { kind: ActArtKind }) {
  return (
    <Art {...p} data-act={kind}>
      <circle cx="32" cy="32" r="30.5" fill={BG[kind]} stroke={INK} strokeWidth="2.5" />
      <g transform="translate(9.6 9.6) scale(.7)" stroke={INK} strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round">{DRAWING[kind]}</g>
    </Art>
  );
}

/** Ký hiệu phép tính đọc từ chính đề bài. */
export function LessonArt({ text, size = 48, ...p }: ArtProps & { text: string }) {
  const op = /chia|:\s*\d/i.test(text) ? "÷" : /×|nhân|mỗi/i.test(text) ? "×" : /còn|cho |bớt|trừ|ăn mất|−|\d\s*-\s*\d/i.test(text) ? "−" : /\+|thêm|tất cả|tổng|cộng/i.test(text) ? "+" : "?";
  const fill = { "+": "#d5f1c9", "−": "#ffe0d6", "×": "#d6ecff", "÷": "#fdf0c0", "?": "#eee4ff" }[op];
  return (
    <Art {...p} size={size} box="0 0 48 48">
      <rect x="2" y="2" width="44" height="44" rx="12" fill={fill} stroke={INK} strokeWidth="2.5" />
      <text x="24" y="34" textAnchor="middle" fontSize="30" fontWeight="800" fill={INK}>{op}</text>
    </Art>
  );
}

/** Trạng thái trống: diều và mấy khối đồ chơi đang chờ. */
export function EmptyArt({ size = 240, ...p }: ArtProps) {
  return (
    <svg viewBox="0 0 240 130" width={size} className={p.className} style={{ maxWidth: "100%", height: "auto" }} role={p.title ? "img" : undefined} aria-label={p.title} aria-hidden={p.title ? undefined : true}>
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M4 118q50-22 116-8t116-6v22H4Z" fill="#b8d566" />
        <path d="M46 108V76h34v32Z" fill="#ffc53d" /><path d="M80 108V84h28v24Z" fill="#5fa8e0" /><path d="M58 76l14-24 14 24Z" fill="#e8492f" />
        <path d="M186 10l24 28-24 34-24-34Z" fill="#e8492f" /><path d="M186 10v62l24-34Z" fill="#ffc53d" />
        <path d="M186 72q-10 22-48 34" fill="none" strokeWidth="1.8" />
        <circle cx="130" cy="96" r="14" fill="#fff" /><path d="M118 92q12 8 24 0" fill="none" />
      </g>
    </svg>
  );
}
