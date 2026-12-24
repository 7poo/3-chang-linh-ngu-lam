// Màn Tiến bộ của ba mẹ (docs/27 mục 2–3): bốn góc nhìn, một câu Lạc kể, một việc tối nay. Hàm thuần, không React, kiểm bằng node --test.
// Mọi con số và câu chữ sinh bằng mã từ sự kiện đã lưu (không LLM), mang theo mã nguồn để mở đúng sự kiện.
// KHÔNG điểm tổng, phần trăm, xếp hạng, nhãn năng lực. Dữ liệu không phân biệt được thì KHÔNG dựng nhánh.
import { shiftDay } from "./api.ts";
import { livingRefs, outcomeOf, type JourneyEntry, type LivingRef, type Outcome, type TaskEventLike } from "./journey.ts";
import { categoryOf, CATEGORY_INFO, TASK_CATEGORIES, type TaskCategory } from "./task-catalog.ts";

// ---------- Kiến thức: đường dấu chân ----------
export const KINDS = ["add", "sub", "mul", "div", "plan"] as const;
export type Kind = (typeof KINDS)[number];
/** name: tên hàng; word: chữ đứng sau "bài"; phrase: tên trong câu mô tả. */
export const KIND_INFO: Record<Kind, { name: string; word: string; phrase: string }> = {
  add: { name: "Cộng", word: "cộng", phrase: "phép cộng" },
  sub: { name: "Trừ", word: "trừ", phrase: "phép trừ" },
  mul: { name: "Nhân", word: "nhân", phrase: "phép nhân" },
  div: { name: "Chia", word: "chia", phrase: "phép chia" },
  plan: { name: "Chọn phép tính", word: "chọn phép tính", phrase: "việc chọn phép tính" },
};
/** PLAN.* = chọn phép tính; CALC.* = tính theo từng phép. Mã lạ thì null (không xếp vào đâu). */
export function kindOf(trackId: string): Kind | null {
  if (trackId.startsWith("PLAN.")) return "plan";
  const m = /^CALC\.(ADD|SUB|MUL|DIV)(?=[._]|$)/.exec(trackId);
  return m ? (m[1].toLowerCase() as Kind) : null;
}

export type Mark = { id: string; at: string; outcome: Outcome; source: "valid_bank" | "supporting"; regroup: boolean };
export type Recent = { n: number; independent: number; supported: number; not_yet: number };
export type Strip = {
  kind: Kind;
  /** Lần làm đã biết kết quả, cũ trước. Cùng ngày thì theo thứ tự máy chủ trong từng mã bước. */
  marks: Mark[];
  /** Chưa rõ kết quả: hiện riêng, KHÔNG đếm. */
  unknown: Mark[];
  /** Tối đa ba lần gần nhất đã biết kết quả. */
  recent: Recent;
  /** true: trong các lần gần đây còn cần giúp có bài có nhớ hoặc mượn. */
  regroup: boolean;
  line: string;
};
export const RECENT = 3;

const recentOf = (marks: Mark[]): Recent => {
  const last = marks.slice(-RECENT);
  const n = (o: Outcome) => last.filter((m) => m.outcome === o).length;
  return { n: last.length, independent: n("independent"), supported: n("supported"), not_yet: n("not_yet") };
};
const lineOf = (r: Recent): string => {
  if (r.n < RECENT) return "Còn ít bài";
  const parts = [r.independent && `${r.independent} tự làm`, r.supported && `${r.supported} có gợi ý`, r.not_yet && `${r.not_yet} chưa đúng`].filter(Boolean);
  return `${r.n} bài gần đây: ${parts.join(", ")}`;
};

