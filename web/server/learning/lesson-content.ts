// Nội dung dạy theo bài của luồng Hỏi bài: gợi ý tăng dần (soạn sẵn, không gọi model), cách làm và câu nhỏ. CHỈ Ở MÁY CHỦ (và bản demo nạp riêng).
// Các mức 1–3 không chứa kết quả (có test); chỉ mức 4 ("Xem cách làm") và phản hồi sau khi ĐÚNG mới có kết quả.
import type { Item, Skill } from "../../lib/math.ts";

export const ops = [["+", "Cộng"], ["−", "Trừ"], ["×", "Nhân"], [":", "Chia"]] as const;

/** Phần tính (không kèm kết quả cuối câu "Vậy kết quả là"), mỗi câu ≤8 từ. */
function working(item: Item) {
  const { a, b, op } = item;
  if (op === "×") return `${a} × ${b} = ${Array(a).fill(b).join(" + ")}`;
  if (op === ":") return `Nhân ngược: ${b} × ${item.result} = ${a}`;
  const tens = b - (b % 10), units = b % 10;
  if (!tens || !units) return `Tính ${a} ${op} ${b}`;
  return `${a} ${op} ${b} = ${a} ${op} ${tens} ${op} ${units} = ${op === "+" ? a + tens : a - tens} ${op} ${units}`;
}

/**
 * Ví dụ mẫu với số KHÁC đề (Astra P0.2): chọn ứng viên đầu tiên mà mọi số hiện ra (kể cả kết quả của ví dụ) không trùng a, b, kết quả của đề,
 * nên mức 1–3 không bao giờ chứa kết quả của chính đề đang giải. Mọi phép đều đi qua đây.
 */
function pick<T extends number[]>(item: Item, cands: T[], show: (c: T) => { text: string; nums: number[] }, fallback: string): string {
  const bad = new Set([item.a, item.b, item.result]);
  for (const c of cands) { const r = show(c); if (!r.nums.some((v) => bad.has(v))) return r.text; }
  return fallback;
}
const FALLBACK = "Ví dụ: em thử với số nhỏ hơn.";
function planExample(item: Item): string {
  switch (item.op) {
    case "+": return pick(item, [[2, 1], [3, 2], [4, 3], [5, 2], [6, 3], [7, 4]], ([x, y]) => ({ text: `Ví dụ: ${x} bóng thêm ${y} là ${x + y}.`, nums: [x, y, x + y] }), FALLBACK);
    case "−": return pick(item, [[5, 2], [6, 3], [7, 2], [8, 3], [9, 4], [10, 6]], ([x, y]) => ({ text: `Ví dụ: ${x} kẹo, cho ${y}, còn ${x - y}.`, nums: [x, y, x - y] }), FALLBACK);
    case "×": return pick(item, [[2, 3], [3, 2], [2, 4], [4, 2], [2, 5], [3, 3]], ([x, y]) => ({ text: `Ví dụ: ${x} đĩa, mỗi đĩa ${y} bánh.`, nums: [x, y, x * y] }), FALLBACK);
    default: return pick(item, [[8, 2], [10, 5], [12, 3], [9, 3], [20, 4], [14, 2], [15, 5]], ([t, g]) => ({ text: `Ví dụ: ${t} kẹo chia ${g} bạn.`, nums: [t, g, t / g] }), FALLBACK);
  }
}
function calcExample(item: Item): string {
  switch (item.op) {
    case "+": return pick(item, [[16, 12], [23, 14], [35, 21], [44, 15], [52, 13], [61, 18]], ([x, y]) => ({ text: `Ví dụ: ${x} + ${y} = ${x} + ${y - (y % 10)} + ${y % 10} = ${x + y}.`, nums: [x, y, y - (y % 10), y % 10, x + y] }), FALLBACK);
    case "−": return pick(item, [[48, 12], [57, 23], [66, 14], [75, 21], [39, 15], [88, 32]], ([x, y]) => ({ text: `Ví dụ: ${x} − ${y} = ${x} − ${y - (y % 10)} − ${y % 10} = ${x - y}.`, nums: [x, y, y - (y % 10), y % 10, x - y] }), FALLBACK);
    case "×": return pick(item, [[3, 2], [2, 4], [3, 3], [2, 5], [3, 4], [2, 7]], ([x, y]) => ({ text: `Ví dụ: ${x} × ${y} = ${Array(x).fill(y).join(" + ")} = ${x * y}.`, nums: [x, y, x * y] }), FALLBACK);
    default: return pick(item, [[12, 3, 4], [10, 2, 5], [18, 3, 6], [20, 4, 5], [16, 2, 8], [15, 3, 5]], ([t, g, q]) => ({ text: `Ví dụ: ${t} : ${g} = ${q}.`, nums: [t, g, q] }), FALLBACK);
  }
}
/** Lưới an toàn cuối: nếu một dòng mức 1–3 vẫn chứa kết quả của đề (vd "Tách 12 thành 10 và 2" khi kết quả là 10) thì thay bằng câu chung. */
const SAFE: [string, string, string] = ["Đọc kỹ đề rồi tính từng bước.", "Chia nhỏ phép tính, làm từng bước.", FALLBACK];
const leaks = (line: string, result: number) => (line.match(/\d+/g) ?? []).some((n) => Number(n) === result);
function guard(item: Item, h: [string, string, string, string]): [string, string, string, string] {
  return [leaks(h[0], item.result) ? SAFE[0] : h[0], leaks(h[1], item.result) ? SAFE[1] : h[1], leaks(h[2], item.result) ? SAFE[2] : h[2], h[3]];
}

