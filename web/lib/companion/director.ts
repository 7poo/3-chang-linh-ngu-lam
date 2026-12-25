// docs/33 mục 4: Đạo diễn chọn MỘT lời rủ. Là mã, không phải AI: cùng dữ liệu thì cùng kết quả và giải thích được.
// Thuần, không React. Không bao giờ tự rủ "Nói với Lạc" hay "Tập nói" theo suy đoán.
import { bannedIn, syllables } from "./check.ts";
import { fill } from "./engine.ts";
import { FOLLOW_UPS, type FollowUp } from "./memory.ts";
import type { CompanionView, SavedRun } from "./contract.ts";
import type { ActivityId, Script } from "./types.ts";

export type InviteScript = Pick<Script, "id" | "activity" | "title" | "invite" | "cover" | "series">;
export type InviteKind = "follow-up" | "rest" | "resume" | "new";
export type Invite = { kind: InviteKind; line: string; href: string; action: string; art: string; activity?: ActivityId };
export type InviteInput = {
  /** Ngày và giờ theo giờ gia đình (familyClock). */
  date: string; hour: number;
  view: Pick<CompanionView, "runs" | "games" | "memory" | "followUp">;
  scripts: InviteScript[];
  /** Số thứ đã chơi xong trong phiên. */
  played: number;
};

/** Trần một câu rủ (đếm tiếng). */
export const INVITE_MAX = 16;
export const REST_AFTER = 3;
const NIGHT_FROM = 20, MORNING = 6;
/** Hoạt động đạo diễn được phép rủ, theo thứ tự xoay vòng. */
const ROTATION: ActivityId[] = ["phieu-luu", "vi-sao", "day-lac", "do-vui"];
const CALM: ActivityId[] = ["phieu-luu", "vi-sao"];

const fits = (line: string) => syllables(line) <= INVITE_MAX && !bannedIn(line);
/** Câu đầu tiên vừa trần và không cấm. */
const pick = (...lines: (string | undefined)[]): string => lines.find((l) => l && fits(l)) ?? "Mình chơi cùng nhau nhé?";
const dayNo = (date: string) => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400_000) || 0;
const rotate = <T,>(list: T[], n: number): T => list[((n % list.length) + list.length) % list.length];
const hrefOf = (s: InviteScript) => `/choi/${s.activity}/${s.id}`;

