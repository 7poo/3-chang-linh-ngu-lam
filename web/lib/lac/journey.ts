// docs/39: hợp đồng và luật thuần của "Hành trình". Dùng chung cho máy chủ (server/lac/journey.ts), giao diện và kiểm thử.
// Không React, không import server. Mọi câu ở đây do mã soạn từ việc đã xảy ra; không điểm số, không phần trăm, không đoán cảm xúc.
// Ngưỡng bậc cây là đề xuất của nhóm làm, CHƯA được chuyên gia duyệt: không phải đánh giá năng lực.
import { MOOD_LABEL, MOODS, type Mood, type ParentReply } from "../growth-catalog.ts";
import { CATEGORY_INFO, type TaskCategory } from "../task-catalog.ts";

export { MOOD_LABEL, MOODS, type Mood, type ParentReply };

// ---------- kiểu ----------

export type ActKind = "hoi" | "bai" | "tro" | "van" | "de" | "viec" | "tam_trang" | "ke" | "ghi"; // ke: con kể; ghi: ba mẹ ghi
export type Skill = string;
export type Act = {
  id: string; kind: ActKind;
  at: number; // ms
  day: string; // YYYY-MM-DD theo giờ Việt Nam
  skill?: Skill; // không có skill thì không vẽ cây (vd chỉ xem giải, việc chưa được xác nhận)
  field?: string; // chỉ loại "hoi": mã trong FIELDS
  label: string; // TÊN của điều đó (tên trò, tên bài, tên việc, câu hỏi trong kho); câu đầy đủ lấy từ actLine()
  ok?: boolean; // đúng/qua/đã xác nhận; bỏ trống = chưa chấm
  alone?: boolean; // tự làm, không cần gợi ý
  level?: number; // van: mức ván 1..5; bai: cỡ số của đề 1..5
  variant?: string; // bai/van: dấu vân của đề hay bàn chơi (hash số, hạt giống), không phải nội dung
  ref?: string; // mã trò (tro/van/de) hoặc mã việc (viec)
  mine?: boolean; // việc con tự nhận
  cat?: TaskCategory; // loại việc (kind "viec"), để vẽ đúng hình
  mood?: Mood; text?: string; by: "app" | "con" | "ba_me"; reply?: ParentReply;
};
type PlantBase = { skill: Skill; group: string; name: string; line: string; tries: Act[]; next?: Next };
/**
 * "cay": bốn nhóm có bậc. "dem": Sáng tạo và Tự lập, chỉ kể thứ đã có (n), không bậc.
 * best: hoa TỪNG ĐẠT ở mức cao nhất (không mất); from/to: ngày của ba đề làm nên hoa; kept: sau một tuần vẫn tự làm được đề mới.
 * trying: mức dễ đã qua, đang thử mức này.
 */
export type Plant = PlantBase & (
  | { form: "cay"; stage: 1 | 2 | 3; trying?: number; best?: { level: number; from: string; to: string; kept: boolean } }
  | { form: "dem"; n: number }
);
export type MoodNote = { at: number; mood: Mood; text?: string };
export type Feeling = MoodNote & { day: string; id: string; reply?: ParentReply };
/** ref: mã trò (game), đề mới để gửi POST /api/tutor (lesson), hoặc ý đưa cho Xưởng (idea). */
export type Next = { text: string; open: { kind: "game" | "lesson" | "idea"; ref: string; level?: number } };
export type Milestone = { id: string; at: number; day: string; label: string; skill?: Skill; act: string };
export type Pair = { skill: Skill; name: string; then: Act; now: Act };
/** `moods`: MỌI lần con chia sẻ trong ngày, theo giờ. Rỗng = "chưa chia sẻ". */
export type DayView = { day: string; acts: Act[]; moods: MoodNote[]; ask: string | null; milestones: Milestone[]; studySeconds?: number };
export type JourneyView = {
  from: string; to: string;
  plants: Plant[]; // tính trên MỌI lần đã ghi tới ngày `to` (cây không biến mất khi đổi khoảng xem)
  milestones: Milestone[]; // chỉ cột mốc rơi trong [from, to]
  pairs: Pair[]; // như plants
  curious: { field: string; n: number; labels: string[] }[]; // trong [from, to]
  days: { day: string; n: number; kinds: ActKind[] }[]; // chỉ ngày có gì đó, tăng dần
  feelings: Feeling[]; // "Những lúc con kể" trong [from, to]: chỉ những lần có thật, tăng dần; không gán cho cả ngày
  made: number; // số trò và đề làm ra trong [from, to]
  on: boolean; // false: ba mẹ chưa bật "Ghi lại hành trình của con"; mọi mảng rỗng
};
/** game: mã trò (cả trò mẫu) + mức nên mở; lesson: ĐỀ MỚI cùng dạng (mở bằng POST /api/tutor, không phải mã bài); task: mã việc. */
export type Hello = { text: string; act: Act; open?: { kind: "game" | "lesson" | "task"; ref: string; level?: number } } | null;

