// Máy trạng thái task theo docs/02. Bản FE mô phỏng; bản thật phải kiểm quyền ở server.
export type Actor = "parent" | "child";
export type TaskStatus = "draft" | "assigned" | "in_progress" | "child_reported_done" | "parent_confirmed" | "cancelled";
export type Step = { id: string; label: string; hint: string; done: boolean };
export type TaskEvent = { at: string; actor: Actor; type: string; detail?: string };
export type Task = {
  id: string; title: string; kind: "hoc" | "cap"; status: TaskStatus;
  needsHelp: boolean; paused: boolean; steps: Step[]; dueDate: string;
  version: number; feedback: { at: string; text: string }[]; events: TaskEvent[];
};
export type TaskAction =
  | { type: "assign" | "start" | "ask_help" | "resolve_help" | "pause" | "resume" | "child_report_done" | "confirm" }
  | { type: "mark_step_done" | "undo_step" | "ask_hint"; stepId: string }
  | { type: "edit"; title: string; dueDate: string; stepLabels: string[] }
  | { type: "reopen"; stepId?: string }
  | { type: "reopen_confirmed"; reason: string; stepId?: string }
  | { type: "cancel"; reason?: string };

export const statusLabel: Record<TaskStatus, string> = {
  draft: "Bản nháp", assigned: "Đã giao", in_progress: "Đang làm",
  child_reported_done: "Con báo xong", parent_confirmed: "Ba mẹ đã xác nhận", cancelled: "Đã hủy",
};
export const actionLabel: Record<string, string> = {
  create: "Tạo việc", edit: "Sửa việc", ask_hint: "Xem gợi ý", assign: "Giao việc", start: "Bắt đầu", ask_help: "Cần người lớn", resolve_help: "Đã được giúp",
  pause: "Tạm dừng", resume: "Làm tiếp", mark_step_done: "Xong một bước", undo_step: "Bỏ đánh dấu bước",
  child_report_done: "Con báo xong", confirm: "Ba mẹ xác nhận", reopen: "Mở lại",
  reopen_confirmed: "Mở lại sau xác nhận", cancel: "Hủy việc",
};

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
    case "edit": {
      if (!need("parent", "draft", "assigned", "in_progress")) return fail(invalid);
      const title = action.title.trim();
      const labels = action.stepLabels.map((x) => x.trim()).filter(Boolean);
      if (!title || !action.dueDate) return fail("Cần nhập tiêu đề và ngày.");
      if (labels.length > 7 || (task.kind === "cap" && labels.length < 3)) return fail("Việc chuẩn bị cặp cần 3–7 bước, việc học tối đa 7 bước.");
      next = { ...task, title, dueDate: action.dueDate, steps: stepsFromLabels(labels, task.steps) };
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
    case "confirm": if (!need("parent", "child_reported_done")) return fail(invalid); next = { ...task, status: "parent_confirmed" }; break;
    case "reopen":
      if (s !== "child_reported_done") return fail(invalid);
      detail = stepLabel(action.stepId);
      next = { ...task, status: "in_progress", steps: action.stepId ? setStep(action.stepId, false) : task.steps };
      break;
    case "reopen_confirmed":
      if (!need("parent", "parent_confirmed")) return fail(invalid);
      if (!action.reason.trim()) return fail("Cần nhập lý do mở lại.");
      detail = [action.reason.trim(), stepLabel(action.stepId) && `bước “${stepLabel(action.stepId)}”`].filter(Boolean).join(" · ");
      next = { ...task, status: "in_progress", steps: action.stepId ? setStep(action.stepId, false) : task.steps };
      break;
    case "cancel":
      if (!need("parent", "draft", "assigned", "in_progress", "child_reported_done")) return fail(invalid);
      detail = action.reason;
      next = { ...task, status: "cancelled", needsHelp: false, paused: false };
      break;
  }
  return { ok: true, task: { ...next, version: task.version + 1, events: [...task.events, { at: now, actor, type: action.type, detail }] } };
}

/** Giữ nguyên bước (gợi ý, đã xong) nếu nội dung không đổi; bước mới nhận id không trùng. */
export function stepsFromLabels(labels: string[], existing: Step[] = bagSteps()): Step[] {
  const used = new Set<string>();
  let n = 0;
  return labels.map((label) => {
    const old = existing.find((x) => x.label === label && !used.has(x.id));
    if (old) { used.add(old.id); return old; }
    let id: string;
    do id = "n" + ++n; while (used.has(id) || existing.some((x) => x.id === id));
    used.add(id);
    return { id, label, hint: "Con làm từng chút một nhé.", done: false };
  });
}

export const bagSteps = (): Step[] => [
  { id: "s1", label: "Xem danh sách đồ cần mang", hint: "Con đọc từng dòng trong danh sách của nhà mình nhé.", done: false },
  { id: "s2", label: "Lấy sách vở", hint: "Sách vở thường để trên bàn học hoặc giá sách.", done: false },
  { id: "s3", label: "Kiểm tra đồ dùng học tập", hint: "Mở hộp bút: bút, thước, tẩy đã đủ chưa?", done: false },
  { id: "s4", label: "Đặt vào cặp", hint: "Xếp quyển to vào trước, hộp bút vào sau.", done: false },
  { id: "s5", label: "Kiểm tra lại một lượt", hint: "Đối chiếu lại với danh sách. Thiếu gì thì hỏi người lớn nhé.", done: false },
];
