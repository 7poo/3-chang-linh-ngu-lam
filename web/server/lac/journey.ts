// docs/39: máy chủ của "Hành trình". Mọi lần đọc, ghi đều kiểm phiên, đúng nhà/đúng con và đồng ý growth_journal trong CÙNG giao dịch.
// Máy chủ soạn nhãn từ danh mục hoặc kho đã duyệt. KHÔNG lưu câu con nói hay đề con gõ, không gửi gì cho AI, không log nội dung.
import { topicName } from "../../lib/tutor/parent-view.ts";
import { createHash, randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertChildInFamily } from "../auth/service.ts";
import { assertSessionLive, checkAccess } from "../auth/guard.ts";
import { checkKey, validDate } from "../tasks/service.ts";
import { familyDate } from "../summary/service.ts";
import { categoryOf, type TaskCategory } from "../../lib/task-catalog.ts";
import { hasDangerWords } from "../../lib/growth-catalog.ts";
import { guardInput } from "../../lib/companion/guard.ts";
import { screen } from "../../lib/tutor/open.ts";
import type { Lesson } from "../../lib/tutor/contract.ts";
import type { State } from "../../lib/tutor/engine.ts";
import type { GameSpec, Turn } from "../../lib/lac/contract.ts";
import { knownFacts, KNOWLEDGE } from "../../lib/lac/knowledge.ts";
import { KHO } from "../../lib/lac/vi-sao-kho.ts";
import { SAMPLES } from "../../lib/xuong/samples.ts";
import { cleanSpec } from "../../lib/xuong/spec.ts";
import { goalOf } from "../../lib/xuong/engine.ts";
import { has, isPlain } from "../../lib/lac/words.ts";
import { feelingTurn, isolatedTurn, serious } from "./care.ts";
import {
  addDays, aloneWin, BRAIN_SKILL, daysBetween, dayViewOf, FIELD_NAME, helloOf, isBrain, journeyViewOf, lessonSkill, nextFor, numberLevel, SELF_CARE, skillInfo,
  type Act, type ActKind, type BrainType, type DayView, type FieldId, type Hello, type JourneyView, type Mood, type Next, type ParentReply,
} from "../../lib/lac/journey.ts";

export const MAX_RANGE = 366;
export const DEFAULT_RANGE = 30;
export const WRITE_LIMIT = 60;
export const WRITE_WINDOW_MS = 10 * 60_000;
/** Trần số dòng tự ghi của một bé trong một ngày. */
export const DAY_CAP = 300;
const writes = new Map<string, number[]>();
export const resetJourneyRate = () => writes.clear();
function rate(key: string): void {
  const t = now();
  const list = (writes.get(key) ?? []).filter((x) => x > t - WRITE_WINDOW_MS);
  if (list.length >= WRITE_LIMIT) throw new HttpError(429, "rate_limited", "Gửi nhiều quá rồi, đợi một lát nhé");
  list.push(t);
  writes.set(key, list);
}

const granted = (db: Db, childId: string) => get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = 'growth_journal'", childId)?.granted === 1;

// ---------- ghi ----------

type NewAct = { kind: "hoi" | "bai" | "tro" | "van" | "de"; errors?: number | null; skill?: string | null; field?: string | null; label: string; ok?: boolean | null; alone?: boolean | null; level?: number | null; ref?: string | null; variant?: string | null };

function childOf(p: Principal): string {
  if (p.role !== "child" || !p.childId) throw errors.forbidden("forbidden_role", "Chỉ phiên của con");
  return p.childId;
}
/** Phải gọi TRONG giao dịch. */
function gate(db: Db, p: Principal): string {
  const childId = childOf(p);
  checkAccess(db, p, { purpose: "growth_journal" }, "before_write");
  return childId;
}

