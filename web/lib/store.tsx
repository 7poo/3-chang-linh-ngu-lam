"use client";
// Kho dữ liệu cho FE. Hai chế độ (xem lib/api-client.ts):
//  - api: phiên, hồ sơ trẻ, đồng ý, việc và tóm tắt đến từ /api thật; quyền do máy chủ quyết định.
//  - demo: dữ liệu giả trong sessionStorage, không gọi /api.
// Phiên hướng dẫn và bằng chứng Toán chưa có API nên vẫn nằm trong tab (cả hai chế độ).
import { adoptCookie, refreshDecision, clearPinVerified, clearTabIdentity, hasPinForFamily, hasPinVerified, markPinVerified, readTabIdentity, refreshPinEpoch, sameSubject, storageUsable, writeTabIdentity } from "./tab-identity.ts";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getDataClient, appMode, scopeOf, type DataClient, type Mode } from "./api-client.ts";
import { actionBody, ApiError, createApi, endSession, friendly, isConflict, isSessionChanged, isSessionError, newKey, onlyChildTasks, sameIdentity, setExpectedIdentity, taskRange, toTask, type Api, type ApiChild, type ApiTask, type Purpose } from "./api.ts";
import { guarded, Latest } from "./stale.ts";
import { apiJournal, demoJournal, type JournalClient } from "./journal-client.ts";
import { makeObservation, photos, type PublicObservation as Observation } from "./bank-public";
import { applyAction, bagSteps, stepsFromLabels, type PlanTime, type Actor, type StepInput, type Task, type TaskAction } from "./tasks";
import { CATEGORY_INFO, SUGGEST_LIMITS, type TaskCategory, type TaskSuggestion } from "./task-catalog.ts";
import { taskNeedsAdult, templateSuggestion } from "./task-templates.ts";
import { openSelfPick, selfPickCard, selfPickCards, SELF_PICK_MAX, type SelfPickCard } from "./self-pick.ts";
import type { MineEntry } from "./growth.ts";

export type Session = {
  id: string; title: string; kind: "hoi-bai" | "cap"; startedAt: string;
  outcome: "active" | "completed" | "ended"; supportLevel: number; askedAdult: boolean;
};
export type Child = { nickname: string; ageBand: "8–9" | "10–12"; preference: string };
export type Consent = { guidance: boolean; photo: boolean; learningProfile: boolean; growthJournal?: boolean; companion?: boolean; companionAi?: boolean; tutorAi?: boolean };
export type State = {
  child: Child; consent: Consent; tasks: Task[]; sessions: Session[];
  observations: Observation[]; disputed: string[];
};

const at = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();
export const today = () => new Date().toLocaleDateString("en-CA");

/** Trạng thái rỗng cho chế độ api: việc/hồ sơ/đồng ý do máy chủ trả. */
export function blank(): State {
  return {
    child: { nickname: "con", ageBand: "8–9", preference: "" },
    consent: { guidance: false, photo: false, learningProfile: false, growthJournal: false, companion: false, companionAi: false, tutorAi: false },
    tasks: [], sessions: [], observations: [], disputed: [],
  };
}
export const ageBand = (age: number): Child["ageBand"] => (age <= 9 ? "8–9" : "10–12");
const dayShift = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
/** Dự phòng khi máy chủ cũ chưa có from/to: liệt kê theo từng ngày, 3 ngày trước đến 3 ngày sau hôm nay. */
const WINDOW = [-3, -2, -1, 0, 1, 2, 3];
/** Khóa cũ lưu biệt danh dùng chung cả tab (N-11). Không còn đọc: biệt danh lấy từ /api/auth/me. Chỉ còn xóa khi kết thúc phiên. */
const NAME_KEY = "lac-child-name";
const ACTIVE_KEY = "lac-active-child";
/** R8-05: sessionStorage có thể bị chặn (ném SecurityError khi chỉ truy cập): mọi đọc/ghi phụ đi qua đây để không làm hỏng đăng nhập. */
const ssGet = (k: string): string | null => { try { return typeof window === "undefined" ? null : window.sessionStorage.getItem(k); } catch { return null; } };
const ssSet = (k: string, v: string): void => { try { window.sessionStorage.setItem(k, v); } catch { /* không có storage */ } };

export function seed(): State {
  const task = (t: Partial<Task> & Pick<Task, "id" | "title" | "kind" | "status">): Task => ({
    needsHelp: false, paused: false, steps: [], dueDate: today(), version: 1, feedback: [],
    events: [{ at: at(1), actor: "parent", type: "create" }, { at: at(1), actor: "parent", type: "assign" }], ...t,
  });
  const session = (id: string, title: string, days: number, kind: Session["kind"] = "hoi-bai"): Session =>
    ({ id, title, kind, startedAt: at(days), outcome: "completed", supportLevel: 1, askedAdult: false });
  return {
    child: { nickname: "An", ageBand: "8–9", preference: "Gợi ý từng bước ngắn" },
    consent: { guidance: true, photo: true, learningProfile: true, growthJournal: true, companion: true, companionAi: false, tutorAi: false },
    tasks: [
      task({ id: "t-cap", title: "Chuẩn bị cặp cho ngày mai", kind: "cap", status: "assigned", steps: bagSteps() }),
      task({ id: "t-toan", title: "Ôn 2 bài toán lời văn", kind: "hoc", status: "in_progress",
        steps: [
          { id: "s1", label: "Làm bài về phép cộng", hint: "Đọc xem bài hỏi gì trước nhé.", done: true },
          { id: "s2", label: "Làm bài về phép trừ", hint: "Tìm số ban đầu và số bớt đi.", done: false },
        ] }),
    ],
    sessions: [
      session("h1", "Chia đều 12 chiếc bút", 0), session("h2", "Chuẩn bị cặp", 0, "cap"),
      session("h3", "Ôn bảng nhân 5", 1), session("h4", "Tìm số hạng", 1), session("h5", "Đo độ dài", 6),
    ],
    observations: [{ ...makeObservation(photos[0], 0, "+", null, { firstCorrect: true, retryCorrect: null }), at: at(1) }, { ...makeObservation(photos[1], 1, "36", "26", { firstCorrect: false, retryCorrect: true }), at: at(0) }],
    disputed: [],
  };
}

export type Auth =
  | { status: "loading" } | { status: "anonymous" }
  /** R4-01: cookie đã đổi sang danh tính khác ở tab khác. Khóa giao diện, không tự nhận danh tính mới; chỉ đăng nhập lại bằng PIN mới thoát. */
  | { status: "changed"; was: "child" | "parent"; /** tab mới/mất danh tính lưu: chưa từng nhập PIN trong tab này (R7-05) */ fresh?: boolean; /** sessionStorage bị chặn: tab không giữ được đăng nhập qua tải lại (R8-05) */ storage?: boolean }
  | { status: "parent"; expiresAt: number }
  | { status: "child"; familyId: string; childId: string; purposes: Purpose[]; expiresAt: number };
