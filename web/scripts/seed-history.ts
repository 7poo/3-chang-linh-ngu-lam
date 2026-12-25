// Lịch sử DEMO phong phú cho đúng một gia đình demo (demo-phuhuynh / demo-be, bé "[DEMO] Bé Mít"). Toàn dữ liệu GIẢ có nhãn [DEMO].
// Chạy qua `npm run seed:demo` (tự gọi sau seedDemo). Mọi ghi đi qua CÁC HÀM DỊCH VỤ THẬT (tasks/consent/media/learning) với Principal thật
// và đồng hồ giả lập (setClock), nên mọi bất biến (chuyển trạng thái, grant học tập, chấm đáp án ở máy chủ, thế hệ bằng chứng) vẫn được áp dụng.
// Không INSERT thẳng vào bảng bằng chứng. Mốc thời gian tính TƯƠNG ĐỐI so với ngày chạy (giờ Việt Nam) nên luôn "gần đây"; cùng ngày chạy thì cùng cấu trúc.
// Chỉ id (UUID) và một vài mốc của hôm nay (bị kẹp trước "bây giờ") thay đổi giữa các lần chạy.
import { pathToFileURL } from "node:url";
import { all, get, migrate, openDb, run, tx, type Db } from "../server/db/index.ts";
import { setClock } from "../server/clock.ts";
import { createParentSession, issueChildSession } from "../server/auth/service.ts";
import { resolveSession, type Principal } from "../server/auth/principal.ts";
import { updateConsent } from "../server/consent/service.ts";
import { addFeedback, createSelfTask, createTask, performAction, type ApiAction } from "../server/tasks/service.ts";
import { appendEvent, confirmTextProblem, startStudySession } from "../server/media/service.ts";
import { hashInput, parseInput, recordObservation } from "../server/learning/service.ts";
import { verifyClientObservation } from "../server/learning/verify.ts";
import { familyDate } from "../server/summary/service.ts";
import { bank, type Item } from "../lib/math.ts";
import { CATEGORY_INFO, type TaskCategory } from "../lib/task-catalog.ts";
import { assertDemoAllowed, DEMO, seedDemo } from "./seed-demo.ts";
import { setLiked } from "../server/journal/service.ts";
import { seedDemoJournal } from "./seed-journal.ts";
import { saveRun } from "../server/companion/service.ts";
import { ALL as SCRIPTS } from "../lib/companion/content/all.ts";
import { begin, step, view } from "../lib/companion/engine.ts";

const DAY = 86_400_000;
const HOUR = 3_600_000;
const VN_OFFSET = 7 * HOUR;

export interface HistoryOptions {
  /** Mốc "bây giờ" (ms). Mặc định Date.now(). Test truyền cố định để kết quả lặp lại được. */
  now?: number;
}
export interface HistorySummary {
  today: string;
  tasksByStatus: Record<string, number>;
  tasksTotal: number;
  feedback: number;
  studySessions: number;
  attempts: number;
  observations: number;
  tracks: string[];
}

type Who = "parent" | "child";
interface Ctx {
  db: Db;
  realNow: number;
  t0: number; // 00:00 giờ Việt Nam của hôm nay (ms UTC)
  today: string;
  n: number; // bộ đếm khóa gửi lại tất định
}

/** Mốc (ms) của ngày `d` (0 = hôm nay, -3 = 3 ngày trước) lúc hh:mm giờ VN; không bao giờ ở tương lai so với lúc chạy. */
const stamp = (c: Ctx, d: number, hh: number, mm: number, ss = 0): number => Math.min(c.t0 + d * DAY + (hh * 60 + mm) * 60_000 + ss * 1000, c.realNow - 120_000);
const dayStr = (c: Ctx, d: number): string => new Date(Date.parse(c.today + "T00:00:00Z") + d * DAY).toISOString().slice(0, 10);
const key = (c: Ctx, tag: string): string => `sd-${tag}-${String(++c.n).padStart(4, "0")}`;

function parentAt(c: Ctx, at: number): Principal {
  setClock(() => at);
  const s = createParentSession(c.db, DEMO.familyId, DEMO.parentId);
  const r = resolveSession(c.db, "parent", s.sessionId);
  if (!r.ok) throw new Error("Không dựng được phiên phụ huynh demo");
  return r.principal;
}
function childAt(c: Ctx, at: number, ttlMinutes = 60): Principal {
  const pp = parentAt(c, at);
  const s = issueChildSession(c.db, pp, DEMO.childId, { ttlMinutes });
  const r = resolveSession(c.db, "child", s.sessionId);
  if (!r.ok) throw new Error("Không dựng được phiên bé demo");
  return r.principal;
}

// ---------- việc ----------

