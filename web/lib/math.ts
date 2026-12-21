// Dữ liệu giả thay cho OCR đã xác nhận và ngân hàng bài đã duyệt (port từ prototype/math.js).
export type Item = {
  id: string; topic: string; knowledge: string; op: "+" | "−" | "×"; hint: string;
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
  ["Tìm phần còn lại", "Phép trừ", "−", "Bớt số đã cho đi khỏi số ban đầu."],
  ["Các nhóm bằng nhau", "Phép nhân", "×", "Mỗi nhóm đều có cùng số đồ vật."],
] as const;
export const skills = ["Chọn phép tính", "Tính kết quả"] as const;
export const levels = ["Cơ bản", "Có nhớ hoặc mượn"] as const;

function item(id: string, type: 0 | 1 | 2, a: number, b: number, noun: string, level: 0 | 1 = 0): Item {
  const [topic, knowledge, op, hint] = topics[type];
  const question = [
    `An có ${a} ${noun}, được tặng thêm ${b} ${noun}. An có tất cả bao nhiêu ${noun}?`,
    `An có ${a} ${noun}, tặng bạn ${b} ${noun}. An còn bao nhiêu ${noun}?`,
    `Có ${a} hộp, mỗi hộp có ${b} ${noun}. Có tất cả bao nhiêu ${noun}?`,
  ][type];
  return { id, topic, knowledge, op, hint, question, level, a, b, result: [a + b, a - b, a * b][type] };
}

export const photos: Item[] = [
  item("A", 0, 27, 15, "viên bi", 1), item("B", 1, 42, 16, "nhãn vở", 1),
  item("C", 2, 4, 6, "cây bút"), item("D", 0, 12, 5, "que tính"),
];
export const bank: Item[] = [
  item("1", 0, 13, 4, "quả cam"), item("2", 0, 21, 8, "viên bi"),
  item("3", 0, 26, 17, "que tính", 1), item("4", 0, 18, 14, "cây bút", 1),
  item("5", 1, 18, 5, "viên bi"), item("6", 1, 27, 4, "quả cam"),
  item("7", 1, 33, 15, "cây bút", 1), item("8", 1, 51, 24, "que tính", 1),
  item("9", 2, 3, 5, "viên bi"), item("10", 2, 6, 4, "quả cam"),
  item("11", 2, 5, 7, "cây bút"),
];
export const findItem = (id: string) => [...photos, ...bank].find((q) => q.id === id);

export function observe(task: Item, skill: Skill, first: string, retry: string | null = null): Observation {
  const expected = skill === 0 ? task.op : String(task.result);
  return { task, skill, first, retry, independent: first === expected, corrected: first !== expected && retry === expected };
}
export const observationStatus = (e: Observation) =>
  e.independent ? "Đúng ngay" : e.corrected ? "Đúng sau gợi ý" : "Chưa đúng sau gợi ý";

export type Pick = { skill: Skill; task: Item; group: Observation[]; misses: number };
/** Chỉ so các bước cùng kiểu, cùng độ khó; tối đa hai bài khác nhau gần nhất mỗi nhóm; tối đa 3 thẻ. */
export function recommend(history: Observation[]): Pick[] {
  const groups = new Map<string, Observation[]>();
  for (const event of [...history].reverse()) {
    const { task, skill } = event;
    const key = JSON.stringify([skill, task.knowledge, task.topic, task.level]);
    const group = groups.get(key) ?? [];
    groups.set(key, group);
    if (group.length < 2 && !group.some((e) => e.task.id === task.id)) group.push(event);
  }
  const options: Pick[] = [];
  for (const group of groups.values()) {
    const { skill, task } = group[0];
    const misses = group.filter((e) => !e.independent).length;
    const next = bank.find((q) => q.topic === task.topic && q.knowledge === task.knowledge &&
      q.level === task.level && !history.some((e) => e.skill === skill && e.task.id === q.id));
    if (next) options.push({ skill, task: next, group, misses });
  }
  return options.sort((a, b) => b.misses - a.misses ||
    Number(a.group[0].independent) - Number(b.group[0].independent)).slice(0, 3);
}
