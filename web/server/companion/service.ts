// docs/33 mục 6: Lạc nhớ gì khi chơi. Hợp đồng ở lib/companion/contract.ts. Chữ của bé không vào log; dữ liệu gửi lên không tin được.
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertSessionLive, checkAccess } from "../auth/guard.ts";
import { familyDate } from "../summary/service.ts";
import { purgeChild } from "./purge.ts";
import { companionAiReady } from "./ai/config.ts";
import { scriptById } from "../../lib/companion/content/all.ts";
import { cleanSlot, restore } from "../../lib/companion/engine.ts";
import { guardInput } from "../../lib/companion/guard.ts";
import { isFollowUp, isMemoryKey, MEMORY_MAX, type FollowUp, type MemoryKey } from "../../lib/companion/memory.ts";
import { EMPTY_COMPANION, isGame, type CompanionView, type GameId, type GameState, type SavedRun } from "../../lib/companion/contract.ts";
import type { RunState, Script } from "../../lib/companion/types.ts";
import { nextDay } from "../../lib/bag.ts";

export type Lookup = (id: string) => Script | undefined;
export const SEEN_MAX = 200;
export const SEEN_LEN = 60;
// Máy chơi lưu sau mỗi lượt nên ngưỡng rộng hơn nhật ký.
export const WRITE_LIMIT = 240;
export const WRITE_WINDOW_MS = 10 * 60_000;
const writes = new Map<string, number[]>();
export const resetCompanionRate = () => writes.clear();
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
/** Nguy hiểm hay riêng tư thì không lưu gì. Không ghi nội dung vào đâu. */
function safe(text: string): void {
  const g = guardInput(text);
  if (g !== "ok") throw errors.unprocessable(g === "danger" ? "danger_text" : "private_text", "Câu này mình không lưu");
}
/** Mọi lệnh ghi: giới hạn tần suất, rồi kiểm lại phiên và đồng ý companion ngay trong giao dịch. */
function write<T>(db: Db, p: Principal, fn: (childId: string) => T): T {
  const childId = childOnly(p);
  rate(`${p.familyId}|${childId}`);
  return tx(db, () => {
    assertSessionLive(db, p);
    checkAccess(db, p, { purpose: "companion" }, "before_write");
    return fn(childId);
  });
}

export function getCompanion(db: Db, p: Principal, lookup: Lookup = scriptById): CompanionView {
  const childId = childOnly(p);
  const ai = p.purposes.includes("companion_ai") && companionAiReady();
  if (!p.purposes.includes("companion")) return { ...EMPTY_COMPANION, ai };
  const where = "WHERE family_id = ? AND child_id = ?";
  const runs: SavedRun[] = [];
  for (const r of all<{ script: string; state: string; updated_at: number }>(db, `SELECT script, state, updated_at FROM companion_runs ${where} ORDER BY updated_at DESC, script`, p.familyId, childId)) {
    const s = lookup(r.script);
    const state = s && restore(s, JSON.parse(r.state)); // kịch bản đã đổi thì bỏ qua, bé bắt đầu lại
    if (state) runs.push({ script: r.script, state, done: state.done, updatedAt: r.updated_at });
  }
  const games: CompanionView["games"] = {};
  for (const r of all<{ game: GameId; state: string }>(db, `SELECT game, state FROM companion_games ${where}`, p.familyId, childId)) games[r.game] = JSON.parse(r.state) as GameState;
  const memory = all<{ key: MemoryKey; value: string }>(db, `SELECT key, value FROM companion_memory ${where} ORDER BY key`, p.familyId, childId).map((r) => ({ key: r.key, value: r.value }));
  const due = get<{ code: string }>(db, `SELECT code FROM companion_follow_up ${where} AND due_on <= ?`, p.familyId, childId, familyDate(now()));
  return { remember: true, ai, runs, games, memory, followUp: due && isFollowUp(due.code) ? (due.code as FollowUp) : null };
}

/** Chỉ giữ cờ và ô mà kịch bản này thật sự đặt, hỏi hoặc dùng: trạng thái giả không chở thêm được chữ lạ. */
function trim(s: Script, st: RunState): RunState {
  const text = JSON.stringify(s.nodes);
  const flags = new Set([...(s.series?.carry ?? []), ...s.nodes.flatMap((n) => [...(n.set ?? []), ...(n.alt?.map((a) => a.if) ?? []), ...(n.choices?.flatMap((c) => [...(c.set ?? []), ...(c.if ? [c.if] : [])]) ?? [])])]);
  const slots = new Set(["ten", ...(s.series?.carry ?? []), ...s.nodes.flatMap((n) => (n.ask ? [n.ask.slot] : []))]);
  return {
    ...st,
    flags: st.flags.filter((f) => flags.has(f)),
    slots: Object.fromEntries(Object.entries(st.slots).filter(([k]) => slots.has(k) || isMemoryKey(k) || text.includes(`{${k}`))),
  };
}