// ---------- danh mục ----------

export const GROUPS = [
  { id: "toan", name: "Toán và học" },
  { id: "suy_luan", name: "Suy luận" },
  { id: "ke_hoach", name: "Lập kế hoạch · Trò vẽ đường" },
  { id: "quy_luat", name: "Tính nhanh, tìm quy luật, phân loại" },
  { id: "sang_tao", name: "Sáng tạo" },
  { id: "tu_lap", name: "Tự lập" },
] as const;
export type GroupId = (typeof GROUPS)[number]["id"];
export const GROUP_NAME = Object.fromEntries(GROUPS.map((g) => [g.id, g.name])) as Record<GroupId, string>;

/** Tên trò suy luận, một chỗ duy nhất: câu tình trạng, cây và giao diện cùng gọi một tên. */
export const GAME_NAME: Record<string, string> = {
  "nghi.suy_luan": "Phá án", "nghi.mat_ma": "Mật mã", "nghi.can": "Cân", "nghi.duong": "Vẽ đường", "nghi.tinh": "Tính nhanh", "nghi.day": "Tìm quy luật", "nghi.phan_loai": "Phân loại",
};

const SKILLS: Record<string, { group: GroupId; name: string }> = {
  "toan.cong": { group: "toan", name: "Phép cộng" },
  "toan.tru": { group: "toan", name: "Phép trừ" },
  "toan.nhan": { group: "toan", name: "Phép nhân" },
  "toan.chia": { group: "toan", name: "Phép chia" },
  "toan.phan_so": { group: "toan", name: "Phân số" },
  "toan.phan_tram": { group: "toan", name: "Phần trăm" },
  "toan.hinh": { group: "toan", name: "Hình học" },
  "toan.do_luong": { group: "toan", name: "Đo lường và thời gian" },
  "toan.so": { group: "toan", name: "Tính và so sánh số" },
  "toan.loi_van": { group: "toan", name: "Toán có lời văn" },
  "hoc.tieng_viet": { group: "toan", name: "Tiếng Việt" },
  "hoc.tieng_anh": { group: "toan", name: "Tiếng Anh" },
  "hoc.khoa_hoc": { group: "toan", name: "Khoa học" },
  "hoc.su_dia": { group: "toan", name: "Lịch sử và Địa lí" },
  "hoc.khac": { group: "toan", name: "Bài học khác" },
  "nghi.suy_luan": { group: "suy_luan", name: `Suy luận · ${GAME_NAME["nghi.suy_luan"]}` },
  "nghi.mat_ma": { group: "suy_luan", name: "Suy luận · Mật mã" },
  "nghi.can": { group: "suy_luan", name: "Suy luận · Cân" },
  "nghi.duong": { group: "ke_hoach", name: "Lập kế hoạch · Trò vẽ đường" },
  "nghi.tinh": { group: "quy_luat", name: "Tính nhanh" },
  "nghi.day": { group: "quy_luat", name: "Tìm quy luật" },
  "nghi.phan_loai": { group: "quy_luat", name: "Phân loại" },
  "lam.tro": { group: "sang_tao", name: "Dựng trò chơi" },
  "lam.de": { group: "sang_tao", name: "Tự ra đề" },
};
/** Việc nhà được tính vào Tự lập (chỉ khi ba mẹ đã xác nhận). Học, đọc, vận động... không tính ở nhóm này. */
export const SELF_CARE: readonly TaskCategory[] = ["viec_nha", "ca_nhan", "cap", "gia_dinh"];
for (const c of SELF_CARE) SKILLS[`tu_lap.${c}`] = { group: "tu_lap", name: CATEGORY_INFO[c].label };

export const skillInfo = (skill: Skill): { group: GroupId; name: string } | null => (Object.hasOwn(SKILLS, skill) ? SKILLS[skill] : null);
export const ALL_SKILLS: readonly Skill[] = Object.keys(SKILLS);

