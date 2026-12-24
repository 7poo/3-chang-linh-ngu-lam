// docs/28: logic thuần của "Hành trình lớn lên" (không React). HỢP ĐỒNG CHO GIAO DIỆN.
//
// Cách dùng (ba mẹ): const { journal } = useStore();
//   Ngày/Tháng: const r = await journal.listMoments(monthRange(month));  // { journal, learning, events }
//               monthView(r.events, month)  -> lịch, dòng từng mảng có dữ liệu, mảng im lặng, reflection, lastTry
//               dayView(r.events, date)     -> sự kiện trong ngày theo giờ
//               monthlyQuestion(r.events, month) -> { text, about } | null  (câu hỏi mở, about là khoảnh khắc thật)
//   Năm:        const y = await journal.yearSummary(2026);  // đã là YearView (stations, pairs, seen) + journal, learning
//   Trang mảng: const y = await journal.yearSummary(2026, "so_thich"); aspectView(y.timeline, "so_thich", today)
//   Ghi/sửa/xóa: journal.createMoment(ParentNote, key) / updateMoment(id, ParentNote) / deleteMoment(id)
// Cách dùng (con): journal.listMine() -> { entries: EntryInput[] }; journal.share(ChildShare, key) -> { entry, safety };
//   journal.deleteMoment(id) (chỉ của mình); useStore().setLiked(taskId, boolean); task.liked, task.subject.
// Mỗi sự kiện có teller ("con" | "ba_me" | "app") -> TELLER_LABEL. Nội dung người viết (text, answers) cần data-user-text.
// Không điểm, phần trăm, trung bình tâm trạng, đường lên xuống, nhãn tính cách.
import { ASPECTS, ASPECT_INFO, type Aspect, type EntryKind, type Marker, type Mood, type ParentReply, type Visibility } from "./growth-catalog.ts";
import { categoryOf, type TaskCategory } from "./task-catalog.ts";

export type Teller = "con" | "ba_me" | "app";
export const TELLER_LABEL: Record<Teller, string> = { con: "Con kể", ba_me: "Ba mẹ thấy", app: "App ghi" };
export type Support = "independent" | "supported" | "not_yet" | "unknown";
export type Answers = { happy: string; hard: string; try: string };
export type JourneyEvent = {
  /** id duy nhất; refId là mã mục nhật ký (source "entry"), mã việc ("task") hoặc mã quan sát ("lesson"). */
  id: string; refId: string; source: "entry" | "task" | "lesson";
  date: string; time: string | null; aspect: Aspect; topic: string | null; teller: Teller; text: string;
  kind?: EntryKind; mood?: Mood | null; marker?: Marker; visibility?: Visibility; answers?: Answers;
  liked?: boolean; support?: Support; op?: string;
  /** Lời ba mẹ đáp lại điều con kể (docs/30). */
  reply?: ParentReply;
};

// ---------- gộp nguồn ----------
export type EntryInput = {
  id: string; author: "parent" | "child"; kind: EntryKind; aspect: Aspect; topic: string | null; mood: Mood | null; text: string;
  marker: Marker; visibility: Visibility; happenedOn: string; time: string | null; answers: Answers;
  reply?: ParentReply | null;
};
/** Mục trong "của con": thêm dấu chưa mở. Không bao giờ có trong dữ liệu cho ba mẹ. */
export type MineEntry = EntryInput & { unread: boolean };
export type TaskInput = { id: string; title: string; kind: "hoc" | "cap"; category?: TaskCategory | null; subject?: string | null; liked?: boolean; date: string; time: string | null };
export type LessonInput = { id: string; date: string; time: string | null; op: "ADD" | "SUB" | "MUL" | "DIV"; support: Support };

export const entryEvent = (e: EntryInput): JourneyEvent => ({
  id: e.id, refId: e.id, source: "entry", date: e.happenedOn, time: e.time, aspect: e.aspect, topic: e.topic, teller: e.author === "child" ? "con" : "ba_me",
  text: e.kind === "reflection" ? [e.answers.happy, e.answers.hard, e.answers.try].filter(Boolean).join(" · ") : e.text,
  kind: e.kind, mood: e.mood, marker: e.marker, visibility: e.visibility, ...(e.kind === "reflection" ? { answers: e.answers } : {}), ...(e.reply ? { reply: e.reply } : {}),
});

