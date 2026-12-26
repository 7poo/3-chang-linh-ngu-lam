// docs/28: dịch vụ nhật ký hành trình. Quyền do Principal quyết định; nội dung không vào log và không gửi cho AI.
import { createHash, randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertChildInFamily } from "../auth/service.ts";
import { assertSessionLive, checkAccess } from "../auth/guard.ts";
import { familyDate } from "../summary/service.ts";
import { checkKey, validDate } from "../tasks/service.ts";
import { hasDangerWords, isAspect, isMood, isParentReply, isTopic, MARKERS, TEXT_MAX, VISIBILITIES, type Aspect, type EntryKind, type Marker, type Mood, type ParentReply, type Visibility } from "../../lib/growth-catalog.ts";
import { addDays, buildEvents, byTime, yearView, type EntryInput, type JourneyEvent, type LessonInput, type MineEntry, type Support, type TaskInput, type YearView } from "../../lib/growth.ts";
import type { ProfileHistory } from "../../lib/api.ts";

export const MAX_RANGE = 366;
export const WRITE_LIMIT = 60;
export const WRITE_WINDOW_MS = 10 * 60_000;
export const MINE_LIMIT = 120;
const writes = new Map<string, number[]>();
export const resetJournalRate = () => writes.clear();
function rate(key: string): void {
  const t = now();
  const list = (writes.get(key) ?? []).filter((x) => x > t - WRITE_WINDOW_MS);
  if (list.length >= WRITE_LIMIT) throw new HttpError(429, "rate_limited", "Gửi nhiều quá rồi, đợi một lát nhé");
  list.push(t);
  writes.set(key, list);
}

const granted = (db: Db, childId: string, purpose: string) => get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = ?", childId, purpose)?.granted === 1;

/** Kiểm quyền ghi nhật ký ngay trong giao dịch. */
function gate(db: Db, p: Principal, childId: string): void {
  if (p.role === "child") {
    if (p.childId !== childId) throw errors.notFound("Không tìm thấy hồ sơ trẻ");
    checkAccess(db, p, { purpose: "growth_journal" }, "before_write");
  } else {
    assertSessionLive(db, p);
    assertChildInFamily(db, p.familyId, childId);
    if (!granted(db, childId, "growth_journal")) throw errors.forbidden("purpose_denied", "Chưa có đồng ý cho nhật ký hành trình");
  }
}
function parentOnly(p: Principal): void {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh được dùng chức năng này");
}
function childOnly(p: Principal): string {
  if (p.role !== "child" || !p.childId) throw errors.forbidden("forbidden_role", "Chỉ phiên của con");
  return p.childId;
}

interface Row {
  id: string; family_id: string; child_id: string; author: "parent" | "child"; kind: EntryKind; aspect: Aspect; topic: string | null; mood: Mood | null;
  text: string; ans_happy: string; ans_hard: string; ans_try: string; marker: Marker; visibility: Visibility; happened_on: string; created_at: number;
  parent_reply: ParentReply | null; child_unread: number;
}
const hhmm = (ms: number) => new Date(ms + 7 * 3600_000).toISOString().slice(11, 16);
const toInput = (r: Row): EntryInput => ({
  id: r.id, author: r.author, kind: r.kind, aspect: r.aspect, topic: r.topic, mood: r.mood, text: r.text, marker: r.marker, visibility: r.visibility,
  happenedOn: r.happened_on, time: familyDate(r.created_at) === r.happened_on ? hhmm(r.created_at) : null, answers: { happy: r.ans_happy, hard: r.ans_hard, try: r.ans_try }, reply: r.parent_reply,
});
const rowById = (db: Db, id: string) => get<Row>(db, "SELECT * FROM journal_entries WHERE id = ?", id);

const clean = (v: unknown): string => {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") throw errors.badRequest("invalid_field", "Nội dung phải là chữ");
  const s = v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (s.length > TEXT_MAX) throw errors.unprocessable("invalid_field", `Nội dung tối đa ${TEXT_MAX} ký tự`);
  return s;
};
function checkDate(v: unknown): string {
  const today = familyDate(now());
  const d = v === undefined ? today : v;
  if (!validDate(d)) throw errors.unprocessable("invalid_date", "Ngày phải dạng YYYY-MM-DD");
  if (d > today) throw errors.unprocessable("invalid_date", "Ngày không được ở tương lai");
  if (d < `${Number(today.slice(0, 4)) - 18}${today.slice(4)}`) throw errors.unprocessable("invalid_date", "Ngày quá xa");
  return d;
}