/** Bốn mức, mỗi lượt Lạc nói ≤8 từ (mức 4: tối đa 2 câu ngắn): định hướng, gợi ý cụ thể, ví dụ nhỏ, cách làm. */
export function hints(item: Item, skill: Skill): [string, string, string, string] {
  const i = ops.findIndex(([op]) => op === item.op);
  if (skill === 0) {
    return guard(item, [
      "Đề cho số nào? Hỏi điều gì?",
      item.hint,
      planExample(item),
      `Dùng phép ${ops[i][1].toLocaleLowerCase("vi")} (${item.op}). ${item.hint}`,
    ]);
  }
  const { a, b, op } = item;
  const concrete = op === ":" ? `Nghĩ: nhân với ${b} thì được ${a}.`
    : op === "×" ? `Cộng ${b} lặp lại ${a} lần.`
    : b >= 10 && b % 10 ? `Tách ${b} thành ${b - (b % 10)} và ${b % 10}.`
    : op === "+" ? `Đếm thêm ${b} bước từ ${a}.` : `Đếm lùi ${b} bước từ ${a}.`;
  return guard(item, [
    `Viết ${a} ${op} ${b}. Tính từng bước nhỏ.`,
    concrete,
    calcExample(item),
    `${working(item)}. Vậy kết quả là ${item.result}.`,
  ]);
}

/** Câu kiểm tra hiểu nhẹ, số nhỏ, không tính là bài đánh giá. */
export const understandingCheck = (item: Item) => ({
  "+": { question: "Có 3 quả bóng, thêm 2 quả nữa. Có tất cả mấy quả bóng?", answer: 5, why: "Gộp 3 và 2: 3 + 2 = 5." },
  "−": { question: "Có 7 cái kẹo, cho bạn 3 cái. Còn lại mấy cái kẹo?", answer: 4, why: "Bớt 3 khỏi 7: 7 − 3 = 4." },
  "×": { question: "Có 3 túi, mỗi túi 2 quả táo. Có tất cả mấy quả táo?", answer: 6, why: "3 nhóm 2 quả: 2 + 2 + 2 = 6." },
  ":": { question: "6 kẹo chia đều cho 2 bạn. Mỗi bạn mấy kẹo?", answer: 3, why: "6 : 2 = 3, vì 2 × 3 = 6." },
})[item.op];

/**
 * Đúng những dòng gợi ý được vẽ ra ở mức hiện tại (M-10). Mức 0 không có gì. Mức 4 chỉ hiện cách làm.
 * Mọi chỗ hiển thị gợi ý phải đi qua hàm này để mức 0-3 không bao giờ chứa kết quả trong DOM/ARIA.
 */
export function shownHints(item: Item, skill: Skill, level: number): string[] {
  if (level <= 0) return [];
  const h = hints(item, skill);
  return level >= 4 ? [h[3]] : h.slice(0, level);
}
