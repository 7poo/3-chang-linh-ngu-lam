// docs/30 3.5: thẻ việc con tự chọn. Thuần, an toàn cho client; máy chủ tra cùng danh sách này (chữ client gửi bị bỏ qua).
// task-templates.ts vốn đã nằm trong gói của trình duyệt (store dùng templateSuggestion) nên không cần thêm API.
import { categoryOf, type StepDraft, type TaskCategory } from "./task-catalog.ts";
import { TASK_TEMPLATES, taskNeedsAdult } from "./task-templates.ts";
import type { Task } from "./tasks.ts";

export type SelfPickCard = { id: string; title: string; category: TaskCategory; steps: StepDraft[] };
export const SELF_PICK_MAX = 3;

/**
 * Danh sách CHO PHÉP tường minh: việc trẻ 8-12 tự chọn làm một mình trong nhà. Mẫu mới không tự vào đây.
 * Cố ý không có: ra ngoài một mình, tiền, tài khoản mạng, dao kéo, bếp và nước nóng, hóa chất, thuốc, trèo cao, sông nước, trông em nhỏ, con vật.
 * Chờ chuyên gia trẻ em duyệt (docs/30 mục 6).
 */
const ALLOWED = [
  "bang-nhan", "bang-chia", "bai-toan-loi-van", "bai-tap-toan", "chinh-ta", "tieng-anh", "bai-ve-nha", "on-kiem-tra", "hoc-thuoc-tho", "tap-lam-van", "luyen-chu",
  "doc-sach", "doc-thanh-tieng",
  "chuan-bi-cap", "do-the-duc", "do-di-choi",
  "don-phong", "don-ban-hoc", "cat-do-choi", "gap-quan-ao", "gap-chan", "quet-nha", "don-com", "cham-cay", "don-phong-khach",
  "danh-rang", "rua-tay", "di-ngu", "buoi-sang", "uong-nuoc",
  "tap-the-duc",
  "ve-tranh", "tap-dan", "viet-truyen", "lam-thiep", "tap-hat", "lego",
  "ong-ba", "cung-gia-dinh", "viet-thu", "sinh-nhat", "nhat-rau",
];

let cache: SelfPickCard[] | null = null;
function cards(): SelfPickCard[] {
  return (cache ??= ALLOWED.flatMap((id) => {
    const t = TASK_TEMPLATES.find((x) => x.id === id);
    if (!t) return [];
    const card = { id, title: t.title({}), category: t.category, steps: t.sets({})[0].map(([label, hint]) => ({ label, hint })) };
    return taskNeedsAdult(card.title, card.steps) ? [] : [card]; // lớp chặn thứ hai, cùng luật với "Làm cùng người lớn"
  }));
}
const copy = (c: SelfPickCard): SelfPickCard => ({ ...c, steps: c.steps.map((s) => ({ ...s })) });
export const selfPickCards = (): SelfPickCard[] => cards().map(copy);
export const selfPickCard = (id: unknown): SelfPickCard | null => { const c = cards().find((x) => x.id === id); return c ? copy(c) : null; };

/** Loại việc con từng bấm thích: thích nhiều đứng trước, bằng nhau thì việc mới hơn trước. */
export function likedCategories(tasks: Pick<Task, "liked" | "category" | "kind" | "dueDate">[]): TaskCategory[] {
  const seen = new Map<TaskCategory, { n: number; last: string }>();
  for (const t of tasks) {
    if (!t.liked) continue;
    const c = categoryOf(t), old = seen.get(c);
    seen.set(c, { n: (old?.n ?? 0) + 1, last: old && old.last > t.dueDate ? old.last : t.dueDate });
  }
  return [...seen].sort((a, b) => b[1].n - a[1].n || b[1].last.localeCompare(a[1].last)).map(([c]) => c);
}
/** Tham số `loai` trên URL: chỉ nhận loại đang có thẻ tự chọn, còn lại coi như không lọc. */
export const selfPickCategory = (v: unknown): TaskCategory | undefined => cards().find((c) => c.category === v)?.category;

/**
 * Bốn thẻ, tất định theo `seed` (tăng seed = "Đổi thẻ khác"). Không lọc loại thì bốn loại khác nhau.
 * `liked`: loại con từng thích được đưa lên đầu, tối đa ba lá, để luôn còn một lá loại khác cho con thử.
 */
export function pickFour(seed: number, category?: TaskCategory, liked: TaskCategory[] = []): SelfPickCard[] {
  const n = Math.abs(Math.trunc(seed)) || 0;
  const all = cards();
  if (category) {
    const list = all.filter((c) => c.category === category);
    return Array.from({ length: Math.min(4, list.length) }, (_, i) => copy(list[(n * 4 + i) % list.length]));
  }
  const cats = [...new Set(all.map((c) => c.category))];
  const first = [...new Set(liked)].filter((c) => cats.includes(c)).slice(0, 3);
  const others = cats.filter((c) => !first.includes(c));
  const front = first.map((c) => { const list = all.filter((x) => x.category === c); return copy(list[n % list.length]); });
  const size = Math.min(4 - front.length, others.length);
  return [...front, ...Array.from({ length: size }, (_, i) => {
    const k = n * size + i;
    const list = all.filter((c) => c.category === others[k % others.length]);
    return copy(list[Math.floor(k / others.length) % list.length]);
  })];
}

/** Chủ nhật của tuần chứa `day` (YYYY-MM-DD). */
export const weekEnd = (day: string): string => {
  const d = new Date(day + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
  return d.toISOString().slice(0, 10);
};
/** Ngày cuối một việc tự chọn còn được coi là đang mở. Con hẹn "cuối tuần" thì việc ở lại đến hết Chủ nhật. */
export const pickUntil = (dueDate: string, plan?: string | null): string => (plan === "weekend" ? weekEnd(dueDate) : dueDate);

/**
 * Việc con tự chọn đã quá ngày mà chưa làm: ẩn khỏi màn của con (không xóa, không nhắc nợ, không tính vào trần).
 * Việc đã được mở lại thì vẫn hiện, vì đang có người chờ con làm tiếp.
 */
export const lapsedSelfPick = (t: Task, today: string): boolean =>
  t.origin === "child" && (t.status === "assigned" || t.status === "in_progress") && pickUntil(t.dueDate, t.plan) < today && !t.events?.some((e) => e.type === "reopen" || e.type === "reopen_confirmed");

/** Việc tự chọn tính vào trần: cùng cách đếm ở máy chủ, chế độ demo và trang Tự chọn. */
export const openSelfPick = (t: Task, today: string): boolean =>
  t.origin === "child" && (t.status === "assigned" || t.status === "in_progress") && pickUntil(t.dueDate, t.plan) >= today;
