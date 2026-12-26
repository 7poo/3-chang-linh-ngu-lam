// B06a: dịch vụ giao việc. Chuyển trạng thái do applyAction (lib/tasks.ts) quyết định; ở đây chỉ thêm
// quyền actor (từ Principal), khóa lạc quan, gửi lại idempotent, cách ly gia đình/trẻ và ghi sự kiện cùng giao dịch.
// Không có đường nào cho AI/agent: mọi hàm nhận Principal của phiên phụ huynh/trẻ, không có vai trò thứ ba.
import { createHash, randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertChildInFamily } from "../auth/service.ts";
import { assertSessionLive } from "../auth/guard.ts";
import { applyAction, bagSteps, isPlanTime, stepsFromLabels, type Actor, type PlanTime, type StepInput, type Task, type TaskAction, type TaskOrigin, type TaskStatus } from "../../lib/tasks.ts";
import { pickUntil, selfPickCard, SELF_PICK_MAX } from "../../lib/self-pick.ts";
import { taskNeedsAdult } from "../../lib/task-templates.ts";
import { photoFlags, removeTaskPhoto } from "./task-photo.ts";
import { familyDate } from "../summary/service.ts";
import { isSubject } from "../../lib/growth-catalog.ts";
import { CATEGORY_INFO, categoryOf, SUGGEST_LIMITS, type TaskCategory } from "../../lib/task-catalog.ts";

export type ApiAction =
  | "assign" | "start" | "pause" | "resume" | "request_help" | "resolve_help" | "child_report_done" | "child_report_all_done"
  | "parent_confirm" | "reopen" | "reopen_confirmed" | "cancel" | "mark_step_done" | "undo_step" | "ask_hint" | "set_plan";

const PARENT_ACTIONS = new Set<ApiAction>(["assign", "parent_confirm", "reopen", "reopen_confirmed", "cancel"]);
// Trẻ có thể mở lại việc mình đã báo xong (luật applyAction: chỉ từ child_reported_done); không bao giờ tự xác nhận.
const CHILD_ACTIONS = new Set<ApiAction>(["reopen", "start", "pause", "resume", "request_help", "resolve_help", "child_report_done", "child_report_all_done", "mark_step_done", "undo_step", "ask_hint",
  "cancel", // chỉ việc con tự chọn; kiểm lại theo origin ở performAction và applyAction
  "set_plan",
]);
export const STEP_ACTIONS = new Set<ApiAction>(["mark_step_done", "undo_step", "ask_hint"]);
export const isApiAction = (v: unknown): v is ApiAction => typeof v === "string" && (PARENT_ACTIONS.has(v as ApiAction) || CHILD_ACTIONS.has(v as ApiAction));

interface TaskRow { id: string; family_id: string; child_id: string; title: string; kind: "hoc" | "cap"; status: TaskStatus; needs_help: number; paused: number; due_date: string; version: number; category: TaskCategory | null; subject: string | null; liked_at: number | null; origin: TaskOrigin; plan: PlanTime | null }
interface StepRow { id: string; label: string; hint: string; done: number }

