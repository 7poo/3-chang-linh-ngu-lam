"use client";
// Sở thích = tủ sưu tầm (docs/29 mục 6): ngăn trên "Đang thích" đồ vật lớn, ngăn dưới "Từng thích" đồ nhỏ trong hộp, không xám xịt.
import { useState } from "react";
import { topicOf } from "@/lib/growth-catalog";
import type { AspectView, Interest, JourneyEvent } from "@/lib/growth";
import { tilt } from "./layout";
import { Art, INK, Mark } from "./marks";
import { MomentList } from "./MomentList";
import { byChild, ToldByChild } from "./ToldByChild";
import p from "./page.module.css";

const nameOf = (i: Interest) => (i.topic ? topicOf("so_thich", i.topic)?.label ?? "Sở thích" : i.title ?? "Việc con thích");
const artOf = (i: Interest) => (i.topic ? topicOf("so_thich", i.topic)?.art ?? "star" : "palette");
const since = (i: Interest, today: string) => `từ tháng ${+i.first.slice(5, 7)}${i.first.slice(0, 4) === today.slice(0, 4) ? "" : ` năm ${i.first.slice(0, 4)}`}`;
const BOX = ["#ffd9a0", "#cfe6ff", "#f9cfe0", "#cdeccf"];

export function Cabinet({ view, today, onDay }: { view: AspectView; today: string; onDay: (date: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  // Chủ đề là đồ vật sưu tầm; việc con bấm "thích" là những thẻ tim nhỏ, không chen lẫn đồ vật.
  const topics = view.interests.filter((i) => i.topic);
  const liked = view.interests.filter((i) => !i.topic && !byChild(i.latest));
  const now = topics.filter((i) => i.current), before = topics.filter((i) => !i.current);
  const picked = view.interests.find((i) => i.key === open) ?? now[0] ?? before[0] ?? liked[0];

  const events = (i: Interest): JourneyEvent[] => view.timeline.filter((e) => (i.topic ? e.topic === i.topic : e.text === i.title));
  const item = (i: Interest, small: boolean, n: number) => (
    <button key={i.key} type="button" className={small ? p.boxed : p.thing} style={small ? { background: BOX[n % 4], rotate: `${tilt(i.key, 2)}deg` } : undefined}
      aria-pressed={picked?.key === i.key} data-interest={i.key} onClick={() => setOpen(i.key)}>
      <span aria-hidden="true" className={p.object}><Art name={artOf(i)} size={small ? 34 : 70} /></span>
      <b {...(i.topic ? {} : { "data-user-text": "" })}>{nameOf(i)}</b>
      <small>{since(i, today)}{i.count > 1 ? ` · ${i.count} lần` : ""}</small>
    </button>
  );
  return (
    <div className={p.stack}>
      <div className={p.cabinet} data-scene="cabinet">
        <svg className={p.crown} viewBox="0 0 320 34" preserveAspectRatio="none" aria-hidden="true"><path d="M4 34V22C60 22 100 2 160 2s100 20 156 20v12z" fill="#c98f5a" stroke={INK} strokeWidth="2.500" vectorEffect="non-scaling-stroke" /></svg>
        <section aria-labelledby="dang-thich" className={p.upper}>
          <h3 id="dang-thich">Đang thích</h3>
          <div className={p.things}>{now.length ? now.map((i, n) => item(i, false, n)) : <p className={p.none}>Chưa có ai kể.</p>}</div>
        </section>
        {liked.length > 0 && (
          <section aria-labelledby="viec-thich" className={p.lower}>
            <h3 id="viec-thich">Việc con bấm thích</h3>
            <div className={p.hearts}>
              {liked.slice(0, 6).map((i) => (
                <button key={i.key} type="button" aria-pressed={picked?.key === i.key} data-interest={i.key} onClick={() => setOpen(i.key)}>
                  <Mark aspect="so_thich" size={18} /><span data-user-text="">{i.title}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        <section aria-labelledby="tung-thich" className={p.lower}>
          <h3 id="tung-thich">Từng thích</h3>
          <div className={p.boxes}>{before.length ? before.map((i, n) => item(i, true, n)) : <p className={p.none}>Hộp còn trống.</p>}</div>
        </section>
        <div className={p.feet} aria-hidden="true"><i /><i /></div>
      </div>
      <ToldByChild events={view.timeline} onDay={onDay} />
      {picked && (
        <section className={p.open} aria-labelledby="mon-do">
          <h3 id="mon-do" {...(picked.topic ? {} : { "data-user-text": "" })}>{nameOf(picked)}</h3>
          <MomentList key={picked.key} events={events(picked)} onDay={onDay} />
        </section>
      )}
    </div>
  );
}