/** Loại suy nghĩ của Xưởng (GameSpec.brain.t) thành điều đã tập. */
export const BRAINS = ["luat", "tinh", "day", "tu", "duong", "suy_luan", "mat_ma", "can"] as const;
export type BrainType = (typeof BRAINS)[number];
export const BRAIN_SKILL: Record<BrainType, Skill> = { luat: "nghi.phan_loai", tu: "nghi.phan_loai", tinh: "nghi.tinh", day: "nghi.day", duong: "nghi.duong", suy_luan: "nghi.suy_luan", mat_ma: "nghi.mat_ma", can: "nghi.can" };
export const isBrain = (v: unknown): v is BrainType => typeof v === "string" && (BRAINS as readonly string[]).includes(v);

export const FIELDS = [
  { id: "toan", name: "Toán" },
  { id: "tieng_viet", name: "Tiếng Việt" },
  { id: "tieng_anh", name: "Tiếng Anh" },
  { id: "co_the", name: "Cơ thể người" },
  { id: "con_vat", name: "Con vật" },
  { id: "cay_coi", name: "Cây cối" },
  { id: "troi_dat", name: "Trời đất và vũ trụ" },
  { id: "thuc_an", name: "Thức ăn" },
  { id: "do_vat", name: "Đồ vật và máy móc" },
  { id: "su_dia", name: "Lịch sử và Địa lí" },
] as const;
export type FieldId = (typeof FIELDS)[number]["id"];
export const FIELD_NAME = Object.fromEntries(FIELDS.map((f) => [f.id, f.name])) as Record<FieldId, string>;

/** Dạng bài của Lạc giảng (Lesson.kind, Lesson.subject) thành điều đã tập. */
export function lessonSkill(kind: string, subject: string): Skill {
  if (subject !== "toan") return subject === "tieng-viet" ? "hoc.tieng_viet" : subject === "tieng-anh" ? "hoc.tieng_anh" : subject === "khoa-hoc" ? "hoc.khoa_hoc" : subject === "su-dia" ? "hoc.su_dia" : "hoc.khac";
  const rules: [RegExp, Skill][] = [
    [/^phan-(so|con-lai)/, "toan.phan_so"],
    [/phan-tram|^giam-gia|^tim-ti-so/, "toan.phan_tram"],
    [/^(chu-vi|dien-tich|hcn|vuong|goc|loai-goc|lap-phuong|hop-|trung-diem|tim-cao|tim-day|lat-gach)/, "toan.hinh"],
    [/^(doi-don-vi|so-sanh-don-vi|gio-kem|doc-dong-ho|thoi-gian|chuyen-dong|dem-tien)/, "toan.do_luong"],
    [/^(thu-tu|tim-x|lam-tron|so-sanh-so|trung-binh)/, "toan.so"],
    [/^cong-/, "toan.cong"], [/^(tru-|bot-)/, "toan.tru"], [/^nhan-/, "toan.nhan"], [/^chia-/, "toan.chia"],
  ];
  return rules.find(([re]) => re.test(kind))?.[1] ?? "toan.loi_van";
}

// ---------- ngày (giờ Việt Nam) ----------

const VN = 7 * 3600_000;
export const vnDay = (ms: number): string => new Date(ms + VN).toISOString().slice(0, 10);
export const vnTime = (ms: number): string => new Date(ms + VN).toISOString().slice(11, 16);
export const addDays = (day: string, n: number): string => new Date(Date.parse(day + "T00:00:00Z") + n * 86_400_000).toISOString().slice(0, 10);
export const daysBetween = (a: string, b: string): number => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86_400_000);
/** Cùng giờ thì giữ thứ tự đưa vào (thứ tự ghi). */
const byAt = (a: Act, b: Act) => a.at - b.at;

// ---------- câu cho một việc ----------

export function actLine(a: Act): string {
  switch (a.kind) {
    case "hoi": return a.field && a.label === FIELD_NAME[a.field as FieldId] ? `Con hỏi Lạc về ${a.label}` : `Con hỏi: ${a.label}`;
    case "bai":
      if (!a.skill) return `Con đã xem cách làm: ${a.label}`;
      return a.ok ? (a.alone ? `Tự làm đúng: ${a.label}` : `Đã làm đúng: ${a.label}`) : `Đang tập: ${a.label}`;
    case "tro": return `Dựng trò ${a.label}`;
    case "van": return `${a.label}: ${a.ok ? "qua" : "chưa qua"} mức ${a.level ?? 1}`;
    case "de": return `Tự ra đề: ${a.label}`;
    case "viec": return a.ok ? `Xong việc (ba mẹ đã xác nhận): ${a.label}` : `Con báo đã làm: ${a.label}`;
    case "tam_trang": return a.mood ? `Con thấy ${MOOD_LABEL[a.mood].toLocaleLowerCase("vi")}` : "Tâm trạng của con";
    case "ke": return "Con kể một điều";
    case "ghi": return "Ba mẹ ghi lại";
  }
}

