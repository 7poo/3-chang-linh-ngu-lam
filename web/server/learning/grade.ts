// R3-04: chấm đáp án bài trong kho ở máy chủ, dùng chung cho lúc tạo sự kiện attempt và lúc nhận quan sát.
import { createHash } from "node:crypto";
import { norm, type GradeStep } from "./lesson-core.ts";
import { gradeAnswer } from "./lesson-core.ts";

export const GRADE_STEPS = ["plan", "calc"] as const;
export const isGradeStep = (v: unknown): v is GradeStep => v === "plan" || v === "calc";
export { gradeAnswer, norm, type GradeStep };

/** Băm đáp án đã chuẩn hóa theo bước và sự kiện: chỉ để đối chiếu, không khôi phục được đáp án gốc từ DB nếu không biết đề. */
export function answerHash(eventScope: string, step: GradeStep, answer: string): string {
  return createHash("sha256").update(`${eventScope}|${step}|${norm(answer)}`).digest("hex");
}

/** R4-04: dấu vân tay bất biến của một yêu cầu tạo sự kiện (kể cả đáp án và bước); chỉ để so khi gửi lại cùng Idempotency-Key. Không khôi phục được đáp án nếu không biết đề. */
export function requestHash(sessionId: string, o: { type: string; problemVersion: number; detail: string | null; stepKey: unknown; answer: unknown }): string {
  const ans = typeof o.answer === "string" ? norm(o.answer) : o.answer === undefined || o.answer === null ? "" : "\u0000invalid";
  const step = typeof o.stepKey === "string" ? o.stepKey : o.stepKey === undefined || o.stepKey === null ? "" : "\u0000invalid";
  return createHash("sha256").update([sessionId, o.type, o.problemVersion, o.detail ?? "", step, ans].join("|")).digest("hex");
}
