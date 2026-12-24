"use client";
// Kế hoạch "Khi… thì…" (docs/31 B): con chọn một lúc quen thuộc bằng hình. Bỏ qua, đổi, bỏ đều được; không nhắc, không đếm.
import { PLAN_TIMES, planInfo, planSentence, type PlanTime } from "@/lib/tasks";
import css from "./plan.module.css";

export const planArt = (id: PlanTime) => `/illustrations/${planInfo(id).art}.svg`;

/** Câu kế hoạch kèm hình của thời điểm. */
export function PlanLine({ plan, title }: { plan: PlanTime; title: string }) {
  return (
    <span className={css.line} data-testid="plan-line">
      <img src={planArt(plan)} alt="" aria-hidden="true" />
      <span data-user-text="">{planSentence(plan, title)}</span>
    </span>
  );
}

export function PlanChoices({ value, onPick, disabled, firstRef }: {
  value?: PlanTime | null; onPick: (id: PlanTime) => void; disabled?: boolean; firstRef?: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <div className={css.grid} role="group" aria-label="Làm lúc nào?">
      {PLAN_TIMES.map((x, i) => (
        <button key={x.id} ref={i === 0 ? firstRef : undefined} type="button" data-plan={x.id} aria-pressed={value === x.id} disabled={disabled} onClick={() => onPick(x.id)}>
          <img src={planArt(x.id)} alt="" aria-hidden="true" />
          <span>{x.chip}</span>
        </button>
      ))}
    </div>
  );
}
