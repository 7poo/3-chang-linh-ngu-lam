// Phần hiển thị bước dùng chung cho việc được giao và hướng dẫn mẫu: hình đồ vật, chấm bước, thanh tiến độ.
"use client";
import { useEffect, useRef } from "react";
import { LacSays } from "@/components/Lac";
import { Icon } from "@/components/Icon";
import { StatusChip } from "@/components/visual/StatusChip";
import { StepDots } from "@/components/visual/StepDots";
import { ProgressBar } from "@/components/visual/ProgressBar";
import { illustrationSrc, type IllustrationName } from "@/components/visual/logic-b";
import type { Step } from "@/lib/tasks";
import css from "./guide.module.css";

/** Hình đồ vật theo ID bước mẫu; bước riêng của ba mẹ dùng hình chung. */
export const stepArt = (id: string): IllustrationName => (({ s1: "notebook", s2: "book", s3: "pencil", s4: "bag", s5: "check" } as const)[id as "s1"] ?? "star");

export function Progress({ steps }: { steps: Step[] }) {
  if (!steps.length) return null;
  const done = steps.filter((s) => s.done).length;
  return <ProgressBar value={done} max={steps.length} tone={done === steps.length ? "ok" : "default"} label={`Đã xong ${done}/${steps.length} bước`} />;
}

/** Một bước hiện tại: hình lớn, một hành động chính, gợi ý là nút bóng đèn. Chỉ khi focusOnMount (người dùng vừa bấm), đưa tiêu điểm về tên bước mới. */
export function StepCard({ steps, step, hintOpen, onHint, onDone, focusOnMount = false, art }: {
  steps: Step[]; step: Step; art?: IllustrationName; hintOpen: boolean; onHint: () => void; onDone: () => void; focusOnMount?: boolean;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusOnMount) title.current?.focus();
  }, [step.id, focusOnMount]);
  const n = steps.indexOf(step) + 1;
  return (
    <section className={`card ${css.stepCard}`} aria-labelledby={`step-${step.id}`}>
      <p className="sr-only">Bước {n}/{steps.length}<span> (Bước {n} trên {steps.length})</span></p>
      <StepDots total={steps.length} completed={n - 1} size="lg" label={`Bước ${n} trên ${steps.length}`} />
      <img className={css.art} src={illustrationSrc(art ?? stepArt(step.id))} alt="" aria-hidden="true" />
      <h2 id={`step-${step.id}`} ref={title} tabIndex={-1} className={css.title}>{step.label}</h2>
      <button type="button" className="btn primary block" onClick={onDone}><Icon name="check" />Xong bước này</button>
      <button type="button" className={`btn ${css.hintBtn}`} aria-expanded={hintOpen} aria-label={hintOpen ? "Ẩn gợi ý" : "Gợi ý thêm"} onClick={onHint}>
        <Icon name="bulb" size={26} />{hintOpen ? "Ẩn" : "Gợi ý"}
      </button>
      {hintOpen && <LacSays pose="hint" size={72}>{step.hint}</LacSays>}
    </section>
  );
}

/** Danh sách các bước, thu gọn mặc định. Trạng thái bằng icon (xong / đang / chưa), không chip chữ. */
export function StepList({ steps, currentId, action }: {
  steps: Step[]; currentId?: string;
  action?: { label: string; show: (s: Step) => boolean; run: (s: Step) => void };
}) {
  if (!steps.length) return null;
  return (
    <details className="card">
      <summary className={css.summary}>Cả {steps.length} bước</summary>
      <ol className="list">
        {steps.map((s, i) => (
          <li key={s.id} className={css.step} aria-current={s.id === currentId ? "step" : undefined}>
            <span className={css.label}>{i + 1}. {s.label}</span>
            {s.done ? <span className={css.tick} role="img" aria-label="Đã xong"><Icon name="check" size={18} strokeWidth={3} /></span>
              : <StatusChip status={s.id === currentId ? "working" : "idle"} iconOnly size="md" />}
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