/** Nhật ký của chính con, tải một lần cho cả Nhà và "Của tớ". Chỉ có khi là phiên con (hoặc demo) và đã đồng ý. */
export type ChildJournal = { entries: MineEntry[]; hasNewMail: boolean; failed: boolean; loaded: boolean; reload(): Promise<void> };
type MineData = { owner: string; entries: MineEntry[]; hasNewMail: boolean; failed: boolean; loaded: boolean };
const NO_MINE: MineData = { owner: "", entries: [], hasNewMail: false, failed: false, loaded: false };
export type Result<T = unknown> = ({ ok: true } & T) | { ok: false; error: string };

type Store = State & {
  mode: Mode;
  /** Chế độ api: ai đang đăng nhập (do máy chủ xác nhận). */
  auth: Auth;
  /** Lý do vừa bị đưa ra ngoài (hết phiên, đổi quyền...). Hiển thị ở màn đăng nhập. */
  authNotice: string | null;
  clearAuthNotice(): void;
  children: ApiChild[];
  activeChildId: string | null;
  setActiveChild(id: string): void;
  /** Lỗi nạp dữ liệu lần đầu; có thể thử lại. */
  loadError: string | null;
  reload(): Promise<void>;
  /** Đang gửi một thao tác lên máy chủ. */
  busy: boolean;
  api: Api;
  /** Nhật ký hành trình (docs/28) của con đang xem (ba mẹ) hoặc của chính con. Xem lib/growth.ts. */
  journal: JournalClient;
  childJournal: ChildJournal;
  /** Thẻ việc con tự chọn (docs/30). Lọc/đổi thẻ dùng pickFour trong lib/self-pick.ts. */
  selfPick: { cards(): Promise<SelfPickCard[]> };
  /** Con tự chọn một việc. `error` là câu hiện được cho con. */
  pickSelf(templateId: string, plan?: PlanTime | null): Promise<{ id: string } | { error: string }>;
  /** Con bấm/bỏ "Con thích" cho việc đã xong. Trả câu báo lỗi hoặc null. */
  setLiked(taskId: string, liked: boolean): Promise<string | null>;
  login(login: string, pin: string): Promise<string | null>;
  register(login: string, pin: string, familyName: string): Promise<string | null>;
  /** null nếu đã đăng xuất thật; chuỗi lỗi nếu chưa (mạng/máy chủ), khi đó vẫn đang đăng nhập và có thể thử lại. */
  logout(): Promise<string | null>;
  createChild(nickname: string, age: number): Promise<Result<{ id: string }>>;
  handOver(childId: string, ttlMinutes: number): Promise<string | null>;
  /** Máy của bé: đăng nhập bằng tài khoản riêng của bé (cookie riêng của máy này). null nếu thành công, chuỗi lỗi nếu chưa. */
  childLogin(login: string, pin: string): Promise<string | null>;
  /** Như logout: chỉ chuyển vai khi máy chủ đã kết thúc phiên của con. */
  switchToParent(): Promise<string | null>;
  /** Tải lại việc (im lặng khi thành công). */
  refreshTasks(): Promise<void>;
  /** Tải một việc ngoài cửa sổ ngày. true nếu có. */
  fetchTask(id: string): Promise<boolean>;
  ready: boolean;
  /** Dữ liệu cục bộ (phiên hướng dẫn) đã đọc xong. Không phụ thuộc API. */
  localReady: boolean;
  /** Lỗi đọc dữ liệu đã lưu (đã chuyển sang dữ liệu mẫu) hoặc lỗi lưu. null nếu ổn. */
  storageError: string | null;
  /** Lớp truy cập dữ liệu; màn hình cần lưu thêm (ví dụ nháp hướng dẫn) dùng cái này, không chạm sessionStorage. */
  client: DataClient;
  dismissStorageError(): void;
  /** Trả về thông báo lỗi, hoặc null nếu thành công. */
  act(taskId: string, actor: Actor, action: TaskAction): Promise<string | null>;
  /** `key` giữ nguyên khi người dùng bấm gửi lại cùng một biểu mẫu, để máy chủ không tạo việc trùng. */
  /** `steps` (ưu tiên) hoặc `stepLabels`: chuỗi hoặc {label, hint}. Có `category` thì `kind` suy từ đó, có thể bỏ trống. */
  createTask(input: { title: string; kind?: Task["kind"]; category?: TaskCategory; dueDate: string; steps?: StepInput[]; stepLabels?: StepInput[]; draft?: boolean; subject?: string }, key?: string): Promise<Result<{ id: string }>>;
  /** Gợi ý tên, loại việc và các bước từ một câu ba mẹ gõ. Không tạo việc. `variant` khác nhau cho phương án khác. */
  suggestTask(text: string, variant?: number): Promise<Result<{ suggestion: TaskSuggestion }>>;
  sendFeedback(taskId: string, text: string, key?: string): Promise<string | null>;
  startSession(input: { title: string; kind: Session["kind"] }): string;
  updateSession(id: string, patch: Partial<Session>): void;
  addObservation(o: Observation): void;
  disputeObservation(index: number): void;
  updateChild(patch: Partial<Child>): void;
  /** `childId` tường minh: hồ sơ đang hoạt động có thể đổi trong lúc chờ, không được ghi nhầm bé khác. Bỏ trống = hồ sơ đang hoạt động. */
  setConsent(patch: Partial<Consent>, childId?: string): Promise<string | null>;
  /** Còn khóa chống trùng của lần tạo hồ sơ chưa xong với đúng biệt danh/tuổi này không (ref hoặc sessionStorage)? Mất khóa = không chắc kết quả lần trước. */
  hasCreateKey(nickname: string, age: number): boolean;
  reset(): void;
  /** Chỉ xóa dữ liệu cục bộ trong tab (demo). Xóa trên máy chủ dùng api.requestDeletion. */
  wipeLearningData(): void;
  /** Nếu lỗi là hết phiên thì đưa về màn đăng nhập. true nếu đã xử lý. */
  kickIfSession(e: unknown): boolean;
  /** Tải lại hồ sơ gia đình (đồng ý, danh sách con) từ máy chủ và cập nhật store. Trả danh sách con mới; null nếu không tải được (hoặc phiên đã đổi). */
  refreshFamily(): Promise<ApiChild[] | null>;
};

const Ctx = createContext<Store | null>(null);
const uid = () => Math.random().toString(36).slice(2, 9);

