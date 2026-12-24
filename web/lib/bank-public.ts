// Phần công khai của kho bài, an toàn cho trình duyệt: đề, nhãn tổng quát và logic xem lại. KHÔNG chứa phép tính đúng, kết quả,
// gợi ý theo bài hay đáp án (những thứ này chỉ ở máy chủ: server/learning/lesson.ts, và lib/math.ts cho máy chủ/kiểm thử).
// tests/server-ui-round16.test.ts kiểm hai bên khớp nhau (id, đề, nhãn, mức) và client không import lib/math.ts.
export type PublicItem = { id: string; topic: string; knowledge: string; question: string; level: 0 | 1 };
export type Skill = 0 | 1;
export type PublicObservation = {
  task: PublicItem; skill: Skill; first: string; retry: string | null;
  independent: boolean; corrected: boolean;
  /** Thời điểm ghi, do store gắn. */
  at?: string;
};

export const skills = ["Chọn phép tính", "Tính kết quả"] as const;
export const levels = ["Cơ bản", "Có nhớ hoặc mượn"] as const;

const ADD = ["Gộp hai nhóm", "Phép cộng"] as const, SUB = ["Tìm phần còn lại", "Phép trừ"] as const, MUL = ["Các nhóm bằng nhau", "Phép nhân"] as const, DIV = ["Chia đều", "Phép chia"] as const;
const mk = (id: string, [topic, knowledge]: readonly [string, string], question: string, level: 0 | 1 = 0): PublicItem => ({ id, topic, knowledge, question, level });

export const photos: PublicItem[] = [
  mk("A", ADD, "An có 27 viên bi, được tặng thêm 15 viên bi. An có tất cả bao nhiêu viên bi?", 1),
  mk("B", SUB, "An có 42 nhãn vở, tặng bạn 16 nhãn vở. An còn bao nhiêu nhãn vở?", 1),
  mk("C", MUL, "Có 4 hộp, mỗi hộp có 6 cây bút. Có tất cả bao nhiêu cây bút?"),
  mk("D", ADD, "An có 12 que tính, được tặng thêm 5 que tính. An có tất cả bao nhiêu que tính?"),
  mk("E", DIV, "Có 24 quả cam, chia đều vào 4 hộp. Mỗi hộp có bao nhiêu quả cam?"),
];
export const bank: PublicItem[] = [
  mk("1", ADD, "An có 13 quả cam, được tặng thêm 4 quả cam. An có tất cả bao nhiêu quả cam?"),
  mk("2", ADD, "An có 21 viên bi, được tặng thêm 8 viên bi. An có tất cả bao nhiêu viên bi?"),
  mk("3", ADD, "An có 26 que tính, được tặng thêm 17 que tính. An có tất cả bao nhiêu que tính?", 1),
  mk("4", ADD, "An có 18 cây bút, được tặng thêm 14 cây bút. An có tất cả bao nhiêu cây bút?", 1),
  mk("5", SUB, "An có 18 viên bi, tặng bạn 5 viên bi. An còn bao nhiêu viên bi?"),
  mk("6", SUB, "An có 27 quả cam, tặng bạn 4 quả cam. An còn bao nhiêu quả cam?"),
  mk("7", SUB, "An có 33 cây bút, tặng bạn 15 cây bút. An còn bao nhiêu cây bút?", 1),
  mk("8", SUB, "An có 51 que tính, tặng bạn 24 que tính. An còn bao nhiêu que tính?", 1),
  mk("9", MUL, "Có 3 hộp, mỗi hộp có 5 viên bi. Có tất cả bao nhiêu viên bi?"),
  mk("10", MUL, "Có 6 hộp, mỗi hộp có 4 quả cam. Có tất cả bao nhiêu quả cam?"),
  mk("11", MUL, "Có 5 hộp, mỗi hộp có 7 cây bút. Có tất cả bao nhiêu cây bút?"),
  mk("12", DIV, "Có 18 viên bi, chia đều vào 3 hộp. Mỗi hộp có bao nhiêu viên bi?"),
  mk("13", DIV, "Có 35 cây bút, chia đều vào 5 hộp. Mỗi hộp có bao nhiêu cây bút?"),
  mk("14", DIV, "Có 48 que tính, chia đều vào 6 hộp. Mỗi hộp có bao nhiêu que tính?"),
];
export const findItem = (id: string) => [...photos, ...bank].find((q) => q.id === id);

/** Quan sát do nơi đã biết đúng/sai (máy chủ hoặc bản demo) dựng; không tự chấm. */
export function makeObservation(task: PublicItem, skill: Skill, first: string, retry: string | null, verdict: { firstCorrect: boolean; retryCorrect: boolean | null }): PublicObservation {
  return { task, skill, first, retry, independent: verdict.firstCorrect, corrected: !verdict.firstCorrect && verdict.retryCorrect === true };
}
export const observationStatus = (e: { independent: boolean; corrected: boolean }) =>
  e.independent ? "Đúng ngay" : e.corrected ? "Đúng sau gợi ý" : "Chưa đúng sau gợi ý";

export type Pick = { skill: Skill; task: PublicItem; group: PublicObservation[]; misses: number };
/** Chỉ so các bước cùng kiểu, cùng độ khó; tối đa hai bài khác nhau gần nhất mỗi nhóm; tối đa 3 thẻ. */
export function recommend(history: PublicObservation[]): Pick[] {
  const groups = new Map<string, PublicObservation[]>();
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
