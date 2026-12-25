// Danh sách các bước của một việc (khi đã báo hoặc đã xác nhận).
"use client";
import { Icon } from "@/components/Icon";
import { StatusChip } from "@/components/visual/StatusChip";
import type { Step } from "@/lib/tasks";
import css from "./guide.module.css";

/** Thu gọn mặc định. Trạng thái bằng icon (xong / chưa), không chip chữ. */
export function StepList({ steps, action }: {
  steps: Step[];
  action?: { label: string; show: (s: Step) => boolean; run: (s: Step) => void };
}) {
  if (!steps.length) return null;
  return (
    <details className="card">
      <summary className={css.summary}>Cả {steps.length} bước</summary>
      <ol className="list">
        {steps.map((s, i) => (
          <li key={s.id} className={css.step}>
            <span className={css.label}>{i + 1}. {s.label}</span>
            {s.done ? <span className={css.tick} role="img" aria-label="Đã xong"><Icon name="check" size={18} strokeWidth={3} /></span>
              : <StatusChip status="idle" iconOnly size="md" />}
            {action?.show(s) && (
              <button type="button" className="btn ghost" aria-label={`${action.label}: ${s.label}`} onClick={() => action.run(s)}>
                <Icon name="refresh" size={20} />
              </button>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
