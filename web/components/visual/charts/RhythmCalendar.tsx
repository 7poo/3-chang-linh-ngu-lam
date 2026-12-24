// Lịch ô (docs/27 mục 3, Nếp tự lập): ô đậm theo số việc con báo xong, kèm chữ số nên không cần màu. Ngày không có việc để trống.
import { dateShort } from "@/components/visual/progressLogic";
import type { Calendar, CalendarDay } from "@/lib/insights";
import c from "./charts.module.css";

const HEAD = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const level = (d: CalendarDay) => (!d.inRange || d.future ? c.out : d.childDone === 0 ? c.l0 : d.childDone === 1 ? c.l1 : d.childDone === 2 ? c.l2 : c.l3);
const describe = (d: CalendarDay) => `${dateShort(d.day)}: ${d.assigned} việc được giao, con báo xong ${d.childDone}, ba mẹ xác nhận ${d.confirmed}`;

export function RhythmCalendar({ calendar, onSelect }: { calendar: Calendar; onSelect: (title: string, day: CalendarDay) => void }) {
  return (
    <div className={c.cal}>
      <div className={c.calGrid} aria-hidden="true">{HEAD.map((h) => <span key={h} className={c.calHead}>{h}</span>)}</div>
      {calendar.weeks.map((week) => (
        <div key={week[0].day} className={c.calGrid}>
          {week.map((d) => {
            if (!d.inRange || d.future) return <span key={d.day} className={`${c.cell} ${c.out}`} aria-hidden="true">{d.dom}</span>;
            const body = <><span className={c.dom}>{d.dom}</span><span className={c.count}>{d.childDone > 0 ? `✓${d.childDone}` : ""}</span></>;
            const cls = `${c.cell} ${level(d)} ${d.isToday ? c.today : ""}`;
            return d.refs.length > 0
              ? <button key={d.day} type="button" className={cls} data-day={d.day} data-done={d.childDone} aria-label={`${describe(d)}. Xem nguồn`} onClick={() => onSelect(`Ngày ${dateShort(d.day)}`, d)}>{body}</button>
              : <span key={d.day} className={cls} data-day={d.day} data-done="0">{body}<span className="sr-only">không có việc</span></span>;
          })}
        </div>
      ))}
      <p className={c.calKey}><i className={`${c.swatch} ${c.l1}`} aria-hidden="true" /><i className={`${c.swatch} ${c.l2}`} aria-hidden="true" /><i className={`${c.swatch} ${c.l3}`} aria-hidden="true" />✓ số việc con báo xong</p>
    </div>
  );
}

export function RhythmCalendarMini({ calendar }: { calendar: Calendar }) {
  return (
    <span className={`${c.mini} ${c.miniCal}`} aria-hidden="true">
      {calendar.weeks.map((week) => (
        <span key={week[0].day} className={c.miniWeek}>
          {week.map((d) => <i key={d.day} className={`${level(d)} ${d.isToday ? c.today : ""}`} />)}
        </span>
      ))}
    </span>
  );
}
