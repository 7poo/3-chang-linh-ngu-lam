import { matchTemplates, numbersIn } from "../../lib/task-templates.ts";
import { bagSteps, type Task } from "../../lib/tasks.ts";

/** Phân loại chỉ để chọn màn hướng dẫn; không sửa loại hoặc trạng thái việc. */
export function isBagTask(task: Pick<Task, "title" | "kind" | "category">): boolean {
  return task.kind === "cap" || task.category === "cap" || matchTemplates(task.title).some((t) => t.id === "chuan-bi-cap");
}

/** Bước ba mẹ ghi thêm cho việc soạn cặp: những dòng không thuộc bộ bước mẫu (của ứng dụng hay của mẫu việc). */
export function momNotes(task: Pick<Task, "title" | "steps">): string[] {
  const sample = new Set([
    ...bagSteps().map((x) => x.label),
    ...matchTemplates(task.title).flatMap((t) => t.sets(numbersIn(task.title)).flatMap((set) => set.map(([label]) => label))),
  ].map((x) => x.trim().toLocaleLowerCase("vi")));
  return task.steps.map((x) => x.label.trim()).filter((x) => x && !sample.has(x.toLocaleLowerCase("vi")));
}
