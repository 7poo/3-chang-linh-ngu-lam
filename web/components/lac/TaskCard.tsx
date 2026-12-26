"use client";
// Việc mẹ giao (docs/38): một thẻ mỏng, một nút "Xong rồi". Đi đúng các chuyển trạng thái máy chủ cho phép; ghi là "con báo đã làm".
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { today, useStore } from "@/lib/store";
import type { Task } from "@/lib/tasks";
import { momTasks } from "./logic";
import { TaskGuide } from "@/components/journey/TaskGuide";
import css from "./lac.module.css";

/** `compact`: đã vào trò chuyện thì chỉ còn một nút nhỏ ở hàng trên, trả chỗ cho lời thoại. */
export function TaskCard({ compact }: { compact: boolean }) {
  const store = useStore();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ id: string; title: string } | null>(null);
  const [guided, setGuided] = useState<Task | null>(null);
  const tasks = momTasks(store.tasks, today());
  useEffect(() => { if (compact) setOpen(false); }, [compact]);
  // Lời báo "Đã báo mẹ" tự cất sau một lúc, khỏi chiếm chỗ.
  useEffect(() => {
    if (!sent) return;
    const t = window.setTimeout(() => setSent(null), 10_000);
    return () => window.clearTimeout(t);
  }, [sent]);

  async function done(task: Task) {
    if (busy) return "Con đợi một chút nhé.";
    setBusy(task.id); setError("");
    // Báo ở mức cả việc: các bước giữ nguyên, ba mẹ vẫn là người xác nhận.
    const failed = await store.act(task.id, "child", { type: "child_report_all_done" });
    if (failed) setError(failed); else setSent({ id: task.id, title: task.title });
    setBusy("");
    return failed;
  }

  async function undo() {
    if (!sent) return;
    const failed = await store.act(sent.id, "child", { type: "reopen" });
    if (failed) setError(failed); else setSent(null);
  }

  const button = (t: Task) => (
    <button type="button" className={css.taskDone} disabled={!!busy} onClick={() => setGuided(t)} aria-label={`Cùng làm: ${t.title}`}>
      <Icon name="check" size={20} strokeWidth={3} />Cùng làm
    </button>
  );
  const single = !compact && tasks.length === 1 ? tasks[0] : null;
  if (!tasks.length && !sent && !error && !guided) return null;
  const note = (
    <>
      {sent && (
        <div className={`${css.taskRow} ${css.taskSent}`} role="status">
          <p>Đã báo mẹ: con làm xong rồi.</p>
          <button type="button" className={css.taskUndo} onClick={() => void undo()}>Chưa xong</button>
        </div>
      )}
      {error && <p className={css.taskError} role="alert">{error}</p>}
    </>
  );
  const list = (
    <ul className={css.taskList}>
      {tasks.slice(0, 6).map((t) => <li key={t.id} className={css.taskRow}><p data-user-text="">{t.title}</p>{button(t)}</li>)}
    </ul>
  );
  return (
    <section className={compact ? css.tasksSmall : css.tasks} aria-label="Việc mẹ giao" data-testid="mom-tasks">
      {guided && <TaskGuide task={guided} onClose={() => setGuided(null)} onReport={() => done(guided)} />}
      {compact ? (
        <>
          <button type="button" className={css.taskPill} aria-expanded={open} aria-label={`Mẹ giao: ${tasks.length} việc`} onClick={() => setOpen(!open)}>
            <Icon name="tasks" size={22} />{tasks.length > 0 && <b aria-hidden="true">{tasks.length}</b>}
          </button>
          {(open || sent || error) && (
            <div className={css.taskPop} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
              {open && tasks.length > 0 && <><p className={css.taskHead}>Mẹ giao</p>{list}</>}
              {note}
            </div>
          )}
        </>
      ) : (
        <>
          {single && (
            <div className={css.taskRow}>
              <p><b>Mẹ giao:</b> <span data-user-text="">{single.title}</span></p>
              {button(single)}
            </div>
          )}
          {tasks.length > 1 && (
            <>
              <button type="button" className={css.taskFold} aria-expanded={open} onClick={() => setOpen(!open)}>
                <span><b>Mẹ giao:</b> {tasks.length} việc</span><Icon name="chevron" size={20} />
              </button>
              {open && list}
            </>
          )}
          {note}
        </>
      )}
    </section>
  );
}
