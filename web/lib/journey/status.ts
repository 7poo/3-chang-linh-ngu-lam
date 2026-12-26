// docs/40: câu tình trạng của Hành trình và Hôm nay. Hàm thuần: chỉ kể điều đã xảy ra, không điểm, không phần trăm,
// không đoán cảm xúc, không kết luận năng lực từ một lần.
import { actLine, addDays, FIELD_NAME, GAME_NAME, MOOD_LABEL, skillInfo, vnDay, type Act, type DayView, type FieldId, type JourneyView, type Plant } from "../lac/journey.ts";
import type { AreaId, AreaStatus, AreaStatusFn, AskOneFn, DayLineFn, Mark, Topic, TripLineFn } from "./types.ts";

const AREA_NAME: Record<AreaId, string> = { hoc: "Học", suy_luan: "Suy luận", tu_lap: "Tự lập", cam_xuc: "Cảm xúc con kể", thich: "Con thích" };
export const EMPTY_LINE = "Chưa có gì được ghi";

/** Ba bậc của trục "tu_luc". Lần chưa chấm: null, không vẽ. */
export const RUNG_NAME = { 1: "đang tập", 2: "làm đúng", 3: "tự làm" } as const;
export const rung = (a: Act): 1 | 2 | 3 | null => (a.ok === undefined ? null : !a.ok ? 1 : a.alone ? 3 : 2);

const lower = (s: string) => s.charAt(0).toLocaleLowerCase("vi") + s.slice(1);
const cap = (s: string) => s.charAt(0).toLocaleUpperCase("vi") + s.slice(1);
const shortDay = (d: string) => `${Number(d.slice(8, 10))}/${Number(d.slice(5, 7))}`;
const join = (parts: string[]) => (parts.length < 2 ? (parts[0] ?? "") : `${parts.slice(0, -1).join(", ")} và ${parts.at(-1)}`);
const lastAt = (t: Topic) => t.tries.at(-1)?.at ?? 0;

/** Một mặt học hay một trò. `state` để chọn nhãn và câu. */
type Seen = Topic & { state: "mot_lan" | "tu_lam" | "tut" | "goi_y" | "lam_dung" | "dang_tap" | "qua" | "thu"; level?: number; trying?: number };

const needsHelp = (a: Act) => a.ok === false || a.alone === false;

function studyTopic(p: Plant, from: string): Seen {
  const name = p.name, n = lower(name), judged = p.tries.filter((a) => a.ok !== undefined);
  const everAlone = judged.some((a) => a.ok && a.alone === true);
  const recent = judged.filter((a) => a.day >= from).slice(-2);
  let state: Seen["state"], line: string;
  if (judged.length === 1) { state = "mot_lan"; line = `${name}: mới thử một lần.`; }
  else if (everAlone && recent.length === 2 && recent.every(needsHelp)) {
    state = "tut";
    line = `Con từng tự làm được ${n}. ${recent.every((a) => a.ok === false) ? "Hai lần gần đây con còn đang tập." : "Hai lần gần đây con cần gợi ý."}`;
  } else if (everAlone) { state = "tu_lam"; line = `Con đã tự làm được ${n}.`; }
  else if (judged.some((a) => a.ok && a.alone === false)) { state = "goi_y"; line = `${name}: con làm được khi có gợi ý.`; }
  else if (judged.some((a) => a.ok)) { state = "lam_dung"; line = `Con đã làm đúng ${n}.`; }
  else { state = "dang_tap"; line = `Con đang tập ${n}.`; }
  return { skill: p.skill, name, line, tries: p.tries, chart: judged.length >= 3, axis: "tu_luc", state };
}

function gameTopic(p: Plant, from: string): Seen {
  const name = GAME_NAME[p.skill] ?? p.name, judged = p.tries.filter((a) => a.ok !== undefined);
  const passed = Math.max(0, ...judged.filter((a) => a.ok).map((a) => a.level ?? 1));
  const last = judged.at(-1);
  const trying = last && !last.ok && (last.level ?? 1) > passed ? (last.level ?? 1) : undefined;
  const recent = judged.filter((a) => a.day >= from).slice(-2);
  let state: Seen["state"], line: string;
  if (judged.length === 1) { state = "mot_lan"; line = `${name}: mới thử một lần.`; }
  else if (!passed) { state = "thu"; line = `Trò ${name}: con đang thử mức ${trying ?? last?.level ?? 1}.`; }
  else if (recent.length === 2 && recent.every((a) => !a.ok)) { state = "thu"; line = `Con từng qua mức ${passed} trò ${name}. Hai lần gần đây con đang thử mức ${recent[1].level ?? passed}.`; }
  else { state = "qua"; line = `Con đã qua mức ${passed} trò ${name}${trying ? `, đang thử mức ${trying}` : ""}.`; }
  return { skill: p.skill, name, line, tries: p.tries, chart: p.tries.length >= 3 && p.tries.every((a) => a.level !== undefined), axis: "muc", state, level: passed, ...(trying ? { trying } : {}) };
}

