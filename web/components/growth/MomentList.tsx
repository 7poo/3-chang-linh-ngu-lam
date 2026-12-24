"use client";
// Danh sách khoảnh khắc dùng khi "mở" một quyển sách, một cành cây, một món đồ, một buổi. Mỗi dòng ghi rõ ai kể và mở được trang ngày.
import { useState } from "react";
import { MARKER_LABEL, MOOD_LABEL } from "@/lib/growth-catalog";
import { TELLER_LABEL, type JourneyEvent } from "@/lib/growth";
import { fullDay } from "./dates";
import { Face } from "./marks";
import { ReplyChips } from "./ReplyChips";
import p from "./page.module.css";

export const say = (e: JourneyEvent) => e.text || (e.mood ? `Con thấy ${MOOD_LABEL[e.mood].toLowerCase()}.` : "");

export function MomentList({ events, onDay, first = 4, empty }: { events: JourneyEvent[]; onDay: (date: string) => void; first?: number; empty?: string }) {
  const [n, setN] = useState(first);
  if (!events.length) return empty ? <p className={p.none}>{empty}</p> : null;
  return (
    <>
      <ol className={p.moments}>
        {events.slice(0, n).map((e) => (
          <li key={e.id}>
            <button type="button" data-moment={e.refId} data-teller={e.teller} onClick={() => onDay(e.date)}>
              <span className={p.meta}>{e.mood && <Face mood={e.mood} size={22} alt={false} />}{TELLER_LABEL[e.teller]} · {fullDay(e.date)}{e.marker && e.marker !== "thuong" ? ` · ${MARKER_LABEL[e.marker]}` : ""}</span>
              <span data-user-text="">{say(e)}</span>
            </button>
            <ReplyChips event={e} />
          </li>
        ))}
      </ol>
      {events.length > n && <button type="button" className={p.more} onClick={() => setN(n + 8)}>Xem thêm</button>}
    </>
  );
}