export interface ApiTask {
  id: string; child_id: string; title: string; kind: "hoc" | "cap"; status: TaskStatus; version: number;
  needs_help: boolean; paused: boolean; due_date: string;
  /** Luôn có trong phản hồi mới (việc cũ suy từ kind). Phản hồi idempotent lưu trước migration 930 thì không có. */
  category?: TaskCategory;
  /** Môn học (chỉ việc "Học bài"). */
  subject?: string;
  /** "Con thích"; chỉ có khi đang bật đồng ý growth_journal. */
  liked?: boolean;
  /** "child": con tự chọn. */
  origin: TaskOrigin;
  /** Thời điểm con hẹn làm (không phải hạn); không có thì bỏ trường. */
  plan?: PlanTime;
  /** Tính khi đọc bằng luật từ khóa; không lưu. */
  needs_adult: boolean;
  /** Nhà giả đang cho gửi ảnh việc này; `hasPhoto`: đang có ảnh để xem (khỏi xin rồi nhận 404). */
  canPhoto: boolean; hasPhoto: boolean;
  steps: { id: string; label: string; hint: string; done: boolean }[];
  feedback: { at: string; text: string }[];
  events: { at: string; actor: Actor; type: string; detail?: string }[];
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const KEY_RE = /^[A-Za-z0-9_-]{8,100}$/;
const iso = (ms: number) => new Date(ms).toISOString();

export function validDate(s: unknown): s is string {
  return typeof s === "string" && DATE_RE.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && iso(Date.parse(s + "T00:00:00Z")).startsWith(s);
}

function loadRow(db: Db, p: Principal, taskId: string): TaskRow {
  // Cách ly: sai gia đình hoặc (với trẻ) sai trẻ/bản nháp đều là 404, không lộ tồn tại.
  const r = get<TaskRow>(db, "SELECT id, family_id, child_id, title, kind, status, needs_help, paused, due_date, version, category, subject, liked_at, origin, plan FROM tasks WHERE id = ? AND family_id = ?", taskId, p.familyId);
  if (!r) throw errors.notFound("Không tìm thấy việc");
  // N-03: trẻ đang/đã xóa coi như không tồn tại với mọi đường đọc/ghi task.
  if (!get(db, "SELECT 1 AS x FROM children WHERE id = ? AND deleting_at IS NULL", r.child_id)) throw errors.notFound("Không tìm thấy việc");
  if (p.role === "child" && (r.child_id !== p.childId || r.status === "draft")) throw errors.notFound("Không tìm thấy việc");
  return r;
}

function toDomain(db: Db, r: TaskRow): Task {
  const steps = all<StepRow>(db, "SELECT id, label, hint, done FROM task_steps WHERE task_id = ? ORDER BY position", r.id).map((s) => ({ id: s.id, label: s.label, hint: s.hint, done: s.done === 1 }));
  return { id: r.id, title: r.title, kind: r.kind, category: r.category, status: r.status, needsHelp: r.needs_help === 1, paused: r.paused === 1, origin: r.origin, plan: r.plan, steps, dueDate: r.due_date, version: r.version, feedback: [], events: [] };
}

// Sự kiện lộ ra FE: bỏ lời nhắn (đã có ở feedback). Chi tiết chỉ giữ cho thao tác bước; lý do/ghi chú của phụ huynh chỉ phụ huynh thấy.
const STEP_EVENT_TYPES = new Set(["mark_step_done", "undo_step", "ask_hint"]);
/** BE16: bé chỉ thấy lý do NGẮN khi ba mẹ mở lại việc (để biết cần xem lại gì). Không lộ ghi chú khác, lời hủy hay sự kiện của người khác. */
const REOPEN_NOTE_MAX = 140;
const childMayRead = (e: { actor: string; type: string }) => e.actor === "parent" && (e.type === "reopen" || e.type === "reopen_confirmed");
function eventsOf(db: Db, taskId: string, role: Principal["role"]): ApiTask["events"] {
  return all<{ at: number; actor: Actor; type: string; detail: string | null }>(db, "SELECT at, actor, type, detail FROM task_events WHERE task_id = ? AND type <> 'feedback' ORDER BY at, rowid", taskId).map((e) => {
    const showDetail = e.detail && (STEP_EVENT_TYPES.has(e.type) || role === "parent");
    const note = !showDetail && e.detail && role === "child" && childMayRead(e) ? [...e.detail].slice(0, REOPEN_NOTE_MAX).join("") : null;
    return { at: iso(e.at), actor: e.actor, type: e.type, ...(showDetail ? { detail: e.detail! } : note ? { detail: note } : {}) };
  });
}

function toApi(db: Db, r: TaskRow, p: Principal): ApiTask {
  const t = toDomain(db, r);
  const feedback = all<{ at: number; detail: string }>(db, "SELECT at, detail FROM task_events WHERE task_id = ? AND type = 'feedback' ORDER BY at, rowid", r.id).map((f) => ({ at: iso(f.at), text: f.detail }));
  const liked = r.liked_at !== null && !!get(db, "SELECT 1 AS x FROM consents WHERE child_id = ? AND purpose = 'growth_journal' AND granted = 1", r.child_id);
  return { ...(r.subject ? { subject: r.subject } : {}), ...(r.plan ? { plan: r.plan } : {}), ...(liked ? { liked: true } : {}), id: r.id, child_id: r.child_id, title: r.title, kind: r.kind, category: categoryOf(r), origin: r.origin, needs_adult: taskNeedsAdult(r.title, t.steps), status: r.status, version: r.version, needs_help: t.needsHelp, paused: t.paused, due_date: r.due_date, steps: t.steps, feedback, events: eventsOf(db, r.id, p.role), ...photoFlags(db, p, r.id, r.child_id) };
}

const fresh = (db: Db, id: string, p: Principal): ApiTask => toApi(db, get<TaskRow>(db, "SELECT id, family_id, child_id, title, kind, status, needs_help, paused, due_date, version, category, subject, liked_at, origin, plan FROM tasks WHERE id = ?", id)!, p);

function insertEvent(db: Db, r: { id: string; family_id: string; child_id: string }, actor: Actor, type: string, detail: string | null, version: number, at: number): string {
  const id = "evt_" + randomUUID();
  run(db, "INSERT INTO task_events (id, task_id, family_id, child_id, actor, type, detail, version_after, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", id, r.id, r.family_id, r.child_id, actor, type, detail, version, at);
  return id;
}

function writeSteps(db: Db, taskId: string, steps: Task["steps"]): void {
  run(db, "DELETE FROM task_steps WHERE task_id = ?", taskId);
  steps.forEach((s, i) => run(db, "INSERT INTO task_steps (task_id, id, position, label, hint, done) VALUES (?, ?, ?, ?, ?, ?)", taskId, s.id, i, s.label, s.hint, s.done ? 1 : 0));
}

// ---- Idempotency -------------------------------------------------------------------------------------------------

export function checkKey(key: unknown): string {
  if (typeof key !== "string" || !KEY_RE.test(key)) throw errors.badRequest("idempotency_key_invalid", "Thiếu hoặc sai Idempotency-Key / client_action_id");
  return key;
}
const hashOf = (parts: unknown): string => createHash("sha256").update(JSON.stringify(parts)).digest("hex");

/** Chạy `fn` trong một giao dịch với khóa gửi lại: cùng khóa + cùng nội dung trả kết quả cũ, không ghi lại. */
function idempotent(db: Db, p: Principal, key: string, childId: string, fingerprint: unknown, fn: () => { task: ApiTask; status: number }): { task: ApiTask; status: number; replayed: boolean } {
  const rh = hashOf([p.role, p.childId ?? null, fingerprint]);
  return tx(db, () => {
    assertSessionLive(db, p); // H-06: kiểm lại phiên ngay trong giao dịch ghi
    const prev = get<{ request_hash: string; response: string; child_id: string }>(db, "SELECT request_hash, response, child_id FROM task_idempotency WHERE family_id = ? AND key = ?", p.familyId, key);
    if (prev) {
      if (prev.request_hash !== rh) throw errors.conflict("idempotency_conflict", "Khóa gửi lại đã dùng cho yêu cầu khác");
      const saved = JSON.parse(prev.response) as { task: ApiTask; status: number };
      // Phản hồi lưu trước migration 950 chưa có hai trường này.
      const task: ApiTask = { ...saved.task, origin: saved.task.origin ?? "parent", needs_adult: saved.task.needs_adult ?? taskNeedsAdult(saved.task.title, saved.task.steps) };
      return { status: saved.status, task: { ...task, ...photoFlags(db, p, task.id, task.child_id) }, replayed: true }; // cờ ảnh tính lại lúc đọc
    }
    const out = fn();
    run(db, "INSERT INTO task_idempotency (family_id, key, child_id, request_hash, task_id, response, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)", p.familyId, key, childId, rh, out.task.id, JSON.stringify(out), now());
    return { ...out, replayed: false };
  });
}

// ---- Truy vấn ----------------------------------------------------------------------------------------------------

export const MAX_RANGE_DAYS = 62;

/** Lọc theo `date` (một ngày) hoặc khoảng `from`..`to` (gồm cả hai đầu, tối đa 62 ngày). */
export function listTasks(db: Db, p: Principal, o: { date?: string; from?: string; to?: string; childId?: string }): ApiTask[] {
  let from: string, to: string;
  if (o.from !== undefined || o.to !== undefined) {
    if (o.date) throw errors.badRequest("invalid_date", "Dùng date hoặc from/to, không dùng cả hai");
    if (!validDate(o.from) || !validDate(o.to)) throw errors.badRequest("invalid_date", "from và to phải dạng YYYY-MM-DD");
    if (o.from > o.to) throw errors.badRequest("invalid_range", "from phải không sau to");
    if ((Date.parse(o.to + "T00:00:00Z") - Date.parse(o.from + "T00:00:00Z")) / 86_400_000 >= MAX_RANGE_DAYS) throw errors.badRequest("invalid_range", `Khoảng tối đa ${MAX_RANGE_DAYS} ngày`);
    from = o.from; to = o.to;
  } else {
    if (!validDate(o.date)) throw errors.badRequest("invalid_date", "date phải dạng YYYY-MM-DD");
    from = to = o.date;
  }
  let sql = "SELECT id, family_id, child_id, title, kind, status, needs_help, paused, due_date, version, category, subject, liked_at, origin, plan FROM tasks WHERE family_id = ? AND due_date >= ? AND due_date <= ? AND child_id IN (SELECT id FROM children WHERE family_id = tasks.family_id AND deleting_at IS NULL)";
  const params: string[] = [p.familyId, from, to];
  if (p.role === "child") { sql += " AND child_id = ? AND status <> 'draft'"; params.push(p.childId!); }
  else if (o.childId) { assertChildInFamily(db, p.familyId, o.childId); sql += " AND child_id = ?"; params.push(o.childId); }
  return all<TaskRow>(db, sql + " ORDER BY due_date, created_at, id", ...params).map((r) => toApi(db, r, p));
}

export function getTask(db: Db, p: Principal, taskId: string): ApiTask {
  return toApi(db, loadRow(db, p, taskId), p);
}

// ---- Tạo / sửa ---------------------------------------------------------------------------------------------------

export interface CreateInput { childId: string; title: string; kind?: "hoc" | "cap"; dueDate: string; steps?: StepInput[]; assign?: boolean; category?: TaskCategory; subject?: string }

/** Gợi ý do ba mẹ gửi không được dài hơn giới hạn chung (tên bước giữ giới hạn cũ 120). */
function checkHints(steps: StepInput[] | undefined): void {
  if (steps?.some((s) => typeof s !== "string" && (s.hint ?? "").length > SUGGEST_LIMITS.hintMax)) throw errors.unprocessable("invalid_task", `Gợi ý cho bé tối đa ${SUGGEST_LIMITS.hintMax} ký tự`);
}

function validateContent(kind: "hoc" | "cap", title: string, dueDate: string, labels: StepInput[], existing: Task) {
  // Dùng chính luật "edit" của máy trạng thái (3–7 bước cho việc cặp, tối đa 7, cần tiêu đề/ngày).
  const probe = applyAction({ ...existing, kind, status: "draft", version: 0 }, "parent", { type: "edit", title, dueDate, stepLabels: labels });
  if (!probe.ok) throw errors.unprocessable("invalid_task", probe.error);
  if (title.trim().length > 120 || probe.task.steps.some((s) => s.label.length > 120)) throw errors.unprocessable("invalid_task", "Tiêu đề hoặc bước quá dài");
  if (!validDate(dueDate)) throw errors.unprocessable("invalid_date", "due_date phải dạng YYYY-MM-DD");
  return probe.task;
}

export function createTask(db: Db, p: Principal, key: string, input: CreateInput) {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh tạo việc");
  checkKey(key);
  assertChildInFamily(db, p.familyId, input.childId);
  const { category } = input;
  const kind = input.kind ?? (category ? CATEGORY_INFO[category].kind : "hoc");
  if (category && CATEGORY_INFO[category].kind !== kind) throw errors.unprocessable("invalid_task", "Loại việc không khớp với kind");
  checkHints(input.steps);
  const { subject } = input;
  if (subject !== undefined && (category !== "hoc" || !isSubject(subject))) throw errors.unprocessable("invalid_task", "Môn học chỉ dùng cho việc Học bài");
  // Thứ tự khóa giữ như trước (JSON.stringify bỏ undefined) nên khóa gửi lại cũ vẫn khớp; category và gợi ý nằm trong dấu vân.
  const fingerprint = { childId: input.childId, title: input.title, kind, dueDate: input.dueDate, steps: input.steps, assign: input.assign, category, subject };
  return idempotent(db, p, key, input.childId, ["create", fingerprint], () => {
    const labels = input.steps ?? (kind === "cap" ? bagSteps().map(({ label, hint }) => ({ label, hint })) : []);
    const base: Task = { id: "", title: "", kind, status: "draft", needsHelp: false, paused: false, steps: [], dueDate: "", version: 1, feedback: [], events: [] };
    const valid = validateContent(kind, input.title, input.dueDate, labels, base);
    const id = "tsk_" + randomUUID();
    const t = now();
    run(db, "INSERT INTO tasks (id, family_id, child_id, title, kind, category, subject, status, needs_help, paused, due_date, version, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', 0, 0, ?, 1, ?, ?)", id, p.familyId, input.childId, valid.title, kind, category ?? null, subject ?? null, valid.dueDate, t, t);
    writeSteps(db, id, valid.steps);
    const ref = { id, family_id: p.familyId, child_id: input.childId };
    insertEvent(db, ref, "parent", "create", null, 1, t);
    if (input.assign) {
      const r = applyAction(toDomain(db, loadRow(db, p, id)), "parent", { type: "assign" }, iso(t));
      if (!r.ok) throw errors.conflict("invalid_transition", r.error);
      run(db, "UPDATE tasks SET status = ?, version = ? WHERE id = ?", r.task.status, r.task.version, id);
      insertEvent(db, ref, "parent", "assign", null, r.task.version, t);
    }
    return { task: fresh(db, id, p), status: 201 };
  });
}

export function updateTask(db: Db, p: Principal, taskId: string, o: { expectedVersion: number; title?: string; dueDate?: string; steps?: StepInput[]; category?: TaskCategory }): ApiTask {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh sửa việc");
  checkHints(o.steps);
  return tx(db, () => {
    assertSessionLive(db, p);
    const row = loadRow(db, p, taskId);
    if (row.version !== o.expectedVersion) throw errors.conflict("version_conflict", `Việc đã thay đổi (phiên bản hiện tại ${row.version}), hãy tải lại`);
    const task = toDomain(db, row);
    const action: TaskAction = { type: "edit", title: o.title ?? task.title, dueDate: o.dueDate ?? task.dueDate, stepLabels: o.steps ?? task.steps.map((s) => s.label), ...(o.category ? { category: o.category } : {}) };
    const r = applyAction(task, "parent", action, iso(now()));
    if (!r.ok) throw failToHttp(r.error);
    if (r.task.title.length > 120 || r.task.steps.some((s) => s.label.length > 120) || !validDate(r.task.dueDate)) throw errors.unprocessable("invalid_task", "Tiêu đề, bước hoặc ngày không hợp lệ");
    persist(db, row, task, r.task, "parent", "edit", null);
    return fresh(db, taskId, p);
  });
}

const SELF_PICK_DAILY_MAX = 20;

const checkPlan = (v: unknown): PlanTime | null => {
  if (v === null || v === undefined) return null;
  if (!isPlanTime(v)) throw errors.unprocessable("invalid_plan", "Không có thời điểm này");
  return v;
};

/**
 * docs/30 3.5: con tự chọn một việc từ thẻ soạn sẵn. Client chỉ gửi mã thẻ; tên và bước lấy từ danh sách an toàn ở máy chủ.
 * Cùng luật truy cập như thao tác việc của con (không thuộc mục đích đồng ý nào).
 */
export function createSelfTask(db: Db, p: Principal, key: unknown, templateId: unknown, planCode?: unknown) {
  if (p.role !== "child" || !p.childId) throw errors.forbidden("forbidden_role", "Chỉ phiên của con");
  const childId = p.childId;
  const k = checkKey(key);
  const card = selfPickCard(templateId);
  if (!card) throw errors.unprocessable("invalid_template", "Thẻ việc này không có trong danh sách");
  const plan = checkPlan(planCode);
  // Không chọn thời điểm thì dấu vân giữ như trước, khóa gửi lại cũ vẫn khớp.
  return idempotent(db, p, k, childId, plan ? ["self", card.id, plan] : ["self", card.id], () => {
    assertChildInFamily(db, p.familyId, childId);
    const t = now(), today = familyDate(t);
    // Việc tự chọn quá ngày không tính (con không bị nhắc nợ).
    // Việc hẹn "cuối tuần" còn mở đến hết Chủ nhật (pickUntil), nên lọc ở mã chứ không ở câu SQL.
    const open = all<{ title: string; due_date: string; plan: PlanTime | null }>(db, "SELECT title, due_date, plan FROM tasks WHERE family_id = ? AND child_id = ? AND origin = 'child' AND status IN ('assigned','in_progress')", p.familyId, childId)
      .filter((o) => pickUntil(o.due_date, o.plan) >= today);
    if (open.some((o) => o.title === card.title)) throw errors.conflict("self_pick_duplicate", "Con đang có việc này rồi");
    if (open.length >= SELF_PICK_MAX) throw errors.conflict("self_pick_limit", `Con đang có ${SELF_PICK_MAX} việc tự chọn rồi`);
    // Chọn rồi bỏ rồi chọn lại thì không có giới hạn nào khác: chặn số việc TẠO trong ngày (giờ gia đình), kể cả đã bỏ.
    const made = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM tasks WHERE family_id = ? AND child_id = ? AND origin = 'child' AND created_at >= ?", p.familyId, childId, Date.parse(`${today}T00:00:00+07:00`))!.n;
    if (made >= SELF_PICK_DAILY_MAX) throw new HttpError(429, "self_pick_daily", "Hôm nay con đổi việc nhiều rồi. Mai mình chọn tiếp nhé.");
    const kind = CATEGORY_INFO[card.category].kind;
    const base: Task = { id: "", title: "", kind, status: "draft", needsHelp: false, paused: false, steps: [], dueDate: "", version: 1, feedback: [], events: [] };
    const valid = validateContent(kind, card.title, today, card.steps, base);
    const id = "tsk_" + randomUUID();
    run(db, "INSERT INTO tasks (id, family_id, child_id, title, kind, category, status, needs_help, paused, due_date, version, created_at, updated_at, origin, plan) VALUES (?, ?, ?, ?, ?, ?, 'assigned', 0, 0, ?, 2, ?, ?, 'child', ?)", id, p.familyId, childId, valid.title, kind, card.category, today, t, t, plan);
    writeSteps(db, id, valid.steps);
    const ref = { id, family_id: p.familyId, child_id: childId };
    insertEvent(db, ref, "child", "create", null, 1, t);
    insertEvent(db, ref, "child", "assign", null, 2, t);
    return { task: fresh(db, id, p), status: 201 };
  });
}

// ---- Hành động ---------------------------------------------------------------------------------------------------

const INVALID = "Thao tác này không dùng được lúc này.";
const failToHttp = (error: string) => (error === INVALID ? errors.conflict("invalid_transition", error) : errors.unprocessable("invalid_task", error));

function persist(db: Db, row: TaskRow, before: Task, after: Task, actor: Actor, type: string, detail: string | null): void {
  const t = now();
  const r = run(db, "UPDATE tasks SET title = ?, kind = ?, category = ?, status = ?, needs_help = ?, paused = ?, due_date = ?, plan = ?, version = ?, updated_at = ? WHERE id = ? AND version = ?",
    after.title, after.kind, after.category ?? null, after.status, after.needsHelp ? 1 : 0, after.paused ? 1 : 0, after.dueDate, after.plan ?? null, after.version, t, row.id, row.version);
  if (r.changes !== 1) throw errors.conflict("version_conflict", "Việc đã thay đổi, hãy tải lại");
  // Đổi sang loại việc khác "Học bài" thì môn học không còn nghĩa.
  if (after.category && after.category !== "hoc") run(db, "UPDATE tasks SET subject = NULL WHERE id = ?", row.id);
  if (JSON.stringify(before.steps) !== JSON.stringify(after.steps)) writeSteps(db, row.id, after.steps);
  insertEvent(db, row, actor, type, detail, after.version, t);
}

export interface ActionInput { action: ApiAction; expectedVersion: number; clientActionId: string; stepId?: string; reason?: string; plan?: unknown }

function toDomainAction(a: ActionInput): TaskAction {
  switch (a.action) {
    case "parent_confirm": return { type: "confirm" };
    case "request_help": return { type: "ask_help" };
    case "resolve_help": return { type: "resolve_help" };
    case "child_report_done": return { type: "child_report_done" };
    case "mark_step_done": return { type: "mark_step_done", stepId: a.stepId! };
    case "undo_step": return { type: "undo_step", stepId: a.stepId! };
    case "reopen": return { type: "reopen", reason: a.reason, stepId: a.stepId };
    case "ask_hint": return { type: "ask_hint", stepId: a.stepId! };
    case "reopen_confirmed": return { type: "reopen_confirmed", reason: a.reason ?? "", stepId: a.stepId };
    case "cancel": return { type: "cancel", reason: a.reason };
    case "set_plan": return { type: "set_plan", plan: a.plan as PlanTime | null };
    default: return { type: a.action };
  }
}

/** Actor luôn lấy từ Principal. Trả về cả khi gửi lại (replayed) để route trả 200 với kết quả cũ. */
export function performAction(db: Db, p: Principal, taskId: string, a: ActionInput) {
  checkKey(a.clientActionId);
  if (!Number.isInteger(a.expectedVersion)) throw errors.badRequest("invalid_field", "expected_version phải là số nguyên");
  const actor: Actor = p.role;
  const allowed = actor === "parent" ? PARENT_ACTIONS : CHILD_ACTIONS;
  if (!allowed.has(a.action)) throw errors.forbidden("forbidden", actor === "child" && a.action === "parent_confirm" ? "Chỉ phụ huynh xác nhận hoàn thành." : "Vai trò này không được thực hiện thao tác");
  if (STEP_ACTIONS.has(a.action) && !a.stepId) throw errors.badRequest("invalid_field", "Thiếu stepId");
  if (a.reason !== undefined && (typeof a.reason !== "string" || a.reason.length > 280)) throw errors.badRequest("invalid_field", "reason không hợp lệ");
  if (a.action === "set_plan") {
    if (a.plan === undefined) throw errors.badRequest("invalid_field", "Thiếu plan");
    checkPlan(a.plan);
  } else if (a.plan !== undefined) throw errors.badRequest("invalid_field", "plan chỉ dùng với set_plan");
  if (actor === "child" && a.action === "cancel") {
    if (loadRow(db, p, taskId).origin !== "child") throw errors.forbidden("forbidden", "Việc ba mẹ giao thì chỉ ba mẹ hủy được.");
    a = { ...a, reason: undefined }; // con không gõ gì khi bỏ việc
  }
  return idempotentAction(db, p, taskId, a, actor);
}

function idempotentAction(db: Db, p: Principal, taskId: string, a: ActionInput, actor: Actor) {
  // Kiểm quyền truy cập việc trước khi chạm bảng khóa (404 chéo gia đình/trẻ, không dùng khóa để dò).
  const probe = loadRow(db, p, taskId);
  return idempotent(db, p, a.clientActionId, probe.child_id, ["action", taskId, a.action, a.stepId ?? null, a.reason ?? null, a.expectedVersion, ...(a.action === "set_plan" ? [a.plan] : [])], () => {
    const row = loadRow(db, p, taskId);
    if (row.version !== a.expectedVersion) throw errors.conflict("version_conflict", `Việc đã thay đổi (phiên bản hiện tại ${row.version}), hãy tải lại`);
    const before = toDomain(db, row);
    const r = applyAction(before, actor, toDomainAction(a), iso(now()));
    if (!r.ok) throw failToHttp(r.error);
    const ev = r.task.events[r.task.events.length - 1];
    persist(db, row, before, r.task, actor, ev.type, ev.detail ?? null);
    if (r.task.status !== "child_reported_done") removeTaskPhoto(taskId);
    return { task: fresh(db, taskId, p), status: 200 };
  });
}

// ---- Lời nhắn ----------------------------------------------------------------------------------------------------

export function addFeedback(db: Db, p: Principal, taskId: string, key: string, text: unknown) {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh gửi lời nhắn");
  checkKey(key);
  if (typeof text !== "string") throw errors.badRequest("invalid_field", "Thiếu text");
  // Lọc: bỏ ký tự điều khiển, gộp khoảng trắng, tối đa 280.
  const clean = text.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (!clean || clean.length > 280) throw errors.unprocessable("invalid_field", "Lời nhắn cần 1–280 ký tự");
  const probe = loadRow(db, p, taskId);
  return idempotent(db, p, key, probe.child_id, ["feedback", taskId, clean], () => {
    const row = loadRow(db, p, taskId);
    insertEvent(db, row, "parent", "feedback", clean, row.version, now());
    return { task: fresh(db, taskId, p), status: 201 };
  });
}