const STUDY_MARK: Partial<Record<Seen["state"], [string, Mark["tone"]]>> = {
  mot_lan: ["mới thử một lần", "thuong"], tu_lam: ["tự làm", "xanh"], goi_y: ["có gợi ý", "vang"], lam_dung: ["làm đúng", "thuong"], dang_tap: ["đang tập", "vang"],
};
function marksOf(t: Seen): Mark[] {
  if (t.state === "tut") {
    const last = t.tries.filter((a) => a.ok !== undefined).at(-1)!;
    return [{ text: `${t.name}: ${last.ok && last.alone === false ? "có gợi ý" : "đang tập"}`, tone: "vang" }];
  }
  if (t.state === "qua") return [{ text: `${t.name}: qua mức ${t.level}`, tone: "xanh" }, ...(t.trying ? [{ text: `${t.name}: đang thử mức ${t.trying}`, tone: "vang" as const }] : [])];
  if (t.state === "thu") {
    const level = t.tries.filter((a) => a.ok !== undefined).at(-1)?.level ?? 1;
    return [{ text: `${t.name}: đang thử mức ${level}`, tone: "vang" }];
  }
  const [text, tone] = STUDY_MARK[t.state]!;
  return [{ text: `${t.name}: ${text}`, tone }];
}

const area = (id: AreaId, line: string, marks: Mark[], topics: Topic[], todo: string): AreaStatus =>
  // Chỉ có một chủ đề thì nhãn chỉ nói lại câu: bỏ. Cảm xúc giữ nguyên vì nhãn là từng lần con gửi (mặt và ngày).
  ({ id, name: AREA_NAME[id], line: line || EMPTY_LINE, marks: id !== "cam_xuc" && topics.length < 2 ? [] : marks.slice(0, 3), topics, todo, empty: !line });
/** Điều được nói trong câu đứng trước, còn lại giữ thứ tự cũ. */
const first = <T>(list: T[], ...said: (T | undefined)[]): T[] => [...new Set([...said.filter((x): x is T => x !== undefined), ...list])];

const bare = ({ skill, name, line, tries, chart, axis }: Seen): Topic => ({ skill, name, line, tries, chart, axis });

function seen(view: JourneyView) {
  const by = (prefix: (s: string) => boolean, make: (p: Plant, from: string) => Seen) =>
    view.plants.filter((p) => prefix(p.skill)).map((p) => make(p, view.from)).sort((a, b) => lastAt(b) - lastAt(a));
  return {
    study: by((s) => s.startsWith("toan.") || s.startsWith("hoc."), studyTopic),
    games: by((s) => s.startsWith("nghi."), gameTopic),
  };
}

function hoc(study: Seen[]): AreaStatus {
  const todo = (t: Seen | undefined) => (!t ? "Rủ con hỏi Lạc một bài đang học ở lớp." : `Nhờ con nói cách con làm một bài ${lower(t.name)}, ba mẹ chỉ nghe.`);
  const slipped = study.find((t) => t.state === "tut");
  const green = study.find((t) => t.state === "tu_lam");
  const yellow = study.find((t) => t.state === "goi_y" || t.state === "dang_tap");
  let line = "", said: (Seen | undefined)[] = [slipped];
  if (slipped) line = slipped.line;
  else if (green && yellow) { line = `Con đã tự làm được ${lower(green.name)}; ${lower(yellow.name)} thì ${yellow.state === "goi_y" ? "còn cần gợi ý" : "đang tập"}.`; said = [green, yellow]; }
  else { const one = green ?? yellow ?? study.find((t) => t.state === "lam_dung") ?? study[0]; line = one?.line ?? ""; said = [one]; }
  return area("hoc", line, first(study, ...said).flatMap(marksOf), study.map(bare), todo(slipped ?? yellow ?? green ?? study[0]));
}

function suyLuan(games: Seen[]): AreaStatus {
  const main = games.find((t) => t.state === "qua") ?? games.find((t) => t.state === "thu") ?? games[0];
  return area("suy_luan", main?.line ?? "", first(games, main).flatMap(marksOf), games.map(bare), main ? `Rủ con chơi cùng một ván ${main.name}.` : "Rủ con chơi thử một trò suy luận.");
}