/** Loại việc -> mảng, chủ đề. Đọc sách là Tiếng Việt; chỉ khi con bấm thích mới thêm vào Sở thích. */
const TASK_MAP: Record<TaskCategory, [Aspect, string | null]> = {
  hoc: ["hoc_tap", "mon_khac"], doc: ["hoc_tap", "tieng_viet"], cap: ["ki_nang", "tu_lap"], viec_nha: ["ki_nang", "tu_lap"], ca_nhan: ["suc_khoe", "cham_soc"],
  van_dong: ["suc_khoe", "van_dong"], sang_tao: ["so_thich", null], gia_dinh: ["quan_he", "gia_dinh"], khac: ["ki_nang", null],
};
export function taskEvents(t: TaskInput): JourneyEvent[] {
  const cat = categoryOf(t);
  const [aspect, topic] = TASK_MAP[cat];
  const base: JourneyEvent = { id: `task-${t.id}`, refId: t.id, source: "task", date: t.date, time: t.time, aspect, topic: cat === "hoc" ? t.subject ?? topic : topic, teller: "app", text: t.title, liked: !!t.liked };
  return cat === "doc" && t.liked ? [base, { ...base, id: `task-${t.id}-like`, aspect: "so_thich", topic: "doc_sach" }] : [base];
}

export const OP_TEXT: Record<LessonInput["op"], string> = { ADD: "phép cộng", SUB: "phép trừ", MUL: "phép nhân", DIV: "phép chia" };
export function lessonText(op: LessonInput["op"], s: Support): string {
  const name = OP_TEXT[op];
  if (s === "independent") return `Tự làm một bài ${name}`;
  if (s === "supported") return `Làm bài ${name} có gợi ý`;
  if (s === "not_yet") return `Thử bài ${name}, chưa đúng`;
  return `Thử một bài ${name}`;
}
export const lessonEvent = (l: LessonInput): JourneyEvent => ({
  id: `lesson-${l.id}`, refId: l.id, source: "lesson", date: l.date, time: l.time, aspect: "hoc_tap", topic: "toan", teller: "app", text: lessonText(l.op, l.support), support: l.support, op: l.op,
});

export const byTime = (a: JourneyEvent, b: JourneyEvent) => a.date.localeCompare(b.date) || (a.time ?? "99").localeCompare(b.time ?? "99") || a.id.localeCompare(b.id);
export function buildEvents(entries: EntryInput[], tasks: TaskInput[], lessons: LessonInput[]): JourneyEvent[] {
  return [...entries.map(entryEvent), ...tasks.flatMap(taskEvents), ...lessons.map(lessonEvent)].sort(byTime);
}

// ---------- ngày tháng ----------
export const monthOf = (date: string) => date.slice(0, 7);
export const addDays = (date: string, n: number) => new Date(Date.parse(date + "T00:00:00Z") + n * 86_400_000).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86_400_000);
export const monthDays = (month: string) => new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate();
export const addMonths = (month: string, n: number) => new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
export const shortDay = (date: string) => `${+date.slice(8, 10)}/${+date.slice(5, 7)}`;
/** Khoảng cần tải cho màn Tháng: gồm cả tháng trước (để nhắc "muốn thử"). Màn Ngày dùng cùng khoảng của tháng đó. */
export const monthRange = (month: string) => ({ from: `${addMonths(month, -1)}-01`, to: `${month}-${String(monthDays(month)).padStart(2, "0")}` });

// ---------- chọn khoảnh khắc nổi bật ----------
/** Luật cố định: cột mốc > con nhìn lại > lời con > ba mẹ ghi > việc con thích > bài học > việc. Cùng hạng: mới hơn trước. */
export function rankOf(e: JourneyEvent): number {
  if (e.marker === "cot_moc") return 6;
  if (e.kind === "reflection") return 5;
  if (e.teller === "con") return 4;
  if (e.teller === "ba_me") return 3;
  if (e.liked) return 2;
  return e.source === "lesson" ? 1 : 0;
}
export function highlight(events: JourneyEvent[]): JourneyEvent | null {
  return events.filter((e) => e.text).sort((a, b) => rankOf(b) - rankOf(a) || byTime(b, a))[0] ?? null;
}