type Op =
  | { a: "start" | "help" | "resolve" | "done" | "confirm" | "pause" | "resume" | "child_reopen"; d?: number; t: [number, number] }
  | { a: "steps"; d?: number; t: [number, number]; n: number } // đánh dấu xong n bước đầu, cách nhau 4 phút
  | { a: "hint"; d?: number; t: [number, number]; step: number }
  | { a: "reopen_confirmed"; d?: number; t: [number, number]; reason: string; step: number }
  | { a: "redo"; d?: number; t: [number, number]; step: number } // bé làm lại một bước đã bị mở lại
  | { a: "cancel"; d?: number; t: [number, number]; reason: string }
  | { a: "feedback"; d?: number; t: [number, number]; text: string };

type StepSpec = string | { label: string; hint: string };
interface TaskSpec { day: number; title: string; category: TaskCategory; subject?: string; steps?: StepSpec[]; createAt: [number, number]; assign: boolean; ops: Op[] }

const SUBJECT_OF: Record<string, string> = {
  "Làm 3 bài Toán cộng trừ": "toan", "Học 5 từ tiếng Anh mới": "tieng_anh", "Ôn bảng nhân 2 và 5": "toan", "Viết chính tả 8 dòng": "tieng_viet",
  "Làm bài tập Toán trang 12": "toan", "Học bài Khoa học: cây xanh": "khoa_hoc",
};
const BAG_TITLE = "Chuẩn bị cặp cho ngày mai";
const stepIds = (db: Db, taskId: string): string[] => all<{ id: string }>(db, "SELECT id FROM task_steps WHERE task_id = ? ORDER BY position", taskId).map((r) => r.id);
const versionOf = (db: Db, taskId: string): number => get<{ version: number }>(db, "SELECT version FROM tasks WHERE id = ?", taskId)!.version;

function runTask(c: Ctx, s: TaskSpec): string {
  const createT = stamp(c, Math.min(s.day, 0), s.createAt[0], s.createAt[1]); // việc cho ngày sau được tạo hôm nay, không ở tương lai
  const pp = parentAt(c, createT);
  const created = createTask(c.db, pp, key(c, "mk"), { childId: DEMO.childId, title: s.title, kind: CATEGORY_INFO[s.category].kind, category: s.category, dueDate: dayStr(c, s.day), ...(s.category === "hoc" ? { subject: s.subject ?? SUBJECT_OF[s.title] } : {}), steps: s.steps, assign: s.assign });
  const id = created.task.id;
  const act = (who: Who, at: number, action: ApiAction, extra: { stepId?: string; reason?: string } = {}) => {
    const p = who === "parent" ? parentAt(c, at) : childAt(c, at);
    performAction(c.db, p, id, { action, expectedVersion: versionOf(c.db, id), clientActionId: key(c, action), ...extra });
  };
  for (const op of s.ops) {
    const d = op.d ?? s.day;
    const at = stamp(c, d, op.t[0], op.t[1]);
    const ids = stepIds(c.db, id);
    switch (op.a) {
      case "start": act("child", at, "start"); break;
      case "help": act("child", at, "request_help"); break;
      case "resolve": act("child", at, "resolve_help"); break;
      case "pause": act("child", at, "pause"); break;
      case "resume": act("child", at, "resume"); break;
      case "done": act("child", at, "child_report_done"); break;
      case "child_reopen": act("child", at, "reopen"); break;
      case "confirm": act("parent", at, "parent_confirm"); break;
      case "steps": for (let i = 0; i < op.n; i++) act("child", stamp(c, d, op.t[0], op.t[1] + i * 4), "mark_step_done", { stepId: ids[i] }); break;
      case "hint": act("child", at, "ask_hint", { stepId: ids[op.step] }); break;
      case "reopen_confirmed": act("parent", at, "reopen_confirmed", { reason: op.reason, stepId: ids[op.step] }); break;
      case "redo": act("child", at, "mark_step_done", { stepId: ids[op.step] }); break;
      case "cancel": act("parent", at, "cancel", { reason: op.reason }); break;
      case "feedback": addFeedback(c.db, parentAt(c, at), id, key(c, "fb"), op.text); break;
    }
  }
  return id;
}

