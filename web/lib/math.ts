// Bộ chấm Toán 3 mở rộng (chia, số lần, hai bước, chia có dư, tra cứu giáo trình) nằm ở math-eval.ts.
export * from "./math-eval.ts";

// CHỈ MÁY CHỦ, KIỂM THỬ VÀ BẢN DEMO: có phép tính đúng và kết quả. Trình duyệt dùng lib/bank-public.ts (có test chặn import).
// Dữ liệu giả thay cho OCR đã xác nhận và ngân hàng bài đã duyệt (port từ prototype/math.js).
export type Item = {
  id: string; topic: string; knowledge: string; op: "+" | "−" | "×" | ":"; hint: string;
  question: string; level: 0 | 1; a: number; b: number; result: number;
};
export type Skill = 0 | 1;
export type Observation = {
  task: Item; skill: Skill; first: string; retry: string | null;
  independent: boolean; corrected: boolean;
  /** Thời điểm ghi, do store gắn. */
  at?: string;
};

export const topics = [
  ["Gộp hai nhóm", "Phép cộng", "+", "Gộp cả hai nhóm lại."],
  ["Tìm phần còn lại", "Phép trừ", "−", "Bớt đi từ số ban đầu."],
  ["Các nhóm bằng nhau", "Phép nhân", "×", "Mỗi nhóm đều có cùng số đồ vật."],
  ["Chia đều", "Phép chia", ":", "Chia đều thành các nhóm bằng nhau."],
] as const;

function item(id: string, type: 0 | 1 | 2 | 3, a: number, b: number, noun: string, level: 0 | 1 = 0): Item {
  const [topic, knowledge, op, hint] = topics[type];
  const question = [
    `An có ${a} ${noun}, được tặng thêm ${b} ${noun}. An có tất cả bao nhiêu ${noun}?`,
    `An có ${a} ${noun}, tặng bạn ${b} ${noun}. An còn bao nhiêu ${noun}?`,
    `Có ${a} hộp, mỗi hộp có ${b} ${noun}. Có tất cả bao nhiêu ${noun}?`,
    `Có ${a} ${noun}, chia đều vào ${b} hộp. Mỗi hộp có bao nhiêu ${noun}?`,
  ][type];
  return { id, topic, knowledge, op, hint, question, level, a, b, result: [a + b, a - b, a * b, a / b][type] };
}

export const photos: Item[] = [
  item("A", 0, 27, 15, "viên bi", 1), item("B", 1, 42, 16, "nhãn vở", 1),
  item("C", 2, 4, 6, "cây bút"), item("D", 0, 12, 5, "que tính"),
  item("E", 3, 24, 4, "quả cam"),
];
export const bank: Item[] = [
  item("1", 0, 13, 4, "quả cam"), item("2", 0, 21, 8, "viên bi"),
  item("3", 0, 26, 17, "que tính", 1), item("4", 0, 18, 14, "cây bút", 1),
  item("5", 1, 18, 5, "viên bi"), item("6", 1, 27, 4, "quả cam"),
  item("7", 1, 33, 15, "cây bút", 1), item("8", 1, 51, 24, "que tính", 1),
  item("9", 2, 3, 5, "viên bi"), item("10", 2, 6, 4, "quả cam"),
  item("11", 2, 5, 7, "cây bút"),
  item("12", 3, 18, 3, "viên bi"), item("13", 3, 35, 5, "cây bút"), item("14", 3, 48, 6, "que tính"),
];
export const findItem = (id: string) => [...photos, ...bank].find((q) => q.id === id);

export function observe(task: Item, skill: Skill, first: string, retry: string | null = null): Observation {
  const expected = skill === 0 ? task.op : String(task.result);
  return { task, skill, first, retry, independent: first === expected, corrected: first !== expected && retry === expected };
}
export { observationStatus, recommend, levels, skills, type Pick } from "./bank-public.ts";

/** Đề tự nhập đã được bộ phân tích tất định nhận ra (một bước). Chỉ máy chủ/kiểm thử: có phép tính đúng và kết quả. */
export function parsedItem(question: string, op: Item["op"], a: number, b: number, result: number): Item {
  const type = ["+", "−", "×", ":"].indexOf(op);
  const [topic, knowledge, , hint] = topics[type];
  // Mức "có nhớ/mượn" chỉ áp cho cộng/trừ, giống bài trong kho; nhân/chia luôn mức cơ bản.
  const level: 0 | 1 = op === "+" ? ((a % 10) + (b % 10) >= 10 ? 1 : 0) : op === "−" ? (a % 10 < b % 10 ? 1 : 0) : 0;
  return { id: "parsed", topic, knowledge, op, hint, question, level, a, b, result };
}