type Fields = Pick<Row, "kind" | "aspect" | "topic" | "mood" | "text" | "ans_happy" | "ans_hard" | "ans_try" | "marker" | "visibility" | "happened_on">;
function parentFields(b: Record<string, unknown>, cur?: Row): Fields {
  const aspect = b.aspect === undefined ? cur?.aspect : b.aspect;
  if (!isAspect(aspect)) throw errors.unprocessable("invalid_field", "Mảng không hợp lệ");
  const topic = b.topic === undefined ? (aspect === cur?.aspect ? cur.topic : null) : b.topic;
  if (topic !== null && !isTopic(aspect, topic)) throw errors.unprocessable("invalid_field", "Chủ đề không hợp lệ");
  const marker = b.marker === undefined ? cur?.marker ?? "thuong" : b.marker;
  if (!(MARKERS as readonly unknown[]).includes(marker)) throw errors.unprocessable("invalid_field", "Đánh dấu không hợp lệ");
  const visibility = b.visibility === undefined ? cur?.visibility ?? "parents" : b.visibility;
  if (!(VISIBILITIES as readonly unknown[]).includes(visibility)) throw errors.unprocessable("invalid_field", "Người xem không hợp lệ");
  const text = b.text === undefined ? cur?.text ?? "" : clean(b.text);
  if (!text) throw errors.unprocessable("invalid_field", "Cần một câu kể");
  return {
    kind: "moment", aspect, topic: topic as string | null, mood: null, text, ans_happy: "", ans_hard: "", ans_try: "",
    marker: marker as Marker, visibility: visibility as Visibility, happened_on: b.happened_on === undefined && cur ? cur.happened_on : checkDate(b.happened_on),
  };
}
function childFields(b: Record<string, unknown>): Fields {
  const base = { topic: null, marker: "thuong" as const, visibility: "parents" as const, aspect: "tam_tu" as const, happened_on: familyDate(now()) };
  if (b.kind === "reflection") {
    const ans_happy = clean(b.happy), ans_hard = clean(b.hard), ans_try = clean(b.try);
    if (!ans_happy && !ans_hard && !ans_try) throw errors.unprocessable("invalid_field", "Cần ít nhất một câu trả lời");
    return { ...base, kind: "reflection", mood: null, text: "", ans_happy, ans_hard, ans_try };
  }
  if (b.kind === "moment") {
    const aspect = b.aspect, text = clean(b.text), mood = b.mood ?? null;
    if (!isAspect(aspect)) throw errors.unprocessable("invalid_field", "Mảng không hợp lệ");
    if (!text) throw errors.unprocessable("invalid_field", "Cần một câu kể");
    if (mood !== null && !isMood(mood)) throw errors.unprocessable("invalid_field", "Tâm trạng không hợp lệ");
    return { ...base, kind: "moment", aspect, mood, text, ans_happy: "", ans_hard: "", ans_try: "" };
  }
  if (b.kind !== undefined && b.kind !== "mood") throw errors.unprocessable("invalid_field", "Loại không hợp lệ");
  if (!isMood(b.mood)) throw errors.unprocessable("invalid_field", "Hãy chọn một tâm trạng");
  return { ...base, kind: "mood", mood: b.mood, text: clean(b.text), ans_happy: "", ans_hard: "", ans_try: "" };
}

