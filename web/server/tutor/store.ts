// Bài đang học chỉ ở trong bộ nhớ (docs/36 mục 7): tối đa 3 giờ, gắn với đúng một bé, không ghi xuống đĩa.
import { randomUUID } from "node:crypto";
import { now } from "../clock.ts";
import { errors } from "../http.ts";
import type { Principal } from "../auth/principal.ts";
import type { State } from "../../lib/tutor/view.ts";

export const TTL_MS = 3 * 3600_000;
export const MAX_PER_CHILD = 20;
export const MAX_ALL = 2000;

export type Entry = { state: State; familyId: string; childId: string; expiresAt: number; /** phiên Hỏi bài để ba mẹ thấy; không có nếu không phải Toán */ study?: string; ended?: boolean; /** đề "thử số khác": chỉ một câu hỏi đáp số */ quick?: boolean };

const g = globalThis as unknown as { __lacTutor?: Map<string, Entry> };
const all = (g.__lacTutor ??= new Map<string, Entry>());

function sweep() {
  const t = now();
  for (const [id, e] of all) if (e.expiresAt <= t) all.delete(id);
}

export function newId(): string { return randomUUID(); }

export function keep(p: Principal, state: State): Entry {
  sweep();
  const mine = [...all].filter(([, e]) => e.childId === p.childId);
  for (const [id] of mine.slice(0, Math.max(0, mine.length - MAX_PER_CHILD + 1))) all.delete(id);
  while (all.size >= MAX_ALL) all.delete(all.keys().next().value!);
  const e: Entry = { state, familyId: p.familyId, childId: p.childId!, expiresAt: now() + TTL_MS };
  all.set(state.id, e);
  return e;
}

/** Hết hạn, không có, hay của bé khác: đều trả 404 như nhau. */
export function find(p: Principal, lessonId: string): Entry {
  sweep();
  const e = all.get(lessonId);
  if (!e || e.childId !== p.childId || e.familyId !== p.familyId) throw errors.notFound("Bài này không còn nữa");
  return e;
}

export const size = (): number => all.size;
export const clear = (): void => all.clear();
