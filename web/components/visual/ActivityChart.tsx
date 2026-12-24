"use client";
/**
 * ActivityChart: cột chồng số lượt luyện theo ngày (7 hoặc 28 ngày). Chạm cột để chọn ngày (onSelectDay); mỗi cột có vùng chạm >= 44px, 30 ngày cuộn ngang trong khung.
 * Tự làm: xanh ngọc đặc. Có gợi ý: tím sọc chéo. Chưa rõ: xám chấm (chỉ hiện khi có). Hoa văn + màu, không chỉ màu.
 * Ngày không có lượt thì không vẽ cột. Có bảng thay thế (sr-only) và tóm tắt cho trình đọc màn hình.
 * Props: chart (từ activityChart), selectedDay, onSelectDay. Không điểm, không xếp hạng.
 */
import { useEffect, useRef } from "react";
import type { ActivityChart as Chart } from "../../lib/activity-series.ts";
import { dateShort, displayTicks, weekdayShort, xLabel } from "./progressLogic.ts";
import s from "./progress.module.css";

export function SupportSwatch({ kind }: { kind: "independent" | "supported" | "unknown" }) {
  const cls = kind === "independent" ? s.seg_indep : kind === "supported" ? s.seg_sup : s.seg_unk;
  return <span className={`${s.sw} ${cls}`} aria-hidden="true" />;
}
export const SUPPORT_TEXT = { independent: "Tự làm", supported: "Có gợi ý", unknown: "Chưa rõ" } as const;

export function ActivityChart({ chart, selectedDay, onSelectDay }: { chart: Chart; selectedDay: string | null; onSelectDay: (day: string) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { if (chart.range === 28 && scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth; }, [chart.range, chart.days.length]);
  if (chart.days.length === 0) return null;
  const ymax = Math.max(1, chart.max);
  const ticks = displayTicks(chart.ticks.length ? chart.ticks : [0, 1]);
  const hasUnknown = chart.days.some((d) => d.unknown > 0);
  const sum = chart.days.reduce((a, d) => ({ i: a.i + d.independent, u: a.u + d.supported }), { i: 0, u: 0 });
  const active = chart.days.filter((d) => d.total > 0).length;
  return (
    <figure className={s.chartBox}>
      <p className="sr-only">{`${chart.range} ngày gần nhất: ${chart.total} lượt luyện trong ${active} ngày, ${sum.i} tự làm, ${sum.u} có gợi ý.`}</p>
      <div className={s.plot}>
        <div className={s.yaxis} aria-hidden="true">
          {ticks.map((t) => <span key={t} className={s.yTick} style={{ bottom: `${(t / ymax) * 100}%` }}>{t}</span>)}
        </div>
        <div className={s.scroll} ref={scroller}>
          <div className={s.cols} role="group" aria-label="Số lượt luyện theo ngày" style={{ ["--minw" as string]: `${chart.days.length * 44}px` }}>
            {ticks.map((t) => <span key={t} className={`${s.gridLine} ${t === 0 ? s.gridLine0 : ""}`} style={{ ["--p" as string]: (t / ymax) * 100 }} aria-hidden="true" />)}
            {chart.days.map((d, i) => (
              <button key={d.day} type="button" disabled={d.total === 0}
                className={`${s.col} ${selectedDay === d.day ? s.colSel : ""} ${d.isToday ? s.today : ""}`}
                aria-pressed={selectedDay === d.day}
                aria-label={`${weekdayShort(d.day)} ${dateShort(d.day)}: ${d.total} lượt, ${d.independent} tự làm, ${d.supported} có gợi ý${d.unknown ? `, ${d.unknown} chưa rõ` : ""}`}
                onClick={() => onSelectDay(d.day)}
                style={d.total === 0 ? { cursor: "default" } : undefined}>
                <span className={s.barArea}>
                  {d.total > 0 && (
                    <span className={s.stack} style={{ height: `${(d.total / ymax) * 100}%` }}>
                      {d.independent > 0 && <span className={s.seg_indep} style={{ flex: `${d.independent} 0 0` }} />}
                      {d.supported > 0 && <span className={s.seg_sup} style={{ flex: `${d.supported} 0 0` }} />}
                      {d.unknown > 0 && <span className={s.seg_unk} style={{ flex: `${d.unknown} 0 0` }} />}
                    </span>
                  )}
                </span>
                <span className={s.xl} aria-hidden="true">{xLabel(d.day, i, chart.days.length, chart.range)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={s.legend}>
        <span><SupportSwatch kind="independent" />{SUPPORT_TEXT.independent}</span>
        <span><SupportSwatch kind="supported" />{SUPPORT_TEXT.supported}</span>
        {hasUnknown && <span><SupportSwatch kind="unknown" />{SUPPORT_TEXT.unknown}</span>}
      </div>
      <table className="sr-only">
        <caption>Số lượt luyện theo ngày</caption>
        <thead><tr><th>Ngày</th><th>Tổng</th><th>Tự làm</th><th>Có gợi ý</th></tr></thead>
        <tbody>{chart.days.filter((d) => d.total > 0).map((d) => <tr key={d.day}><td>{dateShort(d.day)}</td><td>{d.total}</td><td>{d.independent}</td><td>{d.supported}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
