// B11a: tóm tắt cho phụ huynh dựng từ task_events theo mẫu cố định. Chỉ dùng trường cho phép:
// loại sự kiện, tên việc, tên bước, thời điểm. Không đọc ảnh, chat, ghi chú tự do (reason, lời nhắn) hay suy diễn.
import { all, get, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import type { Principal } from "../auth/principal.ts";
import { assertChildInFamily } from "../auth/service.ts";
import { validDate } from "../tasks/service.ts";

const TZ_OFFSET_MS = 7 * 3600_000; // múi giờ gia đình mặc định (Việt Nam)

export type SummaryGroup = "child_reported" | "parent_confirmed" | "parent_action";
export interface SummaryItem {
  sourceEventId: string; taskId: string; taskTitle: string; group: SummaryGroup;
  type: string; text: string; at: string;
}
export interface Summary {
  child_id: string; date: string; generated_from: "task_events";
  items: SummaryItem[];
  child_reported: SummaryItem[]; parent_confirmed: SummaryItem[];
  /** Chỉ số đếm phiên Hỏi bài trong ngày. null khi quyền “Ghi lại tiến bộ” đang tắt (không đếm, không tiết lộ). Không chứa nội dung đề, ảnh hay chat. */
  practice: { sessions: number } | null;
  note: string;
}

// Mẫu cố định theo loại sự kiện: [nhóm, mẫu câu]. Loại không có trong bảng (create, edit, feedback...) không vào tóm tắt.
const TEMPLATES: Record<string, [SummaryGroup, (t: string, step?: string) => string]> = {
  start: ["child_reported", (t) => `Con báo đã bắt đầu “${t}”.`],
  mark_step_done: ["child_reported", (t, s) => `Con báo xong bước “${s ?? ""}” của “${t}”.`],
  undo_step: ["child_reported", (t, s) => `Con bỏ đánh dấu bước “${s ?? ""}” của “${t}”.`],
  ask_help: ["child_reported", (t) => `Con báo cần người lớn giúp ở “${t}”.`],
  resolve_help: ["child_reported", (t) => `Con báo không còn cần giúp ở “${t}”.`],
  pause: ["child_reported", (t) => `Con tạm dừng “${t}”.`],
  resume: ["child_reported", (t) => `Con làm tiếp “${t}”.`],
  child_report_done: ["child_reported", (t) => `Con báo đã xong “${t}” (chờ ba mẹ xác nhận).`],
  confirm: ["parent_confirmed", (t) => `Ba mẹ đã xác nhận “${t}” hoàn thành.`],
  assign: ["parent_action", (t) => `Ba mẹ đã giao “${t}”.`],
  reopen: ["parent_action", (t) => `Ba mẹ mở lại “${t}”.`], // đổi theo actor ở dưới (H-08)
  reopen_confirmed: ["parent_action", (t) => `Ba mẹ mở lại “${t}” sau khi xác nhận.`],
  cancel: ["parent_action", (t) => `Ba mẹ hủy “${t}”.`],
};
const STEP_TYPES = new Set(["mark_step_done", "undo_step"]);
// Loại sự kiện thường của ba mẹ nhưng lần này do con làm (mở lại, tự chọn, tự bỏ).
const BY_CHILD: Record<string, (t: string) => string> = {
  reopen: (t) => `Con mở lại “${t}” để làm tiếp.`,
  assign: (t) => `Con tự chọn “${t}”.`,
  cancel: (t) => `Con bỏ việc tự chọn “${t}”.`,
};

export function familyDate(ms: number): string {
  return new Date(ms + TZ_OFFSET_MS).toISOString().slice(0, 10);
}

export function buildSummary(db: Db, p: Principal, childId: string, date: string): Summary {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh xem tóm tắt");
  if (!validDate(date)) throw errors.badRequest("invalid_date", "date phải dạng YYYY-MM-DD");
  assertChildInFamily(db, p.familyId, childId);
  const start = Date.parse(date + "T00:00:00Z") - TZ_OFFSET_MS;
  const rows = all<{ id: string; task_id: string; title: string; type: string; detail: string | null; at: number; actor: string }>(
    db,
    `SELECT e.id, e.task_id, t.title, e.type, e.detail, e.at, e.actor FROM task_events e JOIN tasks t ON t.id = e.task_id
     WHERE e.family_id = ? AND e.child_id = ? AND e.at >= ? AND e.at < ? ORDER BY e.at, e.rowid`,
    p.familyId, childId, start, start + 86400_000,
  );
  const items: SummaryItem[] = [];
  for (const r of rows) {
    const tpl = TEMPLATES[r.type];
    if (!tpl) continue;
    // detail chỉ được dùng làm tên bước cho hai loại bước (do hệ thống ghi từ nhãn bước), không bao giờ là ghi chú tự do.
    const step = STEP_TYPES.has(r.type) ? r.detail ?? undefined : undefined;
    // H-08: người thực hiện lấy từ actor đã ghi, không đoán theo loại sự kiện. Trẻ mở lại việc mình báo xong là việc của trẻ.
    const byChild = r.actor === "child" ? BY_CHILD[r.type] : undefined;
    const group: SummaryGroup = byChild ? "child_reported" : tpl[0];
    const text = byChild ? byChild(r.title) : tpl[1](r.title, step);
    items.push({ sourceEventId: r.id, taskId: r.task_id, taskTitle: r.title, group, type: r.type, text, at: new Date(r.at).toISOString() });
  }
  // Số phiên học là dữ liệu của mục đích learning_profile: chỉ trả khi quyền đang BẬT (đọc từ DB, không tin client).
  const allowed = get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = 'learning_profile'", childId)?.granted === 1;
  const practice = !allowed ? null : get<{ n: number }>(db, "SELECT COUNT(*) AS n FROM study_sessions WHERE family_id = ? AND child_id = ? AND started_at >= ? AND started_at < ?", p.familyId, childId, start, start + 86400_000)?.n ?? 0;
  return {
    child_id: childId, date, generated_from: "task_events", items,
    child_reported: items.filter((i) => i.group === "child_reported"),
    parent_confirmed: items.filter((i) => i.group === "parent_confirmed"),
    practice: practice === null ? null : { sessions: practice },
    note: "Mục “con báo” là con tự báo, chưa được ba mẹ xác nhận. Chỉ mục “ba mẹ xác nhận” mới tính là hoàn thành.",
  };
}