/** Chỉ việc nhà ba mẹ đã xác nhận, trong kỳ, gộp theo tên việc. */
function chores(view: JourneyView): { name: string; skill: string; tries: Act[] }[] {
  const by = new Map<string, { name: string; skill: string; tries: Act[] }>();
  for (const p of view.plants) {
    if (!p.skill.startsWith("tu_lap.")) continue;
    for (const a of p.tries) {
      if (a.ok !== true || a.day < view.from) continue;
      const c = by.get(a.label) ?? { name: a.label, skill: `viec:${a.label}`, tries: [] };
      c.tries.push(a);
      by.set(a.label, c);
    }
  }
  return [...by.values()].sort((a, b) => b.tries.length - a.tries.length || (b.tries.at(-1)!.at - a.tries.at(-1)!.at));
}

function tuLap(view: JourneyView): AreaStatus {
  const list = chores(view), top = list[0];
  const n = top?.tries.length ?? 0;
  const line = !top ? "" : n >= 3 ? `Con hay ${lower(top.name)}: ${n} lần được ba mẹ xác nhận.` : `Ba mẹ đã xác nhận con ${lower(top.name)} ${n === 1 ? "một lần" : `${n} lần`}.`;
  return area("tu_lap", line, list.map((c) => ({ text: `${c.name} ${c.tries.length} lần`, tone: "thuong" })),
    list.map((c) => ({ skill: c.skill, name: c.name, line: `Ba mẹ đã xác nhận ${c.tries.length} lần.`, tries: c.tries, chart: false })),
    "Giao con một việc nhỏ, rồi xác nhận khi con làm xong.");
}

/** Từng lần con gửi, có ngày. Không gộp thành một nhận xét, không nối với bài học. */
function camXuc(view: JourneyView): AreaStatus {
  const last = view.feelings.at(-1);
  const line = last ? `Lần gần nhất, ngày ${shortDay(last.day)}, con gửi: ${lower(MOOD_LABEL[last.mood])}.` : "";
  const tries: Act[] = view.feelings.map((f) => ({ id: f.id, kind: "tam_trang", at: f.at, day: f.day, label: "Tâm trạng", by: "con", mood: f.mood, ...(f.text ? { text: f.text } : {}), ...(f.reply ? { reply: f.reply } : {}) }));
  return area("cam_xuc", line, view.feelings.slice(-3).map((f) => ({ text: MOOD_LABEL[f.mood], tone: "thuong", mood: f.mood, day: f.day })),
    last ? [{ skill: "cam_xuc", name: "Những lúc con gửi", line, tries, chart: false }] : [],
    "Hỏi con hôm nay có chuyện gì đáng nhớ, rồi nghe con kể hết.");
}

const fieldName = (f: string) => FIELD_NAME[f as FieldId] ?? f;
function thich(view: JourneyView): AreaStatus {
  const made = view.plants.filter((p) => p.skill.startsWith("lam.")).flatMap((p) => p.tries).filter((a) => a.day >= view.from && a.ok).sort((a, b) => b.at - a.at);
  // Toán là việc ở lớp hằng ngày: hỏi từ ba lần mới nói tới.
  const curious = view.curious.filter((c) => c.field !== "toan" || c.n >= 3);
  // Lĩnh vực có câu hỏi cụ thể được nói trước.
  const top = curious.find((c) => c.labels.length) ?? curious[0];
  const question = top?.labels.at(-1);
  const asked = !top ? "" : question ? `Con hỏi ${lower(question.replace(/[?.!\s]+$/, ""))}.` : `Con ${top.n >= 3 ? "hay" : "đã"} hỏi về ${lower(fieldName(top.field))}.`;
  const game = made.find((a) => a.kind === "tro");
  const built = !made.length ? "" : !game ? `Con tự ra ${made.length === 1 ? "một đề" : `${made.length} đề`}.`
    : made.length === 1 ? `Con tự làm trò ${game.label}.` : `Con tự làm ${made.length} trò và đề, trò gần nhất là ${game.label}.`;
  const topics: Topic[] = [
    ...curious.map((c) => ({ skill: `hoi:${c.field}`, name: fieldName(c.field), line: c.labels.length ? `Con hỏi: ${c.labels.slice(0, 3).join(" ")}` : `Con đã hỏi về ${lower(fieldName(c.field))}.`, tries: [], chart: false })),
    ...(made.length ? [{ skill: "lam", name: "Trò con tự làm", line: built, tries: [...made].reverse(), chart: false }] : []),
  ];
  const marks: Mark[] = [
    ...(top ? [{ text: `Hỏi về ${lower(fieldName(top.field))}`, tone: "thuong" as const }] : []),
    ...first(made, game).slice(0, 1).map((a) => ({ text: actLine(a), tone: "thuong" as const })),
    ...curious.filter((c) => c !== top).slice(0, 1).map((c) => ({ text: `Hỏi về ${lower(fieldName(c.field))}`, tone: "thuong" as const })),
  ];
  return area("thich", [asked, built].filter(Boolean).join(" "), marks, topics,
    top ? `Cùng con tìm hiểu thêm một điều về ${lower(fieldName(top.field))}.` : made.length ? "Nhờ con cho ba mẹ chơi thử trò con làm." : "Hỏi con dạo này thích tìm hiểu điều gì.");
}