// ---------- nhìn lại, câu hỏi mở ----------
export type Reflection = { month: string; event: JourneyEvent; answers: Answers };
/** Mọi lần con nhìn lại, mới nhất trước. */
export function reflections(events: JourneyEvent[]): Reflection[] {
  return events.filter((e) => e.kind === "reflection" && e.answers).sort((a, b) => byTime(b, a)).map((e) => ({ month: monthOf(e.date), event: e, answers: e.answers! }));
}
export type Question = { text: string; about: JourneyEvent };
const QUESTION: Record<Aspect, string> = {
  hoc_tap: "Con kể ba mẹ nghe con học chuyện này ra sao nhé?",
  tam_tu: "Con muốn kể thêm cho ba mẹ nghe chuyện này không?",
  ki_nang: "Con làm được chuyện này bằng cách nào, chỉ ba mẹ với?",
  so_thich: "Con kể ba mẹ nghe thêm về chuyện này nhé?",
  quan_he: "Chuyện này con thấy sao, kể ba mẹ nghe nhé?",
  suc_khoe: "Hôm đó con thấy trong người thế nào?",
};
/** Điều còn đang khó thì hỏi con cần gì, không hỏi "làm được bằng cách nào". */
const QUESTION_HARD = "Chuyện này con muốn ba mẹ giúp thế nào, hay để con tự thử thêm?";
/** Một câu hỏi mở mỗi tháng từ một khoảnh khắc có thật (ưu tiên lời người, không lấy tâm trạng hay bản nhìn lại). UI hiện câu hỏi kèm about.text. */
export function monthlyQuestion(events: JourneyEvent[], month: string): Question | null {
  const mine = events.filter((e) => monthOf(e.date) === month && e.kind !== "mood" && e.kind !== "reflection");
  const about = highlight(mine.filter((e) => e.teller !== "app")) ?? highlight(mine);
  return about ? { text: about.marker === "con_kho" ? QUESTION_HARD : QUESTION[about.aspect], about } : null;
}

// ---------- tháng, ngày ----------
export type DayCell = { date: string; aspects: Aspect[]; mood: Mood | null; milestone: boolean };
export type MonthView = {
  month: string; days: DayCell[];
  /** Mảng có dữ liệu, mỗi mảng một khoảnh khắc nổi bật. */
  lines: { aspect: Aspect; event: JourneyEvent }[];
  /** Mảng chưa có ai kể trong tháng (EMPTY_ASPECT + ASPECT_INFO[a].starter). */
  quiet: Aspect[];
  question: Question | null;
  reflection: Reflection | null;
  /** Điều con muốn thử ở tháng TRƯỚC, kể lại như một câu chuyện (không phải chỉ tiêu, không đạt/trượt). */
  lastTry: string | null;
};
export function monthView(events: JourneyEvent[], month: string): MonthView {
  const mine = events.filter((e) => monthOf(e.date) === month);
  const days = Array.from({ length: monthDays(month) }, (_, i): DayCell => {
    const date = `${month}-${String(i + 1).padStart(2, "0")}`;
    const list = mine.filter((e) => e.date === date).sort(byTime);
    return {
      date, aspects: ASPECTS.filter((a) => list.some((e) => e.aspect === a)),
      // Khuôn mặt gần nhất con chọn trong ngày (riêng hoặc kèm một chuyện kể). Không bao giờ lấy trung bình.
      mood: [...list].reverse().find((e) => e.mood)?.mood ?? null,
      milestone: list.some((e) => e.marker === "cot_moc"),
    };
  });
  const lines: MonthView["lines"] = [];
  const quiet: Aspect[] = [];
  for (const aspect of ASPECTS) {
    const list = mine.filter((e) => e.aspect === aspect && e.kind !== "reflection");
    const event = highlight(list);
    if (event) lines.push({ aspect, event });
    else if (list.length === 0) quiet.push(aspect);
  }
  const all = reflections(events);
  return {
    month, days, lines, quiet, question: monthlyQuestion(events, month),
    reflection: all.find((r) => r.month === month) ?? null,
    lastTry: all.find((r) => r.month === addMonths(month, -1))?.answers.try || null,
  };
}
export const dayView = (events: JourneyEvent[], date: string) => events.filter((e) => e.date === date).sort(byTime);