function insert(db: Db, p: Principal, childId: string, key: unknown, f: Fields, dateInHash: unknown): { entry: EntryInput; replayed: boolean } {
  const k = checkKey(key);
  // Ngày mặc định không nằm trong dấu vân để gửi lại qua nửa đêm vẫn là cùng một yêu cầu.
  const hash = createHash("sha256").update(JSON.stringify([p.role, childId, f.kind, f.aspect, f.topic, f.mood, f.text, f.ans_happy, f.ans_hard, f.ans_try, f.marker, f.visibility, dateInHash ?? null])).digest("hex");
  return tx(db, () => {
    gate(db, p, childId);
    const prev = get<{ request_hash: string; entry_id: string }>(db, "SELECT request_hash, entry_id FROM journal_idempotency WHERE family_id = ? AND key = ?", p.familyId, k);
    if (prev) {
      if (prev.request_hash !== hash) throw errors.conflict("idempotency_conflict", "Khóa gửi lại đã dùng cho yêu cầu khác");
      const row = rowById(db, prev.entry_id);
      if (!row) throw errors.conflict("entry_deleted", "Điều này đã được xóa");
      return { entry: toInput(row), replayed: true };
    }
    rate(p.sessionId);
    if (f.kind === "reflection" && get(db, "SELECT 1 AS x FROM journal_entries WHERE child_id = ? AND kind = 'reflection' AND substr(happened_on, 1, 7) = ?", childId, f.happened_on.slice(0, 7)))
      throw errors.conflict("reflection_exists", "Tháng này con đã nhìn lại rồi");
    const id = "jrn_" + randomUUID(), t = now();
    run(db, "INSERT INTO journal_entries (id, family_id, child_id, author, kind, aspect, topic, mood, text, ans_happy, ans_hard, ans_try, marker, visibility, happened_on, created_at, updated_at, child_unread) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      id, p.familyId, childId, p.role, f.kind, f.aspect, f.topic, f.mood, f.text, f.ans_happy, f.ans_hard, f.ans_try, f.marker, f.visibility, f.happened_on, t, t,
      p.role === "parent" && f.visibility === "shared" ? 1 : 0); // thư mới cho con
    run(db, "INSERT INTO journal_idempotency (family_id, key, child_id, request_hash, entry_id, created_at) VALUES (?, ?, ?, ?, ?, ?)", p.familyId, k, childId, hash, id, t);
    return { entry: toInput(rowById(db, id)!), replayed: false };
  });
}

export function createParentEntry(db: Db, p: Principal, childId: string, key: unknown, body: Record<string, unknown>) {
  parentOnly(p);
  assertChildInFamily(db, p.familyId, childId);
  return insert(db, p, childId, key, parentFields(body), body.happened_on);
}

export function createChildEntry(db: Db, p: Principal, key: unknown, body: Record<string, unknown>) {
  const childId = childOnly(p);
  const f = childFields(body);
  const out = insert(db, p, childId, key, f, null);
  return { ...out, safety: hasDangerWords(`${f.text} ${f.ans_happy} ${f.ans_hard} ${f.ans_try}`) };
}

/** Bé chỉ thấy điều mình chia sẻ và ghi chú ba mẹ chọn "Con cùng xem". Mục chưa mở luôn có mặt dù đã cũ. */
export function listMine(db: Db, p: Principal): { entries: MineEntry[]; hasNewMail: boolean } {
  const childId = childOnly(p);
  checkAccess(db, p, { purpose: "growth_journal" }, "before_return");
  const mine = "family_id = ? AND child_id = ? AND (author = 'child' OR visibility = 'shared')";
  const rows = all<Row>(db, `SELECT * FROM journal_entries WHERE ${mine} AND (child_unread = 1 OR id IN (SELECT id FROM journal_entries WHERE ${mine} ORDER BY happened_on DESC, created_at DESC, rowid DESC LIMIT ${MINE_LIMIT})) ORDER BY happened_on DESC, created_at DESC, rowid DESC`,
    p.familyId, childId, p.familyId, childId);
  return { entries: rows.map((r) => ({ ...toInput(r), unread: r.child_unread === 1 })), hasNewMail: rows.some((r) => r.child_unread === 1) };
}

/** Con mở hộp thư: hết "mới". Không ghi sự kiện, không đổi gì mà ba mẹ đọc được. */
export function markSeen(db: Db, p: Principal): { seen: true } {
  const childId = childOnly(p);
  return tx(db, () => {
    gate(db, p, childId);
    run(db, "UPDATE journal_entries SET child_unread = 0 WHERE family_id = ? AND child_id = ? AND child_unread = 1", p.familyId, childId);
    return { seen: true as const };
  });
}

/** Ba mẹ đáp lại điều con kể bằng lời có sẵn; null để bỏ. Đáp giống lời đang có thì không đổi gì. */
export function setReply(db: Db, p: Principal, id: string, reply: unknown): { entry: EntryInput } {
  parentOnly(p);
  if (reply !== null && !isParentReply(reply)) throw errors.unprocessable("invalid_field", "Lời đáp không hợp lệ");
  return tx(db, () => {
    const cur = loadEntry(db, p, id);
    gate(db, p, cur.child_id);
    if (cur.author !== "child") throw errors.forbidden("forbidden", "Chỉ đáp được điều con kể");
    rate(p.sessionId);
    if (cur.parent_reply !== reply) run(db, "UPDATE journal_entries SET parent_reply = ?, child_unread = ?, updated_at = ? WHERE id = ?", reply, reply === null ? 0 : 1, now(), id);
    return { entry: toInput(rowById(db, id)!) };
  });
}