export const areaStatus: AreaStatusFn = (view) => {
  const { study, games } = seen(view);
  return [hoc(study), suyLuan(games), tuLap(view), camXuc(view), thich(view)];
};

function mainLine(view: JourneyView, name: string): string {
  const { study, games } = seen(view);
  const green = study.find((t) => t.state === "tu_lam"), yellow = study.find((t) => t.state === "tut" || t.state === "goi_y" || t.state === "dang_tap");
  if (green) return `Đợt này ${name} tự làm được ${lower(green.name)}${yellow ? `, còn ${lower(yellow.name)} thì đang tập` : ""}.`;
  const passed = games.find((t) => t.state === "qua");
  if (passed) return `Đợt này ${name} đã qua mức ${passed.level} trò ${passed.name}.`;
  const top = chores(view)[0];
  if (top && top.tries.length >= 3) return `Đợt này ${name} hay ${lower(top.name)}.`;
  if (yellow) return `Đợt này ${name} đang tập ${lower(yellow.name)}.`;
  if (areaStatus(view, name).some((a) => !a.empty)) return `Mình mới ghi được vài điều về ${name}, ba mẹ xem bên dưới nhé.`;
  return `Đợt này mình chưa ghi được gì về ${name}.`;
}

export const tripLine: TripLineFn = (view, name, today = vnDay(Date.now())) => {
  // Chỉ thuật lại lần con gửi gần nhất, và chỉ khi đó là hôm nay hoặc hôm qua.
  const last = view.feelings.at(-1);
  const when = last?.day === today ? "Hôm nay" : last?.day === addDays(today, -1) ? "Hôm qua" : null;
  return [mainLine(view, name), ...(last && when ? [`${when} con kể là con ${lower(MOOD_LABEL[last.mood])}.`] : [])].join(" ");
};

export const askOne: AskOneFn = (view, name) => {
  const { study, games } = seen(view);
  const practising = study.find((t) => t.state === "tut" || t.state === "goi_y" || t.state === "dang_tap");
  if (practising) return `Nhờ ${name} chỉ ba mẹ cách làm một bài ${lower(practising.name)}. Con kẹt đâu thì cùng xem chỗ đó.`;
  const trying = games.find((t) => t.state === "thu" || t.trying);
  if (trying) return `Chơi cùng ${name} một ván ${trying.name}, để con nói con đang nghĩ gì.`;
  const green = study.find((t) => t.state === "tu_lam" || t.state === "lam_dung");
  if (green) return `Hỏi ${name}: "Bài ${lower(green.name)}, con chỉ ba mẹ cách làm được không?"`;
  const chore = chores(view)[0];
  if (chore) return `Hỏi ${name}: "Lúc ${lower(chore.name)}, chỗ nào con thấy dễ nhất?"`;
  const c = view.curious[0];
  return c ? `Hỏi ${name}: "Con biết thêm gì về ${lower(fieldName(c.field))}, kể ba mẹ nghe với?"` : null;
};

/** Thứ tự ưu tiên khi gộp thành một câu: tự làm, làm được, việc đã xác nhận, trò, đề, rồi mới đến điều đang tập. */
function phrase(a: Act): [number, string] | null {
  if (a.kind === "bai" && a.skill) return a.ok ? (a.alone ? [0, `tự làm đúng bài ${lower(a.label)}`] : [1, `làm được bài ${lower(a.label)}`]) : [6, `tập bài ${lower(a.label)}`];
  if (a.kind === "viec") return a.ok ? [2, lower(a.label)] : null;
  if (a.kind === "van") return a.ok ? [3, `qua mức ${a.level ?? 1} trò ${a.label}`] : [7, `chơi ${a.label}`];
  if (a.kind === "tro") return [4, `dựng trò ${a.label}`];
  if (a.kind === "de") return [5, "tự ra một đề"];
  if (a.kind === "hoi") return [8, a.field ? `hỏi Lạc về ${lower(fieldName(a.field))}` : "hỏi Lạc"];
  return null;
}

export const dayLine: DayLineFn = (day: DayView, name) => {
  const minutes = day.studySeconds ? Math.max(1, Math.round(day.studySeconds / 60)) : null;
  const found = day.acts.flatMap((a) => { const p = phrase(a); return p && (!a.skill || skillInfo(a.skill)) ? [p] : []; }).sort((a, b) => a[0] - b[0]);
  const parts = [...new Set(found.map(([, text]) => text))].slice(0, 3);
  return { minutes, line: parts.length ? cap(`${name} ${join(parts)}.`) : null };
};