export function invite(input: InviteInput): Invite {
  const { view, scripts, date, hour, played } = input;
  const code: FollowUp | null = view.followUp;
  if (code) return { kind: "follow-up", line: FOLLOW_UPS[code].ask, href: "/", action: "Trả lời", art: "chat" };
  if (played >= REST_AFTER) return { kind: "rest", line: "Chơi ba thứ rồi. Mình nghỉ mắt nhé.", href: "/", action: "Nghỉ thôi", art: "leaf" };

  const allowed = scripts.filter((s) => ROTATION.includes(s.activity));
  const byId = new Map(allowed.map((s) => [s.id, s]));
  const newest = (a: SavedRun, b: SavedRun) => b.updatedAt - a.updatedAt || a.script.localeCompare(b.script);

  const open = view.runs.filter((r) => !r.done && byId.has(r.script)).sort(newest)[0];
  if (open) {
    const s = byId.get(open.script)!;
    const title = fill(s.title, open.state.slots);
    return { kind: "resume", line: pick(`Mình đang dở "${title}". Đi tiếp nhé?`, "Mình đang chơi dở. Đi tiếp nhé?"), href: hrefOf(s), action: "Đi tiếp", art: s.cover, activity: s.activity };
  }

  const done = new Set(view.runs.filter((r) => r.done).map((r) => r.script));
  const day = dayNo(date);
  const night = hour >= NIGHT_FROM || hour < MORNING;
  const can = ROTATION.filter((a) => (!night || CALM.includes(a)) && (a === "do-vui" || allowed.some((s) => s.activity === a)));
  if (!can.length) return { kind: "new", line: "Vào đây chơi với mình nhé.", href: "/choi", action: "Đi nào", art: "star" };
  const lastAt = (a: ActivityId) => Math.max(0, ...view.runs.filter((r) => byId.get(r.script)?.activity === a).map((r) => r.updatedAt));
  // Còn bài chưa xong thì rủ hoạt động lâu chưa chơi nhất; hết sạch thì xoay đều mọi thứ theo ngày.
  const fresh = can.filter((a) => a === "do-vui" || allowed.some((s) => s.activity === a && !done.has(s.id)));
  let pool = can;
  if (fresh.length && !(allowed.length && allowed.every((s) => done.has(s.id)))) {
    // Đố vui không lưu giờ chơi: chơi rồi thì xoay cùng hoạt động lâu nhất, không coi là "cũ nhất" mãi.
    const quizzed = Object.values(view.games).some((g) => g && g.rounds > 0);
    const timed = fresh.filter((a) => !(quizzed && a === "do-vui"));
    const oldest = Math.min(...timed.map(lastAt));
    pool = fresh.filter((a) => (quizzed && a === "do-vui") || lastAt(a) === oldest);
  }
  const activity = rotate(pool, day);
  if (activity === "do-vui") return { kind: "new", line: "Đố vui với mình một ván không?", href: "/choi/do-vui", action: "Đi nào", art: "dau-hoi", activity };

  const mine = allowed.filter((s) => s.activity === activity).sort((a, b) => a.id.localeCompare(b.id));
  const slots = Object.fromEntries(view.memory.map((m) => [m.key, m.value]));
  const no = (s: InviteScript) => s.series?.no ?? 1;
  /** Tập đầu tiên chưa xong của một bộ. */
  const nextOf = (series: string) => mine.filter((s) => s.series?.id === series && !done.has(s.id)).sort((a, b) => no(a) - no(b))[0];
  // Bộ đang theo (đã chơi ít nhất một tập), mới chơi nhất đứng trước.
  const following = view.runs.filter((r) => r.done).sort(newest).map((r) => byId.get(r.script)).find((s) => s?.activity === activity && s.series && nextOf(s.series.id));
  if (following?.series) {
    const s = nextOf(following.series.id);
    return { kind: "new", line: pick(fill(s.invite, slots), `Có tập mới của ${following.series.title}. Xem không?`, "Có tập mới rồi. Đi tiếp không?"), href: hrefOf(s), action: "Đi tiếp", art: s.cover, activity };
  }
  // Bộ mới chỉ mời từ tập đầu còn chưa xong.
  const unplayed = mine.filter((s) => !done.has(s.id) && (!s.series || nextOf(s.series.id) === s));
  const s = rotate(unplayed.length ? unplayed : mine, day);
  const text = fill(s.invite, slots);
  const hero = activity === "phieu-luu" ? slots.ten_nhan_vat : undefined;
  const line = unplayed.length
    ? pick(hero ? `Có ${hero} đi cùng nhé. ${text}` : undefined, text, `Thử "${fill(s.title, slots)}" với mình không?`)
    : pick(activity === "phieu-luu" ? `Thử đường khác trong "${fill(s.title, slots)}" không?` : undefined, text);
  return { kind: "new", line, href: hrefOf(s), action: "Đi nào", art: s.cover, activity };
}

// Ô "Hỏi câu của con" khi không có AI: tìm trong tiêu đề các bài đã soạn. Không thấy thì nói chưa biết, không bịa.
const STOP = new Set("vì sao tại lại con mình tớ bị có không thế nào là gì khi cái thì mà ạ à nhỉ vậy được hay một các những của ở ra đi lên".split(" "));
const words = (s: string) => new Set(s.normalize("NFC").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w && !STOP.has(w)));

export function matchWhy<T extends Pick<Script, "title">>(question: string, scripts: T[]): T | null {
  const asked = words(question);
  let best: T | null = null, top = 0;
  for (const s of scripts) {
    const title = words(s.title);
    const hit = [...title].filter((w) => asked.has(w)).length;
    // Hai tiếng trùng, hoặc một tiếng khi đó là tất cả điều hỏi hay tất cả tiêu đề.
    const enough = hit >= 2 || (hit === 1 && (asked.size === 1 || title.size === 1));
    if (enough && hit > top) { best = s; top = hit; }
  }
  return best;
}
export const WHY_UNKNOWN = "Mình chưa biết câu này. Con hỏi người lớn rồi kể mình nghe nhé.";