function loadEntry(db: Db, p: Principal, id: string): Row {
  const r = rowById(db, id);
  // Bé: chỉ mục của chính mình; mục khác coi như không có.
  if (!r || r.family_id !== p.familyId || (p.role === "child" && (r.child_id !== p.childId || r.author !== "child"))) throw errors.notFound("Không tìm thấy điều này");
  return r;
}

export function updateEntry(db: Db, p: Principal, id: string, body: Record<string, unknown>) {
  parentOnly(p);
  return tx(db, () => {
    const cur = loadEntry(db, p, id);
    gate(db, p, cur.child_id);
    if (cur.author !== "parent") throw errors.forbidden("forbidden", "Không sửa được lời của con");
    rate(p.sessionId);
    const f = parentFields(body, cur);
    const unread = f.visibility !== "shared" ? 0 : cur.visibility !== "shared" ? 1 : cur.child_unread;
    run(db, "UPDATE journal_entries SET aspect = ?, topic = ?, text = ?, marker = ?, visibility = ?, happened_on = ?, updated_at = ?, child_unread = ? WHERE id = ?", f.aspect, f.topic, f.text, f.marker, f.visibility, f.happened_on, now(), unread, id);
    return { entry: toInput(rowById(db, id)!) };
  });
}

export function deleteEntry(db: Db, p: Principal, id: string): { deleted: true } {
  return tx(db, () => {
    const cur = loadEntry(db, p, id);
    gate(db, p, cur.child_id);
    run(db, "DELETE FROM journal_entries WHERE id = ?", id);
    return { deleted: true as const };
  });
}

/** Bé bấm hoặc bỏ tim cho việc đã làm xong. Không đổi trạng thái hay phiên bản việc. */
export function setLiked(db: Db, p: Principal, taskId: string, liked: unknown): { liked: boolean } {
  const childId = childOnly(p);
  if (typeof liked !== "boolean") throw errors.badRequest("invalid_field", "liked phải là true hoặc false");
  return tx(db, () => {
    gate(db, p, childId);
    const t = get<{ status: string }>(db, "SELECT status FROM tasks WHERE id = ? AND family_id = ? AND child_id = ? AND status <> 'draft'", taskId, p.familyId, childId);
    if (!t) throw errors.notFound("Không tìm thấy việc");
    if (t.status !== "child_reported_done" && t.status !== "parent_confirmed") throw errors.conflict("invalid_transition", "Chỉ bấm thích khi việc đã xong");
    rate(p.sessionId);
    if (liked) run(db, "UPDATE tasks SET liked_at = COALESCE(liked_at, ?) WHERE id = ?", now(), taskId);
    else run(db, "UPDATE tasks SET liked_at = NULL WHERE id = ?", taskId);
    return { liked };
  });
}

// ---------- đọc cho ba mẹ ----------

const vnStart = (d: string) => Date.parse(d + "T00:00:00Z") - 7 * 3600_000;

/** Việc đã xong: ngày là ngày con báo xong (giờ VN). */
function taskInputs(db: Db, familyId: string, childId: string, from: string, to: string, journal: boolean): TaskInput[] {
  const rows = all<{ id: string; title: string; kind: "hoc" | "cap"; category: TaskInput["category"]; subject: string | null; liked_at: number | null; at: number }>(db,
    `SELECT t.id, t.title, t.kind, t.category, t.subject, t.liked_at, MAX(e.at) AS at FROM tasks t JOIN task_events e ON e.task_id = t.id AND e.type = 'child_report_done'
     WHERE t.family_id = ? AND t.child_id = ? AND t.status IN ('child_reported_done','parent_confirmed') AND e.at >= ? AND e.at < ?
     GROUP BY t.id ORDER BY at LIMIT 2000`, familyId, childId, vnStart(from), vnStart(addDays(to, 1)));
  return rows.map((r) => ({ id: r.id, title: r.title, kind: r.kind, category: r.category, subject: r.subject, liked: journal && r.liked_at !== null, date: familyDate(r.at), time: hhmm(r.at) }));
}

