// Máy chủ của "Lạc giảng bài". Quyền do route quyết định (phiên trẻ + guidance); đáp án không rời máy chủ.
// Không ghi chữ bé gõ vào log. Bài Toán được ghi qua dịch vụ Hỏi bài sẵn có để ba mẹ thấy và xóa/hết hạn vẫn đúng.
import type { Db } from "../db/index.ts";
import { checkAccess } from "../auth/guard.ts";
import { errors } from "../http.ts";
import type { Principal } from "../auth/principal.ts";
import { appendEvent, confirmTextProblem, startStudySession } from "../media/service.ts";
import type { AnswerReply, Aside, HelpMode, Id, Lesson, LessonView, OpenReply, TryReply, TryView } from "../../lib/tutor/contract.ts";
import { answer, help, readNumber, start, view } from "../../lib/tutor/engine.ts";
import { finalAsk, neat, oneQuantity, picture, shown, similar } from "../../lib/tutor/similar.ts";
import { askStep, noneLine, openText, screen } from "../../lib/tutor/open.ts";
import { checkLesson } from "../../lib/tutor/check.ts";
import { pendingIndex, sight, type State, type StepResult } from "../../lib/tutor/view.ts";
import { eq, fmt, parseQ } from "../../lib/tutor/num.ts";
import { SAFETY_LINE } from "../../lib/growth-catalog.ts";
import { tutorAi } from "./ai-hook.ts";
import { find, keep, newId, type Entry } from "./store.ts";
import { noteLesson } from "../lac/journey.ts";

/** Việc ghi nhật ký hỏng thì bé vẫn học bình thường. */
function quietly(fn: () => void) {
  try { fn(); } catch { console.error("[lac] chưa ghi được phiên giảng bài"); }
}

function record(db: Db, p: Principal, e: Entry, type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string) {
  study(db, p, e);
  if (!e.study) return;
  quietly(() => { appendEvent(db, p, e.study!, { type, problemVersion: 1, detail }); });
}

/** Ghi phiên Hỏi bài cho ba mẹ, một lần, cho bài Toán. */
function study(db: Db, p: Principal, e: Entry) {
  const lesson = e.state.lesson;
  if (e.study || lesson.subject !== "toan") return;
  quietly(() => {
    const problem = confirmTextProblem(db, p, { text: lesson.problem, quantities: [] });
    e.study = startStudySession(db, p, problem.problem_key).id;
  });
}

/** Bài soạn được cho đề này nhưng bé CHƯA mở: không ghi gì, ba mẹ không thấy phiên nào. */
export function offerLesson(db: Db, p: Principal, text: string): { id: string; title: string } | null {
  checkAccess(db, p, { purpose: "guidance" }, "before_return");
  const found = openText(text);
  if (found?.kind !== "lesson") return null;
  const e = keep(p, start(found.lesson, newId()));
  return { id: e.state.id, title: e.state.lesson.title };
}

/** Bé bấm mở bài đã chào mời: lúc này mới tính là một phiên học. */
export function openOffered(db: Db, p: Principal, lessonId: string): LessonView {
  const e = find(p, lessonId);
  study(db, p, e);
  return view(e.state);
}

function begin(db: Db, p: Principal, lesson: Lesson): OpenReply {
  const e = keep(p, start(lesson, newId()));
  study(db, p, e);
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
    if (say) return { kind: say === SAFETY_LINE ? "danger" : "none", say };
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
    noteLesson(db, p, e.state); // docs/39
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
  if (made.tone === "danger") return made;
  const see = sight(find(p, lessonId).state);
  const leaks = made.lines.some((l) => (`${l.say} ${l.write ?? ""}`.match(NUMBER) ?? []).some((t) => { const v = parseQ(t); return !!v && see.isSecret(v); }));
  // AI chỉ được thêm lời; hình vẫn do máy bài quyết định.
  return leaks ? r.aside : { lines: made.lines.slice(0, 4), tone: made.tone ?? "help" };
}