// Việc mẫu theo từng loại (docs/27 mục 4). Mỗi loại xoay vòng vài tên; gợi ý ở bước là câu cụ thể cho đúng việc đó. Toàn dữ liệu giả.
const h = (label: string, hint: string): StepSpec => ({ label, hint });
const TEMPLATES: Record<Exclude<TaskCategory, "cap">, { title: string; steps: StepSpec[] }[]> = {
  hoc: [
    { title: "Làm 3 bài Toán cộng trừ", steps: ["Đọc kỹ đề", "Làm bài 1", "Làm bài 2", "Làm bài 3", "Kiểm tra lại"] },
    { title: "Học 5 từ tiếng Anh mới", steps: ["Đọc 5 từ", "Viết mỗi từ hai lần", "Đặt một câu"] },
    { title: "Ôn bảng nhân 2 và 5", steps: [h("Đọc bảng nhân 2", "Đếm thêm 2 mỗi lần: 2, 4, 6."), h("Đọc bảng nhân 5", "Kết quả bảng 5 tận cùng là 0 hoặc 5."), h("Tự đố mình", "Che kết quả lại rồi đọc thử từng phép.")] },
    { title: "Viết chính tả 8 dòng", steps: ["Nghe và viết", "Soát lỗi", "Sửa lỗi chưa đúng"] },
  ],
  doc: [
    { title: "Đọc sách 15 phút", steps: ["Chọn sách", "Đọc 15 phút", h("Kể lại một điều con thích", "Con thích nhân vật nào, vì sao?")] },
    { title: "Đọc bài Tiếng Việt trang 24", steps: ["Đọc to một lượt", h("Tìm từ khó", "Gạch chân từ con chưa hiểu rồi hỏi ba mẹ."), "Kể lại bằng lời của con"] },
    { title: "Đọc một truyện cổ tích", steps: ["Đọc truyện", "Kể tên các nhân vật", "Nói đoạn con thích"] },
  ],
  viec_nha: [
    { title: "Dọn góc học tập", steps: [h("Cất sách vở lên giá", "Sách to để bên trong, vở để bên ngoài."), h("Bỏ giấy vụn vào thùng", "Giấy còn viết được thì giữ lại làm nháp."), "Lau mặt bàn"] },
    { title: "Gấp quần áo của mình", steps: ["Lấy quần áo đã khô", h("Gấp áo", "Úp áo xuống, gập hai tay vào giữa."), "Gấp quần", "Cất vào tủ"] },
    { title: "Tưới cây ban công", steps: ["Lấy bình nước", "Tưới từng chậu", "Cất bình"] },
    { title: "Dọn bàn ăn", steps: ["Xếp đũa và thìa", "Đặt bát", "Lau bàn sau bữa"] },
  ],
  ca_nhan: [
    { title: "Đánh răng trước khi ngủ", steps: ["Lấy kem", h("Chải đủ các mặt răng", "Đếm chậm đến 20 cho mỗi bên."), "Súc miệng"] },
    { title: "Tự chuẩn bị đồ đi ngủ", steps: ["Thay đồ ngủ", "Rửa mặt", "Đặt báo thức"] },
    { title: "Uống nước và rửa bình", steps: ["Uống hết bình", "Rửa bình", "Úp cho khô"] },
  ],
  van_dong: [
    { title: "Nhảy dây 10 phút", steps: ["Khởi động", h("Nhảy dây", "Mệt thì nghỉ một chút rồi nhảy tiếp."), "Uống nước"] },
    { title: "Đi bộ cùng ba", steps: ["Mang giày", "Đi một vòng công viên", "Rửa tay"] },
    { title: "Tập đá cầu", steps: ["Khởi động", "Đá cầu cùng bạn", "Cất cầu"] },
  ],
  sang_tao: [
    { title: "Vẽ con vật con thích", steps: ["Chọn con vật", h("Vẽ hình", "Vẽ hình tròn to làm thân trước."), "Tô màu"] },
    { title: "Gấp thuyền giấy", steps: ["Lấy giấy", "Gấp theo hình", "Trang trí thuyền"] },
    { title: "Viết nhật ký ngắn", steps: ["Nghĩ ba điều hôm nay", "Viết 3 câu"] },
  ],
  gia_dinh: [
    { title: "Cùng mẹ nhặt rau", steps: ["Rửa tay", h("Nhặt rau", "Bỏ lá vàng và phần cuống cứng."), "Dọn phần bỏ đi"] },
    { title: "Gọi điện hỏi thăm ông bà", steps: ["Nghĩ một chuyện vui", "Gọi cùng ba mẹ"] },
    { title: "Chơi cờ cùng cả nhà", steps: ["Xếp bàn cờ", "Chơi một ván", "Cất quân cờ"] },
  ],
  khac: [
    { title: "Cho cá ăn", steps: ["Lấy thức ăn", "Cho một nhúm nhỏ"] },
    { title: "Sắp xếp hộp đồ chơi", steps: ["Phân loại đồ chơi", "Cất vào hộp"] },
  ],
};
const PRAISE = ["Con làm giỏi lắm, ba mẹ tự hào về con!", "Hôm nay con cẩn thận hơn hôm qua rồi đó.", "Cảm ơn con đã tự soạn cặp. Tuyệt vời!", "Giỏi lắm! Mai mình làm tiếp nhé.", "Con kiên trì lắm, ba mẹ thấy hết."];

