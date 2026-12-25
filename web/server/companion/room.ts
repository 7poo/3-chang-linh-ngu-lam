// docs/34 mục 5: "Căn phòng của tớ" ở máy chủ. Cùng lối service.ts: chỉ phiên con, quyền companion, dữ liệu gửi lên không tin được.
// Chỉ lưu mã đồ và nét vẽ; tên, hình, ngày của món tra lại từ CSDL mỗi lần. Ba mẹ không có đường nào đọc.
import { randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertSessionLive, checkAccess } from "../auth/guard.ts";
import { familyDate } from "../summary/service.ts";
import { WRITE_LIMIT, WRITE_WINDOW_MS, type Lookup } from "./service.ts";
import { scriptById } from "../../lib/companion/content/all.ts";
import { EMPTY_ROOM, MAX_DRAWINGS, TOYS, type Drawing, type Ref, type RoomBundle, type RoomState, type Thing } from "../../lib/companion/room.ts";
import { byRef, cleanRoom, cleanStrokes, drawingThing, keepKnown, letterThing, parseRef, storyThing, taskThing, toyThing, type RefKind } from "../../lib/companion/room-things.ts";
import type { TaskCategory } from "../../lib/task-catalog.ts";

/** Số việc, số thư gần nhất bày sẵn để chọn; món đã đặt thì tra riêng dù cũ hơn. */
export const LIST_LIMIT = 120;
const writes = new Map<string, number[]>();
export const resetRoomRate = () => writes.clear();
function rate(key: string): void {
  const t = now();
  const list = (writes.get(key) ?? []).filter((x) => x > t - WRITE_WINDOW_MS);
  if (list.length >= WRITE_LIMIT) throw new HttpError(429, "rate_limited", "Gửi nhiều quá rồi, đợi một lát nhé");
  list.push(t);
  writes.set(key, list);
}
const invalid = (message: string) => errors.unprocessable("validation_failed", message);
function childOnly(p: Principal): string {
  if (p.role !== "child" || !p.childId) throw errors.forbidden("forbidden_role", "Chỉ phiên của con");
  return p.childId;
}
function write<T>(db: Db, p: Principal, fn: (childId: string) => T): T {
  const childId = childOnly(p);
  rate(`${p.familyId}|${childId}`);
  return tx(db, () => {
    assertSessionLive(db, p);
    checkAccess(db, p, { purpose: "companion" }, "before_write");
    return fn(childId);
  });
}

type Source = (id?: string) => (Thing | null)[];
/** Nguồn của từng loại món, luôn khóa theo đúng gia đình và đúng bé. `id` để tra một món. */
function sources(db: Db, p: Principal, childId: string, lookup: Lookup): Record<RefKind, Source> {
  // Quyền đọc lại ngay lúc này: phiên có mục đích đó VÀ ba mẹ còn đang bật.
  const live = new Set(all<{ purpose: string }>(db, "SELECT purpose FROM consents WHERE child_id = ? AND granted = 1", childId).map((r) => r.purpose));
  const has = (x: "learning_profile" | "growth_journal") => p.purposes.includes(x) && live.has(x);
  const own = [p.familyId, childId] as const;
  return {
    do: (id) => (id === undefined ? TOYS : [id]).map(toyThing),
    tranh: (id) => drawingsOf(db, p.familyId, childId, id).map(drawingThing),
    viec: (id) => all<{ id: string; title: string; kind: "hoc" | "cap"; category: TaskCategory | null; due_date: string; at: number | null }>(db,
      `SELECT t.id, t.title, t.kind, t.category, t.due_date, MAX(e.at) AS at FROM tasks t LEFT JOIN task_events e ON e.task_id = t.id AND e.type = 'child_report_done'
       WHERE t.family_id = ? AND t.child_id = ? AND t.status IN ('child_reported_done','parent_confirmed')${id === undefined ? "" : " AND t.id = ?"}
       GROUP BY t.id ORDER BY COALESCE(MAX(e.at), 0) DESC, t.due_date DESC LIMIT ${LIST_LIMIT}`, ...own, ...(id === undefined ? [] : [id]))
      .map((t) => taskThing(t, t.at === null ? t.due_date : familyDate(t.at), has("learning_profile"))),
    truyen: (id) => all<{ script: string; updated_at: number }>(db,
      `SELECT script, updated_at FROM companion_runs WHERE family_id = ? AND child_id = ? AND done = 1${id === undefined ? "" : " AND script = ?"} ORDER BY updated_at DESC`, ...own, ...(id === undefined ? [] : [id]))
      .map((r) => { const s = lookup(r.script); return s ? storyThing(s, familyDate(r.updated_at)) : null; }),
    // Như journal listMine: bé chỉ xem được mục ba mẹ chọn "Con cùng xem".
    thu: (id) => !has("growth_journal") ? [] : all<{ id: string; happened_on: string }>(db,
      `SELECT id, happened_on FROM journal_entries WHERE family_id = ? AND child_id = ? AND author = 'parent' AND visibility = 'shared'${id === undefined ? "" : " AND id = ?"}
       ORDER BY happened_on DESC, created_at DESC LIMIT ${LIST_LIMIT}`, ...own, ...(id === undefined ? [] : [id]))
      .map((r) => letterThing(r.id, r.happened_on)),
  };
}