// ---------- Hồi đó ↔ Bây giờ ----------
export const PAIR_GAP_DAYS = 30;
export type Pair = { aspect: Aspect; topic: string | null; then: JourneyEvent; now: JourneyEvent };
type Chain = { rank: number; topic: string | null; events: JourneyEvent[] };
/** Chuỗi ghép được trong một mảng. Mỗi chuỗi cùng một chủ đề (Toán: cùng phép tính). */
function chains(list: JourneyEvent[], aspect: Aspect): Chain[] {
  const out = new Map<string, Chain>();
  const add = (rank: number, topic: string | null, e: JourneyEvent) => {
    const k = `${rank}|${topic}|${e.op ?? ""}`;
    const c = out.get(k) ?? { rank, topic, events: [] };
    c.events.push(e);
    out.set(k, c);
  };
  for (const e of list) {
    if (e.kind === "reflection") continue;
    if (e.kind === "mood") {
      // Tâm tư không có chủ đề: chỉ lùi về lời con viết khi ba mẹ chưa ghi; không bao giờ ghép tâm trạng trống lời.
      if (aspect === "tam_tu" && e.text) add(1, null, e);
    } else if (e.source === "lesson") add(2, "toan", e);
    else if (e.source === "entry") { if (e.topic || aspect === "tam_tu") add(3, e.topic, e); }
    else if (e.topic) add(0, e.topic, e);
  }
  return [...out.values()];
}
// Từ quá chung, không đủ để nói hai câu kể cùng một chuyện.
const COMMON = new Set("con ba mẹ bố ông bà em anh chị cô bạn và một hai bốn năm mấy cái lần khi được không chưa rồi sau trước cho của là thì với trong ở cả nhà các những hơn hết liền xem hỏi kể nói tự làm bài thấy vẫn đã đang".split(" "));
/** Các cụm hai từ có nghĩa ("phép nhân", "dây giày") để nhận ra hai câu kể cùng một chuyện. */
export function phrases(text: string): Set<string> {
  const w = text.normalize("NFC").toLocaleLowerCase("vi").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return new Set(w.slice(1).map((x, i) => [w[i], x]).filter(([a, b]) => !COMMON.has(a) && !COMMON.has(b)).map((x) => x.join(" ")));
}
/** Hai câu kể cách nhau đủ lâu, chung nhiều cụm từ nhất; bằng nhau thì lấy chuyện mới hơn, rồi câu cũ hơn. Không có cụm chung thì không ghép. */
function sameStory(sorted: JourneyEvent[]): [JourneyEvent, JourneyEvent] | null {
  const seen = sorted.map((e) => phrases(e.text));
  let best: [number, number, number] | null = null;
  for (let j = sorted.length - 1; j > 0; j--) for (let i = 0; i < j; i++) {
    if (daysBetween(sorted[i].date, sorted[j].date) < PAIR_GAP_DAYS) break;
    if (sorted[i].text === sorted[j].text) continue;
    const shared = [...seen[i]].filter((x) => seen[j].has(x)).length;
    if (shared > 0 && (!best || shared > best[0])) best = [shared, i, j];
  }
  return best ? [sorted[best[1]], sorted[best[2]]] : null;
}
/** Cặp của từng mảng: hai sự kiện thật cách ít nhất 30 ngày; điều còn khó được giữ nguyên, không chọn chuyện đẹp. */
export function thenNowPairs(events: JourneyEvent[]): Partial<Record<Aspect, Pair>> {
  const out: Partial<Record<Aspect, Pair>> = {};
  for (const aspect of ASPECTS) {
    const found: (Pair & { rank: number })[] = [];
    for (const c of chains(events.filter((e) => e.aspect === aspect), aspect)) {
      const sorted = [...c.events].sort(byTime);
      let then = sorted[0], now = sorted[sorted.length - 1];
      if (c.rank === 3) {
        // Lời ba mẹ ghi: chỉ ghép khi cùng một chuyện, không ghép phép nhân với phép chia chỉ vì đều là Toán.
        const story = sameStory(sorted);
        if (!story) continue;
        [then, now] = story;
      }
      if (daysBetween(then.date, now.date) >= PAIR_GAP_DAYS) found.push({ rank: c.rank, aspect, topic: c.topic, then, now });
    }
    found.sort((a, b) => b.rank - a.rank || b.now.date.localeCompare(a.now.date) || daysBetween(b.then.date, b.now.date) - daysBetween(a.then.date, a.now.date) || String(a.topic).localeCompare(String(b.topic)));
    if (found[0]) out[aspect] = { aspect, topic: found[0].topic, then: found[0].then, now: found[0].now };
  }
  return out;
}

