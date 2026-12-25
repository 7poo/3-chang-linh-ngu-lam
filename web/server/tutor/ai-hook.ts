// Chỗ cắm AI thật (docs/36 mục 6, 9). Chưa cắm thì mọi thứ vẫn chạy bằng bộ giải và bài soạn sẵn.
// Máy chủ tự kiểm lại: bài không qua checkLesson hoặc lời để lộ đáp số thì bỏ, AI có lỗi thì coi như không có.
import type { Db } from "../db/index.ts";
import type { Principal } from "../auth/principal.ts";
import type { Aside, Id, Lesson } from "../../lib/tutor/contract.ts";

export type AiContext = { db: Db; principal: Principal };
export type TutorAi = {
  /** Chỉ được gọi sau khi chữ đã qua lọc nguy hiểm/riêng tư và không nguồn nào khác trả lời được. */
  /** `say`: một câu cố định của app (không bao giờ là chữ của mô hình) để nói thay khi không có bài. */
  lesson(text: string, ctx: AiContext): Promise<Lesson | { say: string } | null>;
  /** Câu hỏi về một bước mà code không hiểu. `lesson` có đáp án: không được đưa đáp số chưa hiện vào lời. */
  aside(input: { lesson: Lesson; stepId: Id; text: string }, ctx: AiContext): Promise<Aside | null>;
};

const g = globalThis as unknown as { __lacTutorAi?: TutorAi | null };
export const registerTutorAi = (ai: TutorAi | null): void => { g.__lacTutorAi = ai; };
export const tutorAi = (): TutorAi | null => g.__lacTutorAi ?? null;
