"use client";
/**
 * OpTiles: các ô phép tính (Cộng, Trừ, Nhân, Chia; lưới tự chia theo số ô đang hiện) cao >= 72px, ký hiệu lớn. Chạm để lọc (aria-pressed), chạm lại để bỏ lọc.
 * Chỉ hiện phép đã có lượt. Không xếp hạng: thứ tự cố định. showCount=false cho bé (không số).
 */
import type { Operation } from "../../lib/activity-series.ts";
import { OP_NAME, OP_SYMBOL } from "./progressLogic.ts";
import s from "./progress.module.css";

export function OpTiles({ items, selected, onSelect, showCount = true, kid = false }: {
  items: { op: Operation; total: number }[]; selected: Operation | null; onSelect: (op: Operation | null) => void; showCount?: boolean; kid?: boolean;
}) {
  const shown = items.filter((i) => i.total > 0);
  if (shown.length === 0) return null;
  return (
    <div className={`${s.ops} ${kid ? s.kid : ""}`} style={{ ["--n" as string]: shown.length }} role="group" aria-label={kid ? "Tớ đã thử" : "Con đã luyện"}>
      {shown.map((i) => (
        <button key={i.op} type="button" className={s.opBtn} aria-pressed={selected === i.op} onClick={() => onSelect(selected === i.op ? null : i.op)}>
          <span className={s.opSym} aria-hidden="true">{OP_SYMBOL[i.op]}</span>
          <span className={s.opName}>{OP_NAME[i.op]}</span>
          {showCount && <span className={s.opN}>{i.total}</span>}
        </button>
      ))}
    </div>
  );
}