// ---------- cây ----------

/** Những lần có chấm đúng/chưa của một điều. Lần chưa chấm (đang làm dở) vẫn là "đã thử". */
const judged = (tries: Act[]) => tries.filter((a) => a.ok !== undefined);
const good = (a: Act) => a.ok === true && a.alone === true;
const levelOf = (a: Act) => a.level ?? 1;
/**
 * Ván trò tính là "tự làm": thắng, có từ 3 câu đố, sai tối đa 1 lần, không dùng gợi ý. Thiếu số nào thì là KHÔNG.
 * (Đề tự ra chỉ một bàn một câu nên tự nhiên không đạt.)
 */
export const aloneWin = (puzzles: number | null, errors: number | null, hint = false): boolean => !hint && puzzles !== null && puzzles >= 3 && errors !== null && errors <= 1;
/** Cỡ số của một đề: 1 (tới 10) .. 5 (trên 10 000). */
export const numberLevel = (values: number[]): number => {
  const top = Math.max(0, ...values.filter(Number.isFinite).map(Math.abs));
  return top <= 10 ? 1 : top <= 100 ? 2 : top <= 1000 ? 3 : top <= 10_000 ? 4 : 5;
};

const day_month = (day: string) => `${Number(day.slice(8, 10))}/${Number(day.slice(5, 7))}`;
/** "12–14/12" khi cùng tháng, "28/11–2/12" khi khác tháng. */
const span = (from: string, to: string) => (from === to ? day_month(to) : from.slice(0, 7) === to.slice(0, 7) ? `${Number(from.slice(8, 10))}–${day_month(to)}` : `${day_month(from)}–${day_month(to)}`);

/** Lần tự làm đúng có đủ bằng chứng (đề nào, mức nào), mỗi đề chỉ một lần, theo thứ tự thời gian. */
function evidence(list: Act[]): Act[] {
  const seen = new Set<string>();
  return list.filter((a) => {
    if (!good(a) || a.variant === undefined || a.level === undefined || seen.has(a.variant)) return false;
    seen.add(a.variant);
    return true;
  });
}
type Flower = { level: number; from: string; to: string; kept: boolean };
/** Hoa ở mức L: ba đề khác nhau từ mức L trở lên đều tự làm đúng, trải ít nhất hai ngày. Trả mức cao nhất TỪNG đạt. */
function bestFlower(list: Act[]): Flower | undefined {
  const all = evidence(list);
  const flowers = [...new Set(all.map(levelOf))].sort((a, b) => b - a).flatMap((level): Flower[] => {
    const at = all.filter((a) => levelOf(a) >= level);
    const i = at.findIndex((a, n) => n >= 2 && a.day !== at[0].day);
    if (i < 0) return [];
    const from = at[0].day, to = at[i].day;
    // Đề mới (chưa từng gặp trước đó), cùng mức trở lên, cách ngày đạt hoa ít nhất 7 ngày.
    const kept = at.some((a) => daysBetween(to, a.day) >= PAIR_MIN_DAYS && list.findIndex((x) => x.variant === a.variant) === list.indexOf(a));
    return [{ level, from, to, kept }];
  });
  // Dấu "sau một tuần" đã đạt ở mức thấp hơn thì không mất khi hoa lên mức cao hơn.
  const best = flowers[0];
  return best && { ...best, kept: best.kept || flowers.some((f) => f.kept && f.to < best.to) };
}

export const isCounted = (skill: Skill): boolean => skill.startsWith("lam.") || skill.startsWith("tu_lap.");
const countLine = (skill: Skill, n: number) => (skill === "lam.tro" ? `Đã dựng ${n} trò` : skill === "lam.de" ? `Đã tự ra ${n} đề` : `Ba mẹ đã xác nhận ${n} việc`);

