// Thứ ba mẹ được thấy về một bài (docs/38): tên dạng bài và phép tính dựng từ số của bộ giải. KHÔNG có chữ nào lấy từ câu con gõ,
// vì đề lời có thể mang tên bạn bè hay chuyện nhà.
import type { Lesson } from "./contract.ts";
import { values } from "./check.ts";
import { fmt } from "./num.ts";
import { bareSum } from "./child-text.ts";

/** "Tìm số của <chữ trong đề>" là tên có thể chép lời con: thay bằng tên chung. */
export function topicName(title: string): string {
  return title.startsWith("Tìm số ") && !/^Tìm số (còn lại|lúc đầu|lần|bạn (nam|nữ))$/u.test(title) ? "Toán có lời văn" : title;
}

const UNITS = new Set(["mm", "cm", "dm", "m", "km"]);
const PURE = /^(?:\{\w+\}|[\s+\-−×:()])+$/;

/** null: không dựng được phép tính chỉ gồm số, dấu và đơn vị trong kho. */
export function sumOf(l: Lesson): string | null {
  if (l.source !== "solver" || l.subject !== "toan") return null;
  const typed = bareSum(l.problem) ?? (l.kind === "tim-x" && /^[\dxy\s+\-−×:=().,/]+$/i.test(l.problem) ? l.problem.trim() : null);
  if (typed) return typed.replace(/ - /g, " − ");
  const v = values(l), num = new Map(l.nums.map((n) => [n.id, n]));
  const show = (id: string) => { const q = v.get(id); return q ? fmt(q, num.get(id)?.as) : null; };
  if (/chu-nhat|vuong$/.test(l.kind)) {
    const sides = l.nums.flatMap((n) => ("quote" in n && n.unit && UNITS.has(n.unit) ? [`${show(n.id)} ${n.unit}`] : []));
    if (/chu-nhat/.test(l.kind) && sides.length === 2) return `dài ${sides[0]}, rộng ${sides[1]}`;
    if (/vuong$/.test(l.kind) && sides.length === 1) return `cạnh ${sides[0]}`;
  }
  for (const s of l.steps) {
    const write = s.after?.write?.split("=")[0].trim();
    if (!write || !PURE.test(write) || !/[+\-−×:]/.test(write)) continue;
    const ids = [...write.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (ids.every((id) => show(id) !== null)) return write.replace(/\{(\w+)\}/g, (_, id: string) => show(id)!);
  }
  return null;
}