export function skillStrips(entries: JourneyEntry[]): Strip[] {
  const by = new Map<Kind, JourneyEntry[]>();
  for (const e of entries) {
    const k = kindOf(e.track_id);
    if (k) by.set(k, [...(by.get(k) ?? []), e]);
  }
  return KINDS.filter((k) => by.has(k)).map((kind) => {
    const all = [...by.get(kind)!].sort((a, b) => a.local_day.localeCompare(b.local_day) || a.pos - b.pos || a.track_id.localeCompare(b.track_id))
      .map((e): Mark => ({ id: e.observation_id, at: e.local_day, outcome: outcomeOf(e), source: e.source, regroup: /_REGROUP/.test(e.track_id) }));
    const marks = all.filter((m) => m.outcome !== "unknown");
    const recent = recentOf(marks);
    return { kind, marks, unknown: all.filter((m) => m.outcome === "unknown"), recent, line: lineOf(recent),
      regroup: marks.slice(-RECENT).some((m) => m.regroup && m.outcome !== "independent") };
  });
}
const needs = (s: Strip) => s.recent.supported + s.recent.not_yet;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** "Phép nhân còn cần gợi ý" hoặc "Phép nhân con còn vướng", theo điều xảy ra nhiều hơn trong các lần gần đây. */
const helpPhrase = (s: Strip): string => {
  const what = s.kind === "plan" ? "chọn phép tính" : KIND_INFO[s.kind].phrase;
  return s.recent.supported >= s.recent.not_yet ? `${cap(what)} còn cần gợi ý` : `${cap(what)} con còn vướng`;
};
const fullOf = (strips: Strip[]) => strips.filter((s) => s.recent.n >= RECENT);
const worstOf = (strips: Strip[]) => [...fullOf(strips)].filter((s) => needs(s) > 0).sort((a, b) => needs(b) - needs(a))[0];
/** Một dòng cho ô tổng quan, đọc là hiểu. Chỉ kết luận khi đủ ba lần ở cùng dạng. */
export function knowledgeLine(strips: Strip[]): string {
  if (strips.length === 0) return "Chưa có bài Toán";
  const full = fullOf(strips);
  if (full.length === 0) return "Con mới làm vài bài";
  const worst = worstOf(strips);
  if (worst) return helpPhrase(worst);
  return full[0].kind === "plan" ? "Con tự chọn được phép tính" : `${cap(KIND_INFO[full[0].kind].phrase)} con tự làm được`;
}
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} và ${xs.at(-1)}`);
export function knowledgeSentence(strips: Strip[]): string {
  if (strips.length === 0) return "Chưa có bài Toán trong khoảng này.";
  const full = strips.filter((s) => s.recent.n >= RECENT);
  if (full.length === 0) return "Còn ít bài, mới xem được từng lần.";
  const own = full.filter((s) => needs(s) === 0).map((s) => KIND_INFO[s.kind].phrase);
  const help = full.filter((s) => needs(s) > 0).map((s) => KIND_INFO[s.kind].phrase);
  return `Gần đây: ${[own.length && `con tự làm ${list(own)}`, help.length && `${list(help)} còn có lúc cần giúp`].filter(Boolean).join("; ")}.`;
}

// ---------- Khi gặp khó: đường đi ----------
export type BranchKey = "hint" | "later_alone" | "not_yet";
export type Branch = { key: BranchKey; label: string; n: number; obsIds: string[] };
/** Một lần "lần đầu chưa đúng": điều xảy ra sau đó. helped = có lưu mức hỗ trợ (vẽ bóng đèn); sourceIds = các bản ghi gốc. */
export type StuckEvent = { id: string; kind: Kind | null; at: string; branch: BranchKey; helped: boolean; sourceIds: string[] };
export type StuckFlow = { total: number; branches: Branch[]; events: StuckEvent[] };
export const BRANCH_LABEL: Record<BranchKey, string> = { hint: "Gợi ý rồi đúng", later_alone: "Lần sau tự đúng", not_yet: "Vẫn chưa đúng" };
/**
 * Gốc = các lần "lần đầu chưa đúng". Mỗi lần vào đúng MỘT nhánh:
 *  hint: cùng lần đó sau gợi ý thì đúng (hoặc bản lưu SAU của cùng bài, cùng phần đúng nhờ gợi ý);
 *  later_alone: bản lưu SAU của cùng bài, cùng phần đúng mà không cần gợi ý (cần mã bài);
 *  not_yet: chưa có lần nào đúng được lưu lại.
 * Máy chủ không lưu "thử lại ngay, không gợi ý" trong cùng một lần làm (after_help chỉ có khi đã có hỗ trợ), nên không có nhánh đó.
 * Trả MỌI nhánh mà dữ liệu phân biệt được, kể cả nhánh 0 (later_alone chỉ phân biệt được khi có mã bài).
 */
export function stuckFlow(entries: JourneyEntry[]): StuckFlow {
  const events: StuckEvent[] = [];
  for (const e of entries) {
    if (e.first_try !== "incorrect") continue;
    const base = { id: e.observation_id, kind: kindOf(e.track_id), at: e.local_day, helped: e.support_level !== "none", sourceIds: [e.observation_id] };
    if (e.after_help === "correct") { events.push({ ...base, branch: "hint", helped: true }); continue; }
    const later = !e.item_key ? undefined : entries
      .filter((x) => x.track_id === e.track_id && x.item_key === e.item_key && x.pos > e.pos)
      .sort((a, b) => a.pos - b.pos)
      .find((x) => x.first_try === "correct" || x.after_help === "correct");
    if (!later) { events.push({ ...base, branch: "not_yet" }); continue; }
    const alone = outcomeOf(later) === "independent";
    events.push({ ...base, branch: alone ? "later_alone" : "hint", helped: !alone, sourceIds: [e.observation_id, later.observation_id] });
  }
  events.sort((a, b) => a.at.localeCompare(b.at));
  const keys: BranchKey[] = entries.some((e) => e.item_key) ? ["hint", "later_alone", "not_yet"] : ["hint", "not_yet"];
  const branches = events.length === 0 ? [] : keys.map((k) => {
    const mine = events.filter((x) => x.branch === k);
    return { key: k, label: BRANCH_LABEL[k], n: mine.length, obsIds: mine.map((x) => x.id) };
  });
  return { total: events.length, branches, events };
}
const solved = (f: StuckFlow) => f.events.filter((e) => e.branch !== "not_yet").length;
export const stuckLine = (f: StuckFlow, hasMath: boolean): string => {
  if (!hasMath) return "Chưa có bài Toán";
  if (f.total === 0) return "Chưa vướng lần nào";
  const k = solved(f);
  if (k === f.total) return f.total === 1 ? "Vướng 1 lần, đã gỡ được" : `Vướng ${f.total} lần, đều gỡ được`;
  return k === 0 ? `Vướng ${f.total} lần, chưa gỡ được` : `Vướng ${f.total} lần, gỡ được ${k}`;
};
export const stuckSentence = (f: StuckFlow, hasMath: boolean): string => {
  if (!hasMath) return "Chưa có bài Toán trong khoảng này.";
  if (f.total === 0) return "Chưa thấy lần nào con làm chưa đúng ngay từ đầu.";
  const k = solved(f);
  const withHint = f.events.every((e) => e.branch === "hint");
  if (k === 0) return `Con vướng ${f.total} lần, chưa thấy lần làm đúng sau đó.`;
  if (k < f.total) return `Con vướng ${f.total} lần, ${k} lần sau đó đã làm đúng.`;
  const how = withHint ? "sau khi có gợi ý" : f.events.every((e) => e.branch === "later_alone") ? "ở lần thử sau" : "sau đó";
  return f.total === 1 ? `Con vướng 1 lần, rồi làm đúng ${how}.` : `Con vướng ${f.total} lần, cả ${f.total} lần đều làm đúng ${how}.`;
};
export const STUCK_TIP = "Con vướng thì chờ một chút, rồi hỏi con đã thử gì.";

// ---------- Nếp tự lập: lịch ô ----------
export type TaskForInsight = {
  id: string; title: string; kind: "hoc" | "cap"; status: string; category?: TaskCategory | null; needsHelp?: boolean; events?: TaskEventLike[];
};
export type CalendarDay = {
  day: string; dom: number; inRange: boolean; future: boolean; isToday: boolean;
  assigned: number; childDone: number; confirmed: number; refs: LivingRef[];
};
export type Calendar = { range: 7 | 28; weeks: CalendarDay[][]; doneDays: number; confirmed: number };
const localDayOf = (iso: string) => new Date(iso).toLocaleDateString("en-CA");
/** Lưới tuần bắt đầu thứ Hai, phủ đủ `range` ngày tính đến `today`. Ngày ngoài khoảng hoặc ở tương lai: trung tính, không số. */
export function rhythmCalendar(tasks: TaskForInsight[], range: 7 | 28, today: Date = new Date(), dayOf: (iso: string) => string = localDayOf): Calendar {
  const start = shiftDay(today, -(range - 1)), end = shiftDay(today, 0);
  const days = new Set(Array.from({ length: range }, (_, i) => shiftDay(today, -i)));
  const refs = livingRefs(tasks, days, dayOf);
  const offset = (d: string) => (new Date(d + "T12:00:00").getDay() + 6) % 7; // 0 = thứ Hai
  const first = new Date(start + "T12:00:00");
  first.setDate(first.getDate() - offset(start));
  const count = offset(start) + range + (6 - offset(end));
  const cells = Array.from({ length: count }, (_, i): CalendarDay => {
    const day = shiftDay(first, i);
    const mine = refs.filter((r) => dayOf(r.at) === day);
    const n = (t: LivingRef["type"]) => new Set(mine.filter((r) => r.type === t).map((r) => r.taskId)).size;
    return { day, dom: Number(day.slice(8)), inRange: days.has(day), future: day > end, isToday: day === end,
      assigned: n("assign"), childDone: n("child_report_done"), confirmed: n("confirm"), refs: mine };
  });
  const weeks: CalendarDay[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return { range, weeks, doneDays: cells.filter((c) => c.childDone > 0).length,
    confirmed: new Set(refs.filter((r) => r.type === "confirm").map((r) => r.taskId)).size };
}
export const rhythmLine = (c: Calendar): string => (c.doneDays === 0 ? "Chưa có việc xong" : `${c.doneDays} ngày có việc xong`);
export const rhythmSentence = (c: Calendar): string =>
  c.doneDays === 0 && c.confirmed === 0 ? "Chưa có việc nào xong trong khoảng này."
    : `Con báo xong việc vào ${c.doneDays} ngày. Ba mẹ đã xác nhận ${c.confirmed} việc.`;
export const waitingTasks = (tasks: TaskForInsight[]) => tasks.filter((t) => t.status === "child_reported_done");

// ---------- Cân bằng: bảng hình đếm ----------
export type BalanceGroup = { category: TaskCategory; label: string; art: string; refs: LivingRef[] };
export type Balance = { total: number; groups: BalanceGroup[] };
const DONE = new Set(["child_reported_done", "parent_confirmed"]);
/** Mỗi việc đang ở trạng thái đã xong, có báo xong hoặc xác nhận trong khoảng ngày, đếm MỘT lần. Loại theo thứ tự cố định, không xếp hạng. */
export function balance(tasks: TaskForInsight[], days: Set<string>, dayOf: (iso: string) => string = localDayOf): Balance {
  const by = new Map<TaskCategory, LivingRef[]>();
  for (const t of tasks) {
    if (!DONE.has(t.status)) continue;
    const ref = livingRefs([t], days, dayOf).find((r) => r.type === "confirm" || r.type === "child_report_done"); // mới nhất trước
    if (!ref) continue;
    const c = categoryOf(t);
    by.set(c, [...(by.get(c) ?? []), ref]);
  }
  const groups = TASK_CATEGORIES.filter((c) => by.has(c)).map((c) => ({ category: c, label: CATEGORY_INFO[c].label, art: CATEGORY_INFO[c].art, refs: by.get(c)! }));
  return { total: groups.reduce((a, g) => a + g.refs.length, 0), groups };
}
export const balanceLine = (b: Balance): string => (b.total === 0 ? "Chưa có việc xong" : `Đã làm ${b.groups.length} loại việc`);
export const balanceSentence = (b: Balance): string =>
  b.total === 0 ? "Chưa có việc nào xong trong khoảng này." : `Đã xong ${b.total} việc, thuộc ${b.groups.length} loại. Mỗi hình là một việc.`;
/** Thứ tự cố định khi gợi ý đổi loại việc. Là lựa chọn cho vui, không phải thiếu sót. viec: câu điền sẵn ở màn giao việc. */
const OFFER: { c: TaskCategory; phrase: string; viec: string }[] = [
  { c: "viec_nha", phrase: "một việc nhà nhỏ", viec: "Dọn góc học tập" }, { c: "ca_nhan", phrase: "một việc tự chăm sóc", viec: "Tự chuẩn bị đồ đi ngủ" },
  { c: "van_dong", phrase: "một trò vận động", viec: "Nhảy dây 10 phút" }, { c: "doc", phrase: "một lúc đọc sách", viec: "Đọc sách 15 phút" },
];
const offerOf = (b: Balance) => (b.total === 0 ? undefined : OFFER.find((o) => !b.groups.some((g) => g.category === o.c)));
/** Đường sang màn giao việc. Chỉ mang một câu mô tả việc, KHÔNG mang tên con hay kết quả. */
export const assignHref = (viec?: string) => (viec ? `/phu-huynh/giao-viec?viec=${encodeURIComponent(viec)}` : "/phu-huynh/giao-viec");

// ---------- Lạc kể và Tối nay ----------
export type Story = { text: string; obsIds: string[]; taskRefs: LivingRef[] };
/**
 * Câu đầu màn hình: con tự làm được gì VÀ còn cần giúp gì (nếu biết cả hai, mỗi dạng từ ba lần trở lên).
 * Ít dữ liệu thì nói nhẹ nhàng; không có bài Toán thì kể việc. Không có gì thì null.
 */
export function lacStory(entries: JourneyEntry[], living: LivingRef[] = [], range: 7 | 28 = 7): Story | null {
  const when = range === 28 ? "Mấy tuần nay" : "Mấy hôm nay";
  const strips = skillStrips(entries);
  const own = fullOf(strips).filter((s) => needs(s) === 0);
  const help = worstOf(strips);
  const ids = (xs: Strip[]) => xs.flatMap((s) => s.marks.slice(-RECENT).map((m) => m.id));
  const calc = own.filter((s) => s.kind !== "plan").slice(0, 2);
  // Đã có phần còn cần giúp thì chỉ nêu một dạng tự làm, để câu không dài.
  const named = (calc.length ? calc : own).slice(0, help ? 1 : 2);
  const ownText = !named.length ? "" : named[0].kind === "plan" ? `${when} con tự chọn được phép tính.`
    : `${when} con tự làm được ${list(named.map((s) => KIND_INFO[s.kind].phrase))}.`;
  if (ownText && help) return { text: `${ownText} ${helpPhrase(help)}.`, obsIds: ids([...named, help]), taskRefs: [] };
  if (ownText) return { text: ownText, obsIds: ids(named), taskRefs: [] };
  if (help) return { text: `${helpPhrase(help)}, ba mẹ làm cùng con nhé.`, obsIds: ids([help]), taskRefs: [] };
  if (strips.length) return { text: "Con mới làm vài bài Toán, mình xem thêm dần nhé.", obsIds: strips.flatMap((s) => [...s.marks, ...s.unknown].map((m) => m.id)), taskRefs: [] };
  const done = living.filter((r) => r.type === "child_report_done");
  if (done.length) return { text: `${when} con đã báo xong ${new Set(done.map((r) => r.taskId)).size} việc.`, obsIds: [], taskRefs: done };
  const ask = living.filter((r) => r.type === "ask_help");
  if (ask.length) return { text: `${when} con nhờ người lớn giúp ${ask.length} lần.`, obsIds: [], taskRefs: ask };
  return null;
}

export type Tonight = {
  key: "help" | "confirm" | "practice" | "category" | "talk";
  title: string;
  /** Tên việc do ba mẹ đặt (chữ của người dùng), đứng sau title. */
  task?: string;
  /** Phần đuôi sau tên việc, ví dụ "và 3 việc khác". */
  tail?: string;
  why: string;
  /** Nơi làm việc đó. null = mở tờ "Hỏi chuyện con". */
  href: string | null;
};
const practiceOf = (strips: Strip[]): (Tonight & { viec: string }) | null => {
  // Dạng cần giúp nhiều nhất trong ba lần gần nhất; bằng nhau thì theo thứ tự cố định (phép tính trước, chọn phép tính sau).
  const s = [...strips].filter((x) => needs(x) > 0).sort((a, b) => needs(b) - needs(a) || KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind))[0];
  if (!s) return null;
  const regroup = s.regroup && (s.kind === "add" || s.kind === "sub") ? " có nhớ" : "";
  const plan = s.kind === "plan";
  const title = plan ? "Cùng chọn phép tính 2 bài" : `Cùng làm 2 bài ${KIND_INFO[s.kind].word}${regroup}`;
  const viec = plan ? "Tập chọn phép tính cho 2 bài toán" : `Làm 2 bài toán ${KIND_INFO[s.kind].word}${regroup}`;
  const how = s.recent.not_yet === 0 ? "cần gợi ý" : s.recent.supported === 0 ? "chưa đúng" : "cần giúp";
  return { key: "practice", title, why: `${needs(s)}/${s.recent.n} bài ${how}.`, href: assignHref(viec), viec };
};
const categoryIdea = (b: Balance): Tonight | null => {
  const o = offerOf(b);
  return o ? { key: "category", title: `Giao thử ${o.phrase}`, why: "Khoảng này chưa thấy loại việc đó.", href: assignHref(o.viec) } : null;
};
const TALK: Tonight = { key: "talk", title: "Hỏi con: hôm nay có gì vui?", why: "Chuyện này ứng dụng không thấy được.", href: null };
/**
 * Đúng MỘT việc cho tối nay, theo thứ tự ưu tiên cố định từ sự kiện đã quan sát:
 * 1) con đang xin giúp, 2) việc chờ ba mẹ xác nhận, 3) dạng bài gần đây còn cần giúp, 4) một loại việc chưa thấy (gợi ý tự chọn), 5) hỏi chuyện con.
 */
export function tonight(o: { strips: Strip[]; tasks: TaskForInsight[]; balance: Balance }): Tonight {
  const help = o.tasks.filter((t) => t.needsHelp && t.status === "in_progress");
  if (help.length) return { key: "help", title: "Giúp con:", task: help[0].title, why: "Con đang nhờ giúp việc này.", href: `/phu-huynh/viec/${help[0].id}` };
  const wait = waitingTasks(o.tasks);
  if (wait.length) return { key: "confirm", title: "Xác nhận:", task: wait[0].title, ...(wait.length > 1 ? { tail: `và ${wait.length - 1} việc khác` } : {}), why: "Con đang chờ ba mẹ.", href: "/phu-huynh" };
  const p = practiceOf(o.strips);
  if (p) { const { viec: _viec, ...rest } = p; return rest; }
  return categoryIdea(o.balance) ?? TALK;
}
// Gợi ý trong từng mục con (mỗi mục một câu).
export const knowledgeTip = (strips: Strip[]): { text: string; href: string | null } => {
  const p = practiceOf(strips);
  return p ? { text: p.title, href: p.href } : { text: "Hỏi con bài nào con thích tự làm.", href: null };
};
export const rhythmTip = (tasks: TaskForInsight[]): string => {
  const n = waitingTasks(tasks).length;
  return n ? `Xác nhận ${n} việc con đang chờ.` : "Con làm xong, khen đúng việc vừa làm.";
};
export const balanceTip = (b: Balance): { text: string; href: string } => {
  const c = categoryIdea(b);
  return c ? { text: c.title, href: c.href! } : { text: "Hỏi con thích làm việc nào nhất.", href: assignHref() };
};
export const CANNOT_SEE = "Ứng dụng không thấy được cảm xúc, bạn bè hay sức khỏe của con.";
