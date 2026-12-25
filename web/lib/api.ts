// Gọi API thật của máy chủ (cookie phiên httpOnly, cùng nguồn). Không giữ bí mật nào ở phía client.
// Thuần: không import React. Có thể kiểm bằng node --test với fetch giả.
import type { PlanTime, StepInput, Task, TaskOrigin, TaskStatus } from "./tasks.ts";
import type { TaskCategory, TaskSuggestion } from "./task-catalog.ts";
export type { StepInput } from "./tasks.ts";
import type { EntryInput, JourneyEvent, MineEntry, YearView } from "./growth.ts";
import type { Aspect, Marker, Mood, ParentReply, Visibility } from "./growth-catalog.ts";
export type ParentNote = { text: string; aspect: Aspect; topic: string | null; marker: Marker; visibility: Visibility; happened_on: string };
export type ChildShare = { kind: "moment"; aspect: Aspect; text: string; mood?: Mood } | { kind: "mood"; mood: Mood; text?: string } | { kind: "reflection"; happy?: string; hard?: string; try?: string };
export type { TaskCategory, TaskSuggestion, StepDraft } from "./task-catalog.ts";

export class ApiError extends Error {
  status: number;
  code: string;
  /** Mã nguyên nhân chi tiết do máy chủ gửi (vd lý do not_gradable). */
  reason?: string;
  constructor(status: number, code: string, message: string, reason?: string) {
    super(message);
    this.status = status;
    this.code = code;
    if (reason !== undefined) this.reason = reason;
  }
}

import type { ProblemGradingView } from "./grading-view.ts";
export type { ProblemGradingView } from "./grading-view.ts";
export type ApiConsent = { granted: boolean; version: number };
export type ApiChild = { id: string; nickname: string; age: number; consents: Record<string, ApiConsent | undefined> };
export type ApiMe = { familyId: string; role: "parent" | "child"; childId: string | null; purposes: string[]; expiresAt: number; nickname?: string | null };
export type ApiTask = {
  id: string; child_id: string; title: string; kind: "hoc" | "cap"; status: TaskStatus; version: number;
  /** Loại việc; máy chủ luôn trả (việc cũ suy từ kind). Máy chủ cũ: không có. */
  category?: TaskCategory | null;
  subject?: string;
  liked?: boolean;
  /** Máy chủ cũ: không có. */
  origin?: TaskOrigin;
  plan?: PlanTime;
  needs_adult?: boolean;
  needs_help: boolean; paused: boolean; due_date: string;
  steps: { id: string; label: string; hint: string; done: boolean }[];
  feedback: { at: string; text: string }[];
  /** Lịch sử đã lọc theo vai trò. Với bé chỉ có lý do ngắn khi ba mẹ mở lại việc (BE16). */
  events?: { at: string; actor: "parent" | "child"; type: string; detail?: string }[];
};
export type SummaryItem = { sourceEventId: string; taskId: string; taskTitle: string; group: string; type: string; text: string; at: string };
export type ApiSummary = { child_id: string; date: string; items: SummaryItem[]; child_reported: SummaryItem[]; parent_confirmed: SummaryItem[]; note: string;
  /** Số phiên Hỏi bài của trẻ trong ngày (máy chủ đếm, theo múi giờ gia đình). Thiếu trường = máy chủ cũ: coi là không biết. */
  practice?: { sessions: number } | null };

// ---- Hỏi bài (media) và hồ sơ học tập ----
export type Quantity = { role: string; value: number | null; unit: string; uncertain?: boolean };
export type ApiUpload = { id: string; status: string; upload_url: string; expires_at: string; error_code: string | null };
export type ExtractedQuestion = { index: number; text: string; quantities: Quantity[] };
export type ApiExtraction = { upload_id: string; extraction_version: number; status: string; error_code: string | null; questions: ExtractedQuestion[] };
/** Phản hồi của máy chủ cho luồng Hỏi bài: trình duyệt không tự chấm, chỉ hiện những gì nhận được. */
export type LessonReveal = { prompt?: string; equation?: string; quiz?: string };
export type LessonCheck = ({ verdict: "incorrect" } | ({ verdict: "correct" } & LessonReveal));
/** Hình minh họa quan hệ trong đề (server/learning/tutor.ts). Chỉ có số của đề; chỗ cần tìm là dấu hỏi. */
export type LessonPicture =
  | { kind: "join"; parts: [number, number] } | { kind: "rest"; whole: number; part: number } | { kind: "more"; base: number; diff: number } | { kind: "less"; base: number; diff: number }
  | { kind: "groups"; groups: number; each: number } | { kind: "share"; whole: number; parts: number } | { kind: "fit"; whole: number; each: number };