function lineOf(skill: Skill, stage: 1 | 2 | 3, list: Act[], best: Flower | undefined): string {
  if (stage === 3) return `${span(best!.from, best!.to)}, con tự làm đúng 3 đề khác nhau`;
  const alone = evidence(list).length;
  if (stage === 2) return alone ? `Đã tự làm được ${alone} lần` : skill.startsWith("nghi.") ? "Đã qua được một ván" : "Đã làm đúng";
  return "Con đã thử";
}

/** `now`: có thì mỗi cây kèm một việc tiếp nối (`next`). */
export function plantsOf(acts: Act[], now?: number): Plant[] {
  const by = new Map<Skill, Act[]>();
  for (const a of [...acts].sort(byAt)) if (a.skill && skillInfo(a.skill)) by.set(a.skill, [...(by.get(a.skill) ?? []), a]);
  const out: Plant[] = [];
  for (const [skill, tries] of by) {
    const info = skillInfo(skill)!, list = judged(tries);
    const next = now === undefined ? undefined : nextFor(tries, now)[0];
    const base = { skill, group: info.group, name: info.name, tries };
    if (isCounted(skill)) {
      const n = list.filter((a) => a.ok).length;
      if (n) out.push({ ...base, form: "dem", n, line: countLine(skill, n), ...(next ? { next } : {}) });
      continue;
    }
    const best = bestFlower(list);
    // Cây không héo: hoa đã từng đạt thì giữ.
    const stage: 1 | 2 | 3 = best ? 3 : list.some((a) => a.ok) ? 2 : 1;
    const last = list[list.length - 1], passed = Math.max(0, ...list.filter((a) => a.ok).map(levelOf));
    const trying = last && last.ok === false && passed > 0 && levelOf(last) > passed ? levelOf(last) : undefined;
    const line = lineOf(skill, stage, list, best) + (trying === undefined ? "" : skill.startsWith("nghi.") ? `, đang thử mức ${trying}` : ", đang thử bài khó hơn");
    const more: Next | undefined = next ?? (now !== undefined && stage < 3 ? { text: "Thử một trò để tập thêm nhé?", open: { kind: "idea", ref: `Làm trò chơi để tập ${info.name.toLocaleLowerCase("vi")}` } } : undefined);
    out.push({ ...base, form: "cay", stage, line, ...(best ? { best } : {}), ...(trying === undefined ? {} : { trying }), ...(more ? { next: more } : {}) });
  }
  const order = (g: string) => GROUPS.findIndex((x) => x.id === g);
  return out.sort((a, b) => order(a.group) - order(b.group) || ALL_SKILLS.indexOf(a.skill) - ALL_SKILLS.indexOf(b.skill));
}

// ---------- cột mốc, Hồi đó ↔ Bây giờ ----------

export function milestonesOf(acts: Act[]): Milestone[] {
  const seen = new Map<string, Milestone>();
  const mark = (id: string, a: Act, label: string) => {
    if (!seen.has(id)) seen.set(id, { id, at: a.at, day: a.day, label, ...(a.skill ? { skill: a.skill } : {}), act: a.id });
  };
  for (const a of [...acts].sort(byAt)) {
    const name = a.skill ? skillInfo(a.skill)?.name : undefined;
    if (a.kind === "bai" && name && good(a)) mark(`moc.bai.${a.skill}`, a, `Lần đầu tự làm đúng: ${name}`);
    if (a.kind === "van" && name && a.ok && (a.level ?? 0) >= 3) mark(`moc.muc3.${a.skill}`, a, `Lần đầu qua mức 3: ${name}`);
    if (a.kind === "tro") mark("moc.tro", a, "Trò chơi đầu tiên con dựng");
    if (a.kind === "de") mark("moc.de", a, "Đề đầu tiên con tự ra");
    if (a.kind === "viec" && a.mine) mark("moc.viec", a, "Việc đầu tiên con tự nhận");
  }
  return [...seen.values()].sort((a, b) => a.at - b.at);
}

export const PAIR_MIN_DAYS = 7;
/** 0 chưa được, 1 đã làm đúng, 2 tự làm. */
const rank = (a: Act) => (good(a) ? 2 : a.ok ? 1 : 0);
/** Lần đầu và lần gần nhất KHÔNG kém hơn: cùng mức hoặc mức cao hơn, kết quả không tệ hơn. Không có thì không ghép. */
export function pairsOf(acts: Act[]): Pair[] {
  return plantsOf(acts).flatMap((p) => {
    const list = judged(p.tries), then = list[0];
    const now = then && list.filter((a) => levelOf(a) >= levelOf(then) && rank(a) >= rank(then) && daysBetween(then.day, a.day) >= PAIR_MIN_DAYS).at(-1);
    return then && now ? [{ skill: p.skill, name: p.name, then, now }] : [];
  });
}

