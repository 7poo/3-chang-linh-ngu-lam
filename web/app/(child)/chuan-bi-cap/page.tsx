"use client";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { ListGroup } from "@/components/visual/ListGroup";
import { StepDots } from "@/components/visual/StepDots";
import { TaskVisualRow } from "@/components/visual/TaskVisualRow";
import { today, useStore } from "@/lib/store";
import { type Task } from "@/lib/tasks";
import { dateLabels } from "../viec-hom-nay/groups";
import { BagBoard } from "./BagBoard";
import css from "./cap.module.css";

/** Việc cặp còn mở: đúng hôm nay trước; việc cũ (ngày mới nhất trước) rồi tương lai (gần nhất trước). */
function capOrder(tasks: Task[], now: string): Task[] {
  const open = tasks.filter((t) => t.kind === "cap" && (t.status === "in_progress" || t.status === "assigned"));
  const rank = (t: Task) => (t.dueDate === now ? 0 : t.dueDate < now ? 1 : 2);
  return open.sort((a, b) => rank(a) - rank(b) || (rank(a) === 1 ? b.dueDate.localeCompare(a.dueDate) : a.dueDate.localeCompare(b.dueDate)));
}

export default function BagPage() {
  const { tasks } = useStore();
  const now = today();
  const capTasks = capOrder(tasks, now);
  const todayTask = capTasks.find((t) => t.dueDate === now);
  const others = capTasks.filter((t) => t !== todayTask);
  const labels = dateLabels(others);

  return (
    <div className={css.page}>
      <BagBoard after={
        <>
          {todayTask && (
            <Link className={css.today} href={`/viec-hom-nay/${todayTask.id}`} aria-label="Soạn cặp, việc ba mẹ giao" data-testid="cap-today">
              <span className={css.todayMain}>
                Ba mẹ giao
                {todayTask.steps.length > 0 && (
                  <span className={css.todayMeta}>
                    <StepDots total={todayTask.steps.length} completed={todayTask.steps.filter((s) => s.done).length} size="sm" />
                  </span>
                )}
              </span>
              <span className={css.go}>Soạn cặp<Icon name="chevron" size={18} /></span>
            </Link>
          )}
          {others.length > 0 && (
            <ListGroup title="Việc khác" illustration="notebook" items={others} defaultOpen={false} initialLimit={5} keyOf={(t) => t.id}
              renderItem={(t) => (
                <Link className={css.rowLink} href={`/viec-hom-nay/${t.id}`}>
                  <TaskVisualRow kind="cap" title={t.title} date={labels[others.indexOf(t)]} chip={<span className={css.side}><Icon name="chevron" size={18} /></span>} />
                </Link>
              )} />
          )}
        </>
      } />
    </div>
  );
}