// ---- Thử số khác (docs/39): một đề cùng dạng, trẻ gõ thẳng đáp số trong khung chat ----------------------------------------

/** Máy chủ sinh đề và giữ đáp án. Chưa trả lời thì chưa ghi gì. null: bài này không có đề cùng dạng. */
export function makeTry(db: Db, p: Principal, lessonId: string): TryView | null {
  checkAccess(db, p, { purpose: "guidance" }, "before_return");
  const was = find(p, lessonId).state.lesson;
  const lesson = oneQuantity(was) ? similar(was) : null;
  if (!lesson) return null;
  const e = keep(p, start(lesson, newId()));
  e.quick = true;
  const ask = finalAsk(lesson)!;
  return { id: e.state.id, problem: shown(lesson.problem) ?? neat(lesson.problem), ...(ask.unit ? { unit: ask.unit } : {}), comma: ask.value.d !== 1 && !lesson.problem.includes("/"), slash: lesson.problem.includes("/"), picture: picture(lesson) };
}

/** Sai lần 1: gợi bằng hình (không còn tính là tự làm). Sai lần 2: cho xem cách làm. */
export function answerTry(db: Db, p: Principal, lessonId: string, value: string): TryReply {
  const e = find(p, lessonId);
  const lesson = e.state.lesson, ask = finalAsk(lesson);
  if (!e.quick || !ask) throw errors.notFound("Bài này không còn nữa");
  const before = e.state.results[ask.stepId] ?? { hinted: false, wrong: [] };
  // Phản hồi thất lạc, con gửi lại: trả đúng kết quả đã chấm, không chấm hay ghi thêm lần nào.
  if (before.done) return { kind: "over", right: before.done !== "shown", ...solution(e, lesson, ask) };
  const got = readNumber(value, ask.unit);
  if (got === "unit") return { kind: "unread", say: `Mình tính theo ${ask.unit}. Con đổi rồi ghi lại nhé.` };
  if (!got) return { kind: "unread", say: "Con ghi số bằng chữ số giúp mình nhé." };
  const right = got.some((v) => eq(v, ask.value));
  const wrong = right ? before.wrong : [...before.wrong, `${got[0].n}/${got[0].d}`];
  const done: StepResult["done"] = right ? (before.hinted || wrong.length ? "hinted" : "alone") : wrong.length >= 2 ? "shown" : undefined;
  const results: State["results"] = { ...e.state.results, [ask.stepId]: { hinted: before.hinted || !right, wrong, ...(done ? { done } : {}) } };
  // Trẻ tính một mạch ra đáp số: các bước hỏi ở giữa coi như cùng kết quả với câu cuối.
  if (done) for (const s of lesson.steps) if (s.ask && s.id !== ask.stepId) results[s.id] = { done, hinted: false, wrong: [] };
  e.state = { ...e.state, results };
  record(db, p, e, "attempt", right ? "ok" : "wrong");
  if (done === "shown") record(db, p, e, "solution_viewed", "l4");
  noteLesson(db, p, e.state);
  if (done && !e.ended) { e.ended = true; record(db, p, e, "stopped", "done"); }
  if (right) return { kind: "right" };
  if (done !== "shown") return { kind: "wrong" };
  return { kind: "shown", ...solution(e, lesson, ask) };
}

function solution(e: { state: State }, lesson: State["lesson"], ask: NonNullable<ReturnType<typeof finalAsk>>): { answer: string; lines: string[] } {
  const lines = view(e.state).steps.flatMap((s) => [s.after?.write ?? s.write].filter((x): x is string => !!x));
  return { answer: `${fmt(ask.value, lesson.problem.includes("/") ? "fraction" : "decimal")}${ask.unit ? ` ${ask.unit}` : ""}`, lines: [...new Set(lines)].slice(-4) };
}
