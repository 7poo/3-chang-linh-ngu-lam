// Lớp truy cập dữ liệu phía client. Có hai chế độ, chọn bằng cờ NEXT_PUBLIC_LAC_MODE:
//  - "api" (mặc định): task, phiên, đồng ý đi qua /api thật (xem lib/api.ts). DataClient chỉ giữ phần chưa nối API
//    (phiên hướng dẫn, bằng chứng Toán, nháp hướng dẫn) trong sessionStorage của tab.
//  - "demo": toàn bộ dữ liệu giả trong sessionStorage, không gọi /api.
import type { State } from "./store.tsx";

export type Mode = "demo" | "api";
export const appMode = (): Mode => (process.env.NEXT_PUBLIC_LAC_MODE === "demo" ? "demo" : "api");

export interface DataClient {
  readonly mode: Mode;
  /** null nghĩa là chưa có dữ liệu. Ném lỗi nếu dữ liệu hỏng hoặc không đọc được. */
  loadState(): Promise<State | null>;
  saveState(state: State): Promise<void>;
  /** Bản nháp hướng dẫn mẫu (chuẩn bị cặp). Kiểu do màn hình sở hữu. */
  loadGuide(): Promise<unknown | null>;
  saveGuide(guide: unknown | null): Promise<void>;
  /**
   * Bản API: gắn dữ liệu cục bộ với đúng một danh tính (gia đình + trẻ). null = chưa có trẻ đang dùng máy, không đọc/ghi gì.
   * Bản demo bỏ qua.
   */
  setScope(scope: string | null): void;
  /** Xóa dữ liệu cục bộ của danh tính hiện tại (và khóa cũ không phân vùng), rồi bỏ danh tính. Gọi khi đăng xuất, trả máy, hết phiên. */
  purge(): void;
}

/** Khóa lưu theo danh tính: trẻ A và trẻ B (hoặc hai gia đình) trong cùng một tab không thấy dữ liệu của nhau. */
export const scopedKey = (base: string, scope: string) => `${base}:${scope}`;
/** `epoch` = mốc hết hạn của phiên con (đổi mỗi lần ba mẹ giao máy), để phiên mới không thấy dữ liệu phiên cũ (N-11). */
export const scopeOf = (familyId: string, childId: string, epoch?: number | string) => `${familyId}:${childId}${epoch === undefined ? "" : `:${epoch}`}`;
/** Phần "gia đình:trẻ" của một khóa phân vùng (bỏ epoch nếu có). */
const identOf = (scope: string) => scope.split(":").slice(0, 2).join(":");

type Storage = Pick<globalThis.Storage, "getItem" | "setItem" | "removeItem"> & Partial<Pick<globalThis.Storage, "key" | "length">>;
export const STATE_KEY = "lac-demo-v1";
export const GUIDE_KEY = "lac-cap-guide";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Kiểm hình dạng dữ liệu đã lưu; thiếu trường nào thì lấy từ `fallback`. Hỏng thì ném lỗi. */
export function parseState(raw: string, fallback: State): State {
  const v: unknown = JSON.parse(raw);
  if (!isObj(v)) throw new Error("Dữ liệu đã lưu không đúng dạng.");
  const arrays = ["tasks", "sessions", "observations", "disputed"] as const;
  for (const k of arrays) if (v[k] !== undefined && !Array.isArray(v[k])) throw new Error(`Trường ${k} bị hỏng.`);
  for (const k of ["child", "consent"] as const) if (v[k] !== undefined && !isObj(v[k])) throw new Error(`Trường ${k} bị hỏng.`);
  return {
    child: { ...fallback.child, ...(v.child as object) },
    consent: { ...fallback.consent, ...(v.consent as object) },
    tasks: (v.tasks as State["tasks"]) ?? fallback.tasks,
    sessions: (v.sessions as State["sessions"]) ?? fallback.sessions,
    observations: (v.observations as State["observations"]) ?? fallback.observations,
    disputed: (v.disputed as State["disputed"]) ?? [],
  };
}

export function createSessionClient(storage: () => Storage, seed: () => State): DataClient {
  return {
    mode: "demo",
    setScope() { /* demo: một bộ dữ liệu giả duy nhất */ },
    purge() { /* demo: nút "Đặt lại" trong màn hồ sơ */ },
    async loadState() {
      const raw = storage().getItem(STATE_KEY);
      return raw ? parseState(raw, seed()) : null;
    },
    async saveState(state) { storage().setItem(STATE_KEY, JSON.stringify(state)); },
    async loadGuide() {
      const raw = storage().getItem(GUIDE_KEY);
      return raw ? JSON.parse(raw) : null;
    },
    async saveGuide(guide) {
      if (guide) storage().setItem(GUIDE_KEY, JSON.stringify(guide));
      else storage().removeItem(GUIDE_KEY);
    },
  };
}

