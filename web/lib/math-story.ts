// docs/34 mục 6.1: ghép đề từ kiểu chuyện, món và hai số. Thuần. Đề ghép ra phải được parseMathProblem đọc đúng MỘT bước (có test quét hết).
import type { StoryKind } from "./math-act.ts";

/** `word`: loại từ và danh từ; `box`: đồ đựng hợp với món. */
export const ITEMS = [
  { id: "keo", word: "cái kẹo", box: "túi" },
  { id: "bi", word: "viên bi", box: "hộp" },
  { id: "cam", word: "quả cam", box: "giỏ" },
  { id: "tao", word: "quả táo", box: "đĩa" },
  { id: "but", word: "cây bút", box: "hộp" },
  { id: "sach", word: "quyển sách", box: "ngăn" },
  { id: "ca", word: "con cá", box: "bể" },
  { id: "hoa", word: "bông hoa", box: "lọ" },
  { id: "banh", word: "cái bánh", box: "hộp" },
  { id: "sao", word: "ngôi sao", box: "tờ giấy" },
  { id: "bong", word: "quả bóng", box: "rổ" },
  { id: "la", word: "chiếc lá", box: "túi" },
] as const;
export type ItemId = (typeof ITEMS)[number]["id"];
export type Story = { kind: StoryKind; item: ItemId; a: number; b: number; variant: number };

type Ctx = { a: number; b: number; w: string; box: string };
/** Ba bối cảnh xoay vòng cho mỗi kiểu. Tên một tiếng, không trùng nhau khi bỏ dấu. */
const PAIRS = [["Lan", "Nam"], ["Mai", "Bình"], ["Minh", "Vy"]] as const;
const pair = (v: number) => PAIRS[v % PAIRS.length];
export const VARIANTS = 3;
const TEXT: Record<StoryKind, (c: Ctx, v: number) => string> = {
  join: ({ a, b, w }, v) => { const [x, y] = pair(v); return `${x} có ${a} ${w}, ${y} có ${b} ${w}. Cả hai bạn có tất cả bao nhiêu ${w}?`; },
  rest: ({ a, b, w }, v) => { const [x] = pair(v); return `${x} có ${a} ${w}. ${x} cho bạn ${b} ${w}. Hỏi ${x} còn lại bao nhiêu ${w}?`; },
  groups: ({ a, b, w, box }, v) => `${["Có", "Trong lớp có", "Trên bàn có"][v]} ${a} ${box}, mỗi ${box} có ${b} ${w}. Hỏi có tất cả bao nhiêu ${w}?`,
  share: ({ a, b, w }, v) => `${["Có", `${pair(v)[0]} có`, "Cô giáo có"][v]} ${a} ${w}, chia đều cho ${b} bạn. Hỏi mỗi bạn được bao nhiêu ${w}?`,
  fit: ({ a, b, w, box }, v) => `${["Có", `${pair(v)[0]} có`, "Cô giáo có"][v]} ${a} ${w}, chia vào các ${box}, mỗi ${box} ${b} ${w}. Hỏi được mấy ${box}?`,
  more: ({ a, b, w }, v) => { const [x, y] = pair(v); return `${x} có ${a} ${w}. ${y} có nhiều hơn ${x} ${b} ${w}. Hỏi ${y} có bao nhiêu ${w}?`; },
  less: ({ a, b, w }, v) => { const [x, y] = pair(v); return `${x} có ${a} ${w}. ${y} có ít hơn ${x} ${b} ${w}. Hỏi ${y} có bao nhiêu ${w}?`; },
};

export const itemOf = (id: ItemId) => ITEMS.find((x) => x.id === id)!;
export function storyText({ kind, item, a, b, variant }: Story): string {
  const { word, box } = itemOf(item);
  return TEXT[kind]({ a, b, w: word, box }, variant % VARIANTS);
}

/** Đọc ngược đề do chính máy ghép. Đề lạ thì null. */
export function readStory(text: string): Story | null {
  const [a, b, more] = (text.match(/\d+/g) ?? []).map(Number);
  if (b === undefined || more !== undefined) return null;
  for (const kind of Object.keys(TEXT) as StoryKind[]) for (const { id } of ITEMS) for (let variant = 0; variant < VARIANTS; variant++) {
    const s: Story = { kind, item: id, a, b, variant };
    if (storyText(s) === text.trim()) return s;
  }
  return null;
}

export type Range = { min: number; max: number; step: number };
const range = (min: number, max: number, step = 1): Range => ({ min, max, step });
/** Khoảng số chọn được. Số thứ nhất phụ thuộc số thứ hai ở bớt, ít hơn và chia, nên không bao giờ ra đề hỏng. */
export function ranges(kind: StoryKind, a: number, b: number): [Range, Range] {
  switch (kind) {
    case "join": case "more": return [range(1, 500), range(1, 500)];
    case "rest": return [range(2, 1000), range(1, a)];
    case "less": return [range(2, 1000), range(1, a - 1)];
    case "groups": return [range(2, 10), range(2, 10)];
    case "share": case "fit": return [range(b * 2, b * 10, b), range(2, 10)];
  }
}
const snap = (n: number, r: Range) => Math.min(r.max, Math.max(r.min, Math.round(n / r.step) * r.step));
/** Kéo hai số về đề hợp lệ, giữ số bé vừa đổi. */
export function fitNumbers(kind: StoryKind, a: number, b: number): [number, number] {
  if (kind === "share" || kind === "fit") {
    const nb = snap(b, ranges(kind, a, b)[1]);
    return [snap(a, ranges(kind, a, nb)[0]), nb];
  }
  const na = snap(a, ranges(kind, a, b)[0]);
  // Bớt, ít hơn: đổi số bớt thì không được vượt số đang có; đổi số đang có thì số bớt co theo.
  return [na, snap(b, ranges(kind, na, b)[1])];
}
/** Số gợi sẵn lúc mở, đổi theo bối cảnh. */
export function startNumbers(kind: StoryKind, variant: number): [number, number] {
  const v = variant % VARIANTS;
  if (kind === "groups") return [[3, 4, 2][v], [5, 3, 6][v]];
  if (kind === "share" || kind === "fit") return [[12, 15, 18][v], [3, 5, 3][v]];
  if (kind === "join") return [[7, 9, 6][v], [5, 4, 8][v]];
  return [[12, 15, 11][v], [4, 6, 3][v]];
}