// ---------- ngày và khoảng ----------

const moodsOf = (acts: Act[]): MoodNote[] => [...acts].sort(byAt).flatMap((a) => (a.by === "con" && a.mood ? [{ at: a.at, mood: a.mood, ...(a.text ? { text: a.text } : {}) }] : []));

/** Một câu ba mẹ hỏi con tối nay, chỉ dựa trên việc đã làm; không hỏi vì sao con buồn. */
function askOf(acts: Act[]): string | null {
  const last = (kind: ActKind) => [...acts].sort(byAt).filter((a) => a.kind === kind).at(-1);
  const tro = last("tro"), de = last("de"), viec = last("viec"), hoi = last("hoi");
  // Mời con kể cách làm, không kiểm tra lỗi: chỉ hỏi về điều con đã làm được.
  const passed = [...acts].sort(byAt).filter((a) => a.ok && a.skill), bai = passed.filter((a) => a.kind === "bai").at(-1), van = passed.filter((a) => a.kind === "van").at(-1);
  if (tro) return `Trò ${tro.label} chơi sao để thắng, con chỉ ba mẹ nhé?`;
  if (de) return "Con đố ba mẹ đề con vừa ra được không?";
  if (bai) return `Bài ${bai.label}, con nghĩ ra bằng cách nào?`;
  if (hoi) return hoi.field && hoi.label === FIELD_NAME[hoi.field as FieldId] ? `Hôm nay con biết thêm gì về ${hoi.label}?` : `"${hoi.label}" Con kể ba mẹ nghe được không?`;
  if (viec) return `Làm "${viec.label}", con thấy chỗ nào dễ nhất?`;
  if (van) return `Ván ${van.label}, con nghĩ ra bằng cách nào?`;
  return null;
}

export function dayViewOf(acts: Act[], day: string): DayView {
  const today = acts.filter((a) => a.day === day).sort(byAt);
  return { day, acts: today, moods: moodsOf(today), ask: askOf(today), milestones: milestonesOf(acts.filter((a) => a.day <= day)).filter((m) => m.day === day) };
}

export function journeyViewOf(acts: Act[], from: string, to: string, on = true, now = Date.parse(`${to}T23:59:00+07:00`)): JourneyView {
  if (!on) return { from, to, plants: [], milestones: [], pairs: [], curious: [], days: [], feelings: [], made: 0, on: false };
  const upto = acts.filter((a) => a.day <= to).sort(byAt), inside = upto.filter((a) => a.day >= from);
  const curious = new Map<string, { field: string; n: number; labels: string[] }>();
  for (const a of inside) {
    if (a.kind !== "hoi" || !a.field) continue;
    const c = curious.get(a.field) ?? { field: a.field, n: 0, labels: [] };
    c.n++;
    if (a.label !== FIELD_NAME[a.field as FieldId] && !c.labels.includes(a.label)) c.labels.push(a.label);
    curious.set(a.field, c);
  }
  const days = new Map<string, Act[]>();
  for (const a of inside) days.set(a.day, [...(days.get(a.day) ?? []), a]);
  return {
    from, to, on: true,
    plants: plantsOf(upto, now),
    milestones: milestonesOf(upto).filter((m) => m.day >= from),
    pairs: pairsOf(upto),
    curious: [...curious.values()].sort((a, b) => b.n - a.n || a.field.localeCompare(b.field)),
    days: [...days].sort(([a], [b]) => a.localeCompare(b)).map(([day, list]) => ({ day, n: list.length, kinds: [...new Set(list.map((a) => a.kind))] })),
    feelings: inside.flatMap((a) => (a.by === "con" && a.mood ? [{ id: a.id, at: a.at, day: a.day, mood: a.mood, ...(a.text ? { text: a.text } : {}), ...(a.reply ? { reply: a.reply } : {}) }] : [])),
    made: inside.filter((a) => a.kind === "tro" || a.kind === "de").length,
  };
}

// ---------- lời chào ----------

