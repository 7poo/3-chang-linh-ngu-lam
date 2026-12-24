"use client";
// Tâm tư = bầu trời (docs/29 mục 6): mỗi điều con kể là một đám mây, to nhỏ theo độ dài câu. Không đường nối, không đồ thị cảm xúc.
import { useState } from "react";
import { MOOD_LABEL, REFLECT_QUESTIONS } from "@/lib/growth-catalog";
import { reflections, type AspectView } from "@/lib/growth";
import { dayMonth } from "./dates";
import { cloudSpot, tilt } from "./layout";
import { Face, INK } from "./marks";
import { MomentList, say } from "./MomentList";
import { ReplyChips } from "./ReplyChips";
import p from "./page.module.css";

const AT_FIRST = 7;

export function Sky({ view, onDay }: { view: AspectView; onDay: (date: string) => void }) {
  const [n, setN] = useState(AT_FIRST);
  const told = view.timeline.filter((e) => e.teller === "con" && e.kind !== "reflection");
  const seen = view.timeline.filter((e) => e.teller === "ba_me");
  const back = reflections(view.timeline)[0];
  return (
    <div className={p.stack}>
      <div className={p.sky} data-scene="sky">
        <svg className={p.sun} viewBox="0 0 60 60" aria-hidden="true"><g stroke={INK} strokeWidth="2.5" strokeLinecap="round"><circle cx="30" cy="30" r="13" fill="#ffd257" /><path d="M30 5v6M30 49v6M5 30h6M49 30h6M12 12l4 4M44 44l4 4M48 12l-4 4M16 44l-4 4" /></g></svg>
        {told.length === 0 && <p className={p.skyEmpty}>Trời đang trong. Khi con kể, mây sẽ hiện ở đây.</p>}
        <ol className={p.clouds} aria-label="Điều con đã kể, mới nhất trước">
          {told.slice(0, n).map((e, i) => {
            const s = cloudSpot(say(e), i, e.id);
            return (
              <li key={e.id} style={{ width: `${s.width}%`, alignSelf: s.side === "left" ? "flex-start" : "flex-end", [s.side === "left" ? "marginLeft" : "marginRight"]: `${s.shift}%` }}>
                <button type="button" className={p.cloud} data-cloud={e.refId} onClick={() => onDay(e.date)}>
                  <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M26 92C6 92 2 72 14 62C2 46 16 28 36 34C38 12 74 2 94 18C110 2 148 4 156 26C180 18 200 38 188 54C202 70 192 92 170 92Z" fill="#fff" stroke={INK} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span className={p.cloudBody}>
                    <span className={p.meta}>{e.mood && <Face mood={e.mood} size={30} alt={false} />}{dayMonth(e.date)}{e.mood ? ` · ${MOOD_LABEL[e.mood]}` : ""}</span>
                    <span data-user-text="">{say(e)}</span>
                  </span>
                </button>
                <ReplyChips event={e} />
              </li>
            );
          })}
        </ol>
        {told.length > n && <button type="button" className={p.pill} onClick={() => setN(n + 8)}>Xem thêm mây</button>}
        <svg className={p.hills} viewBox="0 0 320 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60V34q60-34 120-6t130-8 70 10v30z" fill="#3f6f5c" /><path d="M0 60V48q80-22 160 0t160-8v20z" fill="#2d5446" />
          <g fill="#ffe58a"><circle cx="40" cy="44" r="1.800" /><circle cx="210" cy="36" r="1.800" /><circle cx="270" cy="46" r="1.800" /></g>
        </svg>
      </div>

      <section className={p.lanterns} aria-labelledby="den-long" data-lanterns="">
        <h3 id="den-long">Nhìn lại cùng con{back ? ` · ${`tháng ${+back.month.slice(5)}`}` : ""}</h3>
        <ul>
          {REFLECT_QUESTIONS.map((q, i) => (
            <li key={q.key} style={{ rotate: `${tilt(q.key, 2)}deg` }}>
              <svg className={p.lantern} viewBox="0 0 60 56" aria-hidden="true">
                <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
                  <path d="M30 0v8" /><path d="M20 8h20v6H20z" fill="#ffc53d" /><ellipse cx="30" cy="30" rx="22" ry="17" fill={["#ff8f80", "#ffd257", "#8fd9c2"][i]} /><path d="M30 13c-10 8-10 26 0 34 10-8 10-26 0-34M20 46h20v5H20zM26 51v5M34 51v5" fill="none" />
                </g>
              </svg>
              <b>{q.label}</b>
              <span data-user-text={back?.answers[q.key] ? "" : undefined}>{back?.answers[q.key] || "Con chưa kể, không sao cả."}</span>
            </li>
          ))}
        </ul>
        {back && <ReplyChips event={back.event} />}
      </section>

      {seen.length > 0 && <section aria-labelledby="ba-me-thay"><h3 id="ba-me-thay">Ba mẹ thấy</h3><MomentList events={seen} onDay={onDay} first={3} /></section>}
    </div>
  );
}
