// Logic thuần của màn xóa dữ liệu (nối /api/consent/.../deletion-requests). Không import React.
import type { DeletionRequest, DeletionScope } from "./api.ts";

export const SCOPE_TITLE: Record<DeletionScope, string> = {
  learning_profile: "hồ sơ tiến bộ", media: "ảnh đề đã tải", child_all: "toàn bộ dữ liệu của con",
};
const STEP_LABEL: Record<string, string> = {
  media: "Ảnh đề và đề đã lưu", context: "Ngữ cảnh hướng dẫn", journal: "Nhật ký hành trình", tasks: "Việc đã giao", learning: "Bằng chứng học tập", provider: "Nhà cung cấp dịch vụ AI",
};
export const stepLabel = (s: string) => STEP_LABEL[s] ?? s;

export type DeletionView = { tone: "ok" | "wait" | "fail"; text: string; canRetry: boolean };
/** Câu báo cho ba mẹ. "Đã xóa" chỉ khi máy chủ báo done; không hứa xóa bên nhà cung cấp khi chưa được xác nhận. */
export function describeDeletion(r: DeletionRequest): DeletionView {
  const what = SCOPE_TITLE[r.scope];
  if (r.status === "done") {
    const prov = r.provider_confirmation === "unconfirmed"
      ? " Nhà cung cấp dịch vụ AI chưa xác nhận đã xóa phía họ, nên mình ghi là chưa xác nhận." : "";
    return { tone: "ok", text: `Đã xóa ${what} trên máy chủ của Lạc.${prov}`, canRetry: false };
  }
  if (r.status === "pending" || r.status === "running") return { tone: "wait", text: `Đang xóa ${what}. Bấm Kiểm tra lại sau ít giây.`, canRetry: false };
  const bad = r.steps.filter((s) => s.status === "failed").map((s) => stepLabel(s.step));
  const which = bad.length ? ` Chưa xóa được: ${bad.join(", ")}.` : "";
  if (r.status === "failed") return { tone: "fail", text: `Xóa ${what} chưa xong sau nhiều lần thử.${which} Ba mẹ thử lại, nếu vẫn lỗi hãy báo người hỗ trợ.`, canRetry: true };
  return { tone: "fail", text: `Xóa ${what} mới xong một phần.${which} Bấm Thử lại để làm tiếp phần còn lại.`, canRetry: true };
}

const STEP_STATUS: Record<string, string> = {
  pending: "Chờ xóa", running: "Đang xóa", done: "Đã xóa", failed: "Chưa xóa được", unconfirmed: "Nhà cung cấp chưa xác nhận",
};
export const stepStatusLabel = (status: string) => STEP_STATUS[status] ?? status;
/** Từng bước của yêu cầu xóa để hiện cho ba mẹ, kể cả bước "chưa xác nhận" phía nhà cung cấp. */
export const stepRows = (r: Pick<DeletionRequest, "steps">) =>
  r.steps.map((s) => ({ step: s.step, label: stepLabel(s.step), status: s.status, text: stepStatusLabel(s.status), tone: s.status === "failed" ? "fail" as const : s.status === "done" ? "ok" as const : "wait" as const }));
/** Bước 2 của xóa toàn bộ hồ sơ: ba mẹ phải gõ đúng biệt danh của con (bỏ khoảng trắng thừa, không phân biệt hoa thường). */
export const nameMatches = (typed: string, nickname: string) => {
  const n = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi");
  return n(typed) !== "" && n(typed) === n(nickname);
};

/** Yêu cầu mới nhất cho từng phạm vi của một trẻ: dùng để khôi phục màn xóa sau khi tải lại trang (N-06). */
export function latestPerScope(list: DeletionRequest[], childId: string): Partial<Record<DeletionScope, DeletionRequest>> {
  const out: Partial<Record<DeletionScope, DeletionRequest>> = {};
  for (const r of list) {
    if (r.child_id !== childId) continue;
    const cur = out[r.scope];
    if (!cur || r.requested_at >= cur.requested_at) out[r.scope] = r;
  }
  return out;
}
/** Yêu cầu chưa xong (pending/running/partial/failed) của cả gia đình, kể cả trẻ đã ẩn khỏi danh sách. */
export const unfinishedRequests = (list: DeletionRequest[]) => list.filter((r) => r.status !== "done");
