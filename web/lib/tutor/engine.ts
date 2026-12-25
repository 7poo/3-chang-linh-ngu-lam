// Máy chạy bài (docs/36 mục 4): thuần, không biết máy chủ. Gợi ý theo bậc; số chấm chính xác, không đọc được thì không tính sai.
import type { AnswerReply, Aside, HelpMode, Id, Lesson, Step } from "./contract.ts";
import { type Q, calc, eq, parseQ, q } from "./num.ts";
import { values } from "./check.ts";
import { boardView, gotText, helpModes, pendingIndex, revealed, sight, view, type State, type StepResult } from "./view.ts";
import { vnNumber } from "../talk.ts";

export { view, pendingIndex, type State };

export const start = (lesson: Lesson, id = "local"): State => ({ id, lesson, results: {} });

const result = (s: State, id: Id): StepResult => s.results[id] ?? { hinted: false, wrong: [] };
const put = (s: State, id: Id, r: StepResult): State => ({ ...s, results: { ...s.results, [id]: r } });

// ---- Đọc câu trả lời là số ------------------------------------------------------------------------------------------------

const MEASURES = ["mm", "cm", "dm", "m", "dam", "hm", "km", "mm2", "cm2", "dm2", "m2", "km2", "ha", "cm3", "dm3", "m3", "g", "kg", "yến", "tạ", "tấn", "ml", "l", "giây", "phút", "giờ", "ngày", "tuần", "km/giờ", "m/phút", "m/giây"];
const flat = (u: string) => u.replace(/²/g, "2").replace(/³/g, "3").replace(/\s+/g, " ").trim();
const NOUNS = /\s+(mét vuông|mét khối|mét|xăng ti mét|đề xi mét|ki lô mét|ki lô gam|phần trăm|bạn|quả|cái|con|quyển|cây|chiếc|người|đồng|viên|bông|tuổi|trang|phút|giờ|ngày|lít|đơn vị)$/u;

function spoken(s: string): Q | null {
  const whole = vnNumber(s);
  if (whole !== null) return q(whole);
  let m = /^(.+) phẩy (.+)$/.exec(s);
  if (m) {
    const a = vnNumber(m[1]), digits = m[2].split(" ").map(vnNumber);
    const tail = digits.length > 1 && digits.every((d) => d !== null && d < 10) ? digits.join("") : String(vnNumber(m[2]) ?? "x");
    return a === null ? null : parseQ(`${a},${tail}`);
  }
  m = /^(.+) phần (.+)$/.exec(s);
  if (m) { const a = vnNumber(m[1]), b = vnNumber(m[2]); return a === null || !b ? null : q(a, b); }
  m = /^(.+) rưỡi$/.exec(s);
  if (m) { const a = vnNumber(m[1]); return a === null ? null : q(a * 2 + 1, 2); }
  return null;
}

/** Các cách đọc hợp lệ; "unit": bé ghi số theo đơn vị đo khác; null: không đọc được. */
export function readNumber(raw: string, unit?: string): Q[] | "unit" | null {
  let s = raw.normalize("NFC").toLocaleLowerCase("vi").replace(/[\u00a0\u202f]/g, " ").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "").replace(/\s+(ạ|nhé|nha)$/, "");
  for (let prev = ""; prev !== s;) { prev = s; s = s.replace(/^(=|dạ|con nghĩ|con|em|là|bằng|đáp số|đáp án|kết quả|được)[\s:]+/u, "").replace(/^=/, "").trim(); }
  if (s.length > 60) return null;
  const want = flat((unit ?? "").toLocaleLowerCase("vi"));
  const tail = /^(.*?\d)\s*([\p{L}%°][^\d]*?[23²³]?)$/u.exec(s);
  if (want && flat(s).endsWith(` ${want}`)) s = flat(s).slice(0, -want.length).trim();
  else if (tail) {
    const got = flat(tail[2]);
    if (got !== want && MEASURES.includes(got) && MEASURES.includes(want) && parseQ(tail[1])) return "unit";
    s = tail[1];
  }
  const out: Q[] = [];
  const direct = parseQ(s);
  if (direct) out.push(direct);
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) { const v = parseQ(s.replace(/\./g, "")); if (v) out.push(v); }
  if (!out.length) {
    const w = spoken(s) ?? spoken(s.replace(NOUNS, ""));
    if (w) out.push(w);
  }
  return out.length ? out : null;
}

// ---- Trả lời --------------------------------------------------------------------------------------------------------------

type Out = { state: State; reply: AnswerReply };
const unread = (state: State, say: string): Out => ({ state, reply: { ok: false, unread: true, say } });

