"use client";
// Tháng = tờ lịch treo tường có hình dán (docs/29 mục 4): gáy lò xo, dải tranh theo mùa, mỗi ô tối đa ba dấu, khuôn mặt ở giữa, cờ cột mốc.
import { useState } from "react";
import { ASPECT_INFO, ASPECTS, EMPTY_ASPECT, MOOD_LABEL, type Aspect } from "@/lib/growth-catalog";
import { highlight, TELLER_LABEL, type JourneyEvent, type MonthView } from "@/lib/growth";
import { dayMonth, longDay, monthName } from "./dates";
import { jitter, monthCells } from "./layout";
import { Art, aspectStyle, Face, INK, label, Mark } from "./marks";
import m from "./month.module.css";
import { ReplyChips } from "./ReplyChips";

type Props = { view: MonthView; events: JourneyEvent[]; today: string; dropped: string | null; narrow: boolean; onDay: (date: string) => void; onAspect: (a: Aspect) => void };

export function MonthCalendar({ view, events, today, dropped, narrow, onDay, onAspect }: Props) {
  const [only, setOnly] = useState<Aspect | null>(null);
  const [year, month] = view.month.split("-").map(Number);
  const cells = monthCells(year, month);
  const mine = events.filter((e) => e.date.startsWith(view.month));
  const big = highlight(mine.filter((e) => e.kind !== "mood" && e.kind !== "reflection"));
  const byDate = new Map(view.days.map((d) => [d.date, d]));
  const say = (date: string) => {
    const d = byDate.get(date)!;
    const parts = [longDay(date)];
    if (d.mood) parts.push(`con thấy ${MOOD_LABEL[d.mood].toLowerCase()}`);
    if (d.aspects.length) parts.push(`có chuyện về ${d.aspects.map((a) => label(a).toLowerCase()).join(", ")}`);
    if (d.milestone) parts.push("có cột mốc");
    if (date === today) parts.push("hôm nay");
    return parts.join(", ");
  };
  return (
    <div className={m.month}>
      <div className={m.chips} role="group" aria-label="Lọc theo mảng">
        {ASPECTS.map((a) => (
          <button key={a} type="button" className={m.chip} style={aspectStyle(a)} aria-pressed={only === a} onClick={() => setOnly(only === a ? null : a)}>
            <Mark aspect={a} size={22} />{label(a)}
          </button>
        ))}
      </div>

      <section className={m.calendar} aria-label={`Lịch ${monthName(view.month)}`} data-scene="calendar">
        <div className={m.coils} aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>
        <Season month={month} />
        {narrow ? (
          <ol className={m.list}>
            {view.days.filter((d) => d.aspects.length || d.mood || d.date === today).map((d) => (
              <li key={d.date}>
                <button type="button" className={m.row} data-date={d.date} aria-label={say(d.date)} onClick={() => onDay(d.date)}>
                  <b>{dayMonth(d.date)}</b>
                  {d.mood && <Face mood={d.mood} size={30} alt={false} />}
                  {d.aspects.map((a) => <Mark key={a} aspect={a} size={18} />)}
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <>
            <div className={m.week} aria-hidden="true">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((w) => <span key={w}>{w}</span>)}</div>
            <div className={m.grid}>
              {cells.map((date, i) => {
                if (!date) return <span key={`x${i}`} className={m.blank} />;
                const d = byDate.get(date)!;
                const marks = d.aspects.slice(0, 3);
                const future = date > today;
                return (
                  <button key={date} type="button" className={`${m.cell} ${future ? m.later : ""}`} data-date={date} disabled={future} aria-current={date === today ? "date" : undefined}
                    aria-label={say(date)} onClick={() => onDay(date)}>
                    {date === today && <svg className={m.circled} viewBox="0 0 40 40" aria-hidden="true"><path d="M21 3C32 3 38 11 37 21s-8 17-18 16S2 30 3 19 11 4 23 4c5 0 8 2 10 4" fill="none" stroke="#c8261b" strokeWidth="2.4" strokeLinecap="round" /></svg>}
                    <span className={m.num}>{+date.slice(8)}</span>
                    {d.milestone && <span className={m.flag} aria-hidden="true" />}
                    {d.mood && <span className={m.face}><Face mood={d.mood} size={28} alt={false} /></span>}
                    <span className={m.marks} aria-hidden="true">
                      {marks.map((a, k) => (
                        <span key={a} data-dot={a} className={`${m.stick} ${only && only !== a ? m.dim : ""} ${dropped === date && k === marks.length - 1 ? m.drop : ""}`} style={{ rotate: `${Math.round(jitter(date, k) * 30 - 15)}deg` }}>
                          <Mark aspect={a} size={d.mood ? 12 : marks.length === 1 ? 22 : 16} />
                        </span>
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </section>

      {big && (
        <figure className={m.quote} style={aspectStyle(big.aspect)} data-highlight={big.id}>
          <figcaption>Chuyện của tháng</figcaption>
          <blockquote data-user-text="">{big.text}</blockquote>
          <button type="button" onClick={() => onDay(big.date)}>{TELLER_LABEL[big.teller]} · {dayMonth(big.date)} <span aria-hidden="true">›</span></button>
          <ReplyChips key={big.id} event={big} short />
        </figure>
      )}

      {view.lines.length > 0 && (
        <div className={m.cluster}>
          {view.lines.map(({ aspect, event }, i) => (
            <button key={aspect} type="button" className={`${m.tile} ${m[`t${i % 6}`]}`} style={aspectStyle(aspect)} data-line={aspect} onClick={() => onAspect(aspect)}>
              <span className={m.tileArt} aria-hidden="true"><Art name={ASPECT_INFO[aspect].art} size={40} /></span>
              <span className={m.tileName}><Mark aspect={aspect} size={18} />{label(aspect)}</span>
              <span className={m.tileText} data-user-text="">{event.text}</span>
            </button>
          ))}
        </div>
      )}
      {view.quiet.length > 0 && view.lines.length > 0 && <p className={m.quiet} data-quiet="">{EMPTY_ASPECT} về {view.quiet.map(label).join(", ")}.</p>}

      {(view.question || view.lastTry || view.reflection) && (
        <aside className={m.note} aria-label="Hỏi con nhé" data-question="">
          <span className={m.tape} aria-hidden="true" />
          {view.question && <>
            <h2>Hỏi con nhé</h2>
            <p className={m.ask}>{view.question.text}</p>
            <p className={m.about}>Chuyện ngày {dayMonth(view.question.about.date)}: <span data-user-text="">{view.question.about.text}</span></p>
          </>}
          {view.lastTry && <p className={m.about}>Tháng trước con muốn thử: <span data-user-text="">{view.lastTry}</span></p>}
          {view.reflection && (
            <dl className={m.back}>
              {([["happy", "Con vui vì"], ["hard", "Còn khó"], ["try", "Muốn thử"]] as const).map(([k, t]) => view.reflection!.answers[k] ? <div key={k}><dt>{t}</dt><dd data-user-text="">{view.reflection!.answers[k]}</dd></div> : null)}
            </dl>
          )}
          {view.reflection && <ReplyChips key={view.reflection.event.id} event={view.reflection.event} short />}
        </aside>
      )}
    </div>
  );
}

/** Dải tranh nhỏ trên đầu tờ lịch, đổi theo mùa. */
export function Season({ month }: { month: number }) {
  const season = month <= 3 ? 0 : month <= 6 ? 1 : month <= 9 ? 2 : 3;
  const sky = ["#fdeaf0", "#dff1fb", "#fdefd2", "#dbe6f7"][season];
  const ground = ["#b9e3a8", "#f6dc9c", "#e8b96a", "#fff"][season];
  return (
    <svg className={m.season} viewBox="0 0 320 60" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-season={season}>
      <rect width="320" height="60" fill={sky} />
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M-5 50q60-26 120-6t120-2 90 4v20H-5z" fill={ground} />
        {season === 0 && <><path d="M232 -4c10 18 34 16 52 30M262 12l-12 14" fill="none" />{[[250, 24], [274, 16], [286, 30], [240, 10]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos(a / 57.3) * 4} cy={Math.sin(a / 57.3) * 4} r="3.4" fill="#ff9fbd" strokeWidth="1.3" />)}<circle r="2" fill="#ffd257" stroke="none" /></g>)}<path d="M40 44c-8-10-18-8-18-8s2 10 18 8zm0 0c6-12 18-12 18-12s-2 12-18 12z" fill="#8fd08f" /></>}
        {season === 1 && <><circle cx="276" cy="18" r="11" fill="#ffc53d" /><path d="M20 46q12-9 24 0t24 0 24 0" fill="none" stroke="#2f7fb8" /><path d="M150 36h34l-7 9h-20z" fill="#fff" /><path d="M167 36V12l13 18z" fill="#ff8f80" /></>}
        {season === 2 && <><path d="M270 6l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd257" /><path d="M270 38v16" />{[[40, 22, -20], [72, 36, 30], [210, 26, 10]].map(([x, y, r]) => <path key={x} transform={`translate(${x} ${y}) rotate(${r})`} d="M-9 5c0-11 8-15 18-13 0 10-8 15-18 13z" fill="#f2a63b" />)}</>}
        {season === 3 && <><path d="M34 30a9 9 0 0 1 2-17 12 12 0 0 1 22-2 9 9 0 0 1 3 19z" fill="#fff" /><path d="M262 12l12 17h-6l10 13h-32l10-13h-6z" fill="#5fae7d" /><path d="M262 42v8" /><path d="M96 24h30v14H96zM126 28h8v14l-8-4" fill="#e8564a" />{[[150, 20], [196, 12], [225, 34], [300, 30]].map(([x, y]) => <path key={x} d={`M${x} ${y - 5}v10M${x - 5} ${y}h10M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6`} stroke="#6b87ba" strokeWidth="1.4" />)}</>}
      </g>
    </svg>
  );
}
