// Luồng Hỏi bài phía máy chủ: kiểm bước, gợi ý, cách làm, câu nhỏ. Trình duyệt không giữ đáp án nên mọi "đúng/sai" và mọi phần giải thích
// đến từ đây. Quyền do server suy ra từ Principal (phiên trẻ + purpose guidance); phiên, đề, bài do server tra; client chỉ nêu bước và câu trả lời.
// Chống dò: tốc độ theo phiên và số lần SAI tối đa cho mỗi bước của mỗi phiên bản đề (lưu trong SQLite); sai thì không trả gì ngoài "chưa đúng".
import { get, run, tx } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import { checkAccess } from "../auth/guard.ts";
import type { Db } from "../db/index.ts";
import type { Principal } from "../auth/principal.ts";
import { appendEvent } from "../media/service.ts";
import { checkView, factsOf, hintView, quizView, resolveProblemSpec, type GradeStep } from "./lesson-core.ts";
import type { Item, Skill } from "../../lib/math.ts";
import { pictureOf, reply } from "./tutor.ts";

export const MAX_CHECKS_PER_MIN = 30;
export const MAX_WRONG_PER_STEP = 12;
export const MAX_QUIZ_TRIES = 3;
const MIN_MS = 60_000;

/**
 * FIX-BE-03: trạng thái chống dò nằm trong SQLite (lesson_session_windows, lesson_step_guards), không còn Map trong RAM:
 * khởi động lại máy chủ không làm reset giới hạn và không làm mất việc "đã tính đúng bước cuối" (mở câu nhỏ).
 * Cửa sổ tốc độ tính theo TOÀN PHIÊN, nên đổi bước hoặc sửa đề không reset.
 */
function throttle(db: Db, sessionId: string): void {
  const allowed = tx(db, () => {
    const t = now();
    const row = get<{ times_json: string }>(db, "SELECT times_json FROM lesson_session_windows WHERE session_id = ?", sessionId);
    let times: number[] = [];
    try { const v = JSON.parse(row?.times_json ?? "[]"); if (Array.isArray(v)) times = v.filter((x): x is number => typeof x === "number" && t - x < MIN_MS); } catch { /* cửa sổ hỏng: bắt đầu lại */ }
    if (times.length >= MAX_CHECKS_PER_MIN) return false;
    times.push(t);
    run(db, "INSERT INTO lesson_session_windows (session_id, times_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(session_id) DO UPDATE SET times_json = excluded.times_json, updated_at = excluded.updated_at", sessionId, JSON.stringify(times), t);
    return true;
  });
  if (!allowed) throw new HttpError(429, "too_many_checks", "Con thử nhanh quá. Chờ một chút rồi thử tiếp nhé.");
}
const guardOf = (db: Db, sessionId: string, version: number, step: string) =>
  get<{ wrong_count: number; solved: number; quiz_tries: number }>(db, "SELECT wrong_count, solved, quiz_tries FROM lesson_step_guards WHERE session_id = ? AND problem_version = ? AND step_key = ?", sessionId, version, step)
  ?? { wrong_count: 0, solved: 0, quiz_tries: 0 };
const bump = (db: Db, sessionId: string, version: number, step: string, col: "wrong_count" | "solved" | "quiz_tries") =>
  run(db, `INSERT INTO lesson_step_guards (session_id, problem_version, step_key, ${col}) VALUES (?, ?, ?, 1)
    ON CONFLICT(session_id, problem_version, step_key) DO UPDATE SET ${col} = ${col === "solved" ? "1" : `${col} + 1`}`, sessionId, version, step);
/** Chỉ cho kiểm thử cũ: trạng thái giờ nằm theo phiên trong DB (phiên mới có trạng thái mới), nên không còn gì để xóa. */
export const resetLessonLimits = () => {};

const STEPS = ["plan", "calc"] as const;
const stepOf = (v: unknown): GradeStep => { if (v === "plan" || v === "calc") return v; throw errors.unprocessable("validation_failed", "step phải là plan hoặc calc"); };

type Ctx = { sessionId: string; version: number; item: Item; text: string };
function resolve(db: Db, p: Principal, sessionId: string, version: unknown): Ctx {
  if (p.role !== "child" || !p.childId) throw errors.forbidden("forbidden_role", "Chỉ phiên trẻ dùng chức năng này");
  if (typeof version !== "number" || !Number.isInteger(version)) throw errors.unprocessable("validation_failed", "problem_version không hợp lệ");
  const s = get<{ problem_key: string; status: string; expires_at: number }>(db, "SELECT problem_key, status, expires_at FROM study_sessions WHERE id = ? AND family_id = ? AND child_id = ?", sessionId, p.familyId, p.childId);
  if (!s) throw errors.notFound("Không tìm thấy phiên");
  if (s.status !== "active" || s.expires_at <= now()) throw errors.conflict("invalid_state", "Phiên đã kết thúc");
  const pv = get<{ version: number; content_json: string; expires_at: number; bank_item_id: string | null }>(db, "SELECT version, content_json, expires_at, bank_item_id FROM problem_versions WHERE problem_key = ? AND child_id = ? AND family_id = ? AND status = 'current'", s.problem_key, p.childId, p.familyId);
  if (!pv || pv.expires_at <= now()) throw errors.notFound("Không tìm thấy đề");
  if (pv.version !== version) throw new HttpError(409, "version_conflict", `Đề đã đổi, phiên bản hiện hành là ${pv.version}`);
  let text = "";
  try { text = (JSON.parse(pv.content_json) as { text?: string }).text ?? ""; } catch { /* rỗng */ }
  // FIX-00 mục 3/4: cùng một bộ phân tích với lúc xác nhận đề và lúc ghi bằng chứng. 422 giữ nguyên error.code = not_gradable, thêm error.reason.
  const r = resolveProblemSpec(text, pv.bank_item_id);
  if (!r.ok) throw errors.unprocessable("not_gradable", r.message, r.reason);
  return { sessionId, version, item: r.spec.item, text };
}
export type LessonBody = { action?: unknown; problem_version?: unknown; step?: unknown; answer?: unknown; level?: unknown; event_key?: unknown; text?: unknown };