/** Việc của các ngày -27..-2, không đều và có ngày trống. Hậu tố: "?" con báo xong, ba mẹ chưa xác nhận · "!" giao rồi chưa bắt đầu · "h" có lúc cần giúp · "r" ba mẹ mở lại rồi con làm lại. */
const PAST: Record<number, string> = {
  [-27]: "cap hoc", [-26]: "cap viec_nha", [-25]: "doc", [-23]: "cap van_dong ca_nhan", [-22]: "hoc sang_tao", [-21]: "cap gia_dinh",
  [-20]: "viec_nha doc", [-18]: "cap hoc:h ca_nhan", [-17]: "cap van_dong", [-16]: "doc khac", [-15]: "cap hoc",
  [-14]: "gia_dinh", [-13]: "cap viec_nha doc", [-11]: "cap:h hoc", [-10]: "cap ca_nhan sang_tao", [-9]: "van_dong",
  [-8]: "cap:r hoc doc", [-7]: "viec_nha gia_dinh:?", [-6]: "cap khac", [-4]: "cap:h hoc van_dong", [-3]: "cap:r ca_nhan viec_nha:?", [-2]: "doc sang_tao gia_dinh",
};

function tasksSpec(): TaskSpec[] {
  const out: TaskSpec[] = [];
  const used: Partial<Record<TaskCategory, number>> = {};
  let done = 0;
  for (let d = -27; d <= -2; d++) {
    (PAST[d] ?? "").split(" ").filter(Boolean).forEach((entry, slot) => {
      const [name, flag] = entry.split(":");
      const category = name as TaskCategory;
      const n = (used[category] = (used[category] ?? -1) + 1);
      const tpl = category === "cap" ? { title: BAG_TITLE, steps: undefined } : TEMPLATES[category][n % TEMPLATES[category].length];
      const count = tpl.steps?.length ?? 5;
      const hh = 17 + slot;
      const ops: Op[] = [{ a: "start", t: [hh, 0] }, { a: "steps", t: [hh, 4], n: count }, { a: "done", t: [hh, 40] }];
      if (flag === "h") ops.splice(2, 0, { a: "help", t: [hh, 26] }, { a: "resolve", t: [hh, 32] });
      if (flag !== "?") ops.push({ a: "confirm", t: [20, 40] });
      if (flag === "r") ops.push({ a: "reopen_confirmed", t: [21, 0], reason: "Còn thiếu hộp bút, con kiểm tra lại giúp ba mẹ", step: 2 }, { a: "redo", d: d + 1, t: [6, 50], step: 2 }, { a: "done", d: d + 1, t: [6, 52] }, { a: "confirm", d: d + 1, t: [7, 5] });
      if (flag !== "?" && ++done % 4 === 1) ops.push({ a: "feedback", t: [21, 10], text: PRAISE[(done >> 2) % PRAISE.length] });
      out.push({ day: d, title: tpl.title, category, steps: tpl.steps, createAt: [7, slot * 3], assign: true, ops });
    });
  }
  const steps = (category: Exclude<TaskCategory, "cap">, i: number) => TEMPLATES[category][i].steps;
  // Việc bị hủy, việc bé tự mở lại khi báo nhầm, một bước có xem gợi ý.
  out.push({ day: -9, title: "Làm bài tập Toán trang 12", category: "hoc", steps: ["Làm bài 1", "Làm bài 2"], createAt: [7, 5], assign: true, ops: [{ a: "cancel", t: [12, 0], reason: "Cô đổi lịch nên hủy bài này" }] });
  out.push({ day: -6, title: "Đọc sách 15 phút", category: "doc", steps: steps("doc", 0), createAt: [7, 5], assign: true, ops: [
    { a: "start", t: [18, 0] }, { a: "hint", t: [18, 1], step: 2 }, { a: "steps", t: [18, 3], n: 3 }, { a: "done", t: [18, 30] }, { a: "child_reopen", t: [18, 32] }, { a: "done", t: [18, 40] }, { a: "confirm", t: [20, 30] },
  ] });
  // Hôm kia: việc cặp đã giao nhưng bé chưa bắt đầu (quá hạn).
  out.push({ day: -2, title: "Soạn đồ thể dục", category: "cap", createAt: [7, 10], assign: true, ops: [] });
  // Hôm qua: bé báo xong chờ ba mẹ; việc học xác nhận; việc dở dang đang tạm dừng.
  out.push({ day: -1, title: BAG_TITLE, category: "cap", createAt: [7, 0], assign: true, ops: [{ a: "start", t: [17, 40] }, { a: "steps", t: [17, 44], n: 5 }, { a: "done", t: [18, 10] }] });
  out.push({ day: -1, title: "Làm 3 bài Toán cộng trừ", category: "hoc", steps: steps("hoc", 0), createAt: [7, 5], assign: true, ops: [
    { a: "start", t: [18, 20] }, { a: "steps", t: [18, 24], n: 5 }, { a: "done", t: [19, 20] }, { a: "confirm", t: [20, 35] }, { a: "feedback", t: [20, 40], text: "Hôm qua con làm Toán rất tập trung!" },
  ] });
  out.push({ day: -1, title: "Viết nhật ký ngắn", category: "sang_tao", steps: steps("sang_tao", 2), createAt: [7, 8], assign: true, ops: [{ a: "start", t: [19, 0] }, { a: "steps", t: [19, 4], n: 1 }, { a: "pause", t: [19, 20] }] });
  // Hôm nay: đủ các nhóm cần ba mẹ.
  out.push({ day: 0, title: BAG_TITLE, category: "cap", createAt: [6, 30], assign: true, ops: [] });
  out.push({ day: 0, title: "Ôn bảng nhân 2 và 5", category: "hoc", steps: steps("hoc", 2), createAt: [6, 32], assign: true, ops: [
    { a: "start", t: [16, 30] }, { a: "steps", t: [16, 34], n: 2 }, { a: "help", t: [16, 50] },
  ] });
  out.push({ day: 0, title: "Học 5 từ tiếng Anh mới", category: "hoc", steps: steps("hoc", 1), createAt: [6, 33], assign: true, ops: [
    { a: "start", t: [15, 40] }, { a: "steps", t: [15, 44], n: 3 }, { a: "done", t: [16, 10] },
  ] });
  out.push({ day: 0, title: "Viết chính tả 8 dòng", category: "hoc", steps: steps("hoc", 3), createAt: [6, 34], assign: true, ops: [
    { a: "start", t: [14, 0] }, { a: "steps", t: [14, 4], n: 3 }, { a: "done", t: [14, 30] }, { a: "confirm", t: [15, 0] },
    { a: "reopen_confirmed", t: [15, 20], reason: "Chữ ở dòng 5 chưa rõ, con viết lại giúp ba mẹ", step: 1 },
  ] });
  out.push({ day: 0, title: "Đọc bài Tiếng Việt trang 24", category: "doc", steps: steps("doc", 1), createAt: [6, 35], assign: true, ops: [
    { a: "start", t: [13, 0] }, { a: "steps", t: [13, 4], n: 3 }, { a: "done", t: [13, 30] }, { a: "confirm", t: [14, 0] }, { a: "feedback", t: [14, 5], text: "Con đọc to rõ ràng lắm!" },
  ] });
  // docs/30: một việc có rủi ro thật để màn của con hiện "Làm cùng người lớn".
  out.push({ day: 0, title: "Nấu cơm cùng ba mẹ", category: "gia_dinh", steps: ["Đong gạo và vo gạo", "Đong nước cùng ba mẹ", "Cắm nồi cơm cùng ba mẹ"], createAt: [6, 36], assign: true, ops: [] });
  // Ngày mai trở đi: đã giao, bản nháp.
  out.push({ day: 1, title: BAG_TITLE, category: "cap", createAt: [6, 40], assign: true, ops: [] });
  out.push({ day: 1, title: "Làm 3 bài Toán cộng trừ", category: "hoc", steps: steps("hoc", 0), createAt: [6, 41], assign: true, ops: [] });
  out.push({ day: 2, title: "Học bài Khoa học: cây xanh", category: "hoc", steps: ["Đọc bài", "Xem hình", "Trả lời 3 câu hỏi"], createAt: [6, 42], assign: false, ops: [] });
  out.push({ day: 3, title: "Soạn cặp đi dã ngoại", category: "cap", createAt: [6, 43], assign: false, ops: [] });
  out.push({ day: 4, title: "Ôn bảng nhân 2 và 5", category: "hoc", steps: steps("hoc", 2), createAt: [6, 44], assign: true, ops: [] });
  return out;
}

