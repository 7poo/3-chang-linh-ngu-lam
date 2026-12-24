"use client";
// Bảng trắng của Hỏi bài (docs/31): giữ đề, dấu con đánh, hình vẽ, phép tính và chỗ nháp. Không giữ đáp án: hình do máy chủ trả, chỗ cần tìm là dấu hỏi.
import { useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import type { LessonPicture } from "@/lib/api";
import { bits, pieces } from "@/lib/read-problem";
import b from "./board.module.css";

export function Board({ children, tray, empty }: { children: ReactNode; tray?: ReactNode; empty?: boolean }) {
  return (
    <section className={`${b.board} ${empty ? b.empty : ""}`} aria-label="Bảng" data-testid="board">
      <div className={b.face}>{children}</div>
      <div className={b.tray}>{tray}<span className={b.pens} aria-hidden="true"><i /><i /><i /></span></div>
    </section>
  );
}

/** Đề đã đánh dấu: số được khoanh, câu hỏi được gạch chân. */
export function MarkedText({ text, numbers, ask }: { text: string; numbers: ReadonlySet<number> | "all"; ask: boolean }) {
  return (
    <p className="question">
      {bits(text).map((x, i) => x.num !== null && (numbers === "all" || numbers.has(x.num)) ? <span key={i} className={b.ring}>{x.text}</span>
        : <span key={i} className={x.ask && ask ? b.under : undefined}>{x.text}</span>)}
    </p>
  );
}
/** Con chạm vào câu hỏi của đề. Mỗi câu một dòng để ngón tay dễ chạm. */
export function PickAsk({ text, onPick }: { text: string; onPick: (isAsk: boolean) => void }) {
  return (
    <div className={`question ${b.lines}`} role="group" aria-label="Các câu trong đề">
      {pieces(text).map((p, i) => <button key={i} type="button" className={b.line} onClick={() => onPick(p.ask)}>{p.text.trim()}</button>)}
    </div>
  );
}
/** Con chạm vào từng số của đề. */
export function PickNumbers({ text, found, onPick }: { text: string; found: ReadonlySet<number>; onPick: (n: number) => void }) {
  return (
    <div className={`question ${b.numbers}`} role="group" aria-label="Đề bài">
      {bits(text).map((x, i) => x.num === null ? <span key={i} className={x.ask ? b.under : undefined}>{x.text}</span>
        : <button key={i} type="button" className={found.has(x.num) ? b.ring : b.numBtn} aria-pressed={found.has(x.num)} aria-label={`Số ${x.text}`} onClick={() => onPick(x.num!)}>{x.text}</button>)}
    </div>
  );
}

const DESCRIBE = (p: LessonPicture): string => {
  switch (p.kind) {
    case "join": return `Hình: một thanh gồm phần ${p.parts[0]} và phần ${p.parts[1]}. Cả thanh là dấu hỏi.`;
    case "rest": return `Hình: cả thanh là ${p.whole}. Một phần là ${p.part}, phần kia là dấu hỏi.`;
    case "more": return `Hình: thanh trên là ${p.base}. Thanh dưới dài hơn ${p.diff} và là dấu hỏi.`;
    case "less": return `Hình: thanh trên là ${p.base}. Thanh dưới ngắn hơn ${p.diff} và là dấu hỏi.`;
    case "groups": return `Hình: ${p.groups} ô, mỗi ô ghi ${p.each}. Tất cả là dấu hỏi.`;
    case "share": return `Hình: cả thanh là ${p.whole}, chia thành ${p.parts} ô bằng nhau, mỗi ô là dấu hỏi.`;
    case "fit": return `Hình: cả thanh là ${p.whole}, mỗi ô ghi ${p.each}. Số ô là dấu hỏi.`;
  }
};
const Q = () => <b className={b.q}>?</b>;
/** Độ dài hai phần: theo tỉ lệ nhưng không phần nào hẹp quá để còn đọc được số. */
const share = (x: number, whole: number) => Math.min(75, Math.max(25, (x / Math.max(1, whole)) * 100));
const Span = ({ children }: { children: ReactNode }) => <div className={b.span}><i />{children}<i /></div>;

export function PictureView({ p }: { p: LessonPicture }) {
  const cells = (n: number, body: ReactNode) => (
    <div className={b.cells}>
      {Array.from({ length: Math.min(n, 10) }, (_, i) => <span key={i} className={b.cell}>{n > 10 && i === 8 ? "…" : body}</span>)}
    </div>
  );
  let art: ReactNode;
  if (p.kind === "join") {
    const w = share(p.parts[0], p.parts[0] + p.parts[1]);
    art = <><div className={b.bar}><span className={b.one} style={{ width: `${w}%` }}>{p.parts[0]}</span><span className={b.two} style={{ width: `${100 - w}%` }}>{p.parts[1]}</span></div><Span><Q /></Span></>;
  } else if (p.kind === "rest") {
    const w = share(p.whole - p.part, p.whole);
    art = <><Span><b>{p.whole}</b></Span><div className={b.bar}><span className={b.find} style={{ width: `${w}%` }}><Q /></span><span className={b.gone} style={{ width: `${100 - w}%` }}>{p.part}</span></div></>;
  } else if (p.kind === "more") {
    const w = share(p.base, p.base + p.diff);
    art = <><div className={b.bar} style={{ width: `${w}%` }}><span className={b.one} style={{ width: "100%" }}>{p.base}</span></div><div className={b.bar}><span className={b.find} style={{ width: `${w}%` }} /><span className={b.two} style={{ width: `${100 - w}%` }}>{p.diff}</span></div><Span><Q /></Span></>;
  } else if (p.kind === "less") {
    const w = share(p.base - p.diff, p.base);
    art = <><div className={b.bar}><span className={b.one} style={{ width: "100%" }}>{p.base}</span></div><div className={b.bar}><span className={b.find} style={{ width: `${w}%` }}><Q /></span><span className={b.gone} style={{ width: `${100 - w}%` }}>{p.diff}</span></div></>;
  } else if (p.kind === "groups") art = <>{cells(p.groups, p.each)}<Span><Q /></Span></>;
  else if (p.kind === "share") art = <><Span><b>{p.whole}</b></Span>{cells(p.parts, <Q />)}</>;
  else art = <><Span><b>{p.whole}</b></Span><div className={b.cells}><span className={b.cell}>{p.each}</span><span className={b.cell}>{p.each}</span><span className={b.cell}>…</span></div></>;
  return <div className={b.picture} role="img" aria-label={DESCRIBE(p)} data-testid="picture"><div aria-hidden="true">{art}</div></div>;
}

export type Stroke = { ink: string; pts: [number, number][] };
const INKS = [["#1d4f91", "Bút xanh"], ["#c8261b", "Bút đỏ"], ["#17663a", "Bút lá"]] as const;
const W = 1000, H = 640;
/** Chỗ nháp: con vẽ, đặt tính, khoanh nhóm. Nét vẽ chỉ nằm trên màn này, không gửi đi và không lưu. */
export function Scratch({ strokes, onChange, onDone }: { strokes: Stroke[]; onChange: (s: Stroke[]) => void; onDone: () => void }) {
  const [ink, setInk] = useState<string>(INKS[0][0]);
  const [live, setLive] = useState<Stroke | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const at = (e: React.PointerEvent): [number, number] => {
    const r = svg.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H)];
  };
  const end = () => { if (live) { onChange([...strokes, live]); setLive(null); } };
  const line = (s: Stroke) => s.pts.length === 1 ? `M${s.pts[0]}h.1` : "M" + s.pts.map((p) => p.join(" ")).join("L");
  return (
    <div className={b.scratch}>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Chỗ nháp" data-testid="scratch"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setLive({ ink, pts: [at(e)] }); }}
        onPointerMove={(e) => { if (live) setLive({ ...live, pts: [...live.pts, at(e)] }); }} onPointerUp={end} onPointerCancel={end}>
        {[...strokes, ...(live ? [live] : [])].map((s, i) => <path key={i} d={line(s)} stroke={s.ink} />)}
      </svg>
      <div className={b.tools}>
        {INKS.map(([c, name]) => <button key={c} type="button" className={b.ink} style={{ color: c }} aria-label={name} aria-pressed={ink === c} onClick={() => setInk(c)}><i /></button>)}
        <button type="button" className={b.tool} aria-label="Lùi một nét" disabled={!strokes.length} onClick={() => onChange(strokes.slice(0, -1))}><Icon name="undo" /></button>
        <button type="button" className={b.tool} aria-label="Lau bảng" disabled={!strokes.length} onClick={() => onChange([])}><Icon name="trash" /></button>
        <button type="button" className={b.doneBtn} onClick={onDone}><Icon name="check" />Xong</button>
      </div>
    </div>
  );
}
