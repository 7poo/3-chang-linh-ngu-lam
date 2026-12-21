// Logic thuần của trang Hỏi bài: so khớp đề, gợi ý tăng dần (đã soạn sẵn, không gọi model).
import { bank, photos, type Item, type Skill } from "@/lib/math";

const normalize = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi");

/** Chỉ nhận đề trùng một đề đã kiểm. Không khớp thì không đoán. */
export const matchItem = (text: string) => [...photos, ...bank].find((q) => normalize(q.question) === normalize(text));

export const ops = [["+", "Cộng"], ["−", "Trừ"], ["×", "Nhân"]] as const;
export const stuckChoices = [
  ["Không hiểu đề", "Mình đọc chậm từng câu nhé. Câu cuối đang hỏi điều gì?"],
  ["Không biết phép tính", "Con nghĩ xem các số trong đề liên quan với nhau thế nào, rồi thử một phép tính."],
  ["Chưa tính được", "Mình chọn phép tính trước, rồi cùng tính từng chút."],
  ["Chưa biết bắt đầu", "Con tìm các số trong đề trước, rồi đọc lại câu hỏi."],
] as const;

function working({ a, b, op, result }: Item) {
  if (op === "×") return `${a} × ${b} = ${Array(a).fill(b).join(" + ")} = ${result}`;
  const tens = b - (b % 10), units = b % 10;
  if (!tens || !units) return `${a} ${op} ${b} = ${result}`;
  return `${a} ${op} ${b} = ${a} ${op} ${tens} ${op} ${units} = ${op === "+" ? a + tens : a - tens} ${op} ${units} = ${result}`;
}

/** Bốn mức: định hướng, gợi ý cụ thể, ví dụ nhỏ tương tự, cách làm. */
export function hints(item: Item, skill: Skill): [string, string, string, string] {
  const i = ops.findIndex(([op]) => op === item.op);
  if (skill === 0) {
    return [
      "Đề cho con biết những số nào? Câu cuối hỏi điều gì?",
      item.hint,
      [
        "Ví dụ khác, không phải đáp án của con: trong rổ có 2 quả bóng, bỏ thêm vào 1 quả. Trong rổ có 3 quả.",
        "Ví dụ khác, không phải đáp án của con: có 5 cái kẹo, cho đi 2 cái. Trên tay còn 3 cái.",
        "Ví dụ khác, không phải đáp án của con: có 2 đĩa, đĩa nào cũng có 3 cái bánh. Đếm 3 rồi thêm 3 được 6 cái.",
      ][i],
      `Bài này dùng phép ${ops[i][1].toLocaleLowerCase("vi")} (${item.op}). ${item.hint}`,
    ];
  }
  const { a, b, op } = item;
  const concrete = op === "×" ? `Cộng số ${b} lặp lại ${a} lần.`
    : b >= 10 && b % 10 ? `Tách ${b} thành ${b - (b % 10)} và ${b % 10}. Tính với ${b - (b % 10)} trước.`
    : op === "+" ? `Bắt đầu từ ${a}, đếm thêm ${b} bước.` : `Bắt đầu từ ${a}, đếm lùi ${b} bước.`;
  return [
    `Con viết ra ${a} ${op} ${b}, rồi tính từng bước nhỏ.`,
    concrete,
    "Ví dụ khác, không phải đáp án của con: " + ["16 + 12 = 16 + 10 + 2 = 28.", "35 − 12 = 35 − 10 − 2 = 23.", "3 × 2 = 2 + 2 + 2 = 6."][i],
    `${working(item)}. Vậy kết quả là ${item.result}.`,
  ];
}

/** Câu kiểm tra hiểu nhẹ, số nhỏ, không tính là bài đánh giá. */
export const understandingCheck = (item: Item) => ({
  "+": { question: "Có 3 quả bóng, thêm 2 quả nữa. Có tất cả mấy quả bóng?", answer: 5, why: "Gộp 3 quả và 2 quả: 3 + 2 = 5." },
  "−": { question: "Có 7 cái kẹo, cho bạn 3 cái. Còn lại mấy cái kẹo?", answer: 4, why: "Bớt 3 cái khỏi 7 cái: 7 − 3 = 4." },
  "×": { question: "Có 3 túi, mỗi túi 2 quả táo. Có tất cả mấy quả táo?", answer: 6, why: "3 nhóm, mỗi nhóm 2 quả: 2 + 2 + 2 = 6." },
})[item.op];