// ---------- học tập (Hỏi bài) ----------

// ok: đúng ngay · wrong_ok: chưa đúng, xem gợi ý rồi đúng · hint_ok: xem gợi ý trước rồi đúng
// wrong_stop: chưa đúng rồi dừng (vài bài như vậy được làm lại và đúng ở ngày sau: đó là "thử lại thì đúng") · not_yet: chưa đúng, xem gợi ý vẫn chưa đúng rồi dừng · solution: xem cách làm.
type StepScenario = "ok" | "wrong_ok" | "hint_ok" | "wrong_stop" | "not_yet" | "solution";
interface LessonSpec { day: number; at: [number, number]; item: string; plan: StepScenario; calc: StepScenario }

// Câu chuyện 28 ngày, mỗi phép một kiểu:
//   cộng (1-4): phần lớn tự làm · trừ (5-8): lúc đầu cần gợi ý, về sau tự làm · nhân (9-11): vẫn hay cần gợi ý · chia (12-14): mới làm hai bài.
const L = (day: number, item: string, plan: StepScenario, calc: StepScenario, at: [number, number] = [18, 10]): LessonSpec => ({ day, at, item, plan, calc });
const LESSONS: LessonSpec[] = [
  L(-27, "1", "ok", "ok"), L(-26, "5", "wrong_ok", "hint_ok"), L(-24, "9", "ok", "hint_ok"), L(-23, "2", "ok", "ok"), L(-22, "7", "hint_ok", "not_yet"),
  L(-21, "10", "ok", "solution"), L(-20, "6", "wrong_ok", "hint_ok"), L(-19, "3", "ok", "wrong_ok"), L(-18, "10", "hint_ok", "wrong_ok"), L(-17, "8", "hint_ok", "hint_ok"),
  L(-16, "4", "ok", "wrong_stop"), L(-15, "5", "ok", "wrong_ok"), L(-14, "11", "wrong_ok", "wrong_stop"), L(-13, "1", "ok", "ok"), L(-12, "7", "ok", "hint_ok"),
  L(-11, "9", "ok", "wrong_ok"), L(-10, "2", "ok", "ok"), L(-9, "6", "ok", "wrong_stop"), L(-8, "3", "ok", "ok"),
  L(-6, "8", "ok", "ok"), L(-6, "10", "wrong_ok", "hint_ok", [18, 40]), L(-5, "4", "ok", "ok"), L(-4, "12", "wrong_ok", "ok"),
  L(-3, "5", "ok", "ok"), L(-3, "11", "hint_ok", "hint_ok", [18, 45]), L(-2, "7", "ok", "ok"), L(-2, "13", "ok", "hint_ok", [18, 50]),
  L(-1, "3", "ok", "ok"), L(-1, "6", "ok", "ok", [18, 45]), L(0, "9", "ok", "hint_ok", [17, 0]), L(0, "8", "ok", "ok", [17, 20]),
];
const SUPPORT = ["none", "orientation", "concrete_hint", "worked_example", "explained_solution"] as const;
const OP_CODE = { "+": "ADD", "−": "SUB", "×": "MUL", ":": "DIV" } as const;

