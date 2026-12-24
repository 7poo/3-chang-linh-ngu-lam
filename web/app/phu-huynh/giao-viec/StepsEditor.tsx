"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { SUGGEST_LIMITS } from "@/lib/task-catalog";
import { moveStep, newStep, type DraftStep } from "./draft";
import c from "./giao.module.css";

/** Danh sách bước đánh số, gấp còn tên; chạm một bước để sửa tên, gợi ý, đổi chỗ hoặc bỏ. */
export function StepsEditor({ steps, onChange, openUid, setOpenUid }: {
  steps: DraftStep[]; onChange(next: DraftStep[]): void; openUid: number | null; setOpenUid(uid: number | null): void;
}) {
  const [said, setSaid] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const addBtn = useRef<HTMLButtonElement>(null);
  // Sau khi đổi chỗ/bỏ bước, nút vừa bấm có thể bị khóa hoặc mất: đưa tiêu điểm về đúng bước.
  const focusNext = useRef<{ uid: number; input?: boolean } | null>(null);
  useEffect(() => {
    const want = focusNext.current;
    if (!want) return;
    focusNext.current = null;
    list.current?.querySelector<HTMLElement>(`[data-uid="${want.uid}"] ${want.input ? "input" : "button"}`)?.focus();
  }, [steps, openUid]);

  const set = (uid: number, patch: Partial<DraftStep>) => onChange(steps.map((x) => (x.uid === uid ? { ...x, ...patch } : x)));
  function move(i: number, by: -1 | 1) {
    focusNext.current = { uid: steps[i].uid };
    setSaid(`Đã chuyển thành bước ${i + by + 1}`);
    onChange(moveStep(steps, i, by));
  }
  function remove(i: number) {
    const rest = steps.filter((_, j) => j !== i);
    const near = rest[Math.min(i, rest.length - 1)];
    if (near) focusNext.current = { uid: near.uid }; else addBtn.current?.focus();
    setSaid("Đã bỏ một bước");
    onChange(rest);
  }
  function add() {
    const step = newStep();
    focusNext.current = { uid: step.uid, input: true };
    onChange([...steps, step]);
    setOpenUid(step.uid);
  }

  return (
    <div className={c.stepsBox}>
      <p className={c.stepsTitle} id="cac-buoc">{steps.length ? `${steps.length} bước` : "Chưa có bước nào"}</p>
      <ol className={c.steps} ref={list} aria-labelledby="cac-buoc">
        {steps.map((x, i) => {
          const open = openUid === x.uid;
          return (
            <li key={x.uid} data-uid={x.uid} className={c.step}>
              <button type="button" className={c.stepHead} aria-expanded={open} onClick={() => setOpenUid(open ? null : x.uid)}>
                <span className={c.num} aria-hidden="true">{i + 1}</span>
                <span className={c.stepLabel}><span className="sr-only">Bước {i + 1}: </span>{x.label.trim() || "Bước chưa có tên"}</span>
                <Icon name="edit" size={18} />
              </button>
              {open && (
                <div className={c.stepBody}>
                  <label className={c.field}>
                    Việc cần làm
                    <input className="input" aria-label={`Bước ${i + 1}`} value={x.label} maxLength={100} onChange={(e) => set(x.uid, { label: e.target.value })}
                      onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} />
                  </label>
                  <label className={c.field}>
                    Gợi ý cho con
                    <textarea className={`input ${c.hintIn}`} aria-label={`Gợi ý cho bước ${i + 1}`} rows={2} value={x.hint} maxLength={SUGGEST_LIMITS.hintMax} onChange={(e) => set(x.uid, { hint: e.target.value })} />
                  </label>
                  <div className={c.stepTools}>
                    <button type="button" className="btn" aria-label={`Đưa bước ${i + 1} lên`} disabled={i === 0} onClick={() => move(i, -1)}><span className={c.up} aria-hidden="true"><Icon name="chevron" size={18} /></span>Lên</button>
                    <button type="button" className="btn" aria-label={`Đưa bước ${i + 1} xuống`} disabled={i === steps.length - 1} onClick={() => move(i, 1)}><span className={c.down} aria-hidden="true"><Icon name="chevron" size={18} /></span>Xuống</button>
                    <button type="button" className="btn" aria-label={`Bỏ bước ${i + 1}`} onClick={() => remove(i)}><Icon name="trash" size={18} />Bỏ</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <button ref={addBtn} type="button" className={`btn ${c.addStep}`} disabled={steps.length >= SUGGEST_LIMITS.stepMax} onClick={add}>
        <Icon name="plus" size={20} />Thêm bước
      </button>
      <span className="sr-only" role="status">{said}</span>
    </div>
  );
}
