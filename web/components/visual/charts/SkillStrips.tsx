// Đường dấu chân (docs/27 mục 3, Kiến thức): mỗi dạng bài một hàng, mỗi lần làm một dấu theo thứ tự thời gian.
// Đặc = tự làm, sọc = có gợi ý, rỗng = chưa đúng. Hình và vân mang nghĩa, không chỉ màu. Chạm dấu để mở đúng nguồn.
import { dateShort } from "@/components/visual/progressLogic";
import { KIND_INFO, type Kind, type Mark, type Strip } from "@/lib/insights";
import c from "./charts.module.css";

const WORD: Record<Mark["outcome"], string> = { independent: "tự làm", supported: "có gợi ý", not_yet: "chưa đúng", unknown: "chưa rõ" };
const CLS: Record<Mark["outcome"], string> = { independent: c.own, supported: c.sup, not_yet: c.not, unknown: c.unk };
const SHOWN = 10;

export function SkillStrips({ strips, onSelect }: { strips: Strip[]; onSelect: (title: string, ids: string[]) => void }) {
  const used = (["independent", "supported", "not_yet"] as const).filter((o) => strips.some((s) => s.marks.some((m) => m.outcome === o)));
  return (
    <div className={c.strips}>
      <ul className={c.legend} aria-label="Ý nghĩa các dấu">
        {used.map((o) => <li key={o}><i className={`${c.dot} ${CLS[o]}`} aria-hidden="true" />{WORD[o]}</li>)}
      </ul>
      <ul className={c.rows}>
        {strips.map((s) => {
          const name = KIND_INFO[s.kind].name;
          const older = s.marks.slice(0, -SHOWN);
          const mark = (m: Mark, i: number) => (
            <li key={m.id}>
              <button type="button" className={c.markBtn} data-mark={m.outcome} data-obs={m.id}
                aria-label={`${name}, lần ${i + 1}, ${dateShort(m.at)}: ${WORD[m.outcome]}`}
                onClick={() => onSelect(`${name} · ${dateShort(m.at)}`, [m.id])}>
                <span className={`${c.dot} ${c.big} ${CLS[m.outcome]}`} aria-hidden="true">{m.outcome === "unknown" ? "?" : ""}</span>
              </button>
            </li>
          );
          return (
            <li key={s.kind} className={c.row} data-kind={s.kind}>
              <h3>{name}</h3>
              <ol className={c.marks} aria-label={`${name}: cũ trước, mới sau`}>
                {older.length > 0 && <li><button type="button" className={c.more} aria-label={`${name}: ${older.length} lần cũ hơn`} onClick={() => onSelect(`${name}: các lần cũ hơn`, older.map((m) => m.id))}>+{older.length}</button></li>}
                {s.marks.slice(-SHOWN).map((m, i) => mark(m, older.length + i))}
              </ol>
              {s.unknown.length > 0 && (
                <div className={c.unknown}>
                  <span>Chưa rõ, không đếm:</span>
                  <ul className={c.marks}>{s.unknown.map(mark)}</ul>
                </div>
              )}
              <p className={c.line}>{s.line}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const SYMBOL: Record<Kind, string> = { add: "M6 1v10M1 6h10", sub: "M1 6h10", mul: "M2 2l8 8M10 2l-8 8", div: "M6 2.6v.4M6 9v.4", plan: "M3 4a3 3 0 1 1 3 3v1M6 10.6v.4" /* dấu hỏi: chọn phép tính */ };
/** Hình thu nhỏ cho ô tổng quan: mọi dạng đã có dấu (tối đa năm hàng), năm lần gần nhất. Ký hiệu phép tính vẽ bằng nét, không phải chữ. */
export function SkillStripsMini({ strips }: { strips: Strip[] }) {
  return (
    <span className={`${c.mini} ${c.miniStrips}`} aria-hidden="true">
      {strips.slice(0, 5).map((s) => (
        <span key={s.kind} className={c.miniRow}>
          <svg width="12" height="12" viewBox="0 0 12 12"><path d={SYMBOL[s.kind]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
          {s.marks.slice(-5).map((m) => <i key={m.id} className={`${c.dot} ${CLS[m.outcome]}`} />)}
        </span>
      ))}
    </span>
  );
}