const correctAnswer = (it: Item, step: "plan" | "calc"): string => (step === "plan" ? it.op : String(it.result));
const wrongAnswer = (it: Item, step: "plan" | "calc"): string => (step === "plan" ? (it.op === "+" ? "−" : "+") : String(it.result + 1));
function trackOf(it: Item, step: "plan" | "calc") {
  const regroup = it.level === 1 && it.op !== "×" && it.op !== ":";
  const indicator = step === "plan" ? `PLAN.${OP_CODE[it.op]}` : `CALC.${OP_CODE[it.op]}${regroup ? "_REGROUP" : ""}`;
  const stepD = `D${it.level + 1}`;
  return { indicator, stepD, trackId: `${indicator}.${stepD}` };
}

interface Counters { sessions: number; attempts: number }

function runLesson(c: Ctx, spec: LessonSpec, counters: Counters): void {
  const item = bank.find((b) => b.id === spec.item);
  if (!item) throw new Error(`Không có bài ${spec.item} trong kho`);
  let at = stamp(c, spec.day, spec.at[0], spec.at[1]);
  const tick = (sec: number) => { at += sec * 1000; return Math.min(at, c.realNow - 60_000); };
  const p = childAt(c, at, 90);
  setClock(() => at);
  const prob = confirmTextProblem(c.db, p, { text: item.question, quantities: [], bankItemId: item.id });
  const sess = startStudySession(c.db, p, prob.problem_key);
  counters.sessions++;
  const base = { sessionId: sess.id, problemVersionId: `${prob.problem_key}:v${prob.version}`, source: "bank" as const, itemKey: `bank-${item.id}` };

  const event = (type: "hint" | "attempt" | "solution_viewed" | "stopped", detail: string, graded?: { answer: string; stepKey: "plan" | "calc" }) => {
    const t = tick(25);
    setClock(() => t);
    return appendEvent(c.db, p, sess.id, { type, problemVersion: prob.version, detail, ...(graded ?? {}) }).seq;
  };
  // Giống đường /api/learning/events: máy chủ tự xác minh và chấm, bài trong kho mới vào mẫu chuẩn.
  const observe = (step: "plan" | "calc", answer: string, eventSeq: number, level: number, supportSeq: number | undefined, correct: boolean) => {
    const t = trackOf(item, step);
    const body: Record<string, unknown> = {
      ...base, clientActionId: key(c, "obs"), stepKey: step, indicator: t.indicator, trackId: t.trackId, stepD: t.stepD,
      outcome: correct ? "correct" : "incorrect", supportBefore: SUPPORT[Math.max(0, Math.min(4, level))],
      eventSeq, ...(supportSeq !== undefined ? { supportEventSeq: supportSeq } : {}), closes: correct, answer,
    };
    const payloadHash = hashInput(parseInput(body));
    tx(c.db, () => {
      const v = verifyClientObservation(c.db, p, body);
      for (const pi of v.prior ?? []) recordObservation(c.db, p, pi, { allowAfterClose: true, grantId: v.grantId });
      return recordObservation(c.db, p, v.input, { payloadHash, allowAfterClose: v.verifiedBank, grantId: v.grantId });
    });
    counters.attempts++;
  };

  let stopped = false;
  for (const step of ["plan", "calc"] as const) {
    const sc = step === "plan" ? spec.plan : spec.calc;
    const good = correctAnswer(item, step), bad = wrongAnswer(item, step);
    if (sc === "ok") {
      observe(step, good, event("attempt", "ok", { answer: good, stepKey: step }), 0, undefined, true);
    } else if (sc === "not_yet") {
      observe(step, bad, event("attempt", "wrong", { answer: bad, stepKey: step }), 0, undefined, false);
      const h = event("hint", "l1");
      observe(step, bad, event("attempt", "wrong", { answer: bad, stepKey: step }), 1, h, false);
      event("stopped", "child");
      stopped = true;
    } else if (sc === "wrong_ok") {
      observe(step, bad, event("attempt", "wrong", { answer: bad, stepKey: step }), 0, undefined, false);
      const h = event("hint", "l1");
      observe(step, good, event("attempt", "ok", { answer: good, stepKey: step }), 1, h, true);
    } else if (sc === "hint_ok") {
      event("hint", "l1");
      const h = event("hint", "l2");
      observe(step, good, event("attempt", "ok", { answer: good, stepKey: step }), 2, h, true);
    } else if (sc === "wrong_stop") {
      observe(step, bad, event("attempt", "wrong", { answer: bad, stepKey: step }), 0, undefined, false);
      event("stopped", "child");
      stopped = true;
    } else {
      // Xem cách làm (mức 4): máy chủ ghi solution_viewed; lần thử sau đó là "after_solution" và KHÔNG vào hồ sơ (giống giao diện thật).
      event("hint", "l1"); event("hint", "l2"); event("hint", "l3");
      event("solution_viewed", "l4");
      event("attempt", "after_solution");
      counters.attempts++;
    }
    if (stopped) break;
  }
  if (!stopped) event("stopped", "done");
}