function shown(s: State, st: Step): Out {
  const state = put(s, st.id, { ...result(s, st.id), done: "shown" });
  const see = sight(state), a = st.ask!;
  const what = a.kind === "number" ? `Chỗ này là ${see.show(a.answer, true)}.` : a.kind === "choice" ? `Đáp án là: ${gotText(st, see)}.` : "Con nhìn phần đúng trên hình nha.";
  return { state, reply: { ok: false, shown: true, say: `Mình làm cùng con chỗ này nhé. ${what}`, lesson: view(state) } };
}

export function answer(s: State, stepId: Id, value: string | string[] | null): Out {
  const at = pendingIndex(s), st = s.lesson.steps[at];
  if (!st || st.id !== stepId) return unread(s, "Mình đang chờ con ở bước khác nhé.");
  const a = st.ask!;
  if (value === null) return shown(s, st);
  let right: boolean, key: string, special: string | undefined;
  if (a.kind === "number") {
    const vals = values(s.lesson), unit = s.lesson.nums.find((n) => n.id === a.answer)?.unit;
    const got = typeof value === "string" ? readNumber(value, unit) : null;
    if (got === "unit") return unread(s, `Chỗ này mình tính theo ${unit}. Con đổi rồi ghi lại nhé.`);
    if (!got) return unread(s, "Mình chưa đọc được số con ghi. Con viết bằng chữ số giúp mình nhé.");
    right = got.some((v) => eq(v, vals.get(a.answer)!));
    key = `${got[0].n}/${got[0].d}`;
    const trap = a.traps?.find((t) => { const v = calc(t.calc, (id) => vals.get(id)); return got.some((g) => eq(g, v)); });
    if (trap && !result(s, st.id).wrong.length) special = trap.say;
  } else if (a.kind === "choice") {
    const see = sight(s), said = typeof value === "string" ? value.normalize("NFC").trim().toLocaleLowerCase("vi") : "";
    const o = a.options.find((x) => x.id === value) ?? a.options.find((x) => see.fill(x.label).toLocaleLowerCase("vi") === said);
    if (!o) return unread(s, "Con chọn một trong các ô giúp mình nhé.");
    right = o.id === a.answer;
    key = o.id;
    special = o.say;
  } else {
    const picked = [...new Set(Array.isArray(value) ? value : [value])];
    if (picked.length < a.answer.length || !picked.every((x) => a.targets.includes(x))) return unread(s, `Con chạm đủ ${a.answer.length} chỗ trên hình nhé.`);
    right = picked.length === a.answer.length && picked.every((x) => a.answer.includes(x));
    key = picked.sort().join(",");
  }
  const r = result(s, st.id);
  if (right) {
    const state = put(s, st.id, { ...r, done: r.hinted || r.wrong.length ? "hinted" : "alone" });
    return { state, reply: { ok: true, say: "Đúng rồi!", lesson: view(state) } };
  }
  // Lặp lại đúng câu sai cũ thì chỉ tính một lần.
  const wrong = r.wrong.includes(key) ? r.wrong : [...r.wrong, key];
  const state = put(s, st.id, { ...r, wrong });
  if (wrong.length >= 3) return shown(state, st);
  const rung = wrong.length as 1 | 2;
  return { state, reply: { ok: false, rung, say: sight(state).fill(special ?? a.hints[rung - 1]) } };
}

// ---- Chưa hiểu ------------------------------------------------------------------------------------------------------------

export function help(s: State, stepId: Id, mode: HelpMode): { state: State; aside: Aside } {
  const at = pendingIndex(s), i = s.lesson.steps.findIndex((x) => x.id === stepId), st = s.lesson.steps[i];
  if (!st || i > at) return { state: s, aside: { lines: [{ say: "Mình chưa tới bước đó. Mình làm xong bước này đã nhé." }], tone: "unsure" } };
  const m = helpModes(st).includes(mode) ? mode : "again";
  // Xin giảng cách khác ở bước đang chờ thì không còn tính là tự làm.
  const state = i === at && st.ask && m !== "again" ? put(s, stepId, { ...result(s, stepId), hinted: true }) : s;
  const see = sight(state);
  const line = (say: string, write?: string) => ({ say: see.fill(say), ...(write !== undefined ? { write: see.fill(write) } : {}) });
  const h = st.help;
  if (m === "draw") {
    const d = h.draw!, board = state.lesson.boards.find((b) => b.id === d.board.use)!;
    const open = new Set([...(revealed(state).get(board.id) ?? []), ...(d.board.reveal ?? [])]);
    return { state, aside: { lines: [line(d.say)], board: d.board, boards: [boardView(board, state.lesson, see, open)], tone: "help" } };
  }
  const lines = m === "again" ? [line(h.again)] : (m === "split" ? h.split! : h.example!).map((x) => line(x.say, x.write));
  return { state, aside: { lines, tone: "help" } };
}