export const HELLO_DAYS = 14;
/** Một câu chào từ việc có thật mới nhất trong 14 ngày. Không nhắc tâm trạng, lời kể; không trách vì vắng. */
export function helloOf(acts: Act[], today: string): Hello {
  const act = [...acts].sort(byAt).filter((a) => {
    const d = daysBetween(a.day, today);
    if (d < 0 || d > HELLO_DAYS) return false;
    return a.kind === "tro" || a.kind === "van" || a.kind === "de" || a.kind === "viec" || a.kind === "hoi" || (a.kind === "bai" && !!a.skill);
  }).at(-1);
  if (!act) return null;
  const d = daysBetween(act.day, today), when = d === 0 ? "Hôm nay" : d === 1 ? "Hôm qua" : d < 7 ? "Hôm trước" : "Tuần trước";
  const problem = act.kind === "bai" && act.skill ? freshProblem(act.skill, today, act.level) : null;
  const open = act.ref && (act.kind === "tro" || act.kind === "van" || act.kind === "de") ? { kind: "game" as const, ref: act.ref, level: levelToPlay(act) }
    : act.ref && act.kind === "viec" ? { kind: "task" as const, ref: act.ref }
    : problem ? { kind: "lesson" as const, ref: problem, level: act.level ?? 2 } : undefined;
  const text = act.kind === "tro" ? `${when} con dựng trò ${act.label}.`
    : act.kind === "van" ? `${when} con chơi ${act.label}, ${act.ok ? "qua" : "mới tới"} mức ${act.level ?? 1}.`
    : act.kind === "de" ? `${when} con tự ra một đề.`
    : act.kind === "viec" ? `${when} con làm xong việc "${act.label}".`
    : act.kind === "bai" ? (act.ok ? `${when} con làm được bài ${act.label}.` : `${when} con đang tập bài ${act.label}.`)
    : act.field && act.label === FIELD_NAME[act.field as FieldId] ? `${when} con hỏi mình về ${act.label}.` : `${when} con hỏi: ${act.label}`;
  return { text, act, ...(open ? { open } : {}) };
}

// ---------- tiếp nối ----------

/** Số đổi theo ngày, cố định trong ngày. */
const dayNumber = (day: string) => Math.floor(Date.parse(day + "T00:00:00Z") / 86_400_000);

/** Mức nên mở tiếp: ván vừa qua thì lên một mức (trần 5), chưa qua thì giữ; trò mới dựng thì từ mức 1. */
const levelToPlay = (a: Act): number => (a.kind !== "van" ? 1 : Math.min(5, levelOf(a) + (a.ok ? 1 : 0)));

/**
 * Đề số khác cùng dạng, cùng cỡ số (mức 1..5 theo numberLevel), do mã soạn để bộ giải của Lạc đọc được.
 * Bốn phép tính, phân số, chu vi và diện tích; dạng khác trả null.
 */
export function freshProblem(skill: Skill, day: string, level = 2): string | null {
  const n = dayNumber(day), l = Math.min(5, Math.max(1, Math.round(level)));
  /** Số trong [lo, hi], đổi theo ngày. */
  const pick = (lo: number, hi: number, salt: number) => lo + ((((n * 7919 + salt * 104_729) % (hi - lo + 1)) + (hi - lo + 1)) % (hi - lo + 1));
  const top = 10 ** l, low = l === 1 ? 2 : 10 ** (l - 1) + 1; // số lớn nhất của đề nằm trong (10^(l-1), 10^l]
  if (skill === "toan.cong") { const a = pick(low, l === 1 ? 6 : top - 1, 1); return `${a} + ${pick(2, l === 1 ? 4 : a, 2)} = ?`; }
  if (skill === "toan.tru") { const a = pick(l === 1 ? 6 : low, top - 1, 1); const b = pick(2, l === 1 ? 5 : a - 1, 2); return l >= 4 ? `${a} trừ ${b} bằng bao nhiêu?` : `${a} - ${b} = ?`; } // số dài viết dấu "-" bị cổng riêng tư tưởng là số điện thoại
  if (skill === "toan.nhan") return l === 1 ? `${pick(2, 5, 1)} x ${pick(2, 5, 2)} = ?` : `${pick(low + 1, top - 1, 1)} x ${pick(3, 9, 2)} = ?`;
  if (skill === "toan.chia") {
    if (l === 1) { const b = pick(2, 3, 1); return `${b * pick(2, 3, 2)} : ${b} = ?`; }
    const b = pick(3, 9, 1), q = pick(Math.floor((low - 1) / b) + 1, Math.floor((top - 1) / b), 2);
    return `${b * q} : ${b} = ?`;
  }
  if (skill === "toan.phan_so") {
    const d = pick(5, 9, 1), a = pick(1, d - 2, 2), b = pick(1, d - 1 - a, 3);
    if (l === 1) return n % 2 ? `${a}/${d} + ${b}/${d} = ?` : `${a + b}/${d} - ${b}/${d} = ?`;
    const k = pick(Math.floor(10 / d) + 1, l === 2 ? 11 : 40, 4);
    return n % 2 ? `${a}/${d} của ${d * k} là bao nhiêu?` : `${a}/${d} + ${b}/${d} = ?`;
  }
  if (skill === "toan.hinh") {
    const hi = l === 1 ? 10 : Math.min(top, 1000), lo = l === 1 ? 3 : Math.min(low, 101), unit = l >= 3 ? "m" : "cm";
    const a = pick(lo + 1, hi, 1), b = pick(2, a - 1, 2);
    return n % 2 ? `Tính chu vi hình chữ nhật dài ${a} ${unit}, rộng ${b} ${unit}` : `Tính diện tích hình chữ nhật dài ${a} ${unit}, rộng ${b} ${unit}`;
  }
  return null;
}

