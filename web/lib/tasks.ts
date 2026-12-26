// Máy trạng thái task theo docs/02. Bản FE mô phỏng; bản thật phải kiểm quyền ở server.
import { CATEGORY_INFO, type TaskCategory } from "./task-catalog.ts";

/** Một bước khi tạo/sửa việc: chỉ tên, hoặc tên kèm gợi ý riêng cho bé. */
export type StepInput = string | { label: string; hint?: string };
export const GENERIC_HINT = "Con làm từng chút một nhé.";
const labelOf = (x: StepInput): string => (typeof x === "string" ? x : x.label).trim();
export type Actor = "parent" | "child";
export type TaskStatus = "draft" | "assigned" | "in_progress" | "child_reported_done" | "parent_confirmed" | "cancelled";
export type Step = { id: string; label: string; hint: string; done: boolean };
export type TaskEvent = { at: string; actor: Actor; type: string; detail?: string };
export type TaskOrigin = "parent" | "child";
/**
 * Kế hoạch "Khi… thì…" (docs/31 B): con gắn việc với một thời điểm quen. Chỉ mã cố định, không chữ tự do.
 * Không thông báo, không đếm đạt hay trượt, không tính trễ. Thứ tự ở đây là thứ tự xếp việc (sáng tới tối).
 */
export const PLAN_TIMES = [
  { id: "morning", chip: "Sáng ngủ dậy", when: "Khi vừa ngủ dậy", art: "plan-morning" },
  { id: "after_school", chip: "Đi học về", when: "Khi đi học về", art: "plan-school" },
  { id: "after_bath", chip: "Tắm xong", when: "Khi tắm xong", art: "plan-bath" },
  { id: "after_dinner", chip: "Ăn tối xong", when: "Khi ăn tối xong", art: "plan-dinner" },
  { id: "before_bed", chip: "Trước khi ngủ", when: "Trước khi đi ngủ", art: "plan-bed" },
  { id: "weekend", chip: "Cuối tuần", when: "Khi tới cuối tuần", art: "plan-weekend" },
] as const;
export type PlanTime = (typeof PLAN_TIMES)[number]["id"];
export const isPlanTime = (v: unknown): v is PlanTime => PLAN_TIMES.some((x) => x.id === v);
export const planInfo = (id: PlanTime) => PLAN_TIMES.find((x) => x.id === id)!;
/** Việc chưa chọn thời điểm xếp sau cùng. */
export const planOrder = (id: PlanTime | null | undefined): number => (id ? PLAN_TIMES.findIndex((x) => x.id === id) : PLAN_TIMES.length);
/** Tên việc viết thường chữ đầu để đứng giữa câu (giữ nguyên chữ viết tắt kiểu "TV"). */
export const planTitle = (title: string): string => {
  const [a = "", b = ""] = [...title];
  return b && b !== b.toLocaleLowerCase("vi") ? title : a.toLocaleLowerCase("vi") + title.slice(a.length);
};
export const planSentence = (id: PlanTime, title: string): string => `${planInfo(id).when}, thì tớ ${planTitle(title)}.`;

export type Task = {
  id: string; title: string; kind: "hoc" | "cap"; status: TaskStatus;
  /** Loại việc (docs/27). Việc cũ không có: dùng categoryOf(task). */
  category?: TaskCategory | null;
  /** Môn học của việc "Học bài" (tùy chọn). */
  subject?: string | null;
  /** "Con thích" (docs/28). */
  liked?: boolean;
  /** Ai chọn việc (docs/30). "child": con tự chọn từ thẻ soạn sẵn; con được bỏ. */
  origin?: TaskOrigin;
  /** "Làm cùng người lớn nhé": luật từ khóa trên tên và các bước, tính khi đọc, không lưu. */
  needsAdult?: boolean;
  /** Được gửi/xem ảnh cho việc này (nhà giả đã đồng ý ảnh). */
  canPhoto?: boolean;
  /** Đang có ảnh con gửi để xem. */
  hasPhoto?: boolean;
  /** Thời điểm con hẹn làm việc này (không phải hạn). */
  plan?: PlanTime | null;
  needsHelp: boolean; paused: boolean; steps: Step[]; dueDate: string;
  version: number; feedback: { at: string; text: string }[]; events: TaskEvent[];
};
export type TaskAction =
  | { type: "assign" | "start" | "ask_help" | "resolve_help" | "pause" | "resume" | "child_report_done" | "confirm" }
  /** Màn Lạc (docs/38): con báo đã làm xong cả việc một lần; các bước giữ nguyên, không đánh dấu hộ. */
  | { type: "child_report_all_done" }
  | { type: "mark_step_done" | "undo_step" | "ask_hint"; stepId: string }
  | { type: "edit"; title: string; dueDate: string; stepLabels: StepInput[]; category?: TaskCategory }
  | { type: "reopen"; stepId?: string; reason?: string }
  | { type: "reopen_confirmed"; reason: string; stepId?: string }
  | { type: "cancel"; reason?: string }
  | { type: "set_plan"; plan: PlanTime | null };

