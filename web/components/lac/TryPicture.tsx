// Hình theo dạng bài của thẻ "Thử số khác": chỉ vẽ từ số của đề. `show` (sau lần sai đầu) thì bày hẳn ra để con đếm.
import type { Picture } from "@/lib/tutor/similar";
import css from "./try.module.css";

/** Chấm xếp thành hàng đều (ngoài ô: hàng 10; trong ô: hàng 5) để con đếm theo hàng. */
const Dots = ({ n, cross = 0, row = 10 }: { n: number; cross?: number; row?: number }) => (
  <span className={css.dots} style={{ gridTemplateColumns: `repeat(${Math.min(n, row)}, 11px)` }}>{Array.from({ length: n }, (_, i) => <i key={i} className={i >= n - cross ? css.crossed : undefined} />)}</span>
);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Nhiều hơn chừng này chấm thì đếm không nổi: ghi số thay chấm. */
const MAX = 60;
/** Ô nhận xếp thành lưới đều: 4 là 2×2, 6 là 3×2, 5 là 3 trên 2 dưới canh giữa. */
const cells = (n: number) => ({ "--cols": n <= 3 ? n : n === 4 ? 2 : n <= 6 || n === 9 ? 3 : n <= 8 ? 4 : 5 }) as React.CSSProperties;

export function TryPicture({ p, show }: { p: Picture; show: boolean }) {
  if (p.form === "chia") {
    const small = p.total <= MAX && p.groups <= 10, each = p.total / p.groups;
    return (
      <div className={css.pic} role="img" aria-label={`${p.total} chia đều vào ${p.groups} phần`} data-testid="try-picture" data-show={show}>
        {small && !show && <div className={css.pile}><Dots n={p.total} /></div>}
        {p.groups <= 10
          ? <div className={css.grid} style={cells(p.groups)}>{Array.from({ length: p.groups }, (_, i) => <span key={i} className={css.box}>{show && small && Number.isInteger(each) ? <Dots n={each} row={5} /> : <b>?</b>}</span>)}</div>
          : <b className={css.big}>{p.total} : {p.groups}</b>}
        {!small && <span className={css.note}>Chia {p.total} thành {p.groups} phần bằng nhau</span>}
      </div>
    );
  }
  if (p.form === "nhom") {
    const small = p.groups * p.each <= MAX;
    return (
      <div className={css.pic} role="img" aria-label={`${p.groups} nhóm, mỗi nhóm ${p.each}`} data-testid="try-picture" data-show={show}>
        {p.groups <= 10
          ? <div className={css.grid} style={cells(p.groups)}>{Array.from({ length: p.groups }, (_, i) => <span key={i} className={css.box}>{show && small ? <Dots n={p.each} row={5} /> : <b>{p.each}</b>}</span>)}</div>
          : <b className={css.big}>{p.groups} nhóm, mỗi nhóm {p.each}</b>}
      </div>
    );
  }
  if (p.form === "gop" || p.form === "bot") {
    const add = p.form === "gop", all = add ? p.a + p.b : p.a, small = all <= MAX;
    const bar = (n: number, className = "") => <span className={`${css.bar} ${className}`} style={{ width: `${Math.max(18, (n / all) * 100)}%` }}>{n}</span>;
    return (
      <div className={css.pic} role="img" aria-label={add ? `${p.a} thêm ${p.b}` : `${p.a} bớt ${p.b}`} data-testid="try-picture" data-show={show}>
        {!small ? <div className={css.bars}>{bar(p.a)}{bar(p.b, add ? css.second : css.gone)}</div>
          : !add ? <div className={css.pile}><Dots n={p.a} cross={show ? p.b : 0} /></div>
          : show ? <div className={css.pile}><Dots n={all} /></div>
          : <div className={css.boxes}><span className={css.box}><Dots n={p.a} row={5} /></span><span className={css.plus}>+</span><span className={css.box}><Dots n={p.b} row={5} /></span></div>}
        {small && <span className={css.note}>{add ? `${p.a} thêm ${p.b}` : `Có ${p.a}, bớt ${p.b}`}</span>}
      </div>
    );
  }
  if (p.form === "phan") {
    const common = (p.a[1] * p.b[1]) / gcd(p.a[1], p.b[1]);
    return (
      <div className={css.pic} role="img" aria-label={`Hai thanh phân số ${p.a.join("/")} và ${p.b.join("/")}`} data-testid="try-picture" data-show={show}>
        {[p.a, p.b].map(([n, d], k) => {
          const parts = show && common <= 36 ? common : d, filled = (n * parts) / d;
          return (
            <div key={k} className={css.fracRow}>
              <b>{n}/{d}</b>
              <span className={css.frac}>{Array.from({ length: parts }, (_, i) => <i key={i} className={i < filled ? (k ? css.fill2 : css.fill1) : undefined} />)}</span>
            </div>
          );
        })}
      </div>
    );
  }
  const grid = show && p.measure === "dien-tich" && p.w <= 12 && p.h <= 12, around = show && p.measure === "chu-vi";
  const scale = 150 / Math.max(p.w, p.h * 1.6), w = Math.max(60, p.w * scale), h = Math.max(44, p.h * scale);
  return (
    <div className={css.pic} role="img" aria-label={`Hình cạnh ${p.w} và ${p.h}`} data-testid="try-picture" data-show={show}>
      <div className={css.shape}>
        {around && <span className={css.side}>{p.w}</span>}
        <div className={css.shapeRow}>
          {around && <span className={css.side}>{p.h}</span>}
          <div className={`${css.rect} ${around ? css.around : ""}`} style={{ width: w, height: h, ...(grid ? { gridTemplateColumns: `repeat(${p.w}, 1fr)` } : {}) }}>
            {grid && Array.from({ length: p.w * p.h }, (_, i) => <i key={i} />)}
          </div>
          <span className={css.side}>{p.h}</span>
        </div>
        <span className={css.side}>{p.w}</span>
      </div>
    </div>
  );
}