export type LessonHint = { lines: string[]; seq?: number; reveal?: LessonReveal; picture?: LessonPicture };
/** Lời Lạc đáp khi con hỏi tự do. `help` là mức hỗ trợ đã trao. */
export type LessonTalk = { kind: string; say: string; help?: number; picture?: LessonPicture; seq?: number };
export type LessonFacts = { kind: "add" | "take"; rows: { label: string; value: number; dots: boolean }[] } | null;
export type ApiProblem = { problem_key: string; version: number; text: string; quantities: Quantity[] };
/** Đề đã xác nhận kèm kết luận "chấm được không" do máy chủ quyết định (docs/26 FIX-00 mục 1). Máy cũ chưa có `grading`. */
export type ApiProblemGraded = ApiProblem & { grading?: ProblemGradingView };
export type StudyEventType = "hint" | "attempt" | "solution_viewed" | "stopped";
export type ApiObservationPayload = {
  clientActionId: string; sessionId: string; problemVersionId: string; source: "bank" | "photo" | "text"; itemKey: string; variantGroup?: string;
  stepKey: string; indicator: string; trackId: string; stepD?: string; outcome: "correct" | "incorrect" | "unscorable";
  supportBefore: "none" | "orientation" | "concrete_hint" | "worked_example" | "explained_solution";
  eventSeq?: number; supportEventSeq?: number; closes?: boolean; timezone?: string;
  /** H-01: plan = ký hiệu phép tính, calc = số kết quả (tối đa 40 ký tự). Máy chủ tự chấm và quyết định có vào mẫu chuẩn không. */
  answer?: string;
};
export type ProfileHistory = {
  observation_id: string; local_day: string; indicator: string; first_try: string; after_help: string; support_level: string;
  source: "valid_bank" | "supporting"; counted: boolean; drop_reason?: string; item_key?: string; stopped_by_child?: boolean;
};
export type ProfileTrack = {
  track_id: string; status: "insufficient_evidence" | "demonstrated_recently" | "practicing"; reason_code: string;
  counts: { n: number; c: number; r: number; a: number }; distinct_items: number; distinct_days: number; due_day: string | null;
  open_disputes: number; history: ProfileHistory[]; excluded: { observation_id: string; reason_code: string | null }[];
};
export type ApiProfile = { child_id: string; domain: "math"; as_of: number; rule: { version: string; enabled: boolean; approved: false }; tracks: ProfileTrack[]; limitations: string[] };

export type Purpose = "guidance" | "photo" | "learning_profile" | "growth_journal" | "companion" | "companion_ai" | "tutor_ai";

// ---- Yêu cầu xóa (server/consent) ----
export type DeletionScope = "learning_profile" | "media" | "child_all";
export type DeletionStatus = "pending" | "running" | "partial" | "failed" | "done";
export type DeletionRequest = {
  id: string; child_id?: string; child_nickname?: string | null; scope: DeletionScope; status: DeletionStatus; requested_at: string; completed_at: string | null; attempts: number;
  provider_confirmation: "not_applicable" | "pending" | "unconfirmed"; steps: { step: string; status: string; error_code: string | null }[];
};
// ---- Tài khoản riêng của bé ----
export type ChildAccountSecret = { childId: string; login: string; pin: string };
export type ChildAccountStatus =
  | { childId: string; exists: false }
  | { childId: string; exists: true; login: string; disabled: boolean; sessionMinutes: number; locked: boolean; createdAt: number; pinChangedAt: number; devices: { signedInAt: number; expiresAt: number }[] };
/** Phiên bản chính sách gửi kèm khi đổi đồng ý. Máy chủ ghi vào sổ cái. */
export const POLICY_VERSION = "p0.1";

