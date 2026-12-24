// B08d: kiểm quyền tại biên API cho gateway/agent (C) dùng trước gọi, trước ghi, trước trả.
import { tx, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import { resolveSession, type Principal, type Purpose } from "./principal.ts";

export type GuardStage = "before_call" | "before_write" | "before_return";

export interface GuardOptions {
  purpose: Purpose;
  /** Phiên bản đề: so với giá trị hiện hành do module media cung cấp. */
  problemVersion?: { expected: number; current: (db: Db) => number | null };
}

/** Đọc lại DB; ném HttpError nếu phiên hết hạn/thu hồi, access_epoch đổi, thiếu consent hoặc đề đã đổi phiên bản. */
export function checkAccess(db: Db, principal: Principal, opts: GuardOptions, stage: GuardStage): void {
  const r = resolveSession(db, principal.role, principal.sessionId);
  if (!r.ok) throw errors.unauthenticated(r.reason === "expired" ? "session_expired" : "session_revoked", `Phiên không còn hiệu lực (${stage})`);
  const now = r.principal;
  if (now.accessEpoch !== principal.accessEpoch || now.familyId !== principal.familyId || now.childId !== principal.childId) {
    throw errors.unauthenticated("session_revoked", `Quyền đã đổi (${stage})`);
  }
  if (!now.purposes.includes(opts.purpose)) throw errors.forbidden("purpose_denied", `Không còn đồng ý cho ${opts.purpose} (${stage})`);
  if (opts.problemVersion) {
    const cur = opts.problemVersion.current(db);
    if (cur !== opts.problemVersion.expected) throw errors.conflict("stale_problem_version", `Đề đã đổi phiên bản (${stage})`);
  }
}

/**
 * Kiểm lại phiên của Principal ngay trong giao dịch ghi (H-06): Principal lấy ở route trước các thao tác bất đồng bộ
 * (đọc body...) có thể đã bị thu hồi/hết hạn/đổi epoch khi tới lúc ghi. Không kiểm purpose (task không thuộc mục đích nào).
 */
export function assertSessionLive(db: Db, principal: Principal): void {
  const r = resolveSession(db, principal.role, principal.sessionId);
  if (!r.ok) throw errors.unauthenticated(r.reason === "expired" ? "session_expired" : "session_revoked", "Phiên không còn hiệu lực");
  const n = r.principal;
  if (n.accessEpoch !== principal.accessEpoch || n.familyId !== principal.familyId || n.childId !== principal.childId) throw errors.unauthenticated("session_revoked", "Quyền đã đổi");
}

/**
 * Chạy một lượt có gọi model: kiểm -> call (không giữ giao dịch) -> kiểm lại trong giao dịch ngắn rồi ghi -> kiểm -> trả.
 * Thu hồi giữa lượt làm write không chạy và kết quả không được trả.
 */
export async function runGuarded<T, W = void>(
  db: Db,
  principal: Principal,
  opts: GuardOptions,
  steps: { call: () => Promise<T>; write?: (result: T) => W },
): Promise<{ result: T; written: W | undefined }> {
  if (db.isTransaction) throw new Error("Không được gọi model khi đang giữ giao dịch DB");
  checkAccess(db, principal, opts, "before_call");
  const result = await steps.call();
  let written: W | undefined;
  if (steps.write) {
    const w = steps.write;
    written = tx(db, () => {
      checkAccess(db, principal, opts, "before_write");
      return w(result);
    });
  }
  checkAccess(db, principal, opts, "before_return");
  return { result, written };
}