// ---------- việc con tự chọn (docs/30) ----------

/** Một việc đã xong từ trước và một việc hôm nay còn chờ làm. */
function seedChildTasks(c: Ctx): void {
  const pick = (at: number, templateId: string) => createSelfTask(c.db, childAt(c, at), key(c, "self"), templateId).task.id;
  const act = (who: Who, at: number, id: string, action: ApiAction, stepId?: string) =>
    performAction(c.db, who === "parent" ? parentAt(c, at) : childAt(c, at), id, { action, expectedVersion: versionOf(c.db, id), clientActionId: key(c, action), stepId });
  const old = pick(stamp(c, -2, 16, 0), "lego");
  act("child", stamp(c, -2, 16, 5), old, "start");
  stepIds(c.db, old).forEach((s, i) => act("child", stamp(c, -2, 16, 8 + i * 4), old, "mark_step_done", s));
  act("child", stamp(c, -2, 16, 40), old, "child_report_done");
  act("parent", stamp(c, -2, 20, 30), old, "parent_confirm");
  pick(stamp(c, 0, 6, 40), "cat-do-choi");
}

// ---------- chơi với Lạc (docs/33) ----------

/** Một truyện đang dở: đi ba bước đầu của truyện phiêu lưu đầu tiên bằng chính máy chơi. Chưa có nội dung thì bỏ qua. */
function seedCompanionRun(c: Ctx): void {
  const s = SCRIPTS.find((x) => x.activity === "phieu-luu");
  if (!s) return;
  let st = begin(s);
  for (let i = 0; i < 3; i++) {
    const v = view(s, st);
    const next = step(s, st, v.node.ask ? { type: "say", text: v.node.ask.ideas[0] } : v.choices.length ? { type: "choose", id: v.choices[0].id } : v.node.tool ? { type: "tool" } : { type: "next" });
    if (next.done) break;
    st = next;
  }
  saveRun(c.db, childAt(c, stamp(c, -1, 17, 0)), { script: s.id, state: st });
}

