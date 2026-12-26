// docs/39: gọi API Hành trình và bộ dữ liệu giả 60 ngày. Không React. Nhật ký (tâm trạng, ghi chú, lời đáp) ở lib/journal-client.ts.
import { ApiError, expectHeader, newKey } from "../api.ts";
import { addDays, aloneWin, dayViewOf, helloOf, journeyViewOf, nextFor, type Act, type BrainType, type DayView, type Hello, type JourneyView, type Next } from "./journey.ts";

export async function call<T>(method: string, path: string, body?: unknown, headers: Record<string, string> = {}, f: typeof fetch = fetch): Promise<T> {
  const who = expectHeader();
  let res: Response;
  try {
    res = await f(path, {
      method, credentials: "same-origin", cache: "no-store", signal: AbortSignal.timeout(15_000),
      headers: { ...(body !== undefined ? { "content-type": "application/json" } : {}), ...(who ? { "x-lac-expect": who } : {}), ...headers },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(0, "network", "Mạng chập chờn. Thử lại nhé.");
  }
  const data = (await res.json().catch(() => null)) as { error?: { code: string; message: string } } | null;
  if (!res.ok || data === null) throw new ApiError(res.status, data?.error?.code ?? "internal", data?.error?.message ?? "Có lỗi. Thử lại nhé.");
  return data as T;
}
const q = (o: Record<string, string | null | undefined>) => {
  const s = new URLSearchParams(Object.entries(o).filter((e): e is [string, string] => !!e[1])).toString();
  return s ? `?${s}` : "";
};

/** `childId`: ba mẹ bắt buộc; con thì bỏ (null). Không truyền from/to: 30 ngày gần nhất. */
export const getJourney = (childId: string | null, from?: string, to?: string) => call<JourneyView>("GET", `/api/lac/journey${q({ child: childId, from, to })}`);
export const getDay = (childId: string | null, day?: string) => call<DayView>("GET", `/api/lac/journey/day${q({ child: childId, day })}`);
export const getHello = async (): Promise<Hello> => (await call<{ hello: Hello }>("GET", "/api/lac/journey/hello")).hello;
/** Lời chào và tối đa ba việc tiếp nối (rỗng: dùng gợi ý cũ). */
export const getNext = () => call<{ hello: Hello; next: Next[] }>("GET", "/api/lac/journey/hello");

/** Ghi việc phụ: hỏng (mất mạng, chưa bật quyền) thì trả false, trò chơi vẫn chạy. Gọi lại cùng `key` không ghi đôi. */
async function record(body: Record<string, unknown>): Promise<boolean> {
  try { return (await call<{ recorded: boolean }>("POST", "/api/lac/journey", body)).recorded; } catch { return false; }
}

// ----- ván chơi: xin mã lúc bắt đầu, báo kết quả lúc hết; hỏng thì giữ trong bộ nhớ trang và gửi lại -----

/** Một ván đang chơi. `who`: danh tính lúc bắt đầu; đổi trẻ hay trả máy thì kết quả chưa gửi bị bỏ, không ghi nhầm người. */
export type Play = { key: string; who: string | null; brain: BrainType; level: number; gameId?: string; ticket: Promise<string | null> };
export type PlayResult = {
  won: boolean;
  errors: number; // số lần chọn sai trong ván (State.hits)
  seed?: number; // hạt giống của bàn (State.seed): để làm lại cùng bàn chỉ tính một lần; thiếu thì không lên hoa được
  hint?: boolean; // ván có dùng gợi ý
  gameId?: string; // chỉ cần khi trò được cất SAU lúc ván bắt đầu
};

const whoHeader = (who: string | null): Record<string, string> => (who ? { "x-lac-expect": who } : {});
/** Lỗi do đường truyền hay máy chủ bận thì đáng gửi lại; máy chủ đã từ chối thì thôi. */
const retryable = (e: unknown) => e instanceof ApiError && (e.status === 0 || e.status === 429 || e.status >= 500);

/** Gọi mỗi khi một ván bắt đầu (cả khi chơi lại hay đổi mức). Không ném lỗi, không bắt ai đợi. `gameId`: cả mã trò mẫu. */
export function startPlay(p: { brain: BrainType; level: number; gameId?: string }, f: typeof fetch = fetch): Play {
  void flushPlays(f);
  const key = newKey(), who = expectHeader();
  const ticket = call<{ ticket: string }>("POST", "/api/lac/journey/play", { key, ...p }, whoHeader(who), f).then((r) => r.ticket, () => null);
  return { key, who, ...p, ticket };
}

/** `done`: lúc ván xong, để máy chủ biết kết quả gửi lại đã cũ tới đâu. */
const pending = new Map<string, { play: Play; result: PlayResult; done: number; sending?: Promise<boolean> }>();
let timer: ReturnType<typeof setTimeout> | undefined, wait = 5000, listening = false;

function send(key: string, f: typeof fetch): Promise<boolean> {
  const item = pending.get(key);
  if (!item) return Promise.resolve(false);
  return (item.sending ??= (async () => {
    const { play, result, done } = item;
    const ticket = await play.ticket;
    if (play.who !== expectHeader()) { pending.delete(key); return false; } // đã sang người khác
    try {
      const out = await call<{ recorded: boolean }>("POST", "/api/lac/journey",
        { kind: "van", key: play.key, brain: play.brain, level: play.level, ...(play.gameId ? { gameId: play.gameId } : {}), ...result, ...(ticket ? { ticket } : {}), ago: Math.max(0, Date.now() - done) }, whoHeader(play.who), f);
      pending.delete(key);
      wait = 5000;
      return out.recorded;
    } catch (e) {
      if (!retryable(e)) pending.delete(key);
      else schedule(f);
      return false;
    } finally { item.sending = undefined; }
  })());
}

function schedule(f: typeof fetch): void {
  if (typeof window === "undefined") return;
  if (!listening) { listening = true; window.addEventListener("online", () => void flushPlays(f)); }
  if (timer) return;
  timer = setTimeout(() => { timer = undefined; void flushPlays(f); }, wait);
  wait = Math.min(60_000, wait * 2);
}

/** Gửi lại những kết quả còn nợ. */
export async function flushPlays(f: typeof fetch = fetch): Promise<void> {
  await Promise.all([...pending.keys()].map((k) => send(k, f)));
}

/** Gọi MỘT lần khi hết ván. true: máy chủ đã ghi. false: chưa ghi được (tự gửi lại nếu do đường truyền). */
export function recordPlay(play: Play, result: PlayResult, f: typeof fetch = fetch): Promise<boolean> {
  if (!pending.has(play.key)) pending.set(play.key, { play, result, done: Date.now() });
  return send(play.key, f);
}

/** Gọi khi con tự ra một đề đã qua kiểm có lời giải. Lưu đề vào kệ trò cũng tự ghi, máy chủ không ghi đôi. */
export const recordOwnPuzzle = (p: { brain: BrainType; gameId?: string }, key: string = newKey()) => record({ kind: "de", key, ...p });

// ---------- dữ liệu giả ----------

export const DEMO_TODAY = "2026-12-26";
export const DEMO_DAYS = 60;

/** Việc giả của 60 ngày kết thúc ở `today`: cố định, không ngẫu nhiên, đủ sáu nhóm, có ngày trống. */
export function demoActs(today: string = DEMO_TODAY): Act[] {
  const out: Act[] = [];
  let n = 0;
  type More = Partial<Omit<Act, "id" | "kind" | "at" | "day" | "label">>;
  /** ago: cách `today` bao nhiêu ngày; time: giờ Việt Nam. */
  const add = (ago: number, time: string, kind: Act["kind"], label: string, more: More = {}) => {
    const day = addDays(today, -ago);
    out.push({ id: `demo_${++n}`, kind, day, at: Date.parse(`${day}T${time}:00+07:00`), label, by: kind === "ghi" ? "ba_me" : kind === "ke" || kind === "tam_trang" || kind === "viec" ? "con" : "app", ...more });
  };
  const bai = (ago: number, time: string, skill: string, label: string, ok: boolean, alone: boolean, level = 2) => add(ago, time, "bai", label, { skill, ok, alone, level, variant: `demo_${n}` });
  const van = (ago: number, time: string, skill: string, label: string, level: number, ok: boolean, ref: string, errors: number) =>
    add(ago, time, "van", label, { skill, level, ok, alone: ok && aloneWin(level >= 2 ? 3 : 2, errors), ref, variant: `demo_${n}` });
  const viec = (ago: number, time: string, category: string | null, label: string, confirmed = true, mine = false) =>
    add(ago, time, "viec", label, { ...(confirmed && category ? { skill: `tu_lap.${category}` } : {}), ...(confirmed ? { ok: true, alone: true } : {}), ...(mine ? { mine: true } : {}), ref: `demo_task_${ago}_${n + 1}` });
  const hoi = (ago: number, time: string, field: string, label: string) => add(ago, time, "hoi", label, { field });
  const mood = (ago: number, time: string, m: Act["mood"], text?: string) => add(ago, time, "tam_trang", "Tâm trạng", { mood: m, ...(text ? { text } : {}) });

  // Tháng trước: còn mới, hay cần gợi ý.
  bai(59, "19:10", "toan.nhan", "Đặt tính nhân", false, false);
  hoi(59, "19:25", "troi_dat", "Vì sao trời xanh?");
  viec(57, "17:40", "viec_nha", "Gấp chăn");
  bai(55, "19:05", "toan.nhan", "Đặt tính nhân", true, false);
  mood(55, "20:00", "binh_thuong");
  add(52, "18:30", "tro", "Mèo Hứng Cá", { skill: "lam.tro", ok: true, alone: true, ref: "demo_game_meo" });
  van(52, "18:36", "nghi.phan_loai", "Mèo Hứng Cá", 1, false, "demo_game_meo", 3);
  bai(48, "19:15", "toan.phan_so", "So sánh phân số", false, false);
  van(47, "18:00", "nghi.suy_luan", "Ai ăn vụng bánh", 1, true, "demo_game_tham_tu", 0);
  hoi(45, "19:40", "con_vat", "Vì sao mèo kêu rừ rừ?");
  viec(44, "07:05", "cap", "Soạn cặp", true, true);
  bai(42, "19:00", "toan.nhan", "Đặt tính nhân", true, true);
  van(40, "17:55", "nghi.duong", "Đường về tổ", 1, false, "demo_game_duong", 3);
  mood(40, "20:10", "met");
  van(38, "18:05", "nghi.day", "Ếch qua suối", 2, false, "demo_game_ech", 2);
  add(36, "20:00", "ghi", "Ba mẹ ghi lại", { text: "Con tự tưới cây mà không ai nhắc." });
  viec(35, "17:30", "ca_nhan", "Đánh răng buổi tối");
  // Giữa chừng: tự làm nhiều hơn.
  bai(31, "19:10", "toan.phan_so", "So sánh phân số", true, false);
  hoi(30, "19:30", "co_the", "Vì sao mình đổ mồ hôi?");
  van(29, "18:00", "nghi.duong", "Đường về tổ", 2, true, "demo_game_duong", 1);
  bai(27, "19:05", "toan.nhan", "Đặt tính nhân", true, true);
  add(26, "18:20", "de", "Đề vẽ đường", { skill: "lam.de", ok: true, alone: true, ref: "demo_game_de" });
  van(24, "17:50", "nghi.suy_luan", "Ai ăn vụng bánh", 2, true, "demo_game_tham_tu", 2);
  mood(24, "20:00", "vui", "Con thắng được ván Phá án.");
  viec(22, "17:45", "viec_nha", "Quét nhà");
  van(20, "18:10", "nghi.tinh", "Cổng số thần kỳ", 2, true, "demo_game_cong", 1);
  bai(19, "19:00", "toan.hinh", "Chu vi hình chữ nhật", true, false);
  bai(17, "19:20", "toan.nhan", "Đặt tính nhân", true, true);
  add(15, "18:00", "tro", "Rồng Nhặt Sao", { skill: "lam.tro", ok: true, alone: true, ref: "demo_game_sao" });
  hoi(14, "19:35", "toan", "Toán");
  add(13, "20:05", "ke", "Con kể một điều", { text: "Con được bạn rủ chơi đá cầu." });
  // Hai tuần gần đây.
  van(11, "18:00", "nghi.tinh", "Cổng số thần kỳ", 3, true, "demo_game_cong", 1);
  viec(10, "07:00", "cap", "Soạn cặp");
  van(9, "18:15", "nghi.suy_luan", "Ai ăn vụng bánh", 3, true, "demo_game_tham_tu", 0);
  bai(8, "19:10", "toan.phan_so", "So sánh phân số", true, true);
  mood(8, "20:00", "lo");
  van(6, "18:00", "nghi.tinh", "Cổng số thần kỳ", 3, true, "demo_game_cong", 0);
  van(5, "18:05", "nghi.day", "Ếch qua suối", 2, true, "demo_game_ech", 0);
  bai(4, "19:00", "toan.hinh", "Chu vi hình chữ nhật", false, false);
  bai(3, "19:00", "toan.hinh", "Chu vi hình chữ nhật", true, false);
  viec(3, "17:30", "gia_dinh", "Dọn bàn ăn cùng mẹ");
  add(3, "18:40", "de", "Đề tìm thủ phạm", { skill: "lam.de", ok: true, alone: true, ref: "demo_game_de2" });
  mood(3, "20:00", "hao_hung");
  van(2, "18:00", "nghi.suy_luan", "Ai ăn vụng bánh", 4, false, "demo_game_tham_tu", 3);
  hoi(1, "19:15", "troi_dat", "Vì sao có cầu vồng?");
  add(1, "19:30", "tro", "Bếp Phân Số", { skill: "lam.tro", ok: true, alone: true, ref: "demo_game_bep" });
  van(1, "19:36", "nghi.phan_loai", "Bếp Phân Số", 2, false, "demo_game_bep", 2);
  bai(0, "07:30", "toan.nhan", "Đặt tính nhân", true, true);
  bai(0, "07:35", "toan.phan_so", "So sánh phân số", true, false);
  viec(0, "07:40", "ca_nhan", "Xếp sách lên kệ");
  viec(0, "07:45", "viec_nha", "Cho cá ăn", false);
  mood(0, "08:00", "vui");
  mood(0, "20:30", "met");
  return out.sort((a, b) => a.at - b.at);
}

export function demoJourney(today: string = DEMO_TODAY): { today: string; acts: Act[]; view: (from?: string, to?: string) => JourneyView; day: (day?: string) => DayView; hello: Hello; next: Next[] } {
  const acts = demoActs(today);
  return {
    today, acts,
    view: (from = addDays(today, -(DEMO_DAYS - 1)), to = today) => journeyViewOf(acts, from, to, true, Date.parse(`${to}T21:00:00+07:00`)),
    day: (day = today) => dayViewOf(acts, day),
    hello: helloOf(acts, today),
    next: nextFor(acts, Date.parse(`${today}T21:00:00+07:00`)),
  };
}
