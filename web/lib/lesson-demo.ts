// CHỈ BẢN DEMO (NEXT_PUBLIC_LAC_MODE=demo, không có máy chủ): chấm tại chỗ với dữ liệu giả. Chế độ máy chủ không bao giờ nạp file này
// (nạp động sau cờ build, có test kiểm bundle). Cùng hình dạng phản hồi với /api/media/study-sessions/:id/lesson.
import { findItem } from "./math.ts";
import { checkView, factsOf, hintView, quizView, type GradeStep } from "../server/learning/lesson-core.ts";
import { pictureOf, reply } from "../server/learning/tutor.ts";
import type { LessonCheck, LessonFacts, LessonHint, LessonTalk } from "./api.ts";

const item = (id: string) => { const q = findItem(id); if (!q) throw new Error("Không có bài demo " + id); return q; };
export const demoEngine = {
  facts: (id: string): { facts: LessonFacts } => ({ facts: factsOf(item(id)) }),
  check: (id: string, step: GradeStep, answer: string): LessonCheck => checkView(item(id), step, answer),
  hint: (id: string, step: GradeStep, level: number): LessonHint => ({ ...hintView(item(id), step === "plan" ? 0 : 1, level), ...(step === "plan" && level >= 2 ? { picture: pictureOf(item(id), item(id).question) } : {}) }),
  ask: (id: string, text: string): LessonTalk => reply(item(id), item(id).question, text),
  quiz: (id: string, answer: string) => quizView(item(id), answer),
};
