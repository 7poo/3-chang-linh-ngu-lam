import { errors } from "../http.ts";
import { isTaskCategory, type TaskCategory } from "../../lib/task-catalog.ts";
import type { StepInput } from "../../lib/tasks.ts";

const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
const bad = () => errors.badRequest("invalid_field", "steps phải là mảng chuỗi hoặc {label, hint}");

/** Chuỗi giữ nguyên như trước; {label, hint} được làm sạch gợi ý, gợi ý rỗng thì coi như chỉ có tên. Độ dài kiểm ở service (422). */
export function stepLabels(v: unknown): StepInput[] | undefined {
  if (v === undefined) return undefined;
  if (!Array.isArray(v) || v.length > 20) throw bad();
  return v.map((x): StepInput => {
    if (typeof x === "string") return x;
    if (typeof x !== "object" || x === null || Array.isArray(x)) throw bad();
    const { label, hint } = x as { label?: unknown; hint?: unknown };
    if (typeof label !== "string" || (hint !== undefined && hint !== null && typeof hint !== "string")) throw bad();
    const h = typeof hint === "string" ? clean(hint) : "";
    return h ? { label, hint: h } : label;
  });
}

export function taskCategory(v: unknown): TaskCategory | undefined {
  if (v === undefined || v === null) return undefined;
  if (!isTaskCategory(v)) throw errors.badRequest("invalid_field", "category không hợp lệ");
  return v;
}
