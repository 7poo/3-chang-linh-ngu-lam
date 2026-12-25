// Gợi ý ở màn hỏi: chỉ câu nào mở được một bài thật (tests/tutor-player.test.ts chạy thử từng câu). Hình nhỏ là máy vẽ, số giả.
import type { BoardView, Val } from "../../lib/tutor/contract.ts";
import type { IconName } from "../Icon";

export type Suggestion = { text: string; tone: "sky" | "mint" | "gold" | "peach"; board?: BoardView; shown?: string[]; icon?: IconName };

const v = (n: number, s = String(n)): Val => ({ v: n, s });
const rect = (a: string, b: string): BoardView => ({ id: "h", alt: "Hình chữ nhật", kind: "shape", shape: "rectangle", dims: { a: v(8, a), b: v(5, b) } });
const bars = (label1: string, label2: string): BoardView => ({ id: "b", alt: "Sơ đồ đoạn thẳng", kind: "bars", rows: [
  { id: "x", label: label1, segs: [{ id: "x1", w: 0.6 }] }, { id: "y", label: label2, segs: [{ id: "y1", w: 0.6 }, { id: "y2", w: 0.4 }] },
] });
const items = (icon: "keo" | "tao" | "bong" | "but"): BoardView => ({ id: "i", alt: "Đồ vật", kind: "items", icon, groups: [{ id: "a", count: v(4) }, { id: "b", count: v(3) }] });
const column: BoardView = { id: "c", alt: "Đặt tính", kind: "column", op: "+", a: "458", b: "267", r: [], carry: [], p: [], q: [], m: [], comma: { a: 0, b: 0, r: 0 } };
const fraction: BoardView = { id: "f", alt: "Phân số", kind: "fraction", shape: "circle", sign: "+", items: [{ id: "x", num: v(1), den: v(4) }, { id: "y", num: v(2), den: v(4) }] };
const cycle = (a: string, b: string, c: string): BoardView => ({ id: "w", alt: "Vòng nối tiếp", kind: "flow", layout: "cycle", nodes: [{ id: "a", text: a }, { id: "b", text: b }, { id: "c", text: c }] });

/** Bốn nhóm, mỗi lần vào lấy một câu của mỗi nhóm: lời văn, hình và tính, "vì sao", tiếng. */
export const GROUPS: Suggestion[][] = [
  [
    { text: "Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Hỏi cả hai bạn có bao nhiêu bút?", tone: "sky", board: bars("Lan", "Mai"), shown: ["x", "x1", "y", "y1", "y2"] },
    { text: "Có 24 viên kẹo, chia đều cho 4 bạn. Mỗi bạn được mấy viên?", tone: "sky", board: items("keo"), shown: ["a", "b"] },
    { text: "Tổng hai số là 45, hiệu hai số là 9. Tìm hai số đó.", tone: "sky", board: bars("Số bé", "Số lớn"), shown: ["x", "x1", "y", "y1", "y2"] },
    { text: "Có 15 quả cam, bán đi 6 quả. Hỏi còn lại bao nhiêu quả cam?", tone: "sky", board: items("tao"), shown: ["a", "b"] },
  ],
  [
    { text: "Mảnh vườn hình chữ nhật dài 8 m, rộng 5 m. Tính chu vi mảnh vườn.", tone: "mint", board: rect("8 m", "5 m"), shown: ["outline", "a", "b"] },
    { text: "Hình vuông cạnh 6 cm. Tính diện tích hình vuông.", tone: "mint", board: { id: "h", alt: "Hình vuông", kind: "shape", shape: "square", dims: { a: v(6, "6 cm") } }, shown: ["outline", "a"] },
    { text: "458 + 267", tone: "gold", board: column, shown: ["a", "b", "line"] },
    { text: "1/4 + 2/4", tone: "gold", board: fraction, shown: ["x", "y", "sign"] },
  ],
  [
    { text: "Vì sao trời mưa?", tone: "mint", board: cycle("Nước", "Hơi", "Mây"), shown: ["a", "b", "c"] },
    { text: "Vì sao có ngày và đêm?", tone: "mint", icon: "cloud" },
    { text: "Vì sao có cầu vồng?", tone: "mint", icon: "bulb" },
    { text: "Vòng đời của bướm như thế nào?", tone: "mint", board: cycle("Trứng", "Sâu", "Bướm"), shown: ["a", "b", "c"] },
  ],
  [
    { text: "Danh từ là gì?", tone: "peach", icon: "bookOpen" },
    { text: "Chủ ngữ và vị ngữ là gì?", tone: "peach", icon: "pencil" },
    { text: "Khi nào dùng a khi nào dùng an?", tone: "peach", icon: "message" },
    { text: "Phép so sánh là gì?", tone: "peach", icon: "book" },
  ],
];

export const pickSuggestions = (seed: number): Suggestion[] => GROUPS.map((g, i) => g[(seed + i) % g.length]);