/** Một điểm vào, nhiều hành động; toàn bộ do máy chủ quyết định phần nào được hiện. */
export function lessonAction(db: Db, p: Principal, sessionId: string, b: LessonBody, idempotencyKey: string | null) {
  checkAccess(db, p, { purpose: "guidance" }, "before_call");
  const c = resolve(db, p, sessionId, b.problem_version);
  switch (b.action) {
    case "facts": return { facts: factsOf(c.item) };
    case "check": {
      const step = stepOf(b.step);
      if (typeof b.answer !== "string" || b.answer.trim() === "" || b.answer.length > 40) throw errors.unprocessable("validation_failed", "answer không hợp lệ");
      const answer = b.answer;
      throttle(db, sessionId);
      // Đọc giới hạn và tăng bộ đếm trong CÙNG một giao dịch (BEGIN IMMEDIATE): nhiều tiến trình không cùng qua ngưỡng.
      return tx(db, () => {
        if (guardOf(db, sessionId, c.version, step).wrong_count >= MAX_WRONG_PER_STEP) throw new HttpError(429, "check_limit", "Con đã thử nhiều lần ở bước này rồi. Mình cùng xem cách làm nhé.");
        const v = checkView(c.item, step, answer);
        if (v.verdict === "incorrect") bump(db, sessionId, c.version, step, "wrong_count");
        else if (step === "calc") bump(db, sessionId, c.version, "calc", "solved");
        return v;
      });
    }
    case "hint": {
      const level = b.level;
      if (typeof level !== "number" || !Number.isInteger(level) || level < 1 || level > 4) throw errors.unprocessable("validation_failed", "level phải từ 1 đến 4");
      const skill: Skill = stepOf(b.step) === "plan" ? 0 : 1;
      // Ghi sự kiện TRƯỚC khi trả nội dung: mức 4 chỉ lộ cách làm khi máy chủ đã ghi nhận trẻ xin xem (solution_viewed).
      const ev = appendEvent(db, p, sessionId, level === 4 ? { type: "solution_viewed", problemVersion: c.version, detail: "l4", idempotencyKey } : { type: "hint", problemVersion: c.version, detail: `l${level}`, idempotencyKey });
      // Từ gợi ý cụ thể trở lên ở bước chọn phép tính thì kèm hình (chỉ gồm số có trong đề, chỗ cần tìm là dấu hỏi).
      return { ...hintView(c.item, skill, level), ...(skill === 0 && level >= 2 ? { picture: pictureOf(c.item, c.text) } : {}), seq: ev.seq };
    }
    case "ask": {
      // Con hỏi tự do trong lúc làm bài. Câu hỏi KHÔNG được lưu hay ghi log. Lời đáp có gợi ý thì ghi sự kiện hint để hồ sơ không coi là tự làm.
      if (typeof b.text !== "string" || b.text.trim() === "" || b.text.length > 200) throw errors.unprocessable("validation_failed", "text không hợp lệ");
      stepOf(b.step);
      throttle(db, sessionId);
      const r = reply(c.item, c.text, b.text);
      if (!r.help) return r;
      const ev = appendEvent(db, p, sessionId, { type: "hint", problemVersion: c.version, detail: `l${r.help}`, idempotencyKey });
      return { ...r, seq: ev.seq };
    }
    case "quiz": {
      if (typeof b.answer !== "string" || b.answer.length > 12) throw errors.unprocessable("validation_failed", "answer không hợp lệ");
      const answer = b.answer;
      return tx(db, () => {
        const solved = guardOf(db, sessionId, c.version, "calc").solved === 1 || !!get(db, "SELECT 1 AS x FROM study_events WHERE session_id = ? AND problem_version = ? AND (type = 'solution_viewed' OR (type = 'attempt' AND graded_step = 'calc' AND graded_outcome = 'correct'))", sessionId, c.version);
        if (!solved) throw errors.conflict("quiz_locked", "Câu nhỏ mở sau khi con tính xong bước cuối hoặc xem cách làm");
        if (guardOf(db, sessionId, c.version, "quiz").quiz_tries >= MAX_QUIZ_TRIES) throw new HttpError(429, "check_limit", "Con đã trả lời câu nhỏ rồi. Mình kết thúc nhé.");
        bump(db, sessionId, c.version, "quiz", "quiz_tries");
        return quizView(c.item, answer);
      });
    }
    default: throw errors.unprocessable("validation_failed", `action phải là một trong: facts, check, hint, ask, quiz`);
  }
}
export const LESSON_STEPS = STEPS;
