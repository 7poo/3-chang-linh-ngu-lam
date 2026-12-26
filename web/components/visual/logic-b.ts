// Logic thuần cho StepDots (không phụ thuộc React) để kiểm thử.
export type StepState = "done" | "current" | "todo";
/** Trạng thái từng chấm; số liệu bị kẹp vào khoảng hợp lệ, tối đa 7 chấm. */
export function stepStates(total: number, completed: number): StepState[] {
  const n = Math.max(0, Math.min(7, Math.floor(total) || 0));
  const c = Math.max(0, Math.min(n, Math.floor(completed) || 0));
  return Array.from({ length: n }, (_, i) => (i < c ? "done" : i === c ? "current" : "todo"));
}
