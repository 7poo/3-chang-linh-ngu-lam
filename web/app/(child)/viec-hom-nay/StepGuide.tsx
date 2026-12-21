// Phần hiển thị bước dùng chung cho việc được giao và hướng dẫn mẫu.
import { LacSays } from "@/components/Lac";
import { Icon } from "@/components/Icon";
import type { Step } from "@/lib/tasks";
import css from "./guide.module.css";

export function Progress({ steps }: { steps: Step[] }) {
  if (!steps.length) return null;
  const done = steps.filter((s) => s.done).length;
  const text = `Đã xong ${done}/${steps.length} bước`;
  return (
    <div>
      <p className="small muted">{text}</p>
      <div className="progress" role="progressbar" aria-label={text} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done}>
        <i style={{ width: `${(done / steps.length) * 100}%` }} />
      </div>
    </div>
  );
}

/** Một bước hiện tại: một hành động chính và một gợi ý. */
export function StepCard({ steps, step, hintOpen, onHint, onDone }: {
  steps: Step[]; step: Step; hintOpen: boolean; onHint: () => void; onDone: () => void;
}) {
  return (
    <section className="card stack" aria-live="polite">
      <p className="small muted">Bước {steps.indexOf(step) + 1} trên {steps.length}</p>
      <h2 className={css.title}>{step.label}</h2>
      {hintOpen && <LacSays pose="hint" size={80}>{step.hint}</LacSays>}
      <button type="button" className="btn primary block" onClick={onDone}><Icon name="check" />Xong bước này</button>
      <button type="button" className="btn block" aria-expanded={hintOpen} onClick={onHint}>
        <Icon name="bulb" />{hintOpen ? "Ẩn gợi ý" : "Gợi ý thêm"}
      </button>
    </section>
  );
}

/** Danh sách các bước, thu gọn mặc định. */
export function StepList({ steps, currentId, action }: {
  steps: Step[]; currentId?: string;
  action?: { label: string; show: (s: Step) => boolean; run: (s: Step) => void };
}) {
  if (!steps.length) return null;
  return (
    <details className="card">
      <summary className={css.summary}>Xem cả {steps.length} bước</summary>
      <ol className="list">
        {steps.map((s, i) => (
          <li key={s.id} className={css.step} aria-current={s.id === currentId ? "step" : undefined}>
            <span className={css.label}>{i + 1}. {s.label}</span>
            <span className={`chip ${s.done ? "ok" : s.id === currentId ? "brand" : ""}`}>
              {s.done ? "Đã xong" : s.id === currentId ? "Đang làm" : "Chưa làm"}
            </span>
            {action?.show(s) && (
              <button type="button" className="btn ghost" aria-label={`${action.label}: ${s.label}`} onClick={() => action.run(s)}>
                {action.label}
              </button>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