const PURPOSE_OF = { guidance: "guidance", photo: "photo", learningProfile: "learning_profile", growthJournal: "growth_journal", companion: "companion", companionAi: "companion_ai", tutorAi: "tutor_ai" } as const;

export function StoreProvider({ children }: { children: ReactNode }) {
  const mode = appMode();
  const demo = mode === "demo";
  const [state, setState] = useState<State>(demo ? seed : blank);
  const [localReady, setLocalReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [client] = useState(() => getDataClient(seed, blank));
  const [api] = useState(() => createApi());
  const tasksRef = useRef<Task[]>([]);
  tasksRef.current = state.tasks;
  const activeRef = useRef<string | null>(null);
  const reloadMine = useRef<() => Promise<void>>(async () => {});
  const [journalBase] = useState<JournalClient>(() => demo
    ? demoJournal(() => tasksRef.current.filter((t) => t.status === "child_reported_done" || t.status === "parent_confirmed").map((t) => ({ id: t.id, title: t.title, kind: t.kind, category: t.category, subject: t.subject, liked: t.liked, date: t.dueDate, time: null })), today)
    : apiJournal(api, () => activeRef.current));
  // Mọi lần ghi qua store đều làm mới childJournal.
  const [journal] = useState<JournalClient>(() => {
    const then = <A extends unknown[], T>(f: (...a: A) => Promise<T>) => async (...a: A): Promise<T> => { const out = await f(...a); await reloadMine.current(); return out; };
    const b = journalBase;
    return { ...b, createMoment: then(b.createMoment), updateMoment: then(b.updateMoment), deleteMoment: then(b.deleteMoment), share: then(b.share), markSeen: then(b.markSeen), reply: then(b.reply) };
  });

  const [auth, setAuthRaw] = useState<Auth>(demo ? { status: "anonymous" } : { status: "loading" });
  const famId = useRef("");
  /** Đặt danh tính tab và đồng bộ ngay danh tính kỳ vọng gửi kèm API (không chờ effect), để lần gọi liền sau không mang danh tính cũ (R3-01). */
  const setAuth = useCallback((a: Auth) => { if (!demo) setExpectedIdentity(a, famId.current); setAuthRaw(a); }, [demo]);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [kids, setKids] = useState<ApiChild[]>([]);
  const [activeChildId, setActive] = useState<string | null>(null);
  const [childName, setChildName] = useState("con");
  const [tasksLoaded, setTasksLoaded] = useState(demo);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pending, setPending] = useState(0);
  const live = useRef({ auth, activeChildId });
  live.current = { auth, activeChildId };
  activeRef.current = activeChildId;
  // Khóa gửi lại giữ qua các lần bấm lại của cùng một thao tác, bỏ khi thành công hoặc khi việc đã đổi phiên bản.
  const keys = useRef(new Map<string, string>());
  // Phản hồi muộn của yêu cầu cũ không được ghi đè dữ liệu của trẻ/phiên hiện tại.
  const fetches = useRef(new Latest());
  const ident = useRef(new Latest());
  // acct: tài khoản/phiên (đăng nhập, đăng xuất, giao máy, hết phiên). ident: thêm cả việc đổi trẻ đang xem. Phản hồi muộn bị bỏ theo hai mốc này (N-07).
  const acct = useRef(new Latest());
  const createdRef = useRef<{ tok: unknown; nick: string; age: number; key: string } | null>(null);
  /** R8-05: vừa nhập PIN thành công trong tab này (chỉ trong bộ nhớ, dùng một lần ở loadAll kế tiếp). */
  const pinLogin = useRef(false);
  const changeIdentity = useCallback(() => { fetches.current.bump(); ident.current.bump(); keys.current.clear(); }, []);
  const changeAccount = useCallback(() => { acct.current.bump(); changeIdentity(); }, [changeIdentity]);

  /** Phiên cũ không còn: bỏ mọi dữ liệu cục bộ của nó (bộ nhớ và sessionStorage), về màn đăng nhập (N-11). */
  const dropSession = useCallback((notice: string | null) => {
    changeAccount();
    client.purge();
    try { window.sessionStorage.removeItem(ACTIVE_KEY); window.sessionStorage.removeItem(NAME_KEY); window.sessionStorage.removeItem(`lac-ck-${famId.current}`); } catch { /* không có storage */ }
    clearTabIdentity(); clearPinVerified();
    setAuthNotice(notice);
    setAuth({ status: "anonymous" });
    setKids([]); setActive(null); setChildName("con"); setTasksLoaded(false);
    setState(blank());
  }, [client, changeAccount]);

  const resyncRef = useRef<() => Promise<void>>(async () => {});
  const kick = useCallback((e: unknown): boolean => {
    // R3-01: tab khác đã đổi vai trò/tài khoản/trẻ: không dùng dữ liệu cũ, xác minh lại với máy chủ rồi vào đúng cổng.
    if (isSessionChanged(e)) { void resyncRef.current(); return true; }
    if (!isSessionError(e)) return false;
    const was = live.current.auth.status;
    dropSession(was === "anonymous" || was === "loading" ? null : friendly(e));
    return true;
  }, [dropSession]);
  /** Như kick nhưng bỏ qua lỗi 401 muộn của phiên cũ để không đá nhầm phiên mới đăng nhập. */
  const kickAt = useCallback((tok: number, e: unknown) => acct.current.isCurrent(tok) && kick(e), [kick]);

  const mergeTasks = useCallback((incoming: Task[], replaceAll: boolean) => {
    setState((s) => {
      const byId = new Map(s.tasks.map((t) => [t.id, t]));
      const out = replaceAll ? new Map<string, Task>() : byId;
      for (const t of incoming) {
        const cur = byId.get(t.id);
        out.set(t.id, cur && cur.version > t.version ? cur : t);
      }
      return { ...s, tasks: [...out.values()] };
    });
  }, []);

  const fetchWindow = useCallback(async (a: Auth, childId: string | null) => {
    if (a.status !== "parent" && a.status !== "child") return;
    if (a.status === "parent" && !childId) { setState((s) => ({ ...s, tasks: [] })); setTasksLoaded(true); return; }
    const token = fetches.current.next();
    const cid = a.status === "parent" ? childId! : undefined;
    try {
      let list: ApiTask[];
      try {
        const { from, to } = taskRange();
        list = await api.listTasksRange(from, to, cid);
      } catch (e) {
        // Máy chủ chưa hiểu from/to: quay về từng ngày trong cửa sổ hẹp hơn.
        if (!(e instanceof ApiError && e.status === 400)) throw e;
        list = (await Promise.all(WINDOW.map((n) => api.listTasks(dayShift(n), cid)))).flat();
      }
      if (!fetches.current.isCurrent(token)) return; // đã đổi trẻ/phiên trong lúc chờ: bỏ phản hồi cũ
      // R3-01: chỉ nhận việc của đúng trẻ đang dùng; có việc lạ nghĩa là cookie đã đổi ở tab khác.
      const mine = onlyChildTasks(list, a.status === "child" ? a.childId : cid);
      if (mine.foreign > 0) { void resyncRef.current(); return; }
      mergeTasks(mine.tasks.map(toTask), true);
      setTasksLoaded(true);
    } catch (e) {
      if (!fetches.current.isCurrent(token)) return;
      throw e;
    }
  }, [api, mergeTasks]);

  const loadAll = useCallback(async () => {
    if (demo) return;
    setLoadError(null);
    const tok = acct.current.token;
    const cur = () => acct.current.isCurrent(tok);
    try {
      const me = await api.me();
      if (!cur()) return;
      // R5-03: tab đã có danh tính mà cookie hiện tại thuộc danh tính khác (đổi ở tab khác trước khi tải lại): không tự nhận, vào thẳng "Phiên đã thay đổi".
      const stored = readTabIdentity();
      // R6-06/R7-05: tab mới/danh tính lưu mất không tự nhận cookie ba mẹ ở bất kỳ đường dẫn nào nếu tab chưa nhập PIN.
      // R8-05: cờ PIN phải khớp đúng gia đình + hạn phiên của cookie hiện tại. Vừa đăng nhập bằng PIN trong chính tab này (pinLogin, trong bộ nhớ) thì khỏi phụ thuộc storage.
      const justLoggedIn = pinLogin.current && me.role === "parent";
      pinLogin.current = false;
      const pinOk = justLoggedIn || hasPinVerified({ familyId: me.familyId, expiresAt: me.expiresAt });
      if (adoptCookie(stored, me, typeof window === "undefined" ? "" : window.location.pathname, pinOk, hasPinForFamily(me.familyId)) === "lock") {
        clearPinVerified();
        setAuth(stored ? { status: "changed", was: stored.role, storage: !storageUsable() } : { status: "changed", was: "parent", fresh: true, storage: !storageUsable() });
        return;
      }
      if (justLoggedIn) markPinVerified({ familyId: me.familyId, epoch: me.expiresAt }); // false (storage chặn): vẫn vào được, F5 sau đó sẽ báo rõ lý do
      if (me.role === "parent") {
        const a: Auth = { status: "parent", expiresAt: me.expiresAt };
        famId.current = me.familyId;
        const fam = await api.family();
        if (!cur()) return;
        setKids(fam.children);
        const saved = ssGet(ACTIVE_KEY);
        const pick = fam.children.find((c) => c.id === saved)?.id ?? fam.children[0]?.id ?? null;
        setActive(pick);
        setAuth(a);
        await fetchWindow(a, pick);
      } else {
        famId.current = me.familyId;
        const a: Auth = { status: "child", familyId: me.familyId, childId: me.childId ?? "", purposes: me.purposes as Purpose[], expiresAt: me.expiresAt };
        setChildName(me.nickname?.trim() || "con");
        setAuth(a);
        await fetchWindow(a, null);
      }
    } catch (e) {
      if (!cur()) return;
      if (e instanceof ApiError && e.status === 401) {
        // Lần mở đầu không có cookie là bình thường. Cookie cũ hết hạn/bị thu hồi thì báo rõ. Dù thế nào, dữ liệu cục bộ của phiên cũ phải bị xóa.
        dropSession(e.code === "session_expired" || e.code === "session_revoked" ? friendly(e) : null);
      } else setLoadError(friendly(e));
    }
  }, [api, demo, fetchWindow, dropSession]);

  /** R3-01: cookie đã đổi dưới chân tab này. Bỏ toàn bộ dữ liệu của danh tính cũ rồi nạp lại theo danh tính thật (có thể là phụ huynh hay trẻ khác). */
  const resync = useCallback(async () => {
    if (demo || live.current.auth.status === "changed") return; // đã khóa: chỉ đăng nhập lại bằng PIN mới thoát (R4-01)
    const tok = acct.current.token;
    let lock = true;
    try {
      const me = await api.me();
      if (!acct.current.isCurrent(tok)) return;
      if (sameIdentity(live.current.auth, me, famId.current)) return;
      // R6-06: cùng chủ thể (cùng ba mẹ/gia đình hoặc cùng trẻ) đăng nhập lại: chỉ đổi hạn phiên, không khóa và không xóa dữ liệu đang xem.
      const cur = live.current.auth;
      // R10-03: cùng quy tắc với lúc tải trang (adoptCookie): ba mẹ mà cookie đổi và tab này không còn cờ PIN của gia đình thì KHÓA, không tự nhận phiên mới.
      if ((cur.status === "parent" || cur.status === "child") && sameSubject({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "" }, me)
        && refreshDecision({ role: cur.status, familyId: cur.status === "child" ? cur.familyId : famId.current, childId: cur.status === "child" ? cur.childId : "", epoch: cur.expiresAt }, me, typeof window === "undefined" ? "" : window.location.pathname, hasPinVerified({ familyId: me.familyId, expiresAt: me.expiresAt }), hasPinForFamily(me.familyId)) === "refresh") {
        setAuth(cur.status === "parent" ? { status: "parent", expiresAt: me.expiresAt } : { ...cur, purposes: me.purposes as Purpose[], expiresAt: me.expiresAt });
        return;
      }
      // Chỉ trẻ → trẻ khác cùng gia đình (ba mẹ giao máy cho con khác) được nạp lại thẳng; mọi đổi vai trò/gia đình đều khóa.
      lock = !(live.current.auth.status === "child" && me.role === "child" && me.familyId === live.current.auth.familyId);
    } catch (e) {
      if (!acct.current.isCurrent(tok)) return;
      if (e instanceof ApiError && e.status === 401) { dropSession(null); return; }
      return; // lỗi mạng: lần kiểm kế tiếp thử lại; dữ liệu không được hiển thị thêm vì mọi lần gọi đều mang danh tính kỳ vọng
    }
    const was = live.current.auth.status;
    changeAccount();
    client.purge();
    setState(blank()); setKids([]); setActive(null); setChildName("con"); setTasksLoaded(false);
    if (lock && (was === "child" || was === "parent")) {
      // R4-01: người đang dùng tab này đã được xác thực với vai trò cũ. Không tự nhận danh tính mới (tab trẻ không được tự thành ba mẹ): khóa và đòi nhập lại PIN.
      setAuthNotice(null);
      clearPinVerified();
      setAuth({ status: "changed", was, storage: !storageUsable() });
      return;
    }
    clearTabIdentity(); // trẻ → trẻ khác cùng gia đình: được nạp thẳng, danh tính tab đổi theo
    setAuth({ status: "loading" });
    await loadAll();
  }, [api, demo, client, changeAccount, dropSession, loadAll]);
  resyncRef.current = resync;
  // Danh tính tab đang tin được gửi kèm mọi lần gọi API; máy chủ từ chối 409 khi cookie đã thuộc danh tính khác.
  useEffect(() => { setExpectedIdentity(demo ? null : auth, famId.current); }, [demo, auth]);
  // R5-03: ghi danh tính đã xác thực của TAB này (sessionStorage). Trạng thái "changed" không ghi: giữ danh tính cũ để F5 vẫn khóa.
  useEffect(() => {
    if (demo || !famId.current) return;
    if (auth.status === "parent") { writeTabIdentity({ role: "parent", familyId: famId.current, childId: "", epoch: auth.expiresAt }); refreshPinEpoch(famId.current, auth.expiresAt); }
    else if (auth.status === "child") writeTabIdentity({ role: "child", familyId: auth.familyId, childId: auth.childId, epoch: auth.expiresAt });
  }, [demo, auth]);

  // Dữ liệu cục bộ (phiên hướng dẫn, bằng chứng) thuộc về đúng một con trong đúng một gia đình. Đổi danh tính thì nạp lại bộ khác.
  const scope = demo ? "demo" : auth.status === "child" ? scopeOf(auth.familyId, auth.childId, auth.expiresAt) : null;
  useEffect(() => {
    let alive = true;
    setLocalReady(false);
    client.setScope(scope);
    if (!demo) setState((s) => ({ ...s, sessions: [], observations: [], disputed: [] }));
    client.loadState().then(
      (saved) => { if (alive && saved) setState((s) => (demo ? saved : { ...s, sessions: saved.sessions, observations: saved.observations, disputed: saved.disputed })); },
      () => { if (alive) setStorageError(demo ? "Mình không đọc được dữ liệu đã lưu, nên đang dùng dữ liệu mẫu." : "Mình không đọc được lịch sử hướng dẫn đã lưu trên máy này."); },
    ).finally(() => { if (alive) setLocalReady(true); });
    return () => { alive = false; };
  }, [client, demo, scope]);
  useEffect(() => { void loadAll(); }, [loadAll]);
  useEffect(() => {
    if (!localReady) return;
    client.saveState(state).catch(() => setStorageError("Mình chưa lưu được thay đổi. Đóng tab thì phần mới làm có thể mất."));
  }, [state, localReady, client]);

  // Nhật ký của con: `owner` rỗng nghĩa là không được tải (ba mẹ, chưa đồng ý); đổi con thì dữ liệu cũ không còn khớp owner.
  const mineOwner = demo
    ? (state.consent.growthJournal ? "demo" : "")
    : auth.status === "child" && auth.purposes.includes("growth_journal") ? `${auth.familyId}/${auth.childId}/${auth.expiresAt}` : "";
  const mineOwnerRef = useRef(mineOwner);
  mineOwnerRef.current = mineOwner;
  const [mine, setMine] = useState<MineData>(NO_MINE);
  const mineFetch = useRef(new Latest());
  const loadMine = useCallback(async () => {
    const owner = mineOwnerRef.current;
    const token = mineFetch.current.next();
    if (!owner) { setMine(NO_MINE); return; }
    const tok = acct.current.token;
    try {
      const r = await journalBase.listMine();
      if (mineFetch.current.isCurrent(token) && mineOwnerRef.current === owner) setMine({ owner, entries: r.entries, hasNewMail: r.hasNewMail, failed: false, loaded: true });
    } catch (e) {
      if (!mineFetch.current.isCurrent(token) || mineOwnerRef.current !== owner) return;
      kickAt(tok, e);
      setMine((m) => (m.owner === owner ? { ...m, failed: true } : { ...NO_MINE, owner, failed: true }));
    }
  }, [journalBase, kickAt]);
  reloadMine.current = loadMine;
  useEffect(() => { void loadMine(); }, [loadMine, mineOwner]);

  // Hai vai trò thấy tiến độ mới: tải lại khi quay lại tab và mỗi 30 giây khi đang mở.
  const refreshTasks = useCallback(async () => {
    if (demo) return;
    try {
      // R3-01: khi quay lại tab / định kỳ, xác minh cookie hiện tại còn là danh tính của tab này trước khi tải hay hiển thị gì.
      const a = live.current.auth;
      if (a.status === "parent" || a.status === "child") {
        const tok = acct.current.token;
        const me = await api.me();
        if (!acct.current.isCurrent(tok)) return;
        if (!sameIdentity(a, me, famId.current)) { await resyncRef.current(); return; }
      }
      await fetchWindow(live.current.auth, live.current.activeChildId);
      await reloadMine.current(); // thư và lời đáp mới của ba mẹ
    } catch (e) { if (!kick(e)) { /* lần sau thử lại */ } }
  }, [api, demo, fetchWindow, kick]);
  useEffect(() => {
    if (demo || (auth.status !== "parent" && auth.status !== "child")) return;
    const tick = () => { if (document.visibilityState === "visible") void refreshTasks(); };
    const t = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", tick); window.removeEventListener("focus", tick); };
  }, [demo, auth.status, refreshTasks]);

  const track = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    setPending((n) => n + 1);
    try { return await fn(); } finally { setPending((n) => n - 1); }
  }, []);

  const patchTask = useCallback((id: string, f: (t: Task) => Task) =>
    setState((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? f(t) : t)) })), []);
  const startSession = useCallback(({ title, kind }: { title: string; kind: Session["kind"] }) => {
    const id = "h-" + uid();
    setState((s) => ({
      ...s,
      sessions: [{ id, title, kind, startedAt: new Date().toISOString(), outcome: "active", supportLevel: 0, askedAdult: false }, ...s.sessions],
    }));
    return id;
  }, []);
  const updateSession = useCallback((id: string, patch: Partial<Session>) => {
    setState((s) => ({ ...s, sessions: s.sessions.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  }, []);

  const forceOne = useCallback(async (id: string) => {
    const idt = ident.current.token;
    try {
      const raw = await api.getTask(id);
      if (!ident.current.isCurrent(idt)) return;
      const who = live.current.auth.status === "child" ? live.current.auth.childId : live.current.activeChildId ?? undefined;
      if (onlyChildTasks([raw], who).foreign > 0) { void resyncRef.current(); return; }
      const t = toTask(raw);
      setState((s) => ({ ...s, tasks: s.tasks.some((x) => x.id === id) ? s.tasks.map((x) => (x.id === id ? t : x)) : [...s.tasks, t] }));
    } catch (e) { kick(e); }
  }, [api, kick]);

  async function actApi(task: Task, action: TaskAction): Promise<string | null> {
    if (action.type === "ask_hint") return null; // chưa có API; gợi ý chỉ hiện trên máy này
    const sig = `${task.id}:${task.version}:${JSON.stringify(action)}`;
    const key = keys.current.get(sig) ?? newKey();
    keys.current.set(sig, key);
    const v = task.version;
    const tok = acct.current.token;
    try {
      let out;
      switch (action.type) {
        case "edit":
          out = await api.updateTask(task.id, { expected_version: v, title: action.title.trim(), due_date: action.dueDate, steps: action.stepLabels.filter((x) => (typeof x === "string" ? x : x.label).trim()).map((x) => (typeof x === "string" ? x.trim() : x)), ...(action.category ? { category: action.category } : {}) });
          break;
        case "mark_step_done": case "undo_step":
          out = await api.stepAction(task.id, action.stepId, { action: action.type, expected_version: v, client_action_id: key });
          break;
        default: {
          out = await api.action(task.id, actionBody(action as { type: string; reason?: string; stepId?: string }, v, key));
        }
      }
      keys.current.delete(sig);
      const t = toTask(out);
      patchTask(task.id, () => t);
      return null;
    } catch (e) {
      if (isConflict(e)) { keys.current.delete(sig); await forceOne(task.id); }
      else if (e instanceof ApiError && e.status >= 400 && e.status < 500) keys.current.delete(sig);
      kickAt(tok, e);
      return friendly(e);
    }
  }

  // Demo không có máy chủ nên hai trường máy chủ tính được dựng ở đây.
  const demoTasks = useMemo(() => (demo ? state.tasks.map((t): Task => ({ ...t, origin: t.origin ?? "parent", needsAdult: taskNeedsAdult(t.title, t.steps) })) : null), [demo, state.tasks]);
  const mineView = mine.owner === mineOwner && mineOwner ? mine : NO_MINE;

  const store: Store = {
    ...state,
    tasks: demoTasks ?? state.tasks,
    childJournal: { entries: mineView.entries, hasNewMail: mineView.hasNewMail, failed: mineView.failed, loaded: mineView.loaded, reload: loadMine },
    selfPick: { cards: async () => selfPickCards() },
    async pickSelf(templateId, plan) {
      if (demo) {
        const card = selfPickCard(templateId);
        if (!card) return { error: "Thẻ việc này không có trong danh sách" };
        const day = today();
        const open = tasksRef.current.filter((t) => openSelfPick(t, day));
        if (open.some((t) => t.title === card.title)) return { error: "Con đang có việc này rồi" };
        if (open.length >= SELF_PICK_MAX) return { error: `Con đang có ${SELF_PICK_MAX} việc tự chọn rồi` };
        const id = "t-" + uid(), at = new Date().toISOString();
        const task: Task = {
          id, title: card.title, kind: CATEGORY_INFO[card.category].kind, category: card.category, origin: "child", ...(plan ? { plan } : {}), dueDate: day, steps: stepsFromLabels(card.steps, []),
          status: "assigned", needsHelp: false, paused: false, version: 2, feedback: [], events: [{ at, actor: "child", type: "create" }, { at, actor: "child", type: "assign" }],
        };
        tasksRef.current = [task, ...tasksRef.current]; // bấm hai lần liền vẫn bị chặn
        setState((s) => ({ ...s, tasks: [task, ...s.tasks] }));
        return { id };
      }
      if (live.current.auth.status !== "child") return { error: "Phiên hiện tại không làm được thao tác này." };
      return track(async () => {
        const sig = `self:${templateId}:${plan ?? ""}`;
        const key = keys.current.get(sig) ?? newKey();
        keys.current.set(sig, key);
        const tok = acct.current.token;
        try {
          const t = await api.selfPickTask(key, templateId, plan);
          keys.current.delete(sig);
          if (acct.current.isCurrent(tok)) mergeTasks([toTask(t)], false);
          return { id: t.id };
        } catch (e) {
          if (e instanceof ApiError && e.status >= 400 && e.status < 500) keys.current.delete(sig);
          kickAt(tok, e);
          return { error: friendly(e) };
        }
      });
    },
    mode,
    auth,
    journal,
    authNotice,
    clearAuthNotice: () => setAuthNotice(null),
    children: kids,
    activeChildId,
    setActiveChild(id) {
      if (id === live.current.activeChildId) return;
      ssSet(ACTIVE_KEY, id);
      changeIdentity();
      live.current = { ...live.current, activeChildId: id };
      setActive(id);
      setState((s) => ({ ...s, tasks: [] }));
      setTasksLoaded(false);
      setLoadError(null);
      fetchWindow(live.current.auth, id).catch((e) => { if (!kick(e)) setLoadError(friendly(e)); });
    },
    ...(() => {
      if (demo) return { child: state.child, consent: state.consent };
      if (auth.status === "child") {
        const has = (p: Purpose) => auth.purposes.includes(p);
        return { child: { nickname: childName, ageBand: "8–9" as const, preference: "" }, consent: { guidance: has("guidance"), photo: has("photo"), learningProfile: has("learning_profile"), growthJournal: has("growth_journal"), companion: has("companion"), companionAi: has("companion_ai"), tutorAi: has("tutor_ai") } };
      }
      const k = kids.find((c) => c.id === activeChildId);
      const g = (p: string) => !!k?.consents[p]?.granted;
      return {
        child: { nickname: k?.nickname ?? "con", ageBand: ageBand(k?.age ?? 8), preference: "" },
        consent: { guidance: g("guidance"), photo: g("photo"), learningProfile: g("learning_profile"), growthJournal: g("growth_journal"), companion: g("companion"), companionAi: g("companion_ai"), tutorAi: g("tutor_ai") },
      };
    })(),
    localReady,
    ready: localReady && (demo || (auth.status !== "loading" && (auth.status === "anonymous" || auth.status === "changed" || tasksLoaded || !!loadError))),
    storageError,
    loadError,
    busy: pending > 0,
    api,
    client,
    dismissStorageError: () => setStorageError(null),
    reload: async () => { setTasksLoaded(false); await loadAll(); },
    kickIfSession: kick,
    async refreshFamily() {
      const tok = acct.current.token;
      try { const fam = await api.family(); if (!acct.current.isCurrent(tok)) return null; setKids(fam.children); return fam.children; } catch (e) { kickAt(tok, e); return null; }
    },
    refreshTasks,
    async fetchTask(id) {
      try { await forceOne(id); } catch { /* đã xử lý trong forceOne */ }
      return live.current.auth.status !== "anonymous";
    },
    startSession,
    updateSession,
    async login(login, pin) {
      return track(async () => {
        try { await api.login(login.trim(), pin); clearTabIdentity(); clearPinVerified(); pinLogin.current = true; changeAccount(); setAuthNotice(null); setTasksLoaded(false); setAuth({ status: "loading" }); await loadAll(); return null; }
        catch (e) { return friendly(e); }
      });
    },
    async register(login, pin, familyName) {
      return track(async () => {
        try { await api.register(login.trim(), pin, familyName.trim()); clearTabIdentity(); clearPinVerified(); pinLogin.current = true; changeAccount(); setAuthNotice(null); setTasksLoaded(false); setAuth({ status: "loading" }); await loadAll(); return null; }
        catch (e) { return friendly(e); }
      });
    },
    async logout() {
      // Chỉ xóa dữ liệu và báo "đã đăng xuất" khi máy chủ đã kết thúc phiên (hoặc phiên vốn đã hết, 401).
      const failed = await endSession(() => api.logout());
      if (failed) return failed;
      dropSession(null);
      return null;
    },
    hasCreateKey(nickname, age) {
      const nick = nickname.trim();
      const p = createdRef.current;
      if (p && p.tok === acct.current.token && p.nick === nick && p.age === age) return true;
      try { const j = JSON.parse(ssGet(`lac-ck-${famId.current}`) ?? "null") as { nick?: string; age?: number; key?: string } | null; return !!j && typeof j.key === "string" && j.nick === nick && j.age === age; } catch { return false; }
    },
    async createChild(nickname, age) {
      return track(async () => {
        const tok = acct.current.token;
        try {
          // Chống hồ sơ trùng thật ở máy chủ: mỗi lần tạo có một khóa; thử lại cùng biệt danh/tuổi (mất phản hồi POST, hay lỗi lấy lại danh sách)
          // dùng lại đúng khóa đó, máy chủ trả hồ sơ cũ thay vì tạo bản thứ hai. Đổi biệt danh/tuổi thì khóa mới.
          const nick = nickname.trim();
          // Khóa của lần tạo chưa hoàn tất còn giữ qua tải lại (sessionStorage của tab, theo gia đình + biệt danh + tuổi): POST đã tới máy chủ
          // mà phản hồi mất, tải lại, nhập lại cùng thông tin -> vẫn dùng khóa cũ, máy chủ trả hồ sơ đã có thay vì tạo bản thứ hai.
          const pkey = `lac-ck-${famId.current}`;
          let prev = createdRef.current;
          if (!prev) { try { const j = JSON.parse(ssGet(pkey) ?? "null") as { nick?: string; age?: number; key?: string } | null; if (j && typeof j.key === "string" && typeof j.nick === "string" && typeof j.age === "number") prev = { tok, nick: j.nick, age: j.age, key: j.key }; } catch { /* hỏng thì bỏ */ } }
          const cur = prev && prev.tok === tok && prev.nick === nick && prev.age === age ? prev : { tok, nick, age, key: newKey() };
          createdRef.current = cur;
          ssSet(pkey, JSON.stringify({ nick: cur.nick, age: cur.age, key: cur.key }));
          const id = (await api.createChild(nick, age, cur.key)).child.id;
          const fam = await api.family();
          if (!acct.current.isCurrent(tok)) return { ok: false as const, error: "Phiên đã đổi trong lúc tạo hồ sơ. Ba mẹ kiểm tra lại danh sách con nhé." };
          createdRef.current = null;
          try { window.sessionStorage.removeItem(pkey); } catch { /* không có storage */ }
          setKids(fam.children);
          ssSet(ACTIVE_KEY, id);
          changeIdentity();
          setActive(id);
          setState((s) => ({ ...s, tasks: [] }));
          return { ok: true as const, id };
        } catch (e) { kickAt(tok, e); return { ok: false as const, error: friendly(e) }; }
      });
    },
    async handOver(childId, ttlMinutes) {
      return track(async () => {
        const k = kids.find((c) => c.id === childId);
        const purposes = (["guidance", "photo", "learning_profile", "growth_journal", "companion", "companion_ai", "tutor_ai"] as const).filter((p) => k?.consents[p]?.granted);
        const tok = acct.current.token;
        try {
          const r = await api.issueChildSession(childId, ttlMinutes, purposes);
          if (!acct.current.isCurrent(tok)) return "Phiên đã đổi trong lúc giao máy. Ba mẹ kiểm tra lại rồi giao lại nhé.";
          changeAccount();
          client.purge();
          clearPinVerified(); // R8-05: giao máy cho trẻ: tab này không còn được coi là "ba mẹ đã nhập PIN"
          setChildName(k?.nickname ?? "con");
          setKids([]); setActive(null); setTasksLoaded(false); setLoadError(null);
          setState((s) => ({ ...s, tasks: [] }));
          const a: Auth = { status: "child", familyId: famId.current, childId, purposes: r.purposes, expiresAt: r.expiresAt };
          setAuth(a);
          // Không đánh dấu "đã tải" khi lỗi: màn của con hiện lỗi kèm nút Thử lại thay vì "hôm nay chưa có việc".
          try { await fetchWindow(a, null); } catch (e) { if (!kick(e)) setLoadError(friendly(e)); }
          return null;
        } catch (e) { kickAt(tok, e); return friendly(e); }
      });
    },
    async childLogin(login, pin) {
      return track(async () => {
        try {
          await api.childLogin(login.trim(), pin);
          clearTabIdentity(); clearPinVerified(); changeAccount(); client.purge();
          setAuthNotice(null); setTasksLoaded(false); setLoadError(null); setAuth({ status: "loading" });
          await loadAll();
          return null;
        } catch (e) { return friendly(e); }
      });
    },
    async switchToParent() {
      const failed = await endSession(() => api.switchToParent());
      if (failed) return failed;
      dropSession("Đã chuyển về ba mẹ. Ba mẹ nhập lại mã để vào, để con không tự vào được khu của ba mẹ.");
      return null;
    },
    async act(taskId, actor, action) {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return "Không tìm thấy việc này.";
      if (demo) {
        const r = applyAction(task, actor, action);
        if (!r.ok) return r.error;
        patchTask(taskId, () => r.task);
        return null;
      }
      const who = live.current.auth.status;
      if (who !== actor) return "Phiên hiện tại không làm được thao tác này.";
      return track(() => actApi(task, action));
    },
    async createTask(input, key) {
      const { title, category, dueDate, draft } = input;
      const subject = category === "hoc" ? input.subject || undefined : undefined;
      const stepLabels = input.steps ?? input.stepLabels;
      const kind: Task["kind"] = input.kind ?? (category ? CATEGORY_INFO[category].kind : "hoc");
      if (demo) {
        const id = "t-" + uid();
        const now = new Date().toISOString();
        const steps = stepLabels ? stepsFromLabels(stepLabels, kind === "cap" ? bagSteps() : []) : kind === "cap" ? bagSteps() : [];
        const task: Task = {
          id, title, kind, ...(category ? { category } : {}), ...(subject ? { subject } : {}), dueDate, steps, status: draft ? "draft" : "assigned", needsHelp: false, paused: false,
          version: 1, feedback: [],
          events: [{ at: now, actor: "parent", type: "create" }, ...(draft ? [] : [{ at: now, actor: "parent" as const, type: "assign" }])],
        };
        setState((s) => ({ ...s, tasks: [task, ...s.tasks] }));
        return { ok: true as const, id };
      }
      const childId = live.current.activeChildId;
      if (!childId) return { ok: false as const, error: "Chưa chọn hồ sơ của con. Hãy tạo hoặc chọn một con trước." };
      return track(async () => {
        const idt = ident.current.token;
        try {
          const t = await api.createTask(key ?? newKey(), {
            child_id: childId, title, kind, ...(category ? { category } : {}), ...(subject ? { subject } : {}), due_date: dueDate, assign: !draft,
            ...(stepLabels && (stepLabels.length > 0 || kind === "cap") ? { steps: stepLabels } : {}),
          });
          if (ident.current.isCurrent(idt)) mergeTasks([toTask(t)], false);
          return { ok: true as const, id: t.id };
        } catch (e) { if (ident.current.isCurrent(idt)) kick(e); return { ok: false as const, error: friendly(e) }; }
      });
    },
    async setLiked(taskId, liked) {
      if (!demo) {
        try { await api.likeTask(taskId, liked); } catch (e) { kick(e); return friendly(e); }
      }
      patchTask(taskId, (t) => ({ ...t, liked }));
      return null;
    },
    async suggestTask(text, variant = 0) {
      const clean = text.trim();
      if (clean.length < 2 || clean.length > SUGGEST_LIMITS.textMax) return { ok: false as const, error: `Ba mẹ gõ từ 2 đến ${SUGGEST_LIMITS.textMax} ký tự nhé.` };
      if (demo) return { ok: true as const, suggestion: templateSuggestion(clean, variant) };
      const childId = live.current.activeChildId;
      if (!childId) return { ok: false as const, error: "Chưa chọn hồ sơ của con. Hãy tạo hoặc chọn một con trước." };
      return track(async () => {
        const idt = ident.current.token;
        try {
          const suggestion = await api.suggestTask(childId, clean, variant);
          if (!ident.current.isCurrent(idt)) return { ok: false as const, error: "Hồ sơ đang xem đã đổi. Ba mẹ thử lại nhé." };
          return { ok: true as const, suggestion };
        } catch (e) {
          if (ident.current.isCurrent(idt)) kick(e);
          return { ok: false as const, error: e instanceof ApiError && e.status === 429 ? "Ba mẹ xin gợi ý hơi nhiều rồi. Chờ vài phút rồi thử lại, hoặc tự gõ các việc nhỏ nhé." : friendly(e) };
        }
      });
    },
    async sendFeedback(taskId, text, key) {
      if (demo) {
        patchTask(taskId, (t) => ({ ...t, feedback: [...t.feedback, { at: new Date().toISOString(), text }] }));
        return null;
      }
      return track(async () => {
        // N-07: đã đổi trẻ/phiên trong lúc chờ thì không ghi việc của trẻ cũ vào danh sách của trẻ mới, không hiện lỗi muộn.
        let msg: string | null = null;
        const tok = acct.current.token;
        await guarded(ident.current, () => api.feedback(taskId, key ?? newKey(), text), (t) => mergeTasks([toTask(t)], false), (e) => { kickAt(tok, e); msg = friendly(e); });
        return msg;
      });
    },
    addObservation(o) {
      // Chỉ lưu bằng chứng khi phụ huynh đã đồng ý mục đích hồ sơ tiến bộ.
      setState((s) => (s.consent.learningProfile || !demo ? { ...s, observations: [...s.observations, { ...o, at: new Date().toISOString() }] } : s));
    },
    disputeObservation(index) {
      setState((s) => {
        const o = s.observations[index];
        if (!o) return s;
        return { ...s, observations: s.observations.filter((_, i) => i !== index), disputed: [...s.disputed, `${o.task.id}:${o.skill}`] };
      });
    },
    updateChild(patch) { setState((s) => ({ ...s, child: { ...s.child, ...patch } })); },
    async setConsent(patch, childId) {
      if (demo) {
        if (patch.companion === false) { try { window.sessionStorage.removeItem("lac-companion-demo"); } catch { /* không có storage */ } }
        setState((s) => ({ ...s, consent: { ...s.consent, ...patch } })); return null;
      }
      const id = childId ?? live.current.activeChildId;
      if (!id) return "Chưa chọn hồ sơ của con.";
      return track(async () => {
        const tok = acct.current.token;
        const apply = (fam: { children: ApiChild[] }) => { if (acct.current.isCurrent(tok)) setKids(fam.children); };
        try {
          // Đường có sổ cái + audit + hủy việc nền; mỗi lần đổi xong thì lấy lại hồ sơ từ máy chủ để hiện đúng trạng thái.
          for (const [k, v] of Object.entries(patch) as [keyof Consent, boolean][]) await api.updateConsent(id, PURPOSE_OF[k], v);
          // Mọi PATCH đã được máy chủ xác nhận (2xx) nên trạng thái đã khớp. Lấy lại danh sách chỉ để làm mới; nếu lần đọc lỗi thì
          // áp đúng các giá trị vừa được xác nhận vào hồ sơ cục bộ, không báo lỗi giả và không để dữ liệu cũ nói ngược máy chủ.
          try { apply(await api.family()); }
          catch (e) {
            if (kickAt(tok, e)) return friendly(e);
            if (acct.current.isCurrent(tok)) setKids((ks) => ks.map((c) => c.id !== id ? c : {
              ...c, consents: { ...c.consents, ...Object.fromEntries((Object.entries(patch) as [keyof Consent, boolean][]).map(([k, v]) => [PURPOSE_OF[k], { granted: v, version: (c.consents[PURPOSE_OF[k]]?.version ?? 0) + 1 }])) },
            }));
          }
          return null;
        } catch (e) {
          if (!kickAt(tok, e)) await api.family().then(apply, () => {}); // hiện đúng trạng thái thật sau lỗi giữa chừng
          return friendly(e);
        }
      });
    },
    reset() { setState(demo ? seed() : blank()); },
    wipeLearningData() { setState((s) => ({ ...s, observations: [], sessions: [], disputed: [] })); },
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("Thiếu StoreProvider");
  return v;
}
