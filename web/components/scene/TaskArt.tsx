// Hình cho việc nhà theo loại (lib/task-catalog). Tên việc vẫn luôn là chữ bên cạnh.
import { ChoreGlyph } from "@/components/chores/ChoreArt";
import { categoryOf, type TaskCategory } from "@/lib/task-catalog";
import { Art, INK, type ArtProps } from "./base";

/** Giao một dòng thì việc thường không có loại: đoán từ tên CHỈ để chọn hình, không lưu và không đổi dữ liệu việc. */
const GUESS: [RegExp, TaskCategory][] = [
  [/quần áo|gấp|quét|lau|rửa (bát|chén)|dọn|phơi|tưới|đổ rác|cơm|chăn|giường/i, "viec_nha"],
  [/đánh răng|tắm|rửa (mặt|tay)|đi ngủ|chải/i, "ca_nhan"],
  [/đọc|sách|truyện/i, "doc"],
  [/cặp/i, "cap"],
  [/vẽ|tô màu|đàn|hát|nặn|xếp hình/i, "sang_tao"],
  [/đạp xe|chạy|bóng|thể dục|bơi|nhảy/i, "van_dong"],
  [/ông|bà|bố|mẹ|(?<!\p{L})ba(?!\p{L})|(?<!\p{L})em(?!\p{L})/iu, "gia_dinh"],
  [/bài|học|toán|viết|tiếng/i, "hoc"],
];
export function artFor(t: { title: string; kind?: "hoc" | "cap"; category?: TaskCategory | null }): TaskCategory {
  if (t.category && t.category !== "khac") return t.category;
  return GUESS.find(([re]) => re.test(t.title))?.[1] ?? (t.kind === "cap" ? categoryOf({ kind: t.kind }) : "khac");
}

const BG: Record<TaskCategory, string> = { hoc: "#d6ecff", doc: "#e6f4cf", cap: "#ffe1d6", viec_nha: "#fdf0c0", ca_nhan: "#d5f1ee", van_dong: "#ffe3b8", sang_tao: "#ffe0ea", gia_dinh: "#ffe8c9", khac: "#fff0b8" };

const DRAWING: Record<TaskCategory, React.ReactNode> = {
  viec_nha: (<><path d="M13 20l11-7q8 6 16 0l11 7-6 10-5-3v23H24V27l-5 3Z" fill="#5fa8e0" /><path d="M24 40h16M24 45h16" fill="none" /></>),
  hoc: (<><path d="M13 14h30v38H13Z" fill="#fff" /><path d="M13 14h7v38h-7Z" fill="#e8492f" /><path d="M26 24h12M26 32h12M26 40h8" fill="none" /><path d="M42 46l9-29 6 2-9 29-7 5Z" fill="#ffc53d" /></>),
  doc: (<><path d="M8 18q14-6 24 3q10-9 24-3v30q-14-5-24 3q-10-8-24-3Z" fill="#fff" /><path d="M32 21v30M14 27q7-2 12 1M14 35q7-2 12 1M38 28q6-3 12-1M38 36q6-3 12-1" fill="none" /></>),
  cap: (<><path d="M23 20q0-12 9-12t9 12" fill="none" /><path d="M15 26q0-8 8-8h18q8 0 8 8v26H15Z" fill="#e8492f" /><path d="M22 34h20v12H22Z" fill="#ffc53d" /></>),
  ca_nhan: (<><path d="M10 46l30-30 6 6-30 30q-3 2-6-1t0-5Z" fill="#4cc9a0" /><path d="M38 12l5-5 14 14-5 5Z" fill="#fff" /><circle cx="46" cy="44" r="7" fill="#bfe6ff" /><circle cx="54" cy="34" r="4" fill="#bfe6ff" /></>),
  van_dong: (<><circle cx="32" cy="32" r="21" fill="#fff" /><path d="M32 22l10 7-4 12H26l-4-12Z" fill={INK} /><path d="M32 22V11M42 29l10-4M38 41l7 9M26 41l-7 9M22 29l-10-4" fill="none" /></>),
  sang_tao: (<><path d="M32 10c-30 0-30 44 0 44c8 0 2-10 8-12s16 2 16-10c0-13-11-22-24-22Z" fill="#f2d3a2" /><circle cx="20" cy="28" r="4" fill="#e8492f" /><circle cx="30" cy="20" r="4" fill="#3a86ff" /><circle cx="43" cy="24" r="4" fill="#40b46a" /><circle cx="22" cy="41" r="4" fill="#ffc53d" /></>),
  gia_dinh: (<><path d="M10 30L32 11l22 19Z" fill="#c4502f" /><path d="M15 30h34v23H15Z" fill="#ffe7b8" /><path d="M32 47c-12-7-9-16-3-14l3 3l3-3c6-2 9 7-3 14Z" fill="#e8492f" /></>),
  khac: <path d="M32 9l7 14 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2Z" fill="#ffc53d" />,
};

/** Tưới cây có hình riêng: để cái áo của "việc nhà" thì con không đọc ra việc gì. */
const WATER = /tưới|chăm cây/i;
const CAN = (<><path d="M22 28h24v22H22Z" fill="#4cc9a0" /><path d="M46 34q10 0 8 12H46M22 36L8 24M5 29l8-11" fill="none" /><path d="M26 28q8-14 16 0" fill="none" /><path d="M9 36v4M15 40v5M7 46v4" fill="none" stroke="#2f7fc4" /></>);

const FEED = /cho (cá|chó|mèo|gà|thỏ)[^,]* ăn|cho ăn/i;
const FISH = (<><path d="M10 32q14-20 34 0q-20 20-34 0Z" fill="#ff9d4d" /><path d="M42 32l12-11v22Z" fill="#ffc53d" /><circle cx="21" cy="29" r="2.5" fill={INK} /></>);

/** Việc nhà quen thuộc dùng đúng hình của việc đó (cùng bộ với "Cùng làm"). */
const NAMED: [RegExp, string][] = [
  [/quét/i, "choi"],
  [/rửa (bát|chén)/i, "bat"],
  [/(gấp|cất).*(quần|áo|đồ)/i, "quan-ao"],
  [/(xếp|sắp|dọn).*(sách|kệ)/i, "ke-sach"],
  [/(dọn|lau).*bàn/i, "ban-sach"],
  [/^đọc/i, "doc-sach"],
];

/** `task`: tên việc, để chọn hình sát hơn hình chung của nhóm. */
export function TaskArt({ category, task, ...p }: ArtProps & { category: TaskCategory; task?: string }) {
  const named = task ? NAMED.find(([re]) => re.test(task.trim()))?.[1] : undefined;
  return (
    <Art {...p} data-art={category}>
      <circle cx="32" cy="32" r="30.5" fill={BG[category] ?? BG.khac} stroke={INK} strokeWidth="2.5" />
      <g transform="translate(6.4 6.4) scale(.8)" stroke={INK} strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">{named ? <ChoreGlyph id={named} /> : task && WATER.test(task) ? CAN : task && FEED.test(task) ? FISH : DRAWING[category] ?? DRAWING.khac}</g>
    </Art>
  );
}