function drawingsOf(db: Db, familyId: string, childId: string, id?: string): Drawing[] {
  return all<{ id: string; strokes: string; created_at: number }>(db,
    `SELECT id, strokes, created_at FROM companion_drawings WHERE family_id = ? AND child_id = ?${id === undefined ? "" : " AND id = ?"} ORDER BY created_at DESC, rowid DESC`,
    familyId, childId, ...(id === undefined ? [] : [id]))
    .map((r) => ({ id: r.id, day: familyDate(r.created_at), strokes: JSON.parse(r.strokes) as Drawing["strokes"] }));
}
const storedRoom = (db: Db, familyId: string, childId: string): RoomState => {
  const row = get<{ state: string }>(db, "SELECT state FROM companion_rooms WHERE family_id = ? AND child_id = ?", familyId, childId);
  return (row && cleanRoom(JSON.parse(row.state))) || EMPTY_ROOM;
};
const found = (src: Record<RefKind, Source>, ref: Ref): Thing | null => {
  const r = parseRef(ref);
  return r ? (src[r.kind](r.id)[0] ?? null) : null;
};

export function getRoom(db: Db, p: Principal, lookup: Lookup = scriptById): RoomBundle {
  const childId = childOnly(p);
  if (!p.purposes.includes("companion")) return { remember: false, room: EMPTY_ROOM, drawings: [], things: {} };
  const src = sources(db, p, childId, lookup);
  const room = storedRoom(db, p.familyId, childId);
  const drawings = drawingsOf(db, p.familyId, childId);
  const things = byRef([...src.do(), ...drawings.map(drawingThing), ...src.viec(), ...src.truyen(), ...src.thu()]);
  for (const ref of Object.values(room.spots)) if (ref && !things[ref]) { const t = found(src, ref); if (t) things[ref] = t; }
  return { remember: true, room: keepKnown(room, things), drawings, things };
}

export function saveRoom(db: Db, p: Principal, o: { room?: unknown }, lookup: Lookup = scriptById): { ok: true } {
  return write(db, p, (childId) => {
    const room = cleanRoom(o.room);
    if (!room) throw invalid("room không hợp lệ");
    const src = sources(db, p, childId, lookup);
    for (const ref of Object.values(room.spots)) if (!found(src, ref!)) throw errors.unprocessable("unknown_item", "Món này không còn trong phòng của con");
    run(db, "INSERT INTO companion_rooms (family_id, child_id, state, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(child_id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at",
      p.familyId, childId, JSON.stringify(room), now());
    return { ok: true };
  });
}

export function addDrawing(db: Db, p: Principal, o: { strokes?: unknown }): { drawing: Drawing } {
  return write(db, p, (childId) => {
    const strokes = cleanStrokes(o.strokes);
    if (!strokes) throw invalid("strokes không hợp lệ");
    const n = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM companion_drawings WHERE family_id = ? AND child_id = ?", p.familyId, childId)!.n;
    if (n >= MAX_DRAWINGS) throw errors.conflict("too_many_drawings", `Giữ được ${MAX_DRAWINGS} tranh thôi. Con bỏ bớt một tranh nhé`);
    const id = "tr_" + randomUUID(), t = now();
    run(db, "INSERT INTO companion_drawings (id, family_id, child_id, strokes, created_at) VALUES (?, ?, ?, ?, ?)", id, p.familyId, childId, JSON.stringify(strokes), t);
    return { drawing: { id, day: familyDate(t), strokes } };
  });
}

export function dropDrawing(db: Db, p: Principal, id: unknown): { ok: true } {
  return write(db, p, (childId) => {
    if (typeof id !== "string" || !id || id.length > 80) throw invalid("id không hợp lệ");
    run(db, "DELETE FROM companion_drawings WHERE family_id = ? AND child_id = ? AND id = ?", p.familyId, childId, id);
    const room = storedRoom(db, p.familyId, childId);
    const spots = Object.fromEntries(Object.entries(room.spots).filter(([, ref]) => ref !== `tranh:${id}`));
    if (Object.keys(spots).length !== Object.keys(room.spots).length) run(db, "UPDATE companion_rooms SET state = ?, updated_at = ? WHERE family_id = ? AND child_id = ?", JSON.stringify({ ...room, spots }), now(), p.familyId, childId);
    return { ok: true };
  });
}
