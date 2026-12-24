// Khi gặp khó (docs/27 mục 3). Ít lần (≤6): mỗi lần một đường đi "chưa đúng → gợi ý hoặc thử lại → đúng / còn vướng".
// Nhiều lần: các dải nhánh theo số lần, vẽ đủ mọi nhánh dữ liệu phân biệt được (0 = nét đứt). Hình và chữ mang nghĩa, không chỉ màu.
import { useId } from "react";
import { Icon } from "@/components/Icon";
import { dateShort, weekdayShort } from "@/components/visual/progressLogic";
import { KIND_INFO, type Branch, type StuckEvent, type StuckFlow as Flow } from "@/lib/insights";
import c from "./charts.module.css";

export const PATH_MAX = 6;
const W = 300;
const nameOf = (e: StuckEvent) => (e.kind ? KIND_INFO[e.kind].name : "Bài Toán");
const via = (e: StuckEvent) => (e.branch === "later_alone" ? "retry" : e.helped ? "hint" : null);
const VIA_TEXT = { hint: "có gợi ý", retry: "thử lại lần sau" } as const;
const endText = (e: StuckEvent) => (e.branch === "not_yet" ? "còn vướng" : "đúng");

function Paths({ flow, onSelect }: { flow: Flow; onSelect: (title: string, ids: string[]) => void }) {
  const vias = new Set(flow.events.map(via));
  return (
    <div className={c.paths}>
      <ul className={c.legend} aria-label="Ý nghĩa các dấu">
        <li><i className={`${c.dot} ${c.stuckOpen}`} aria-hidden="true" />chưa đúng</li>
        {vias.has("hint") && <li><Icon name="bulb" size={16} />gợi ý</li>}
        {vias.has("retry") && <li><Icon name="refresh" size={16} />thử lại</li>}
        {flow.events.some((e) => e.branch !== "not_yet") && <li><i className={`${c.dot} ${c.stuckDone}`} aria-hidden="true" />đúng</li>}
      </ul>
      <ol className={c.pathList}>
        {flow.events.map((e) => {
          const v = via(e);
          const label = `${nameOf(e)} · ${weekdayShort(e.at)} ${dateShort(e.at)}`;
          return (
            <li key={e.id} data-path={e.branch}>
              <button type="button" className={c.path} aria-label={`${label}: chưa đúng${v ? `, ${VIA_TEXT[v]}` : ""}, ${endText(e)}. Xem nguồn`} onClick={() => onSelect(label, e.sourceIds)}>
                <span className={c.pathName}>{label}</span>
                <span className={c.track} aria-hidden="true">
                  <i className={`${c.node} ${c.stuckOpen}`} />
                  <i className={c.link} />
                  {v && <><i className={`${c.node} ${c.via}`}><Icon name={v === "hint" ? "bulb" : "refresh"} size={18} /></i><i className={c.link} /></>}
                  <i className={`${c.node} ${e.branch === "not_yet" ? c.stuckOpen : c.stuckDone}`} />
                  <span className={c.end}>{endText(e)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Ribbons({ flow, height, ids }: { flow: Flow; height: number; ids: string }) {
  const cols = Math.max(1, flow.branches.length);
  const colW = W / cols, max = Math.min(colW - 10, 120);
  const widths = flow.branches.map((b) => (b.n / Math.max(1, flow.total)) * max);
  const source = widths.reduce((a, b) => a + b, 0);
  let x = (W - source) / 2;
  const fill = (k: Branch["key"]) => (k === "hint" ? `url(#${ids}-s)` : k === "later_alone" ? "var(--stuck)" : "#fff");
  const mid = height / 2;
  return (
    <svg className={c.flowSvg} viewBox={`0 0 ${W} ${height}`} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`${ids}-s`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill="#fbe3c4" /><rect width="3.5" height="7" fill="var(--stuck)" />
        </pattern>
      </defs>
      <rect x={(W - source) / 2} y="0" width={source} height="6" rx="3" fill="var(--ink)" />
      {flow.branches.map((b, i) => {
        const w = widths[i], sx = x, tx = colW * (i + 0.5) - w / 2;
        x += w;
        if (b.n === 0) return <path key={b.key} d={`M${sx} 8C${sx} ${mid} ${tx} ${mid} ${tx} ${height - 1}`} fill="none" stroke="var(--stuck)" strokeWidth="1.5" strokeDasharray="4 4" />;
        const a = sx + 1, z = sx + w - 1, p = tx + 1, q = tx + w - 1;
        return <path key={b.key} d={`M${a} 8C${a} ${mid} ${p} ${mid} ${p} ${height - 1}L${q} ${height - 1}C${q} ${mid} ${z} ${mid} ${z} 8Z`}
          fill={fill(b.key)} stroke="var(--stuck)" strokeWidth="1.5" />;
      })}
    </svg>
  );
}

export function StuckFlow({ flow, onSelect }: { flow: Flow; onSelect: (title: string, ids: string[]) => void }) {
  const id = useId().replace(/:/g, "");
  if (flow.total === 0) return null;
  if (flow.total <= PATH_MAX) return <div className={c.flow}><Paths flow={flow} onSelect={onSelect} /></div>;
  return (
    <div className={c.flow}>
      <p className={c.flowRoot}><b>{flow.total}</b> lần con vướng</p>
      <Ribbons flow={flow} height={120} ids={id} />
      <ul className={c.flowCols} style={{ gridTemplateColumns: `repeat(${flow.branches.length}, minmax(0, 1fr))` }}>
        {flow.branches.map((b) => {
          const body = <><b>{b.n}</b><span>{b.label}</span></>;
          return (
            <li key={b.key} data-branch={b.key}>
              {b.n === 0
                ? <span className={`${c.flowBtn} ${c.flowNone}`}>{body}</span>
                : <button type="button" className={c.flowBtn} aria-label={`${b.label}: ${b.n} trong ${flow.total} lần. Xem nguồn`} onClick={() => onSelect(b.label, b.obsIds)}>{body}</button>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function StuckFlowMini({ flow }: { flow: Flow }) {
  const id = useId().replace(/:/g, "");
  return (
    <span className={`${c.mini} ${c.miniFlow}`} aria-hidden="true">
      {flow.total === 0 ? <i className={c.miniNone} /> : flow.total > PATH_MAX ? <Ribbons flow={flow} height={130} ids={id} /> : flow.events.map((e) => (
        <span key={e.id} className={c.miniPath}>
          <i className={c.stuckOpen} /><i className={c.link} />
          {via(e) && <><i className={c.miniVia}><Icon name={via(e) === "hint" ? "bulb" : "refresh"} size={11} /></i><i className={c.link} /></>}
          <i className={e.branch === "not_yet" ? c.stuckOpen : c.stuckDone} />
        </span>
      ))}
    </span>
  );
}