/** Kết quả một bước Hỏi bài: tự làm = đúng ngay lần đầu không gợi ý; không đoán khi thiếu dữ liệu. */
function outcomeOf(h: Pick<ProfileHistory, "first_try" | "after_help" | "support_level">): Support {
  if (h.first_try === "correct" && h.support_level === "none") return "independent";
  if (h.after_help === "correct" || h.first_try === "correct") return "supported";
  if (h.first_try === "incorrect" || h.after_help === "incorrect") return "not_yet";
  return "unknown";
}
const OPS = ["ADD", "SUB", "MUL", "DIV"] as const;
const SUPPORT_ORDER: Support[] = ["independent", "unknown", "supported", "not_yet"];
/** Bài Toán trong phạm vi quyền learning_profile, gộp theo bài trong ngày; lấy mức cần giúp nhiều nhất. */
function lessonInputs(db: Db, familyId: string, childId: string, from: string, to: string): LessonInput[] {
  if (!granted(db, childId, "learning_profile")) return [];
  const rows = all<{ id: string; indicator: string; initial_outcome: string; post_outcome: string | null; support_level: string; local_day: string; item_key: string | null; observed_at: number }>(db,
    `SELECT id, indicator, initial_outcome, post_outcome, support_level, local_day, item_key, observed_at FROM evidence_in_scope
     WHERE family_id = ? AND child_id = ? AND is_current = 1 AND local_day >= ? AND local_day <= ? ORDER BY observed_at LIMIT 2000`, familyId, childId, from, to);
  const by = new Map<string, LessonInput>();
  for (const r of rows) {
    const op = OPS.find((o) => r.indicator.includes(o));
    if (!op) continue;
    const support = outcomeOf({ first_try: r.initial_outcome, after_help: r.post_outcome ?? "", support_level: r.support_level });
    const k = `${r.local_day}|${r.item_key ?? r.id}`;
    const cur = by.get(k);
    if (!cur) by.set(k, { id: r.id, date: r.local_day, time: hhmm(r.observed_at), op, support });
    else if (SUPPORT_ORDER.indexOf(support) > SUPPORT_ORDER.indexOf(cur.support)) cur.support = support;
  }
  return [...by.values()];
}

function eventsBetween(db: Db, p: Principal, childId: string, from: string, to: string): { journal: boolean; learning: boolean; events: JourneyEvent[] } {
  parentOnly(p);
  assertChildInFamily(db, p.familyId, childId);
  const journal = granted(db, childId, "growth_journal");
  const entries = journal
    ? all<Row>(db, "SELECT * FROM journal_entries WHERE family_id = ? AND child_id = ? AND happened_on >= ? AND happened_on <= ? ORDER BY happened_on, created_at LIMIT 2000", p.familyId, childId, from, to).map(toInput)
    : [];
  return { journal, learning: granted(db, childId, "learning_profile"), events: buildEvents(entries, taskInputs(db, p.familyId, childId, from, to, journal), lessonInputs(db, p.familyId, childId, from, to)) };
}

export function listRange(db: Db, p: Principal, childId: string, from: unknown, to: unknown) {
  if (!validDate(from) || !validDate(to)) throw errors.badRequest("invalid_date", "from và to phải dạng YYYY-MM-DD");
  if (from > to) throw errors.badRequest("invalid_range", "from phải không sau to");
  if ((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 86_400_000 >= MAX_RANGE) throw errors.badRequest("invalid_range", `Khoảng tối đa ${MAX_RANGE} ngày`);
  return { from, to, ...eventsBetween(db, p, childId, from, to) };
}

export type YearResult = YearView & { journal: boolean; learning: boolean; timeline: JourneyEvent[] };
export const TIMELINE_MAX = 200;
/** Tổng hợp một năm: trạm tháng, cột mốc, cặp Hồi đó/Bây giờ; khi có aspect thì thêm dòng thời gian của mảng đó (có trần). */
export function yearSummary(db: Db, p: Principal, childId: string, year: unknown, aspect: unknown): YearResult {
  const y = Number(year), today = familyDate(now());
  if (!Number.isInteger(y) || y < 2000 || y > Number(today.slice(0, 4))) throw errors.badRequest("invalid_date", "year không hợp lệ");
  if (aspect !== undefined && !isAspect(aspect)) throw errors.badRequest("invalid_field", "aspect không hợp lệ");
  const end = `${y}-12-31` < today ? `${y}-12-31` : today;
  const from = [`${y}-01-01`, addDays(end, -365)].sort()[0];
  const r = eventsBetween(db, p, childId, from, end);
  const timeline = aspect === undefined ? [] : r.events.filter((e) => e.aspect === aspect || (aspect === "so_thich" && e.liked)).sort((a, b) => byTime(b, a)).slice(0, TIMELINE_MAX);
  return { journal: r.journal, learning: r.learning, timeline, ...yearView(r.events, y, today) };
}