export const statusLabel: Record<TaskStatus, string> = {
  draft: "Bản nháp", assigned: "Đã giao", in_progress: "Đang làm",
  child_reported_done: "Con báo xong", parent_confirmed: "Ba mẹ đã xác nhận", cancelled: "Đã hủy",
};
export const actionLabel: Record<string, string> = {
  create: "Tạo việc", edit: "Sửa việc", ask_hint: "Xem gợi ý", assign: "Giao việc", start: "Bắt đầu", ask_help: "Cần người lớn", resolve_help: "Con không còn cần giúp",
  pause: "Tạm dừng", resume: "Làm tiếp", mark_step_done: "Xong một bước", undo_step: "Bỏ đánh dấu bước",
  child_report_done: "Con báo xong", confirm: "Ba mẹ xác nhận", reopen: "Mở lại",
  reopen_confirmed: "Mở lại sau xác nhận", cancel: "Hủy việc", set_plan: "Con chọn lúc làm",
};

/** Nhãn một dòng lịch sử: việc con tự chọn/tự bỏ không được đọc thành "Giao việc"/"Hủy việc". */
const CHILD_EVENT_LABEL: Record<string, string> = { create: "Con chọn thẻ việc", assign: "Con tự chọn", cancel: "Con bỏ việc" };
/** Con tự chọn sinh hai sự kiện liền nhau (tạo, giao); nhật ký chỉ kể một dòng "Con tự chọn". */
/** Chọn hay đổi thời điểm không vào nhật ký: ba mẹ chỉ thấy kế hoạch hiện tại, không đếm số lần đổi. */
export const inLog = (e: { type: string; actor: string }): boolean => !(e.actor === "child" && (e.type === "create" || e.type === "set_plan"));
export const eventLabel = (e: { type: string; actor: string }): string => (e.actor === "child" ? CHILD_EVENT_LABEL[e.type] : undefined) ?? actionLabel[e.type] ?? e.type;

export const WHOLE_REPORT = "báo cả việc, không đánh dấu từng bước";

export type Result = { ok: true; task: Task } | { ok: false; error: string };