// ---- Cửa sổ ngày tải việc ----
/** Lùi/tiến so với hôm nay khi tải việc. Máy chủ cho tối đa 62 ngày một lần gọi. */
export const TASK_WINDOW = { before: 14, after: 45 } as const;
export const shiftDay = (base: Date, n: number): string => { const d = new Date(base); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
export const taskRange = (now: Date = new Date()) => ({ from: shiftDay(now, -TASK_WINDOW.before), to: shiftDay(now, TASK_WINDOW.after) });
/** Ngày xa nhất ba mẹ giao được mà vẫn hiện trong danh sách. */
export const lastAssignableDay = (now: Date = new Date()) => shiftDay(now, TASK_WINDOW.after);

/**
 * Kiểm ngày dự kiến theo cùng cửa sổ ở màn giao việc và màn sửa việc (M-07). Trả câu báo lỗi hoặc null.
 * `original`: ngày hiện có của việc; giữ nguyên ngày đó thì không chặn (việc quá hạn vẫn sửa được tiêu đề).
 */
export function dueDateProblem(due: string, now: Date = new Date(), original?: string): string | null {
  if (!due) return "Cần chọn ngày.";
  if (original !== undefined && due === original) return null;
  if (due < shiftDay(now, 0)) return "Ngày dự kiến không được ở trong quá khứ.";
  if (due > lastAssignableDay(now)) return `Chỉ giao được trong ${TASK_WINDOW.after} ngày tới, để việc luôn hiện trong danh sách. Hãy chọn ngày gần hơn.`;
  return null;
}

/**
 * Kết thúc phiên (đăng xuất, trả máy cho ba mẹ). Chỉ coi là xong khi máy chủ xác nhận hoặc phiên đã không còn (401).
 * Lỗi mạng/5xx: trả thông báo để người dùng thử lại, không giả vờ đã đăng xuất (cookie vẫn còn hiệu lực).
 */
export async function endSession(fn: () => Promise<unknown>): Promise<string | null> {
  try { await fn(); return null; } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null;
    return "Chưa kết thúc được phiên vì mạng hoặc máy chủ có lỗi, nên mình chưa đăng xuất. Bạn bấm thử lại nhé. Nếu dùng máy chung, đừng rời máy khi chưa thấy thông báo đã đăng xuất.";
  }
}

export const toTask = (t: ApiTask): Task => ({
  id: t.id, title: t.title, kind: t.kind, ...(t.category ? { category: t.category } : {}), ...(t.subject ? { subject: t.subject } : {}), ...(t.liked ? { liked: true } : {}), ...(t.plan ? { plan: t.plan } : {}), origin: t.origin ?? "parent", needsAdult: !!t.needs_adult, status: t.status, needsHelp: t.needs_help, paused: t.paused,
  steps: t.steps, dueDate: t.due_date, version: t.version, feedback: t.feedback, events: (t.events ?? []).map((e) => ({ ...e })),
});

/** Lọc việc theo trẻ: trả việc của đúng trẻ và số việc lạ (của anh chị em hoặc tài khoản khác) đã bị bỏ. */
export function onlyChildTasks(list: ApiTask[], childId: string | undefined): { tasks: ApiTask[]; foreign: number } {
  if (!childId) return { tasks: list, foreign: 0 };
  const tasks = list.filter((t) => t.child_id === childId);
  return { tasks, foreign: list.length - tasks.length };
}

/** Danh tính tab đang tin (R3-01). Dạng chuỗi khớp server/auth/principal.ts expectString. */
export type ExpectedIdentity = { status: "loading" } | { status: "anonymous" } | { status: "changed"; was: "child" | "parent" } | { status: "parent"; expiresAt: number } | { status: "child"; familyId: string; childId: string; purposes: unknown[]; expiresAt: number };
let expected: ExpectedIdentity | null = null;
let expectedFamily = "";
export function setExpectedIdentity(a: ExpectedIdentity | null, familyId = ""): void { expected = a; expectedFamily = familyId; }
export function expectHeader(): string | null {
  if (!expected) return null;
  if (expected.status === "child") return `child|${expected.familyId}|${expected.childId}|${expected.expiresAt}`;
  if (expected.status === "parent" && expectedFamily) return `parent|${expectedFamily}||${expected.expiresAt}`;
  return null;
}
/** Danh tính tab còn đúng với /api/auth/me (nguồn sự thật của cookie hiện tại)? */
export function sameIdentity(a: ExpectedIdentity, me: ApiMe, familyId = ""): boolean {
  if (a.status === "child") return me.role === "child" && me.familyId === a.familyId && me.childId === a.childId && me.expiresAt === a.expiresAt;
  if (a.status === "parent") return me.role === "parent" && me.expiresAt === a.expiresAt && (!familyId || me.familyId === familyId);
  return false;
}
export const isSessionChanged = (e: unknown) => e instanceof ApiError && e.status === 409 && e.code === "session_changed";

