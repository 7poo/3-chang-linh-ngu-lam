import { randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { now } from "../clock.ts";
import { checkAccess } from "../auth/guard.ts";
import { checkChildPin, PIN_RE } from "../auth/child-account.ts";
import type { Principal } from "../auth/principal.ts";
import { errors, HttpError } from "../http.ts";
import { TEXT_MAX } from "../../lib/growth-catalog.ts";

export const DIARY_RETENTION_MS = 30 * 86_400_000;
export const DIARY_LIMIT = 200;
export const UNLOCK_MS = 5 * 60_000;
export const STROKES_MAX_BYTES = 60 * 1024;
export const DIARY_PROMPTS = ["vui", "buc", "uoc", "la"] as const;
export type DiaryPrompt = (typeof DIARY_PROMPTS)[number];
/** Một nét: màu "#rrggbb", cỡ 1..40, điểm [x0, y0, x1, y1, ...] số nguyên 0..1000 trên khung vẽ. */
export type Stroke = { c: string; w: number; p: number[] };
type Entry = { id: string; text: string; prompt: DiaryPrompt | null; strokes: Stroke[] | null; createdAt: number };

// Mở khóa chỉ nằm trong bộ nhớ, gắn đúng phiên; khởi động lại máy chủ là đóng.
const root = globalThis as typeof globalThis & { __lacDiaryOpen?: Map<string, number> };
const open = root.__lacDiaryOpen ??= new Map<string, number>();

function child(db: Db, p: Principal, stage: "before_write" | "before_return") {
  if (p.role !== "child" || !p.childId) throw errors.forbidden("forbidden_role", "Chỉ con xem được sổ riêng");
  checkAccess(db, p, { purpose: "growth_journal" }, stage);
  return p.childId;
}

export function purgeExpiredDiary(db: Db, at = now()): number {
  return run(db, "DELETE FROM private_diary_entries WHERE expires_at <= ?", at).changes;
}

function assertOpen(p: Principal): void {
  if ((open.get(p.sessionId) ?? 0) <= now()) { open.delete(p.sessionId); throw errors.forbidden("diary_locked", "Con nhập lại mã để xem trang cũ nhé."); }
}

export async function unlockDiary(db: Db, p: Principal, body: Record<string, unknown>): Promise<{ until: number }> {
  const childId = tx(db, () => child(db, p, "before_write"));
  const pin = typeof body.pin === "string" ? body.pin : "";
  if (!PIN_RE.test(pin)) throw errors.badRequest("invalid_field", "Mã gồm 4–6 chữ số");
  await checkChildPin(db, childId, pin);
  tx(db, () => child(db, p, "before_return")); // phiên hay đồng ý đổi trong lúc băm thì không mở
  const t = now();
  for (const [sid, until] of open) if (until <= t) open.delete(sid);
  open.set(p.sessionId, t + UNLOCK_MS);
  return { until: t + UNLOCK_MS };
}

/** Đóng ngay. Không cần đồng ý hay mã: đóng lúc nào cũng được. */
export function lockDiary(p: Principal): void { open.delete(p.sessionId); }

type Row = { id: string; text: string; prompt: DiaryPrompt | null; strokes: string | null; createdAt: number };
export function listPrivateDiary(db: Db, p: Principal): Entry[] {
  return tx(db, () => {
    const childId = child(db, p, "before_return");
    assertOpen(p);
    purgeExpiredDiary(db);
    return all<Row>(db, "SELECT id, text, prompt, strokes, created_at AS createdAt FROM private_diary_entries WHERE family_id = ? AND child_id = ? ORDER BY created_at DESC, rowid DESC LIMIT ?", p.familyId, childId, DIARY_LIMIT)
      .map((r) => ({ ...r, strokes: r.strokes ? (JSON.parse(r.strokes) as Stroke[]) : null }));
  });
}

/** Chỉ giữ đúng ba trường đã kiểm; thừa trường, sai số hay quá 60 KB là từ chối. */
function parseStrokes(v: unknown): Stroke[] | null {
  if (v === undefined || v === null || (Array.isArray(v) && !v.length)) return null;
  const bad = () => errors.badRequest("invalid_field", "Nét vẽ không hợp lệ");
  if (!Array.isArray(v)) throw bad();
  const int = (n: unknown, lo: number, hi: number) => typeof n === "number" && Number.isInteger(n) && n >= lo && n <= hi;
  const strokes = v.map((s): Stroke => {
    const o = s as { c?: unknown; w?: unknown; p?: unknown } | null;
    if (typeof o?.c !== "string" || !/^#[0-9a-f]{6}$/i.test(o.c) || !int(o.w, 1, 40) || !Array.isArray(o.p) || o.p.length < 2 || o.p.length % 2 || !o.p.every((n) => int(n, 0, 1000))) throw bad();
    return { c: o.c, w: o.w as number, p: o.p as number[] };
  });
  if (Buffer.byteLength(JSON.stringify(strokes)) > STROKES_MAX_BYTES) throw new HttpError(413, "payload_too_large", "Tranh nhiều nét quá, con bớt một chút nhé.");
  return strokes;
}

export function createPrivateDiary(db: Db, p: Principal, body: Record<string, unknown>): Entry {
  return tx(db, () => {
    const childId = child(db, p, "before_write");
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const strokes = parseStrokes(body.strokes);
    const prompt = body.prompt === undefined || body.prompt === null ? null : (body.prompt as DiaryPrompt);
    if (prompt !== null && !DIARY_PROMPTS.includes(prompt)) throw errors.badRequest("invalid_field", "Gợi ý không hợp lệ");
    if ((!text && !strokes) || text.length > TEXT_MAX) throw errors.badRequest("invalid_field", "Nội dung không hợp lệ");
    purgeExpiredDiary(db);
    const count = get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM private_diary_entries WHERE family_id = ? AND child_id = ?", p.familyId, childId)!.n;
    if (count >= DIARY_LIMIT) throw errors.conflict("diary_full", "Sổ đã đầy. Con xóa bớt trước nhé.");
    const entry: Entry = { id: randomUUID(), text, prompt, strokes, createdAt: now() };
    run(db, "INSERT INTO private_diary_entries (id, family_id, child_id, text, prompt, strokes, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", entry.id, p.familyId, childId, entry.text, prompt, strokes ? JSON.stringify(strokes) : null, entry.createdAt, entry.createdAt + DIARY_RETENTION_MS);
    return entry;
  });
}

export function deletePrivateDiary(db: Db, p: Principal, id: string): void {
  tx(db, () => {
    const childId = child(db, p, "before_write");
    assertOpen(p);
    purgeExpiredDiary(db);
    if (!run(db, "DELETE FROM private_diary_entries WHERE id = ? AND family_id = ? AND child_id = ?", id, p.familyId, childId).changes) throw errors.notFound("Không tìm thấy");
  });
}
