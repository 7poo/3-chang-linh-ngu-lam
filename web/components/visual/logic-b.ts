// Logic thuần cho thành phần trực quan (không phụ thuộc React) để kiểm thử.
import type { TaskCategory } from "../../lib/task-catalog.ts";
import { taskArt } from "../../lib/task-art.ts";
export const ILLUSTRATIONS = [
  "bag", "notebook", "pencil", "ruler", "book", "star", "seed", "sprout", "leaf", "tree",
  "envelope", "clock", "raised-hand", "check", "camera", "photo", "math-blocks", "stamp", "bulb", "stop", "broom", "toothbrush", "ball", "palette", "family", "pot", "cards",
  "bottle", "shirt", "shoe", "globe", "flask", "blocks", "music",
] as const;
export type IllustrationName = (typeof ILLUSTRATIONS)[number];
export const illustrationSrc = (n: IllustrationName) => `/illustrations/${n}.svg`;

export type StepState = "done" | "current" | "todo";
/** Trạng thái từng chấm; số liệu bị kẹp vào khoảng hợp lệ, tối đa 7 chấm. */
export function stepStates(total: number, completed: number): StepState[] {
  const n = Math.max(0, Math.min(7, Math.floor(total) || 0));
  const c = Math.max(0, Math.min(n, Math.floor(completed) || 0));
  return Array.from({ length: n }, (_, i) => (i < c ? "done" : i === c ? "current" : "todo"));
}

/** Phần trăm 0–100, không chia cho 0, không vượt khoảng. */
export function percent(value: number, max: number): number {
  if (!(max > 0) || !Number.isFinite(value)) return 0;
  return Math.round(Math.max(0, Math.min(1, value / max)) * 100);
}

/** Tối đa `maxWords` từ; cắt thêm "…" nếu dài hơn. */
export function shortText(text: string, maxWords: number): string {
  const w = text.trim().split(/\s+/).filter(Boolean);
  return w.length <= maxWords ? w.join(" ") : w.slice(0, maxWords).join(" ") + "…";
}

/** Phần hiển thị của danh sách gấp: `shown` mục đầu, `more` = số còn lại ("+N"). */
export function limitItems<T>(items: readonly T[], limit: number): { shown: T[]; more: number } {
  const l = Math.max(0, Math.floor(limit));
  return { shown: items.slice(0, l), more: Math.max(0, items.length - l) };
}

/** Gom nhóm giữ thứ tự nhóm xuất hiện đầu tiên (hoặc theo `order`), bỏ nhóm rỗng. */
export function groupBy<T>(items: readonly T[], keyOf: (t: T) => string, order?: readonly string[]): { key: string; items: T[] }[] {
  const m = new Map<string, T[]>();
  for (const it of items) {
    const k = keyOf(it);
    (m.get(k) ?? m.set(k, []).get(k)!).push(it);
  }
  const keys = order ? [...order.filter((k) => m.has(k)), ...[...m.keys()].filter((k) => !order.includes(k))] : [...m.keys()];
  return keys.map((key) => ({ key, items: m.get(key)! }));
}

export type TaskKind = "hoc" | "cap";
export const kindIllustration = (kind: TaskKind): IllustrationName => (kind === "cap" ? "bag" : "notebook");
/** Hình của một việc: theo tên khi đoán được (docs/34), không thì theo loại việc; việc cũ chưa có loại thì suy từ kind. */
export const taskIllustration = (t: { title?: string; kind: TaskKind; category?: TaskCategory | null }) => taskArt(t) as IllustrationName;