export function applyAction(task: Task, actor: Actor, action: TaskAction, now = new Date().toISOString()): Result {
  const fail = (error: string): Result => ({ ok: false, error });
  const s = task.status;
  const need = (who: Actor, ...from: TaskStatus[]) => actor === who && from.includes(s);
  const invalid = "Thao tác này không dùng được lúc này.";
  let next: Task = task;
  let detail: string | undefined;
  const setStep = (stepId: string, done: boolean) => task.steps.map((x) => (x.id === stepId ? { ...x, done } : x));

  const stepLabel = (stepId?: string) => task.steps.find((x) => x.id === stepId)?.label;

  switch (action.type) {
    case "set_plan":
      if (!need("child", "assigned", "in_progress")) return fail(invalid);
      if (action.plan !== null && !isPlanTime(action.plan)) return fail("Không có thời điểm này.");
      next = { ...task, plan: action.plan };
      break;
    case "edit": {
      if (!need("parent", "draft", "assigned", "in_progress")) return fail(invalid);
      const title = action.title.trim();
      const items = action.stepLabels.filter((x) => labelOf(x));
      const category = action.category ?? task.category;
      const kind = action.category ? CATEGORY_INFO[action.category].kind : task.kind;
      if (!title || !action.dueDate) return fail("Cần nhập tiêu đề và ngày.");
      if (items.length > 7 || (kind === "cap" && items.length < 3)) return fail("Việc chuẩn bị cặp cần 3–7 bước, việc học tối đa 7 bước.");
      next = { ...task, title, kind, ...(category ? { category } : {}), dueDate: action.dueDate, steps: stepsFromLabels(items, task.steps) };
      break;
    }
    case "ask_hint":
      if (!need("child", "in_progress")) return fail(invalid);
      detail = stepLabel(action.stepId);
      if (!detail) return fail("Không tìm thấy bước này.");
      break;
    case "assign": if (!need("parent", "draft")) return fail(invalid); next = { ...task, status: "assigned" }; break;
    case "start": if (!need("child", "assigned")) return fail(invalid); next = { ...task, status: "in_progress" }; break;
    case "mark_step_done":
    case "undo_step": {
      if (!need("child", "in_progress")) return fail(invalid);
      if (task.paused) return fail("Con bấm Làm tiếp trước nhé.");
      const step = task.steps.find((x) => x.id === action.stepId);
      if (!step) return fail("Không tìm thấy bước này.");
      detail = step.label;
      next = { ...task, steps: setStep(step.id, action.type === "mark_step_done") };
      break;
    }
    case "ask_help":
    case "resolve_help": if (!need("child", "in_progress")) return fail(invalid); next = { ...task, needsHelp: action.type === "ask_help" }; break;
    case "pause":
    case "resume": if (!need("child", "in_progress")) return fail(invalid); next = { ...task, paused: action.type === "pause" }; break;
    case "child_report_done":
      if (!need("child", "in_progress")) return fail(invalid);
      if (task.paused) return fail("Con bấm Làm tiếp trước nhé.");
      if (task.steps.some((x) => !x.done)) return fail("Còn bước chưa đánh dấu xong.");
      next = { ...task, status: "child_reported_done", needsHelp: false, paused: false };
      break;
    case "child_report_all_done":
      if (!need("child", "assigned", "in_progress")) return fail(invalid);
      detail = WHOLE_REPORT;
      next = { ...task, status: "child_reported_done", needsHelp: false, paused: false };
      break;
    case "confirm": if (!need("parent", "child_reported_done")) return fail(invalid); next = { ...task, status: "parent_confirmed" }; break;
    case "reopen":
      if (s !== "child_reported_done") return fail(invalid);
      if (action.stepId && !stepLabel(action.stepId)) return fail("Không tìm thấy bước này.");
      detail = [action.reason?.trim(), stepLabel(action.stepId) && `bước “${stepLabel(action.stepId)}”`].filter(Boolean).join(" · ") || undefined;
      next = { ...task, status: "in_progress", steps: action.stepId ? setStep(action.stepId, false) : task.steps };
      break;
    case "reopen_confirmed":
      if (!need("parent", "parent_confirmed")) return fail(invalid);
      if (!action.reason.trim()) return fail("Cần nhập lý do mở lại.");
      if (task.steps.length > 0 && !action.stepId) return fail("Chọn bước cần làm lại.");
      if (action.stepId && !stepLabel(action.stepId)) return fail("Không tìm thấy bước này.");
      detail = [action.reason.trim(), stepLabel(action.stepId) && `bước “${stepLabel(action.stepId)}”`].filter(Boolean).join(" · ");
      next = { ...task, status: "in_progress", steps: action.stepId ? setStep(action.stepId, false) : task.steps };
      break;
    case "cancel":
      // Con chỉ bỏ được việc con tự chọn và chưa báo xong; mọi việc khác chỉ ba mẹ hủy.
      if (!need("parent", "draft", "assigned", "in_progress", "child_reported_done") && !(task.origin === "child" && need("child", "assigned", "in_progress"))) return fail(invalid);
      detail = action.reason;
      next = { ...task, status: "cancelled", needsHelp: false, paused: false };
      break;
  }
  return { ok: true, task: { ...next, version: task.version + 1, events: [...task.events, { at: now, actor, type: action.type === "child_report_all_done" ? "child_report_done" : action.type, detail }] } };
}

/** Giữ nguyên bước (gợi ý, đã xong) nếu tên không đổi; gợi ý mới (khác rỗng) thay gợi ý cũ. Bước mới nhận id không trùng. */
export function stepsFromLabels(items: StepInput[], existing: Step[] = bagSteps()): Step[] {
  const used = new Set<string>();
  let n = 0;
  return items.map((item) => {
    const label = labelOf(item);
    const hint = typeof item === "string" ? "" : (item.hint ?? "").trim();
    const old = existing.find((x) => x.label === label && !used.has(x.id));
    if (old) { used.add(old.id); return hint && hint !== old.hint ? { ...old, hint } : old; }
    let id: string;
    do id = "n" + ++n; while (used.has(id) || existing.some((x) => x.id === id));
    used.add(id);
    return { id, label, hint: hint || GENERIC_HINT, done: false };
  });
}

export const bagSteps = (): Step[] => [
  { id: "s1", label: "Xem danh sách đồ cần mang", hint: "Con đọc từng dòng trong danh sách của nhà mình nhé.", done: false },
  { id: "s2", label: "Lấy sách vở", hint: "Sách vở thường để trên bàn học hoặc giá sách.", done: false },
  { id: "s3", label: "Kiểm tra đồ dùng học tập", hint: "Mở hộp bút: bút, thước, tẩy đã đủ chưa?", done: false },
  { id: "s4", label: "Đặt vào cặp", hint: "Xếp quyển to vào trước, hộp bút vào sau.", done: false },
  { id: "s5", label: "Kiểm tra lại một lượt", hint: "Đối chiếu lại với danh sách. Thiếu gì thì hỏi người lớn nhé.", done: false },
];