// ---------- năm ----------
export type Station = { month: string; future: boolean; current: boolean; milestones: JourneyEvent[]; aspects: Aspect[] };
export type YearView = { year: number; stations: Station[]; pairs: Partial<Record<Aspect, Pair>>; seen: Aspect[] };
/** `events` phủ cả năm đang xem và 12 tháng tính tới ngày cuối (today hoặc 31/12). Mảng không có trong `seen` là "Chưa có ai kể". */
export function yearView(events: JourneyEvent[], year: number, today: string): YearView {
  const end = `${year}-12-31` < today ? `${year}-12-31` : today;
  const window = events.filter((e) => e.date > addDays(end, -366) && e.date <= end);
  const stations = Array.from({ length: 12 }, (_, i): Station => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    const list = events.filter((e) => monthOf(e.date) === month);
    return { month, future: month > monthOf(today), current: month === monthOf(today), milestones: list.filter((e) => e.marker === "cot_moc").sort(byTime), aspects: ASPECTS.filter((a) => list.some((e) => e.aspect === a)) };
  });
  return { year, stations, pairs: thenNowPairs(window), seen: ASPECTS.filter((a) => window.some((e) => e.aspect === a)) };
}

// ---------- trang mảng ----------
/** Coi là đang thích khi có chuyện trong 60 ngày gần đây. Thôi thích không phải bỏ cuộc. */
export const CURRENT_DAYS = 60;
export type Interest = { key: string; topic: string | null; title: string | null; current: boolean; count: number; first: string; last: string; latest: JourneyEvent };
export function interests(events: JourneyEvent[], today: string): Interest[] {
  const doubled = new Set(events.filter((e) => e.id.endsWith("-like")).map((e) => e.refId));
  const groups = new Map<string, { topic: string | null; title: string | null; list: JourneyEvent[] }>();
  for (const e of events) {
    if (!(e.aspect === "so_thich" || e.liked) || (e.aspect !== "so_thich" && doubled.has(e.refId))) continue;
    const topic = e.aspect === "so_thich" ? e.topic : null;
    const key = topic ?? `viec:${e.text}`;
    const g = groups.get(key) ?? { topic, title: topic ? null : e.text, list: [] };
    g.list.push(e);
    groups.set(key, g);
  }
  return [...groups.entries()].map(([key, g]) => {
    const list = [...g.list].sort(byTime);
    const last = list[list.length - 1];
    return { key, topic: g.topic, title: g.title, current: daysBetween(last.date, today) <= CURRENT_DAYS, count: list.length, first: list[0].date, last: last.date, latest: last };
  }).sort((a, b) => Number(b.current) - Number(a.current) || b.last.localeCompare(a.last) || a.key.localeCompare(b.key));
}

export type AspectView = {
  aspect: Aspect;
  /** Dòng thời gian, mới nhất trước. */
  timeline: JourneyEvent[];
  /** Theo chủ đề/môn có dữ liệu, mỗi nhóm mới nhất trước (topic null = chưa gắn chủ đề). */
  topics: { topic: string | null; events: JourneyEvent[] }[];
  /** Chỉ có ý nghĩa ở Sở thích. */
  interests: Interest[];
  starter: string;
};
export function aspectView(events: JourneyEvent[], aspect: Aspect, today: string): AspectView {
  const mine = events.filter((e) => e.aspect === aspect || (aspect === "so_thich" && e.liked));
  const timeline = events.filter((e) => e.aspect === aspect).sort((a, b) => byTime(b, a));
  const by = new Map<string | null, JourneyEvent[]>();
  for (const e of timeline) by.set(e.topic, [...(by.get(e.topic) ?? []), e]);
  return { aspect, timeline, topics: [...by.entries()].map(([topic, list]) => ({ topic, events: list })), interests: aspect === "so_thich" ? interests(mine, today) : [], starter: ASPECT_INFO[aspect].starter };
}

/** Mọi câu do mã viết ra ở tầng này, để test quét từ cấm. */
export const generatedCopy = (): string[] => [
  ...Object.values(TELLER_LABEL), ...Object.values(QUESTION), QUESTION_HARD, ...ASPECTS.flatMap((a) => [ASPECT_INFO[a].label, ASPECT_INFO[a].starter]),
  ...(["ADD", "SUB", "MUL", "DIV"] as const).flatMap((op) => (["independent", "supported", "not_yet", "unknown"] as const).map((s) => lessonText(op, s))),
];
