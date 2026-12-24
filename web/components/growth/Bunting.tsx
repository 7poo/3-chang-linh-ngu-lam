"use client";
// Bạn bè và gia đình = dây cờ và chuyện kể (docs/29 mục 6): cờ tam giác chạy ngang, bên dưới là chuyện như trò chuyện hai bên, có cả giận và làm lành.
import { useState } from "react";
import { MARKER_LABEL, topicOf } from "@/lib/growth-catalog";
import { TELLER_LABEL, type AspectView } from "@/lib/growth";
import { fullDay } from "./dates";
import { Art, Face, INK } from "./marks";
import { say } from "./MomentList";
import { ReplyChips } from "./ReplyChips";
import p from "./page.module.css";

const FLAGS = ["#ff8f80", "#ffd257", "#8fd9c2", "#8fc3f2", "#f7a1c0", "#c5aef0", "#ffb066"];
const AT_FIRST = 8;

function Garland({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 320 62" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M-4 8Q160 52 324 6" fill="none" stroke={INK} strokeWidth="2.500" />
      {FLAGS.map((c, i) => {
        const t = (i + 0.6) / 7.2, u = 1 - t;
        const x = u * u * -4 + 2 * u * t * 160 + t * t * 324, y = u * u * 8 + 2 * u * t * 52 + t * t * 6;
        return <path key={c} d={`M${x - 15} ${y - 1}L${x + 15} ${y + 1}L${x} ${y + 30}Z`} fill={c} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />;
      })}
    </svg>
  );
}

export function Bunting({ view, onDay }: { view: AspectView; onDay: (date: string) => void }) {
  const [n, setN] = useState(AT_FIRST);
  return (
    <div className={p.stack}>
      <div className={p.yard} data-scene="bunting">
        <div className={p.garlands}><Garland /></div>
        {view.timeline.length === 0 && <p className={p.none}>Dây cờ đang chờ chuyện đầu tiên.</p>}
        <ol className={p.chat} aria-label="Chuyện bạn bè và gia đình, mới nhất trước">
          {view.timeline.slice(0, n).map((e) => {
            const topic = topicOf("quan_he", e.topic);
            return (
              <li key={e.id} data-side={e.teller}>
                {e.teller !== "app" && <span className={p.speaker} aria-hidden="true">{e.teller === "con" ? (e.mood ? <Face mood={e.mood} size={36} alt={false} /> : <img src="/lac/avatar.webp" alt="" width={36} height={36} />) : <Art name="family" size={32} />}</span>}
                <button type="button" data-moment={e.refId} onClick={() => onDay(e.date)}>
                  <span className={p.meta}>{TELLER_LABEL[e.teller]} · {fullDay(e.date)}{topic ? ` · ${topic.label}` : ""}{e.marker && e.marker !== "thuong" ? ` · ${MARKER_LABEL[e.marker]}` : ""}</span>
                  <span data-user-text="">{say(e)}</span>
                </button>
                <ReplyChips event={e} />
              </li>
            );
          })}
        </ol>
        {view.timeline.length > n && <button type="button" className={p.pill} onClick={() => setN(n + 8)}>Kể thêm chuyện cũ</button>}
        {view.timeline.length > 2 && <div className={p.garlands}><Garland flip /></div>}
      </div>
    </div>
  );
}
