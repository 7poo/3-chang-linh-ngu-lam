"use client";
// Ngày = trang nhật ký giấy kẻ (docs/29 mục 5). Ba kiểu mục, nhìn là biết ai kể: con kể (bong bóng), ba mẹ thấy (giấy nhớ dán băng dính), app ghi (dòng có dấu tích).
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { MOOD_LABEL, REFLECT_QUESTIONS, VISIBILITY_LABEL } from "@/lib/growth-catalog";
import { TELLER_LABEL, type JourneyEvent } from "@/lib/growth";
import { longDay } from "./dates";
import { tilt } from "./layout";
import { aspectStyle, Face, label, Mark } from "./marks";
import { ReplyChips } from "./ReplyChips";
import d from "./day.module.css";

const APP_AT_FIRST = 3;

export function DayDiary({ day, events, isToday, onAdd, onEdit }: { day: string; events: JourneyEvent[]; isToday: boolean; onAdd: () => void; onEdit: (e: JourneyEvent) => void }) {
  const [all, setAll] = useState(false);
  const mood = [...events].reverse().find((e) => e.mood)?.mood;
  const people = events.filter((e) => e.source === "entry");
  // Việc đọc sách con thích được tính thêm cho Sở thích; trang ngày chỉ ghi một dòng.
  const app = events.filter((e) => e.source !== "entry" && !e.id.endsWith("-like"));
  const shown = all ? app : app.slice(0, APP_AT_FIRST);
  return (
    <article className={d.page} data-scene="diary" aria-labelledby="ngay-nay">
      <span className={d.binding} aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</span>
      <header className={d.head}>
        <h2 id="ngay-nay">{longDay(day)}</h2>
        {mood && <span className={d.mood}><Face mood={mood} size={64} /><small aria-hidden="true">{MOOD_LABEL[mood]}</small></span>}
      </header>

      {events.length === 0 && (
        <div className={d.blank} data-empty-day="">
          <span className={d.holder} aria-hidden="true">
            <Lac pose="hint" size={132} />
            <img src="/illustrations/pencil.svg" alt="" className={d.pencil} />
          </span>
          <p>{isToday ? "Hôm nay có gì đáng nhớ?" : "Ngày này còn để trống. Có gì đáng nhớ không?"}</p>
          <button type="button" className="btn primary" onClick={onAdd}>Ghi một chuyện</button>
        </div>
      )}

      {events.length > 0 && people.length === 0 && (
        <div className={d.ask}>
          <Lac pose="hint" size={72} />
          <p>{isToday ? "Hôm nay có gì đáng nhớ?" : "Hôm đó còn chuyện gì đáng nhớ?"}</p>
          <button type="button" className="btn" onClick={onAdd}>Ghi thêm</button>
        </div>
      )}

      <ol className={d.entries}>
        {people.map((e) => (
          <li key={e.id} data-entry={e.refId} data-teller={e.teller} style={aspectStyle(e.aspect)}>
            {e.teller === "con" ? (
              <div className={d.said}>
                <p className={d.who}>{e.mood && <Face mood={e.mood} size={34} alt={false} />}<b>{TELLER_LABEL.con}</b>{e.kind === "moment" && <><Mark aspect={e.aspect} size={20} /><span>{label(e.aspect)}</span></>}{e.time && <span>{e.time}</span>}</p>
                {e.kind === "reflection" && e.answers ? (
                  <dl className={d.answers}>
                    {REFLECT_QUESTIONS.map((q) => e.answers![q.key] ? <div key={q.key}><dt>{q.label}</dt><dd data-user-text="">{e.answers![q.key]}</dd></div> : null)}
                  </dl>
                ) : e.text ? <p className={d.words} data-user-text="">{e.text}</p> : <p className={d.words}>Con thấy {e.mood ? MOOD_LABEL[e.mood].toLowerCase() : ""}.</p>}
                <ReplyChips event={e} open={!!e.text || !!e.answers} />
              </div>
            ) : (
              <div className={d.sticky} style={{ rotate: `${tilt(e.id, 2.4)}deg` }}>
                <span className={d.tape} aria-hidden="true" />
                <p className={d.who}><Mark aspect={e.aspect} size={20} /><b>{TELLER_LABEL.ba_me}</b><span>{label(e.aspect)}</span></p>
                <p className={d.note} data-user-text="">{e.text}</p>
                <p className={d.tags}>
                  {e.marker === "cot_moc" && <span className={d.flag}>Cột mốc</span>}
                  {e.marker === "con_kho" && <span className={d.bud}>Còn đang khó</span>}
                  <span className={d.vis}>{e.visibility === "shared" ? <Icon name="eye" size={16} /> : <Icon name="lock" size={16} />}{VISIBILITY_LABEL[e.visibility ?? "parents"]}</span>
                </p>
                <button type="button" className={d.edit} onClick={() => onEdit(e)} aria-label={`Sửa hoặc xóa: ${e.text.slice(0, 40)}`}><Icon name="edit" size={18} />Sửa</button>
              </div>
            )}
          </li>
        ))}
      </ol>

      {app.length > 0 && (
        <section className={d.app} aria-label={TELLER_LABEL.app}>
          <h3>{TELLER_LABEL.app}</h3>
          <ul>
            {shown.map((e) => (
              <li key={e.id} data-app={e.id}>
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11l4.500 4.500L17 4.500" fill="none" stroke="#147d73" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span className={d.what} data-user-text="">{e.text}{e.liked && <><Mark aspect="so_thich" size={16} title="Con thích" /></>}</span>
                <span className={d.time}>{e.time ?? ""}</span>
              </li>
            ))}
          </ul>
          {app.length > APP_AT_FIRST && <button type="button" className={d.more} aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Thu gọn" : `Và ${app.length - APP_AT_FIRST} việc nữa`}</button>}
        </section>
      )}
    </article>
  );
}