export const newKey = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `k-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

type Fetch = typeof fetch;
const TIMEOUT_MS = 15000;

/** Gọi một route. Lỗi mạng/quá giờ thành ApiError(status 0). Lỗi máy chủ giữ nguyên {code, message}. */
export async function call<T>(method: string, path: string, body?: unknown, headers: Record<string, string> = {}, f: Fetch = fetch): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await f(path, {
      method, signal: ctl.signal, credentials: "same-origin", cache: "no-store",
      headers: { ...(body !== undefined ? { "content-type": "application/json" } : {}), ...(path.startsWith("/api/auth/") || !expectHeader() ? {} : { "x-lac-expect": expectHeader()! }), ...headers },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(0, ctl.signal.aborted ? "timeout" : "network", e instanceof Error ? e.message : "network");
  } finally {
    clearTimeout(timer);
  }
  let data: unknown = null;
  try { data = await res.json(); } catch { /* không có thân JSON */ }
  if (!res.ok) {
    const err = (data as { error?: { code?: string; message?: string; reason?: string } } | null)?.error;
    throw new ApiError(res.status, err?.code ?? "http_" + res.status, err?.message ?? "Lỗi máy chủ", typeof err?.reason === "string" ? err.reason : undefined);
  }
  return data as T;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const retryable = (e: unknown) => e instanceof ApiError && (e.status === 0 || e.status === 502 || e.status === 503 || e.status === 504);
/** Thử lại tự động lỗi tạm thời. Chỉ dùng cho yêu cầu có khóa gửi lại (an toàn) hoặc chỉ đọc. */
export async function withRetry<T>(fn: () => Promise<T>, tries = 3, delay = 400): Promise<T> {
  for (let i = 1; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= tries || !retryable(e)) throw e;
      await sleep(delay * i);
    }
  }
}

export const SESSION_CODES = new Set(["unauthenticated", "session_expired", "session_revoked", "invalid_session"]);
export const isSessionError = (e: unknown) => e instanceof ApiError && e.status === 401 && SESSION_CODES.has(e.code);
export const isConflict = (e: unknown) => e instanceof ApiError && e.status === 409 && (e.code === "version_conflict" || e.code === "invalid_transition");

/** Câu thông báo cho người dùng, luôn kèm đường đi tiếp. */
export function friendly(e: unknown): string {
  if (!(e instanceof ApiError)) return "Có lỗi không rõ. Bạn thử lại nhé.";
  if (e.status === 0) return "Chưa kết nối được máy chủ. Kiểm tra mạng rồi bấm Thử lại. Phần bạn vừa làm chưa bị mất.";
  if (e.code === "session_expired") return "Phiên đã hết hạn. Hãy đăng nhập lại để tiếp tục (con dùng tài khoản của con, ba mẹ dùng tài khoản ba mẹ).";
  if (e.code === "session_revoked") return "Ba mẹ vừa đổi quyền hoặc đăng xuất máy của con. Con đăng nhập lại, hoặc nhờ ba mẹ mở lại cho con.";
  if (e.code === "login_locked") return "Nhập sai nhiều lần rồi. Con chờ vài phút rồi thử lại, hoặc nhờ ba mẹ giúp nhé.";
  if (e.code === "device_has_parent") return "Máy này đang đăng nhập tài khoản ba mẹ. Con hãy dùng máy của con, hoặc ba mẹ đăng xuất trước.";
  if (e.code === "login_taken") return "Tên đăng nhập này đã có người dùng. Hãy chọn tên khác.";
  if (e.code === "account_exists") return "Bé đã có tài khoản. Nếu quên PIN, ba mẹ đặt lại PIN.";
  if (e.status === 401 && e.code !== "bad_credentials") return "Cần đăng nhập lại để tiếp tục.";
  if (e.code === "version_conflict") return "Việc này vừa được cập nhật ở nơi khác. Mình đã tải lại bản mới nhất, bạn xem rồi làm lại nhé.";
  if (e.code === "invalid_transition") return "Việc này đã đổi trạng thái nên thao tác này không còn dùng được. Mình đã tải lại bản mới nhất.";
  if (e.code === "idempotency_conflict") return "Yêu cầu này đã dùng cho một nội dung khác. Bạn bấm lại từ đầu nhé.";
  if (e.code === "consent_missing" || e.code === "purpose_denied") return "Ba mẹ chưa đồng ý mục này, nên chưa dùng được. Ba mẹ có thể bật trong “Hồ sơ và dữ liệu”.";
  if (e.code === "forbidden_role") return "Tài khoản hiện tại không được làm thao tác này.";
  if (e.code === "cross_origin") return "Yêu cầu bị chặn vì đến từ trang khác. Hãy mở lại ứng dụng từ địa chỉ chính.";
  if (e.code === "expired" || e.status === 410) return "Ảnh này đã hết hạn nên mình không còn giữ. Con chụp lại hoặc gõ đề nhé.";
  if (e.code === "mime_mismatch" || e.code === "mime_unsupported" || e.code === "size_mismatch" || e.code === "verify_failed") return "Mình không nhận được ảnh này. Con chọn ảnh png, jpeg hoặc webp, hoặc gõ đề nhé.";
  if (e.code === "payload_too_large") return "Ảnh nặng quá. Con chụp lại ở chế độ thường hoặc gõ đề nhé.";
  if (e.code === "quota_exceeded") return "Con đang giữ nhiều ảnh quá. Con gõ đề, hoặc nhờ ba mẹ xóa bớt ảnh nhé.";
  if (e.code === "missing_number") return "Đề còn thiếu số. Con tự nhập số còn thiếu nhé, mình không đoán thay con.";
  if (e.code === "attempt_already_scored") return "Bước này mình đã ghi rồi nên không ghi thêm lần nữa. Con làm tiếp nhé.";
  if (e.code === "consent_revoked") return "Ba mẹ đã tắt mục lưu hồ sơ tiến bộ, nên mình không xem hay ghi nữa.";
  if (e.status === 404) return "Không tìm thấy mục này. Có thể nó đã bị xóa hoặc không thuộc gia đình bạn.";
  if (e.status === 413 || e.status === 415) return "Nội dung gửi đi không hợp lệ.";
  if (e.status >= 500) return "Máy chủ đang gặp trục trặc. Bạn thử lại sau ít phút nhé.";
  return e.message || "Có lỗi. Bạn thử lại nhé.";
}

const PURPOSE_KEYS: Record<string, "guidance" | "photo" | "learningProfile" | "growthJournal" | "companion" | "companionAi" | "tutorAi"> = { guidance: "guidance", photo: "photo", learning_profile: "learningProfile", growth_journal: "growthJournal", companion: "companion", companion_ai: "companionAi", tutor_ai: "tutorAi" };
export const purposeKey = (p: string) => PURPOSE_KEYS[p];

/** Gửi byte ảnh. Lỗi mạng thành ApiError(0); lỗi máy chủ giữ code/message (mime_mismatch, expired...). */
export async function putBytes(path: string, bytes: Blob, f: Fetch = fetch): Promise<ApiUpload> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 60000);
  let res: Response;
  try {
    res = await f(path, { method: "PUT", body: bytes, signal: ctl.signal, credentials: "same-origin", cache: "no-store", headers: { "content-type": bytes.type || "application/octet-stream", ...(expectHeader() ? { "x-lac-expect": expectHeader()! } : {}) } });
  } catch (e) {
    throw new ApiError(0, ctl.signal.aborted ? "timeout" : "network", e instanceof Error ? e.message : "network");
  } finally { clearTimeout(timer); }
  let data: unknown = null;
  try { data = await res.json(); } catch { /* không có thân JSON */ }
  if (!res.ok) {
    const err = (data as { error?: { code?: string; message?: string } } | null)?.error;
    throw new ApiError(res.status, err?.code ?? "http_" + res.status, err?.message ?? "Lỗi máy chủ");
  }
  return data as ApiUpload;
}

/** Các thao tác phía client. Mọi quyền do máy chủ suy ra từ cookie. */
export function createApi(f: Fetch = fetch) {
  const c = <T>(m: string, p: string, b?: unknown, h?: Record<string, string>) => call<T>(m, p, b, h, f);
  const safe = <T>(fn: () => Promise<T>) => withRetry(fn);
  return {
    me: () => c<ApiMe>("GET", "/api/auth/me"),
    register: (login: string, pin: string, familyName: string) => c<{ familyId: string }>("POST", "/api/auth/register", { login, pin, familyName }),
    login: (login: string, pin: string) => c<{ familyId: string }>("POST", "/api/auth/login", { login, pin }),
    logout: () => c<{ ok: boolean }>("POST", "/api/auth/logout"),
    switchToParent: () => c<{ ok: boolean }>("POST", "/api/auth/switch-to-parent"),
    family: () => safe(() => c<{ family: { id: string; name: string }; children: ApiChild[] }>("GET", "/api/family")),
    createChild: (nickname: string, age: number, key?: string) =>
      c<{ child: { id: string; nickname: string; age: number } }>("POST", "/api/family/children", { nickname, age }, key ? { "idempotency-key": key } : undefined),
    setConsent: (childId: string, purpose: Purpose, granted: boolean) =>
      c<{ child: ApiChild }>("PUT", `/api/family/children/${encodeURIComponent(childId)}/consents`, { purpose, granted }),
    // Thu hồi/cấp đồng ý qua dịch vụ có sổ cái, audit và hủy việc nền (PATCH /api/consent/:childId). Không dùng PUT .../consents.
    updateConsent: (childId: string, purpose: Purpose, granted: boolean) =>
      c<{ child_id: string; access_epoch: number; purposes: { purpose: Purpose; status: "granted" | "revoked" }[] }>(
        "PATCH", `/api/consent/${encodeURIComponent(childId)}`, { purpose, status: granted ? "granted" : "revoked", policy_version: POLICY_VERSION }),
    /** ai_available: máy chủ có bật AI cho khu Chơi không (để hiện công tắc companion_ai và tutor_ai). */
    consentState: (childId: string) => c<{ ai_available?: boolean }>("GET", `/api/consent/${encodeURIComponent(childId)}`),
    // Xóa dữ liệu theo phạm vi. Cùng khóa gửi lại thì máy chủ trả đúng yêu cầu cũ, không tạo thêm.
    requestDeletion: (childId: string, scope: DeletionScope, key: string) =>
      withRetry(() => c<DeletionRequest>("POST", `/api/consent/${encodeURIComponent(childId)}/deletion-requests`, { scope }, { "idempotency-key": key })),
    // Liệt kê yêu cầu xóa của gia đình để khôi phục yêu cầu dang dở sau khi tải lại (N-06). Máy chủ cũ chưa có route: supported=false.
    listDeletionRequests: async (): Promise<{ supported: boolean; items: DeletionRequest[] }> => {
      try {
        const r = await safe(() => c<unknown>("GET", "/api/consent/deletion-requests"));
        const list = Array.isArray(r) ? r : (r as { requests?: unknown; items?: unknown } | null)?.requests ?? (r as { items?: unknown } | null)?.items;
        return { supported: true, items: Array.isArray(list) ? (list as DeletionRequest[]) : [] };
      } catch (e) {
        if (e instanceof ApiError && (e.status === 404 || e.status === 405)) return { supported: false, items: [] };
        throw e;
      }
    },
    deletionStatus: (requestId: string) => safe(() => c<DeletionRequest>("GET", `/api/consent/deletion-requests/${encodeURIComponent(requestId)}`)),
    retryDeletion: (requestId: string) => c<DeletionRequest>("POST", `/api/consent/deletion-requests/${encodeURIComponent(requestId)}/retry`),
    // Tài khoản riêng của bé (thiết bị riêng). Ba mẹ quản lý; PIN chỉ hiện một lần ở phản hồi tạo/đặt lại.
    childLogin: (login: string, pin: string) => c<{ role: "child"; childId: string; purposes: Purpose[]; expiresAt: number }>("POST", "/api/auth/child-login", { login, pin }),
    childAccount: (childId: string) => safe(() => c<ChildAccountStatus>("GET", `/api/family/children/${encodeURIComponent(childId)}/account`)),
    createChildAccount: (childId: string, b: { login?: string; pin?: string; sessionMinutes?: number }) =>
      c<ChildAccountSecret & { sessionMinutes: number }>("POST", `/api/family/children/${encodeURIComponent(childId)}/account`, b),
    resetChildPin: (childId: string, pin?: string) => c<ChildAccountSecret>("POST", `/api/family/children/${encodeURIComponent(childId)}/account/reset-pin`, pin ? { pin } : {}),
    /** Sửa biệt danh (PATCH /api/family/children/:id đã có). Tuổi chính xác không sửa được ở đây (máy chủ chỉ nhận nhóm tuổi). */
    renameChild: (childId: string, nickname: string) => c<{ child: { id: string; nickname: string; age: number } }>("PATCH", `/api/family/children/${encodeURIComponent(childId)}`, { nickname }),
    updateChildAccount: (childId: string, b: { disabled?: boolean; sessionMinutes?: number }) => c<ChildAccountStatus>("PATCH", `/api/family/children/${encodeURIComponent(childId)}/account`, b),
    deleteChildAccount: (childId: string) => c<{ deleted: boolean }>("DELETE", `/api/family/children/${encodeURIComponent(childId)}/account`),
    revokeChildSessions: (childId: string) => c<{ revoked: number }>("DELETE", `/api/family/children/${encodeURIComponent(childId)}/session`),
    issueChildSession: (childId: string, ttlMinutes: number, purposes: Purpose[]) =>
      c<{ childId: string; purposes: Purpose[]; expiresAt: number }>("POST", `/api/family/children/${encodeURIComponent(childId)}/session`, { ttlMinutes, purposes }),
    listTasks: (date: string, childId?: string) =>
      safe(() => c<{ tasks: ApiTask[] }>("GET", `/api/tasks?date=${date}${childId ? `&child_id=${encodeURIComponent(childId)}` : ""}`)).then((r) => r.tasks),
    listTasksRange: (from: string, to: string, childId?: string) =>
      safe(() => c<{ tasks: ApiTask[] }>("GET", `/api/tasks?from=${from}&to=${to}${childId ? `&child_id=${encodeURIComponent(childId)}` : ""}`)).then((r) => r.tasks),
    getTask: (id: string) => safe(() => c<ApiTask>("GET", `/api/tasks/${encodeURIComponent(id)}`)),
    createTask: (key: string, b: { child_id: string; title: string; kind?: "hoc" | "cap"; category?: TaskCategory; subject?: string; due_date: string; steps?: StepInput[]; assign: boolean }) =>
      withRetry(() => c<ApiTask>("POST", "/api/tasks", b, { "idempotency-key": key })),
    updateTask: (id: string, b: { expected_version: number; title: string; due_date: string; steps: StepInput[]; category?: TaskCategory }) =>
      c<ApiTask>("PATCH", `/api/tasks/${encodeURIComponent(id)}`, b),
    action: (id: string, b: { action: string; expected_version: number; client_action_id: string; reason?: string; step_id?: string }) =>
      withRetry(() => c<ApiTask>("POST", `/api/tasks/${encodeURIComponent(id)}/actions`, b)),
    stepAction: (id: string, stepId: string, b: { action: string; expected_version: number; client_action_id: string }) =>
      withRetry(() => c<ApiTask>("POST", `/api/tasks/${encodeURIComponent(id)}/steps/${encodeURIComponent(stepId)}/actions`, b)),
    /** Gợi ý việc từ một câu của ba mẹ. Không tạo việc, không tự thử lại để khỏi tốn lượt. */
    suggestTask: (childId: string, text: string, variant = 0) =>
      c<TaskSuggestion>("POST", "/api/tasks/suggest", { child_id: childId, text, variant }),
    feedback: (id: string, key: string, text: string) =>
      withRetry(() => c<ApiTask>("POST", `/api/tasks/${encodeURIComponent(id)}/feedback`, { text }, { "idempotency-key": key })),
    // Ảnh đề: uploads -> content -> complete. Mỗi bước an toàn khi gửi lại.
    createUpload: (key: string, contentType: string, sizeBytes: number) =>
      withRetry(() => c<ApiUpload>("POST", "/api/media/uploads", { content_type: contentType, size_bytes: sizeBytes }, { "idempotency-key": key })),
    putUploadContent: (id: string, bytes: Blob) => putBytes(`/api/media/uploads/${encodeURIComponent(id)}/content`, bytes, f),
    completeUpload: (id: string) => safe(() => c<ApiExtraction>("POST", `/api/media/uploads/${encodeURIComponent(id)}/complete`, {})),
    confirmPhotoProblem: (id: string, b: { extraction_version: number; selected_question_index: number; corrections?: { role?: string; value?: number; text?: string }[]; expected_version?: number }) =>
      c<ApiProblemGraded>("POST", `/api/media/uploads/${encodeURIComponent(id)}/problem-confirmation`, b),
    confirmTextProblem: (b: { text: string; quantities: Quantity[]; problem_key?: string; expected_version?: number; bank_item_id?: string }) =>
      c<ApiProblemGraded>("POST", "/api/media/problems", b),
    startStudySession: (problemKey: string) => c<{ id: string; problem_key: string; problem_version: number }>("POST", "/api/media/study-sessions", { problem_key: problemKey }),
    // Không tự thử lại sự kiện phiên ở tầng này: hàng đợi (lib/lesson.ts) thử lại bằng tay với CÙNG `eventId`.
    // eventId gửi qua header Idempotency-Key; khi máy chủ nhận ra khóa này sẽ trả lại seq cũ thay vì ghi trùng.
    studyEvent: (sessionId: string, b: { type: StudyEventType; problem_version: number; detail?: string; answer?: string; step_key?: "plan" | "calc" }, eventId?: string) =>
      c<{ seq: number }>("POST", `/api/media/study-sessions/${encodeURIComponent(sessionId)}/events`, b, eventId ? { "idempotency-key": eventId } : undefined),
    /** Kiểm bước, gợi ý, cách làm, câu nhỏ: một điểm vào do máy chủ quyết định phần nào được hiện. Không tự thử lại (mỗi lần bấm là một lần thử). */
    lesson: <T,>(sessionId: string, b: { action: "facts" | "check" | "hint" | "ask" | "quiz"; problem_version: number; step?: "plan" | "calc"; answer?: string; level?: number; text?: string }) =>
      c<T>("POST", `/api/media/study-sessions/${encodeURIComponent(sessionId)}/lesson`, b, { "idempotency-key": newKey() }),
    recordObservation: (b: ApiObservationPayload) =>
      withRetry(() => c<{ attempt_id: string; observation_id: string | null; replayed: boolean; counts_toward_standard: boolean }>("POST", "/api/learning/events", b)),
    profile: (childId: string) => safe(() => c<ApiProfile>("GET", `/api/learning/${encodeURIComponent(childId)}/profile?domain=math`)),
    dispute: (observationId: string, key: string, reasonCode: string) =>
      withRetry(() => c<{ observation_id: string; status: string }>("POST", `/api/learning/observations/${encodeURIComponent(observationId)}/disputes`, { reason_code: reasonCode }, { "idempotency-key": key })),
    // ---- Hành trình lớn lên (docs/28). Giao diện dùng useStore().journal thay vì gọi trực tiếp. ----
    journalRange: (childId: string, from: string, to: string) =>
      safe(() => c<{ journal: boolean; learning: boolean; events: JourneyEvent[] }>("GET", `/api/journal/${encodeURIComponent(childId)}?from=${from}&to=${to}`)),
    journalYear: (childId: string, year: number, aspect?: string) =>
      safe(() => c<YearView & { journal: boolean; learning: boolean; timeline: JourneyEvent[] }>("GET", `/api/journal/${encodeURIComponent(childId)}/year?year=${year}${aspect ? `&aspect=${aspect}` : ""}`)),
    journalCreate: (childId: string, key: string, b: ParentNote) =>
      withRetry(() => c<{ entry: EntryInput }>("POST", `/api/journal/${encodeURIComponent(childId)}`, b, { "idempotency-key": key })),
    journalUpdate: (id: string, b: ParentNote) => c<{ entry: EntryInput }>("PATCH", `/api/journal/entries/${encodeURIComponent(id)}`, b),
    journalDelete: (id: string) => c<{ deleted: boolean }>("DELETE", `/api/journal/entries/${encodeURIComponent(id)}`),
    journalMine: () => safe(() => c<{ entries: MineEntry[]; hasNewMail: boolean }>("GET", "/api/journal/mine")),
    journalSeen: () => withRetry(() => c<{ seen: boolean }>("POST", "/api/journal/mine/seen", {})),
    journalReply: (id: string, reply: ParentReply | null) => withRetry(() => c<{ entry: EntryInput }>("PUT", `/api/journal/entries/${encodeURIComponent(id)}/reply`, { reply })),
    selfPickTask: (key: string, templateId: string, plan?: string | null) => withRetry(() => c<ApiTask>("POST", "/api/tasks/self", { template_id: templateId, ...(plan ? { plan } : {}) }, { "idempotency-key": key })),
    journalShare: (key: string, b: ChildShare) => withRetry(() => c<{ entry: EntryInput; safety: boolean }>("POST", "/api/journal/mine", b, { "idempotency-key": key })),
    likeTask: (id: string, liked: boolean) => c<{ liked: boolean }>("PUT", `/api/tasks/${encodeURIComponent(id)}/like`, { liked }),
    summary: (childId: string, date: string) => safe(() => c<ApiSummary>("GET", `/api/summary/${encodeURIComponent(childId)}?date=${date}`)),
  };
}
export type Api = ReturnType<typeof createApi>;

/** POST /api/tasks/suggest (chế độ api). Chế độ demo dùng store.suggestTask (mẫu tại chỗ). */
export const suggestTask = (childId: string, text: string, variant = 0, f: Fetch = fetch): Promise<TaskSuggestion> => createApi(f).suggestTask(childId, text, variant);

/** Thân yêu cầu cho các thao tác việc không gắn bước riêng. Bước cần xem lại đi kèm cả "mở lại khi con tự báo xong" (reopen) lẫn "mở lại sau xác nhận". */
export function actionBody(action: { type: string; reason?: string; stepId?: string; plan?: string | null }, expectedVersion: number, clientActionId: string) {
  const name = action.type === "ask_help" ? "request_help" : action.type === "confirm" ? "parent_confirm" : action.type;
  const reason = action.reason?.trim() || undefined;
  const step = action.type === "reopen_confirmed" || action.type === "reopen" ? action.stepId : undefined;
  return { action: name, expected_version: expectedVersion, client_action_id: clientActionId, ...(reason ? { reason } : {}), ...(step ? { step_id: step } : {}), ...(action.type === "set_plan" ? { plan: action.plan ?? null } : {}) };
}