function insert(db: Db, p: Principal, childId: string, dedupe: string, a: NewAct): boolean {
  const t = now(), day = familyDate(t);
  if (get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM lac_activity WHERE child_id = ? AND day = ?", childId, day)!.n >= DAY_CAP) return false;
  const bit = (v: boolean | null | undefined) => (v === null || v === undefined ? null : v ? 1 : 0);
  return run(db, "INSERT OR IGNORE INTO lac_activity (id, family_id, child_id, kind, skill, field, label, ok, alone, level, ref, variant, errors, dedupe, day, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    "act_" + randomUUID(), p.familyId, childId, a.kind, a.skill ?? null, a.field ?? null, [...a.label].slice(0, 120).join(""), bit(a.ok), bit(a.alone), a.level ?? null, a.ref ?? null, a.variant ?? null, a.errors ?? null, dedupe, day, t).changes === 1;
}

/** Ghi tự động: chưa đồng ý thì thôi, hỏng cũng không được làm hỏng việc con đang làm. */
function quietly(p: Principal, fn: () => void): void {
  if (p.role !== "child" || !p.purposes.includes("growth_journal")) return;
  try { fn(); } catch (e) {
    if (!(e instanceof HttpError)) console.error("[lac] chưa ghi được hành trình:", e instanceof Error ? e.name : "unknown");
  }
}

// ----- hỏi -----

/** Chuyện riêng, chuyện người thân, chuyện nặng: nghi ngờ thì không ghi (thà thiếu còn hơn lộ). */
const PRIVATE = [
  "mẹ", "bố", "ba mẹ", "ba con", "ba mình", "ba tớ", "ba em", "nhà con", "nhà mình", "nhà tớ", "nhà em", "bạn con", "bạn mình", "bạn tớ", "bạn em", "bạn ấy", "bạn thân", "bạn trai", "bạn gái",
  "cô giáo", "thầy", "anh con", "chị con", "em con", "ông con", "bà con", "ly hôn", "ly dị", "đánh con", "đánh mình", "bị đánh", "bị mắng", "bị la", "ghét", "chết", "giết", "tự tử",
  "buồn", "khóc", "giận", "chán", "sợ", "lo lắng", "ác mộng", "xấu hổ", "cô đơn", "yêu", "thích bạn", "hôn", "sờ", "mang thai", "em bé từ đâu", "sinh ra em bé", "dậy thì", "béo", "mập", "xấu xí", "ngu",
];
const ASKING = ["vì sao", "tại sao", "do đâu", "nhờ đâu", "từ đâu", "thế nào", "ra sao", "là gì", "là ai", "ở đâu", "để làm gì", "làm sao", "như thế nào", "bao nhiêu", "nghĩa là gì", "phải không"];
const KEYWORDS: [FieldId, string[]][] = [
  ["con_vat", ["con mèo", "con chó", "con cá", "con voi", "con hổ", "khủng long", "con kiến", "con ong", "con chim", "cá voi", "con rắn", "con ếch", "con bướm", "động vật", "con vật"]],
  ["cay_coi", ["cái cây", "cây xanh", "lá cây", "bông hoa", "quang hợp", "hạt giống", "thực vật"]],
  ["troi_dat", ["mặt trời", "mặt trăng", "trái đất", "ngôi sao", "hành tinh", "vũ trụ", "trời mưa", "đám mây", "sấm", "tia chớp", "núi lửa", "động đất", "cầu vồng"]],
  ["co_the", ["cơ thể", "trái tim", "bộ não", "hàm răng", "bộ xương", "tiêu hóa", "lá phổi"]],
  ["do_vat", ["máy bay", "tàu vũ trụ", "ô tô", "tủ lạnh", "nam châm", "bóng đèn", "rô bốt", "robot", "máy tính"]],
  ["su_dia", ["lịch sử", "vị vua", "địa lí", "địa lý", "thủ đô", "bản đồ", "đất nước nào"]],
  ["tieng_viet", ["tiếng việt", "danh từ", "động từ", "tính từ", "chính tả", "từ đồng nghĩa", "từ trái nghĩa", "tập làm văn"]],
  ["tieng_anh", ["tiếng anh"]],
  ["toan", ["phép nhân", "phép chia", "phép cộng", "phép trừ", "phân số", "chu vi", "diện tích"]],
];
/** Tên lĩnh vực cho từng mục của kho chép từ bài soạn sẵn. */
const KNOWN_TITLE: Record<string, [FieldId, string]> = {
  "troi-xanh": ["troi_dat", "Vì sao trời xanh?"], "cau-vong": ["troi_dat", "Vì sao có cầu vồng?"], "meo-ru-ru": ["con_vat", "Vì sao mèo kêu rừ rừ?"], ngap: ["co_the", "Vì sao mình ngáp?"],
  "bien-man": ["troi_dat", "Vì sao biển mặn?"], "trang-theo-xe": ["troi_dat", "Vì sao trăng đi theo mình?"], "bang-noi": ["do_vat", "Vì sao nước đá nổi?"], "tieng-vang": ["do_vat", "Tiếng vang từ đâu ra?"],
  "la-doi-mau": ["cay_coi", "Vì sao lá đổi màu?"], "ngon-tay-nhan": ["co_the", "Vì sao ngâm nước tay nhăn?"], "kien-hang": ["con_vat", "Vì sao kiến đi thành hàng?"], "phai-ngu": ["co_the", "Vì sao phải ngủ?"],
  "khung-long-mau": ["con_vat", "Khủng long màu gì?"], "bong-bong-tron": ["do_vat", "Vì sao bong bóng tròn?"], "nam-cham-hut": ["do_vat", "Nam châm hút thế nào?"], "vi-sao-mua": ["troi_dat", "Mưa từ đâu ra?"],
  "ngay-dem": ["troi_dat", "Vì sao có ngày và đêm?"], "bon-mua": ["troi_dat", "Vì sao có bốn mùa?"], "quang-hop": ["cay_coi", "Cây lớn lên nhờ gì?"], "ba-the-cua-nuoc": ["do_vat", "Nước có mấy thể?"],
  "vong-doi-buom": ["con_vat", "Vòng đời của bướm"], "chuoi-thuc-an": ["con_vat", "Chuỗi thức ăn là gì?"], "tieu-hoa": ["co_the", "Thức ăn đi đâu?"], "tim-va-mau": ["co_the", "Tim làm việc thế nào?"],
  "mach-dien": ["do_vat", "Vì sao bóng đèn sáng?"], "am-thanh": ["do_vat", "Âm thanh từ đâu ra?"],
};
const NHOM_FIELD: Record<string, FieldId> = { "Cơ thể": "co_the", "Con vật": "con_vat", "Cây": "cay_coi", "Trời đất": "troi_dat", "Thức ăn": "thuc_an", "Đồ trong nhà": "do_vat" };
const question = (s: string) => `${s.charAt(0).toLocaleUpperCase("vi")}${s.slice(1)}?`;

export type Asked = { text: string; history: Turn[]; kind: "noi" | "bai" | "ke" | "tro"; maths: boolean; adult: boolean };

/** Lượt này có được coi là một câu hỏi kiến thức để ghi không, và ghi là gì. null = không ghi gì cả. */
export function topicOf(o: Asked): { field: FieldId; label: string } | null {
  const text = o.text.trim();
  if (!text || o.adult || o.kind === "ke" || o.kind === "tro") return null;
  const said = [...o.history.filter((t) => t.who === "con").map((t) => t.text).slice(-2), text];
  if (said.some((t) => guardInput(t) !== "ok" || hasDangerWords(t))) return null;
  if (screen(text) !== "ok" || feelingTurn(text, o.history) || isolatedTurn(text, o.history) || serious(text, o.history)) return null;
  if (PRIVATE.some((w) => has(text, w))) return null;
  const facts = knownFacts(text);
  if (facts) {
    const kho = KHO.find((e) => facts.startsWith(e.dung));
    if (kho) return { field: NHOM_FIELD[kho.nhom] ?? "do_vat", label: question(kho.hoi[0]) };
    const known = KNOWLEDGE.find((e) => e.facts === facts);
    if (known && KNOWN_TITLE[known.id]) return { field: KNOWN_TITLE[known.id][0], label: KNOWN_TITLE[known.id][1] };
  }
  if (o.maths) return { field: "toan", label: FIELD_NAME.toan };
  // Không khớp kho: chỉ lĩnh vực, và chỉ khi là câu hỏi gõ có dấu (không dấu dễ hiểu lầm) trúng đúng một lĩnh vực.
  if (isPlain(text) || !ASKING.some((w) => has(text, w))) return null;
  const fields = KEYWORDS.filter(([, words]) => words.some((w) => has(text, w))).map(([f]) => f);
  return fields.length === 1 ? { field: fields[0], label: FIELD_NAME[fields[0]] } : null;
}

/** Sau khi Lạc trả lời xong. Cùng một điều trong một ngày chỉ ghi một lần. */
export function noteQuestion(db: Db, p: Principal, o: Asked): void {
  quietly(p, () => {
    const found = topicOf(o);
    if (!found) return;
    tx(db, () => {
      const childId = gate(db, p);
      insert(db, p, childId, `hoi:${familyDate(now())}:${found.field}:${found.label}`, { kind: "hoi", field: found.field, label: found.label });
    });
  });
}

/** Dấu vân của một đề hay bàn chơi: chỉ băm số và mã, không băm chữ của con. */
const fingerprint = (...parts: (string | number)[]) => createHash("sha256").update(JSON.stringify(parts)).digest("hex").slice(0, 16);

// ----- bài Lạc giảng -----

/**
 * Sau mỗi câu trả lời. Một bài (một lần mở) là một dòng, cập nhật dần. Kết quả lấy từ máy bài ở máy chủ, không tin trình duyệt.
 * Chỉ xem giải: "đã xem", không tính là làm. Xem lời giải một đề không làm mất tính tự làm ở đề số khác.
 */
export function noteLesson(db: Db, p: Principal, state: State): void {
  quietly(p, () => {
    const lesson: Lesson = state.lesson;
    const asks = lesson.steps.filter((s) => s.ask);
    const results = asks.map((s) => state.results[s.id]);
    const shown = results.some((r) => r?.done === "shown");
    const tried = results.some((r) => r && (r.wrong.length > 0 || r.done === "alone" || r.done === "hinted"));
    if (!shown && !tried) return;
    const finished = results.every((r) => r?.done);
    const ok = !tried ? null : shown ? false : finished ? true : results.some((r) => r?.wrong.length) ? false : null;
    const skill = lessonSkill(lesson.kind, lesson.subject);
    // Tiêu đề do AI đặt có thể lặp lại chữ của con: chỉ giữ tên dạng bài.
    const label = lesson.source === "ai" ? skillInfo(skill)!.name : topicName(lesson.title);
    const ref = !tried ? "chi-xem" : shown ? "xem" : null;
    const given = lesson.nums.flatMap((n) => ("quote" in n ? [n.value] : [])).sort();
    const variant = fingerprint("bai", lesson.kind, ...given), level = numberLevel(given.map((v) => Number(v.replace(",", "."))));
    // "Tự làm": câu cuối do con gõ (không phải chọn sẵn), không xin gợi ý, không xem giải, cả bài sai tối đa một lần.
    const typed = asks[asks.length - 1]?.ask?.kind === "number";
    const unaided = typed && !shown && results.every((r) => r && !r.hinted) && results.reduce((n, r) => n + (r?.wrong.length ?? 0), 0) <= 1;
    const dedupe = `bai:${lesson.kind}:${state.id}`;
    tx(db, () => {
      const childId = gate(db, p);
      // Đề MỚI thì tính như thường dù đã xem cách làm đề khác; đúng đề vừa xem lời giải trong ngày thì không.
      const seen = !!get(db, "SELECT 1 AS x FROM lac_activity WHERE child_id = ? AND day = ? AND kind = 'bai' AND variant = ? AND ref IS NOT NULL AND dedupe <> ?", childId, familyDate(now()), variant, dedupe);
      // null: làm đúng, không xin gợi ý, nhưng câu cuối là chọn sẵn nên không gọi là tự làm - giao diện chỉ ghi "làm đúng".
      const helped = seen || shown || results.some((r) => r?.hinted) || results.reduce((n, r) => n + (r?.wrong.length ?? 0), 0) > 1;
      const alone = ok !== true ? false : helped ? false : unaided ? true : null;
      const changed = run(db, "UPDATE lac_activity SET ok = ?, alone = ?, ref = ?, at = ? WHERE child_id = ? AND dedupe = ?", ok === null ? null : ok ? 1 : 0, alone === null ? null : alone ? 1 : 0, ref, now(), childId, dedupe).changes;
      if (!changed) insert(db, p, childId, dedupe, { kind: "bai", skill, label, ok, alone, ref, variant, level });
    });
  });
}

// ----- trò, đề, ván -----

/** Tên trò do mô hình đặt theo ý của con: có dấu hiệu chuyện riêng hay nặng thì không giữ tên. */
function safeTitle(title: string): string {
  const t = title.trim();
  if (!t || guardInput(t) !== "ok" || hasDangerWords(t) || feelingTurn(t, []) || /\d{6,}/.test(t)) return "Trò mới";
  return t;
}
const PUZZLE_NAME: Record<BrainType, string> = {
  mat_ma: "Đề mật mã", can: "Đề cân tìm món nặng", luat: "Đề chọn đúng luật", tu: "Đề chọn đúng từ", tinh: "Đề cổng số", day: "Đề tìm quy luật", duong: "Đề vẽ đường", suy_luan: "Đề tìm thủ phạm",
};
const RECENT_MS = 10 * 60_000;

/** Một đề chỉ tính một lần, dù cả lần lưu kệ trò và lời gọi POST cùng báo. */
function writePuzzle(db: Db, p: Principal, childId: string, dedupe: string, brain: BrainType, gameId: string | null): "new" | "same" | "full" {
  const same = get<{ id: string; ref: string | null }>(db, "SELECT id, ref FROM lac_activity WHERE child_id = ? AND kind = 'de' AND (ref = ? OR (field = ? AND at > ? AND (ref IS NULL OR ? IS NULL)))", childId, gameId, brain, now() - RECENT_MS, gameId);
  if (same) {
    if (gameId && !same.ref) run(db, "UPDATE lac_activity SET ref = ? WHERE id = ?", gameId, same.id);
    return "same";
  }
  return insert(db, p, childId, dedupe, { kind: "de", skill: "lam.de", field: brain, label: PUZZLE_NAME[brain], ok: true, alone: true, ref: gameId }) ? "new" : "full";
}

/** Gọi khi kệ trò lưu một trò. `fresh`: trò mới hẳn (không phải lưu lại hay sửa trò cũ). Trò mẫu nguyên bản không tính là con dựng. */
export function noteGame(db: Db, p: Principal, game: { id: string; spec: GameSpec; fresh: boolean }): void {
  quietly(p, () => {
    const { id, spec } = game;
    if (!spec.custom && SAMPLES.some((s) => s.spec.title === spec.title)) return;
    tx(db, () => {
      const childId = gate(db, p);
      if (!game.fresh) {
        if (!spec.custom) run(db, "UPDATE lac_activity SET label = ? WHERE child_id = ? AND dedupe = ?", safeTitle(spec.title), childId, `tro:${id}`);
        return;
      }
      if (spec.custom) writePuzzle(db, p, childId, `de:${id}`, spec.brain.t, id);
      else insert(db, p, childId, `tro:${id}`, { kind: "tro", skill: "lam.tro", label: safeTitle(spec.title), ok: true, alone: true, ref: id });
    });
  });
}

const clamp = (v: unknown, lo: number, hi: number, name: string): number => {
  if (typeof v !== "number" || !Number.isFinite(v)) throw errors.badRequest("invalid_field", `Giá trị không hợp lệ: ${name}`);
  return Math.min(hi, Math.max(lo, Math.floor(v)));
};

/** Một câu đố mà xong nhanh hơn chừng này là bất thường: vẫn ghi là làm đúng, không tính tự làm. */
export const MIN_MS_PER_PUZZLE = 3000;
const TICKET_KEEP_MS = 24 * 3600_000;

/** Trò mẫu lấy từ mã; trò đã cất phải thuộc đúng bé này. */
function specOf(db: Db, p: Principal, childId: string, gameId: string | null): { spec: GameSpec; ref: string | null } | null {
  if (!gameId) return null;
  const sample = SAMPLES.find((s) => s.id === gameId);
  if (sample) return { spec: sample.spec, ref: sample.id }; // trò mẫu: giữ mã để mời chơi tiếp đúng bàn
  const row = get<{ id: string; spec: string }>(db, "SELECT id, spec FROM lac_games WHERE id = ? AND family_id = ? AND child_id = ?", gameId, p.familyId, childId);
  const spec = row ? cleanSpec(JSON.parse(row.spec)) : null;
  return row && spec ? { spec, ref: row.id } : null;
}
const gameIdOf = (v: unknown): string | null => (typeof v === "string" && v.length > 0 && v.length <= 80 ? v : null);

/**
 * POST /api/lac/journey/play: con bắt đầu một ván. Máy chủ cấp mã và ghi giờ; loại nghĩ và số câu đố lấy từ trò đã cất hay trò mẫu,
 * trình duyệt chỉ được tin loại nghĩ (để gọi tên) khi không tìm ra trò, và khi đó ván không tính tự làm. Không chấm lại từng nước đi.
 */
export function startTicket(db: Db, p: Principal, body: Record<string, unknown>): { ticket: string } {
  const key = checkKey(body.key);
  const level = clamp(body.level, 1, 5, "level");
  return tx(db, () => {
    const childId = gate(db, p);
    const old = get<{ id: string }>(db, "SELECT id FROM lac_play WHERE child_id = ? AND key = ?", childId, key);
    if (old) return { ticket: old.id };
    rate(`play:${p.sessionId}`);
    const game = specOf(db, p, childId, gameIdOf(body.gameId));
    const brain = game?.spec.brain.t ?? body.brain;
    if (!isBrain(brain)) throw errors.badRequest("invalid_field", "brain không hợp lệ");
    run(db, "DELETE FROM lac_play WHERE child_id = ? AND at < ?", childId, now() - TICKET_KEEP_MS);
    const ticket = "play_" + randomUUID();
    run(db, "INSERT INTO lac_play (id, family_id, child_id, key, game_id, brain, level, puzzles, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      ticket, p.familyId, childId, key, game ? gameIdOf(body.gameId) : null, brain, level, game ? goalOf(game.spec, level) : null, now());
    return { ticket };
  });
}

type Ticket = { id: string; game_id: string | null; brain: BrainType; level: number; puzzles: number | null; at: number };

/** POST /api/lac/journey: hết một ván, hoặc con tự ra đề. Trình duyệt báo nên được kẹp giá trị, giới hạn và chống ghi lặp. */
/** `recorded` false: không ghi vì đã chạm trần trong ngày. */
export function recordFromClient(db: Db, p: Principal, body: Record<string, unknown>): { recorded: boolean; replayed: boolean } {
  const kind = body.kind;
  if (kind === "bai") throw errors.unprocessable("server_recorded", "Bài Lạc giảng do máy chủ tự ghi");
  if (kind !== "van" && kind !== "de") throw errors.badRequest("invalid_field", "kind không hợp lệ");
  const key = checkKey(body.key);
  if (!isBrain(body.brain)) throw errors.badRequest("invalid_field", "brain không hợp lệ");
  const claimed: BrainType = body.brain;
  const level = kind === "van" ? clamp(body.level, 1, 5, "level") : null;
  const fails = kind === "van" && body.errors !== undefined ? clamp(body.errors, 0, 999, "errors") : null;
  if (kind === "van" && typeof body.won !== "boolean") throw errors.badRequest("invalid_field", "won phải là true hoặc false");
  const gameId = gameIdOf(body.gameId);
  // Ván đã xong bao lâu trước khi gửi tới đây (gửi lại khi mất mạng thì khác 0).
  const ago = body.ago === undefined ? 0 : clamp(body.ago, 0, Number.MAX_SAFE_INTEGER, "ago");
  return tx(db, () => {
    const childId = gate(db, p);
    // Ván xong TRƯỚC lần bật quyền gần nhất thuộc về quãng ba mẹ đã xóa hay không cho ghi: không nhận lại.
    const since = get<{ updated_at: number }>(db, "SELECT updated_at FROM consents WHERE child_id = ? AND purpose = 'growth_journal'", childId)!.updated_at;
    if (now() - ago < since) throw errors.conflict("stale_consent", "Kết quả này có trước lần bật ghi hành trình gần nhất");
    const ticket = kind === "van" && typeof body.ticket === "string"
      ? get<Ticket>(db, "SELECT id, game_id, brain, level, puzzles, at FROM lac_play WHERE id = ? AND child_id = ?", body.ticket.slice(0, 80), childId) : undefined;
    // Có mã ván thì một mã chỉ ghi một lần, dù gửi lại với khóa khác.
    const dedupe = ticket ? `p:${ticket.id}` : `c:${key}`;
    if (get(db, "SELECT 1 AS x FROM lac_activity WHERE child_id = ? AND dedupe = ?", childId, dedupe)) return { recorded: true, replayed: true };
    rate(p.sessionId);
    if (kind === "de") {
      const own = specOf(db, p, childId, gameId);
      const wrote = writePuzzle(db, p, childId, dedupe, own?.spec.brain.t ?? claimed, own?.ref ?? null);
      return { recorded: wrote !== "full", replayed: wrote === "same" };
    }
    // Trò cất sau lúc ván bắt đầu thì nhận mã gửi kèm, miễn cùng loại nghĩ với mã ván.
    const found = specOf(db, p, childId, ticket?.game_id ?? gameId);
    const game = found && (!ticket || found.spec.brain.t === ticket.brain) ? found : null;
    const brain = ticket?.brain ?? game?.spec.brain.t ?? claimed;
    const atLevel = ticket?.level ?? level!;
    const skill = BRAIN_SKILL[brain], won = body.won === true;
    const title = game ? safeTitle(game.spec.title) : "";
    // Đề tự ra chỉ có một bàn, và con đã biết lời giải: không tính là tự làm.
    const own = !!game?.spec.custom;
    const seed = typeof body.seed === "number" && Number.isSafeInteger(body.seed) ? body.seed : null;
    const id = ticket?.game_id ?? gameId ?? "";
    const variant = own ? fingerprint("van", id) : seed === null ? null : fingerprint("van", brain, game ? id : "", seed);
    const puzzles = ticket?.puzzles ?? (ticket && game ? goalOf(game.spec, atLevel) : null);
    const rushed = !ticket || puzzles === null || now() - ticket.at < puzzles * MIN_MS_PER_PUZZLE;
    const alone = won && !own && !rushed && variant !== null && aloneWin(puzzles, fails, body.hint === true);
    const saved = insert(db, p, childId, dedupe, { kind: "van", skill, label: title || skillInfo(skill)!.name, ok: won, alone, level: atLevel, ref: game?.ref ?? null, variant, errors: fails });
    return { recorded: saved, replayed: false };
  });
}

// ---------- đọc ----------

type ActRow = { id: string; kind: ActKind; skill: string | null; field: string | null; label: string; ok: number | null; alone: number | null; level: number | null; ref: string | null; variant: string | null; day: string; at: number };
type EntryRow = { id: string; author: "parent" | "child"; kind: "moment" | "mood" | "reflection"; mood: Mood | null; text: string; ans_happy: string; ans_hard: string; ans_try: string; happened_on: string; created_at: number; parent_reply: ParentReply | null };

function ownActs(db: Db, familyId: string, childId: string, to: string): Act[] {
  return all<ActRow>(db, "SELECT id, kind, skill, field, label, ok, alone, level, ref, variant, day, at FROM lac_activity WHERE family_id = ? AND child_id = ? AND day <= ? ORDER BY at DESC, rowid DESC LIMIT 5000", familyId, childId, to)
    .map((r) => {
      const isGame = r.kind === "tro" || r.kind === "van" || r.kind === "de";
      return {
        id: r.id, kind: r.kind, at: r.at, day: r.day, label: r.kind === "bai" ? topicName(r.label) : r.label, by: "app" as const,
        ...(r.skill && r.ref !== "chi-xem" ? { skill: r.skill } : {}), ...(r.field && r.kind === "hoi" ? { field: r.field } : {}),
        ...(r.ok !== null ? { ok: r.ok === 1 } : {}), ...(r.alone !== null ? { alone: r.alone === 1 } : {}),
        ...(r.level !== null ? { level: r.level } : {}), ...(r.variant ? { variant: r.variant } : {}), ...(isGame && r.ref ? { ref: r.ref } : {}),
      };
    })
    .reverse(); // lấy 5000 dòng mới nhất, trả theo thứ tự đã ghi
}

/** Tâm trạng, lời kể, ghi chú. Con chỉ thấy của mình và ghi chú ba mẹ cho xem. */
function journalActs(db: Db, familyId: string, childId: string, to: string, forChild: boolean): Act[] {
  return all<EntryRow>(db, `SELECT id, author, kind, mood, text, ans_happy, ans_hard, ans_try, happened_on, created_at, parent_reply FROM journal_entries
     WHERE family_id = ? AND child_id = ? AND happened_on <= ?${forChild ? " AND (author = 'child' OR visibility = 'shared')" : ""} ORDER BY happened_on DESC, created_at DESC, rowid DESC LIMIT 2000`, familyId, childId, to)
    .map((r) => {
      const kind: ActKind = r.author === "parent" ? "ghi" : r.kind === "mood" ? "tam_trang" : "ke";
      const text = r.kind === "reflection" ? [r.ans_happy, r.ans_hard, r.ans_try].filter(Boolean).join(" ") : r.text;
      return {
        id: r.id, kind, day: r.happened_on,
        at: familyDate(r.created_at) === r.happened_on ? r.created_at : Date.parse(r.happened_on + "T05:00:00Z"),
        label: kind === "ghi" ? "Ba mẹ ghi lại" : kind === "tam_trang" ? "Tâm trạng" : "Con kể một điều",
        by: r.author === "parent" ? ("ba_me" as const) : ("con" as const),
        ...(r.mood ? { mood: r.mood } : {}), ...(text ? { text } : {}), ...(r.parent_reply ? { reply: r.parent_reply } : {}),
      };
    });
}

/** Việc nhà từ `tasks`: con báo đã làm khác ba mẹ đã xác nhận; chỉ cái sau mới lên cây Tự lập. */
function taskActs(db: Db, familyId: string, childId: string, to: string): Act[] {
  return all<{ id: string; title: string; kind: "hoc" | "cap"; category: TaskCategory | null; status: string; origin: string; at: number }>(db,
    `SELECT t.id, t.title, t.kind, t.category, t.status, t.origin, MAX(e.at) AS at FROM tasks t JOIN task_events e ON e.task_id = t.id AND e.type = 'child_report_done'
     WHERE t.family_id = ? AND t.child_id = ? AND t.status IN ('child_reported_done','parent_confirmed') GROUP BY t.id ORDER BY at DESC LIMIT 2000`, familyId, childId)
    .filter((r) => familyDate(r.at) <= to)
    .map((r) => {
      const confirmed = r.status === "parent_confirmed", cat = categoryOf(r);
      // Việc học mà loại là "khác" vẫn vẽ là việc học.
      const art: TaskCategory = cat === "khac" && r.kind === "hoc" ? "hoc" : cat;
      return {
        id: `viec_${r.id}`, kind: "viec" as const, at: r.at, day: familyDate(r.at), label: r.title, by: "con" as const, ref: r.id, cat: art,
        ...(confirmed && SELF_CARE.includes(cat) ? { skill: `tu_lap.${cat}` } : {}),
        ...(confirmed ? { ok: true, alone: true } : {}), ...(r.origin === "child" ? { mine: true } : {}),
      };
    });
}

/** Trò đã bị xóa hay đẩy khỏi kệ thì không còn mã để mời mở lại. */
function onShelf(db: Db, familyId: string, childId: string, acts: Act[]): Act[] {
  const kept = new Set(all<{ id: string }>(db, "SELECT id FROM lac_games WHERE family_id = ? AND child_id = ?", familyId, childId).map((g) => g.id));
  for (const s of SAMPLES) kept.add(s.id);
  return acts.map((a) => (a.kind !== "viec" && a.ref && !kept.has(a.ref) ? { ...a, ref: undefined } : a));
}
const actsOf = (db: Db, familyId: string, childId: string, to: string, forChild: boolean): Act[] =>
  onShelf(db, familyId, childId, [...ownActs(db, familyId, childId, to), ...journalActs(db, familyId, childId, to, forChild), ...taskActs(db, familyId, childId, to)].sort((a, b) => a.at - b.at));

/**
 * Kiểm quyền đọc rồi chạy `fn` trong cùng giao dịch. Con chỉ đọc được của mình; ba mẹ chỉ con trong nhà mình.
 * `on` = false khi chưa bật quyền: không trả bất cứ điều gì đã ghi.
 */
function reading<T>(db: Db, p: Principal, child: string | null, fn: (childId: string, on: boolean) => T): T {
  return tx(db, () => {
    assertSessionLive(db, p);
    let childId: string;
    if (p.role === "child") {
      childId = childOf(p);
      if (child && child !== childId) throw errors.notFound("Không tìm thấy hồ sơ trẻ");
    } else {
      if (!child) throw errors.badRequest("invalid_field", "Thiếu: child");
      childId = child;
    }
    assertChildInFamily(db, p.familyId, childId);
    const on = granted(db, childId) && (p.role === "parent" || p.purposes.includes("growth_journal"));
    if (on && p.role === "child") checkAccess(db, p, { purpose: "growth_journal" }, "before_return");
    return fn(childId, on);
  });
}

const day = (v: string | null, fallback: string): string => {
  if (v === null || v === "") return fallback;
  if (!validDate(v)) throw errors.badRequest("invalid_date", "Ngày phải dạng YYYY-MM-DD");
  return v;
};

export function readJourney(db: Db, p: Principal, child: string | null, fromRaw: string | null, toRaw: string | null): JourneyView {
  const to = day(toRaw, familyDate(now()));
  const from = day(fromRaw, addDays(to, -(DEFAULT_RANGE - 1)));
  if (from > to) throw errors.badRequest("invalid_range", "from phải không sau to");
  if (daysBetween(from, to) >= MAX_RANGE) throw errors.badRequest("invalid_range", `Khoảng tối đa ${MAX_RANGE} ngày`);
  return reading(db, p, child, (childId, on) => journeyViewOf(on ? actsOf(db, p.familyId, childId, to, p.role === "child") : [], from, to, on, to === familyDate(now()) ? now() : undefined));
}

export function readDay(db: Db, p: Principal, child: string | null, dayRaw: string | null): DayView {
  const d = day(dayRaw, familyDate(now()));
  return reading(db, p, child, (childId, on) => {
    const view = dayViewOf(on ? actsOf(db, p.familyId, childId, d, p.role === "child") : [], d);
    const guidance = get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = 'guidance'", childId)?.granted === 1;
    if (on && guidance && (p.role === "parent" || p.purposes.includes("guidance"))) {
      view.studySeconds = get<{ total: number }>(db, "SELECT COALESCE(SUM(seconds), 0) AS total FROM lac_study_time WHERE family_id = ? AND child_id = ? AND day = ?", p.familyId, childId, d)!.total;
    }
    return view;
  });
}

/** Mỗi nhịp tối đa 15 giây, cùng khóa chỉ ghi một lần. Đây là ước lượng từ trình duyệt. */
export function recordStudyTime(db: Db, p: Principal, body: Record<string, unknown>): { recorded: boolean } {
  const key = checkKey(body.key);
  const seconds = body.seconds;
  if (typeof seconds !== "number" || !Number.isInteger(seconds) || seconds < 1 || seconds > 15) throw errors.badRequest("invalid_field", "Số giây không hợp lệ");
  const endedAt = body.endedAt;
  if (typeof endedAt !== "number" || !Number.isSafeInteger(endedAt)) throw errors.badRequest("invalid_field", "Thiếu thời điểm kết thúc");
  return tx(db, () => {
    const childId = gate(db, p);
    checkAccess(db, p, { purpose: "guidance" }, "before_write");
    const t = now();
    const since = get<{ t: number }>(db, "SELECT MAX(updated_at) AS t FROM consents WHERE child_id = ? AND purpose IN ('growth_journal', 'guidance')", childId)!.t;
    if (endedAt > t + 5000 || t - endedAt > 30000 || endedAt - seconds * 1000 < since) throw errors.conflict("stale_consent", "Thời gian học đã cũ hoặc trước khi bật quyền");
    const id = `${childId}:${key}`;
    if (get(db, "SELECT 1 AS x FROM lac_study_time WHERE id = ?", id)) return { recorded: true };
    rate(`study:${p.sessionId}`);
    run(db, "INSERT INTO lac_study_time (id, family_id, child_id, day, seconds, at) VALUES (?, ?, ?, ?, ?, ?)", id, p.familyId, childId, familyDate(endedAt), seconds, endedAt);
    return { recorded: true };
  });
}

export function readHello(db: Db, p: Principal): { hello: Hello; next: Next[] } {
  childOf(p);
  return reading(db, p, null, (childId, on) => {
    if (!on) return { hello: null, next: [] };
    const t = now(), today = familyDate(t);
    const acts = onShelf(db, p.familyId, childId, [...ownActs(db, p.familyId, childId, today), ...taskActs(db, p.familyId, childId, today)]);
    return { hello: helloOf(acts, today), next: nextFor(acts, t) };
  });
}