export const NEXT_MAX = 3;
/**
 * Tối đa ba việc nối với điều con vừa làm thật (14 ngày), mở bằng một chạm. Câu đổi theo ngày chẵn/lẻ và thứ tự xoay vòng,
 * nên không lặp một câu hai ngày liền. Không có lịch sử thì rỗng. Không dựa vào tâm trạng, lời kể; không trách, không giục.
 */
export function nextFor(acts: Act[], now: number): Next[] {
  const today = vnDay(now), turn = dayNumber(today), found: Next[] = [], used = new Set<string>();
  const say = (two: [string, string]) => two[turn % 2];
  for (const a of [...acts].sort(byAt).reverse()) {
    const ago = daysBetween(a.day, today);
    if (ago < 0 || ago > HELLO_DAYS || a.at > now) continue;
    const when = ago === 0 ? "Hôm nay" : ago === 1 ? "Hôm qua" : ago < 7 ? "Hôm trước" : "Tuần trước";
    let key = "", next: Next | null = null;
    if ((a.kind === "van" || a.kind === "tro" || a.kind === "de") && a.ref) {
      key = `game:${a.ref}`;
      const lv = a.level ?? 1, up = Math.min(5, lv + 1);
      const extra = a.skill === "nghi.duong" && up >= 4 ? " (bàn có khóa)" : "";
      next = a.kind !== "van" ? { text: say([`${when} con ${a.kind === "tro" ? `dựng trò ${a.label}` : "tự ra một đề"}. Chơi thử nhé?`, `${a.kind === "tro" ? `Trò ${a.label}` : "Đề con ra"} đang đợi người chơi. Con mở nhé?`]), open: { kind: "game", ref: a.ref, level: 1 } }
        : a.ok && up > lv ? { text: say([`${when} con qua ${a.label} mức ${lv}. Thử mức ${up}${extra} nhé?`, `${a.label}: qua mức ${lv} rồi, mức ${up}${extra} đang đợi con.`]), open: { kind: "game", ref: a.ref, level: up } }
        : { text: say([`${when} con chơi ${a.label} mức ${lv}. Chơi một bàn mới nhé?`, `Có bàn ${a.label} mới ở mức ${lv}. Con thử không?`]), open: { kind: "game", ref: a.ref, level: lv } };
    } else if (a.kind === "bai" && a.skill) {
      key = `bai:${a.skill}`;
      const problem = freshProblem(a.skill, today, a.level), name = skillInfo(a.skill)!.name.toLocaleLowerCase("vi");
      if (problem) next = { text: say([`${when} con tập ${name}. Thử một đề số khác nhé?`, `Có đề ${name} mới, số khác. Con làm thử không?`]), open: { kind: "lesson", ref: problem, level: a.level ?? 2 } };
    } else if (a.kind === "hoi" && a.field && a.label !== FIELD_NAME[a.field as FieldId]) {
      key = `hoi:${a.field}`;
      next = { text: say([`${when} con hỏi: ${a.label} Mình làm một trò chơi về chuyện đó nhé?`, `Con từng hỏi: ${a.label} Muốn làm trò chơi về chuyện đó không?`]), open: { kind: "idea", ref: `Làm trò chơi về chuyện: ${a.label}` } };
    }
    if (!next || used.has(key)) continue;
    used.add(key);
    found.push(next);
    if (found.length === 6) break;
  }
  const from = found.length ? turn % found.length : 0;
  return [...found.slice(from), ...found.slice(0, from)].slice(0, NEXT_MAX);
}