export const LOCAL_KEY = "lac-local-v1";
/**
 * Bản API: chỉ lưu (theo danh tính, xem setScope) phần chưa có máy chủ (phiên hướng dẫn, bằng chứng, mục báo sai). Không lưu việc, hồ sơ, đồng ý.
 * `blank` là trạng thái rỗng; việc/hồ sơ do store nạp từ /api.
 */
export function createApiDataClient(storage: () => Storage, blank: () => State): DataClient {
  const base = createSessionClient(storage, blank);
  let scope: string | null = null;
  /** Xóa mọi khóa phân vùng thỏa `match` (cần storage liệt kê được khóa). */
  const dropScoped = (match: (scope: string) => boolean) => {
    try {
      const s = storage();
      if (typeof s.key !== "function" || typeof s.length !== "number") return;
      const doomed: string[] = [];
      for (let i = 0; i < s.length; i++) {
        const k = s.key(i);
        if (!k) continue;
        for (const base of [LOCAL_KEY, GUIDE_KEY]) if (k.startsWith(base + ":") && match(k.slice(base.length + 1))) doomed.push(k);
      }
      for (const k of doomed) s.removeItem(k);
    } catch { /* không có storage */ }
  };
  const dropLegacy = () => { try { storage().removeItem(LOCAL_KEY); storage().removeItem(GUIDE_KEY); } catch { /* không có storage */ } };
  return {
    ...base,
    mode: "api",
    setScope(next) {
      scope = next;
      if (!next) return;
      dropLegacy();
      // Cùng một trẻ nhưng phiên (epoch) khác: bỏ dữ liệu của phiên trước.
      dropScoped((s) => s !== next && identOf(s) === identOf(next) && s.split(":").length > 2);
    },
    purge() {
      const was = scope;
      scope = null; // chặn mọi lần lưu muộn ghi lại dữ liệu cũ
      try {
        if (was) { storage().removeItem(scopedKey(LOCAL_KEY, was)); storage().removeItem(scopedKey(GUIDE_KEY, was)); }
      } catch { /* không có storage */ }
      dropLegacy();
      // Hết phiên/đổi tài khoản: kể cả khi chưa có danh tính trong bộ nhớ (vừa tải lại trang), không để dữ liệu của phiên trước tồn dư.
      dropScoped(() => true);
    },
    async loadState() {
      if (!scope) return null;
      const raw = storage().getItem(scopedKey(LOCAL_KEY, scope));
      if (!raw) return null;
      const v: unknown = JSON.parse(raw);
      if (!isObj(v)) throw new Error("Dữ liệu đã lưu không đúng dạng.");
      for (const k of ["sessions", "observations", "disputed"]) if (v[k] !== undefined && !Array.isArray(v[k])) throw new Error(`Trường ${k} bị hỏng.`);
      const b = blank();
      return { ...b, sessions: (v.sessions as State["sessions"]) ?? [], observations: (v.observations as State["observations"]) ?? [], disputed: (v.disputed as State["disputed"]) ?? [] };
    },
    async saveState(state) {
      if (!scope) return;
      storage().setItem(scopedKey(LOCAL_KEY, scope), JSON.stringify({ sessions: state.sessions, observations: state.observations, disputed: state.disputed }));
    },
    async loadGuide() {
      if (!scope) return null;
      const raw = storage().getItem(scopedKey(GUIDE_KEY, scope));
      return raw ? JSON.parse(raw) : null;
    },
    async saveGuide(guide) {
      if (!scope) return;
      const k = scopedKey(GUIDE_KEY, scope);
      if (guide) storage().setItem(k, JSON.stringify(guide)); else storage().removeItem(k);
    },
  };
}

let current: DataClient | null = null;
/** Thay cài đặt mặc định (ví dụ bản gọi API) trước khi ứng dụng render. */
export function setDataClient(c: DataClient) { current = c; }
export function getDataClient(seed: () => State, blank: () => State): DataClient {
  return (current ??= appMode() === "demo"
    ? createSessionClient(() => window.sessionStorage, seed)
    : createApiDataClient(() => window.sessionStorage, blank));
}