// ---------- điều phối ----------

export async function seedDemoHistory(db: Db, opts: HistoryOptions = {}): Promise<HistorySummary> {
  assertDemoAllowed();
  const realNow = opts.now ?? Date.now();
  const today = familyDate(realNow);
  const c: Ctx = { db, realNow, t0: Date.parse(today + "T00:00:00Z") - VN_OFFSET, today, n: 0 };
  await seedDemo(db); // đặt lại gia đình demo về trạng thái gốc (xóa lịch sử cũ nếu có)
  const counters: Counters = { sessions: 0, attempts: 0 };
  try {
    tx(db, () => {
      // Dọn phần dư không có khóa ngoại tới gia đình (khóa gửi lại việc) để chạy lại không "phát lại" phản hồi cũ.
      run(db, "DELETE FROM task_idempotency WHERE family_id = ?", DEMO.familyId);
      // Bật hồ sơ học tập qua đường đồng ý thật của phụ huynh (mở grant), từ 28 ngày trước.
      const pp = parentAt(c, stamp(c, -28, 20, 0));
      updateConsent(db, pp, DEMO.childId, { purpose: "learning_profile", status: "granted", policyVersion: "p0.1" });
      for (const spec of tasksSpec()) runTask(c, spec);
      for (const l of LESSONS) runLesson(c, l, counters);
      seedChildTasks(c);
      seedCompanionRun(c);
      // docs/28: bật nhật ký hành trình qua đường đồng ý thật, một năm khoảnh khắc và chia sẻ (giả), vài việc con bấm thích.
      updateConsent(db, parentAt(c, stamp(c, -1, 6, 0)), DEMO.childId, { purpose: "growth_journal", status: "granted", policyVersion: "p0.1" });
      seedDemoJournal(db, { at: (daysAgo, hh, mm) => Math.min(c.t0 - daysAgo * DAY + (hh * 60 + mm) * 60_000, c.realNow - 120_000), parent: (at) => parentAt(c, at), child: (at) => childAt(c, at) }, DEMO.childId);
      const liked = all<{ id: string }>(db, "SELECT id FROM tasks WHERE family_id = ? AND status IN ('child_reported_done','parent_confirmed') AND category IN ('doc','sang_tao','van_dong','gia_dinh') ORDER BY due_date, created_at, title", DEMO.familyId);
      const kid = childAt(c, stamp(c, 0, 6, 0));
      liked.forEach((t, i) => { if (i % 2 === 0) setLiked(db, kid, t.id, true); });
      // Phiên giả chỉ là bàn đạp để gọi dịch vụ; không để lại phiên còn sống hay phiên hết hạn rác.
      run(db, "DELETE FROM child_sessions WHERE family_id = ?", DEMO.familyId);
      run(db, "DELETE FROM parent_sessions WHERE family_id = ?", DEMO.familyId);
    });
  } finally {
    setClock();
  }
  return summarize(db, c, counters);
}

function summarize(db: Db, c: Ctx, counters: Counters): HistorySummary {
  const byStatus: Record<string, number> = {};
  for (const r of all<{ status: string; n: number }>(db, "SELECT status, COUNT(*) AS n FROM tasks WHERE family_id = ? GROUP BY status ORDER BY status", DEMO.familyId)) byStatus[r.status] = r.n;
  const q = (sql: string) => get<{ n: number }>(db, sql, DEMO.childId)!.n;
  return {
    today: c.today, tasksByStatus: byStatus, tasksTotal: Object.values(byStatus).reduce((a, b) => a + b, 0),
    feedback: get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM task_events WHERE family_id = ? AND type = 'feedback'", DEMO.familyId)!.n,
    studySessions: counters.sessions, attempts: q("SELECT COUNT(*) AS n FROM evidence_in_scope_attempts WHERE child_id = ?"),
    observations: q("SELECT COUNT(*) AS n FROM evidence_in_scope WHERE child_id = ? AND is_current = 1"),
    tracks: all<{ track_id: string }>(db, "SELECT DISTINCT track_id FROM evidence_in_scope WHERE child_id = ? ORDER BY track_id", DEMO.childId).map((r) => r.track_id),
  };
}

async function main() {
  assertDemoAllowed();
  const db = openDb();
  migrate(db);
  const s = await seedDemoHistory(db);
  console.log(`Seed lịch sử demo xong (ngày ${s.today}): ${s.tasksTotal} việc ${JSON.stringify(s.tasksByStatus)}, ${s.feedback} lời nhắn, ${s.studySessions} phiên hỏi bài, ${s.observations} quan sát (${s.tracks.length} bước).`);
  db.close();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  });
}