export function saveRun(db: Db, p: Principal, o: { script?: unknown; state?: unknown }, lookup: Lookup = scriptById): { done: boolean } {
  return write(db, p, (childId) => {
    // Truyện AI viết ("ai-...") chưa lưu ở vòng này.
    const s = typeof o.script === "string" && !o.script.startsWith("ai-") ? lookup(o.script) : undefined;
    if (!s) throw invalid("script không hợp lệ");
    if (s.activity === "noi-voi-lac" || s.activity === "tap-noi") throw errors.unprocessable("not_storable", "Hoạt động này Lạc không lưu");
    const raw = (o.state as { slots?: unknown } | null | undefined)?.slots;
    if (typeof raw === "object" && raw !== null) for (const v of Object.values(raw)) if (typeof v === "string") safe(v);
    const restored = restore(s, o.state);
    if (!restored) throw invalid("state không hợp lệ");
    const state = trim(s, restored);
    // Chơi lại một truyện đã xong: cuốn cũ ở lại trên kệ cho tới khi có kết mới.
    run(db, "INSERT INTO companion_runs (family_id, child_id, script, state, done, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(child_id, script) DO UPDATE SET state = excluded.state, done = excluded.done, updated_at = excluded.updated_at WHERE excluded.done >= companion_runs.done",
      p.familyId, childId, s.id, JSON.stringify(state), state.done ? 1 : 0, now());
    return { done: state.done };
  });
}

export function dropRun(db: Db, p: Principal, script: unknown): { ok: true } {
  return write(db, p, (childId) => {
    if (typeof script !== "string" || !script || script.length > 80) throw invalid("script không hợp lệ");
    run(db, "DELETE FROM companion_runs WHERE family_id = ? AND child_id = ? AND script = ?", p.familyId, childId, script);
    return { ok: true };
  });
}

export function saveGame(db: Db, p: Principal, o: { game?: unknown; state?: unknown }): { ok: true } {
  return write(db, p, (childId) => {
    if (!isGame(o.game)) throw invalid("game không hợp lệ");
    const s = o.state as Partial<GameState> | null | undefined;
    const ok = !!s && typeof s === "object" && (s.level === 1 || s.level === 2 || s.level === 3) && Number.isInteger(s.rounds) && s.rounds! >= 0 && s.rounds! <= 1_000_000
      && Array.isArray(s.seen) && s.seen.length <= SEEN_MAX && s.seen.every((x) => typeof x === "string" && x.length > 0 && x.length <= SEEN_LEN);
    if (!ok) throw invalid("state không hợp lệ");
    for (const x of s.seen!) safe(x);
    const state: GameState = { level: s.level!, seen: s.seen!, rounds: s.rounds! };
    run(db, "INSERT INTO companion_games (family_id, child_id, game, state, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(child_id, game) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at",
      p.familyId, childId, o.game, JSON.stringify(state), now());
    return { ok: true };
  });
}

export function setMemory(db: Db, p: Principal, o: { key?: unknown; value?: unknown }): { ok: true } {
  return write(db, p, (childId) => {
    if (!isMemoryKey(o.key)) throw invalid("key không hợp lệ");
    if (o.value === null) {
      run(db, "DELETE FROM companion_memory WHERE family_id = ? AND child_id = ? AND key = ?", p.familyId, childId, o.key);
      return { ok: true };
    }
    if (typeof o.value !== "string") throw invalid("value không hợp lệ");
    safe(o.value);
    const value = cleanSlot(o.value, MEMORY_MAX + 1);
    if (!value || Array.from(value).length > MEMORY_MAX) throw invalid(`value cần 1–${MEMORY_MAX} ký tự`);
    run(db, "INSERT INTO companion_memory (family_id, child_id, key, value, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(child_id, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
      p.familyId, childId, o.key, value, now());
    return { ok: true };
  });
}

export function forgetAll(db: Db, p: Principal): { ok: true } {
  return write(db, p, (childId) => { purgeChild(db, { childId, familyId: p.familyId }); return { ok: true }; });
}

export function setFollowUp(db: Db, p: Principal, o: { code?: unknown }): { ok: true } {
  return write(db, p, (childId) => {
    if (o.code === null) run(db, "DELETE FROM companion_follow_up WHERE family_id = ? AND child_id = ?", p.familyId, childId);
    else {
      if (!isFollowUp(o.code)) throw invalid("code không hợp lệ");
      run(db, "INSERT INTO companion_follow_up (family_id, child_id, code, due_on) VALUES (?, ?, ?, ?) ON CONFLICT(child_id) DO UPDATE SET code = excluded.code, due_on = excluded.due_on",
        p.familyId, childId, o.code, nextDay(familyDate(now())));
    }
    return { ok: true };
  });
}
