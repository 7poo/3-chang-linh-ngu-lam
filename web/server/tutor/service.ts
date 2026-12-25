// Máy chủ của "Lạc giảng bài". Quyền do route quyết định (phiên trẻ + guidance); đáp án không rời máy chủ.
// Không ghi chữ bé gõ vào log. Bài Toán được ghi qua dịch vụ Hỏi bài sẵn có để ba mẹ thấy và xóa/hết hạn vẫn đúng.
import type { Db } from "../db/index.ts";
import { checkAccess } from "../auth/guard.ts";
import type { Principal } from "../auth/principal.ts";
import { appendEvent, confirmTextProblem, startStudySession } from "../media/service.ts";
import type { AnswerReply, Aside, HelpMode, Id, Lesson, OpenReply } from "../../lib/tutor/contract.ts";
import { answer, help, start, view } from "../../lib/tutor/engine.ts";
import { askStep, noneLine, openText, screen } from "../../lib/tutor/open.ts";
import { checkLesson } from "../../lib/tutor/check.ts";
import { pendingIndex, sight } from "../../lib/tutor/view.ts";
import { parseQ } from "../../lib/tutor/num.ts";
import { tutorAi } from "./ai-hook.ts";
import { find, keep, newId, type Entry } from "./store.ts";

/** Việc ghi nhật ký hỏng thì bé vẫn học bình thường. */
function quietly(fn: () => void) {
  try { fn(); } catch { console.error("[lac] chưa ghi được phiên giảng bài"); }
}

function record(db: Db, p: Principal, e: Entry, type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string) {
  if (!e.study) return;
  quietly(() => { appendEvent(db, p, e.study!, { type, problemVersion: 1, detail }); });
}

function begin(db: Db, p: Principal, lesson: Lesson): OpenReply {
  const e = keep(p, start(lesson, newId()));
  if (lesson.subject === "toan") quietly(() => {
    const problem = confirmTextProblem(db, p, { text: lesson.problem, quantities: [] });
    e.study = startStudySession(db, p, problem.problem_key).id;
  });
  return { kind: "lesson", lesson: view(e.state) };
}

export async function openLesson(db: Db, p: Principal, text: string): Promise<OpenReply> {
  const found = openText(text);
  if (found) return found.kind === "lesson" ? begin(db, p, found.lesson) : found;
  const ai = tutorAi();
  if (ai && screen(text) === "ok") {
    let lesson: Lesson | null = null, say: string | undefined;
    try {
      const made = await ai.lesson(text, { db, principal: p });
      if (made && "say" in made) say = made.say;
      else if (made && !checkLesson(made).length) lesson = { ...made, source: "ai" };
    } catch { console.error("[lac] AI giảng bài lỗi"); }
    checkAccess(db, p, { purpose: "guidance" }, "before_return"); // thu hồi trong lúc AI nghĩ thì không trả
    if (say) return { kind: "none", say };
    if (lesson) return begin(db, p, lesson);
  }
  return { kind: "none", say: noneLine(text) };
}

export function answerStep(db: Db, p: Principal, lessonId: string, stepId: Id, value: string | string[] | null): AnswerReply {
  const e = find(p, lessonId), before = e.state.results[stepId];
  const r = answer(e.state, stepId, value);
  e.state = r.state;
  const after = e.state.results[stepId];
  if (after !== before) {
    const wrong = (after?.wrong.length ?? 0) > (before?.wrong.length ?? 0);
    if (wrong || (r.reply.ok && value !== null)) record(db, p, e, "attempt", wrong ? "wrong" : "ok");
    if (!r.reply.ok && "rung" in r.reply && wrong) record(db, p, e, "hint", `l${r.reply.rung}`);
    if (after?.done === "shown") record(db, p, e, "solution_viewed", "l4");
    if (!e.ended && pendingIndex(e.state) === e.state.lesson.steps.length) { e.ended = true; record(db, p, e, "stopped", "done"); }
  }
  return r.reply;
}

export function helpStep(db: Db, p: Principal, lessonId: string, stepId: Id, mode: HelpMode): Aside {
  const e = find(p, lessonId), r = help(e.state, stepId, mode);
  e.state = r.state;
  if (r.aside.tone === "help") record(db, p, e, "hint", mode === "again" ? "l1" : "l2");
  return r.aside;
}

const NUMBER = /\d{1,3}(?: \d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?(?:\s?\/\s?\d+)?/g;

export async function askAbout(db: Db, p: Principal, lessonId: string, stepId: Id, text: string): Promise<Aside> {
  const e = find(p, lessonId), r = askStep(e.state, stepId, text);
  e.state = r.state;
  const ai = tutorAi();
  if (r.aside.tone !== "unsure" || !ai || screen(text) !== "ok" || !e.state.lesson.steps.some((s) => s.id === stepId)) return r.aside;
  let made: Aside | null = null;
  try { made = await ai.aside({ lesson: e.state.lesson, stepId, text }, { db, principal: p }); }
  catch { console.error("[lac] AI trả lời câu hỏi lỗi"); }
  checkAccess(db, p, { purpose: "guidance" }, "before_return");
  if (!made?.lines.length) return r.aside;
  const see = sight(find(p, lessonId).state);
  const leaks = made.lines.some((l) => (`${l.say} ${l.write ?? ""}`.match(NUMBER) ?? []).some((t) => { const v = parseQ(t); return !!v && see.isSecret(v); }));
  // AI chỉ được thêm lời; hình vẫn do máy bài quyết định.
  return leaks ? r.aside : { lines: made.lines.slice(0, 4), tone: made.tone ?? "help" };
}
