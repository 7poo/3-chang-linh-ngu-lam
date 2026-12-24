"use client";
// Sức khỏe = vòng cung một ngày (docs/29 mục 6): mặt trời mọc bên trái, lên đỉnh, xuống mặt trăng bên phải; hoạt động đặt theo buổi.
import { useState } from "react";
import { topicOf } from "@/lib/growth-catalog";
import type { AspectView, JourneyEvent } from "@/lib/growth";
import { arcPoint, daySlot, SLOT_T, SLOTS, type DaySlot } from "./layout";
import { Art, INK } from "./marks";
import { MomentList } from "./MomentList";
import { byChild, ToldByChild } from "./ToldByChild";
import p from "./page.module.css";

const NAME: Record<DaySlot, string> = { sang: "Sáng", trua: "Trưa", chieu: "Chiều", toi: "Tối", trong_ngay: "Trong ngày" };
const HEAD: Record<DaySlot, string> = { sang: "Buổi sáng", trua: "Buổi trưa", chieu: "Buổi chiều", toi: "Buổi tối và giấc ngủ", trong_ngay: "Trong ngày" };

export function DayArc({ view, onDay }: { view: AspectView; onDay: (date: string) => void }) {
  const slots = ([...SLOTS, "trong_ngay"] as DaySlot[]).map((id) => ({ id, events: view.timeline.filter((e: JourneyEvent) => !byChild(e) && daySlot(e) === id) }));
  const [open, setOpen] = useState<DaySlot | null>(null);
  const picked = slots.find((s) => s.id === open) ?? slots.find((s) => s.events.some((e) => e.teller !== "app")) ?? slots.find((s) => s.events.length) ?? slots[0];
  return (
    <div className={p.stack}>
      <div className={p.arc} data-scene="arc">
        <svg viewBox="0 0 360 236" aria-hidden="true">
          <path d="M34 190a146 146 0 0 1 146-146v146z" fill="#fdebae" /><path d="M180 44a146 146 0 0 1 146 146H180z" fill="#3f4f86" />
          <path d="M34 190a146 146 0 0 1 292 0" fill="none" stroke={INK} strokeWidth="2.500" strokeDasharray="2 8" strokeLinecap="round" />
          <g stroke={INK} strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 190a22 22 0 0 1 44 0z" fill="#ffb03a" /><path d="M10 172l-6-5M22 160l-4-8M38 158v-9M54 162l5-7" fill="none" />
            <circle cx="180" cy="22" r="13" fill="#ffd257" /><path d="M180 1v4M157 22h5M198 22h5M164 6l4 4M196 6l-4 4" fill="none" />
            <path d="M326 156a24 24 0 1 0 24 30c-16 4-30-12-24-30z" fill="#fff2bd" />
            {[[238, 96], [276, 140], [226, 150]].map(([x, y]) => <path key={x} d={`M${x} ${y - 5}l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z`} fill="#fff2bd" strokeWidth="1.200" />)}
            {/* giường ngủ dưới trăng, quả bóng giữa ngày */}
            <path d="M262 214v-22M262 206h62v8M324 214v-12a8 8 0 0 0-8-8h-34v12" fill="#c5aef0" /><circle cx="272" cy="198" r="6" fill="#fde3c0" />
            <circle cx="112" cy="204" r="11" fill="#fff" /><path d="M112 193v22M101 204h22" fill="none" />
            <path d="M0 216h360" />
          </g>
        </svg>
        {slots.map((s) => {
          const q = s.id === "trong_ngay" ? { x: 180, y: 158 } : arcPoint(SLOT_T[s.id]);
          const latest = s.events[0];
          const kinds = [...new Set(s.events.map((e) => topicOf("suc_khoe", e.topic)?.art).filter(Boolean))] as string[];
          return (
            <button key={s.id} type="button" className={p.slot} style={{ left: `${(q.x / 360) * 100}%`, top: `${(q.y / 236) * 100}%` }} aria-pressed={picked.id === s.id} data-slot={s.id}
              onClick={() => setOpen(s.id)} aria-label={`${NAME[s.id]}. ${latest ? "Có chuyện" : "Chưa có ai kể"}`}>
              <span aria-hidden="true" className={p.slotArt}>{kinds.length ? kinds.slice(0, 2).map((k) => <Art key={k} name={k} size={kinds.length > 1 ? 24 : 32} />) : latest ? <Art name="ball" size={30} /> : <i />}</span>
              <b>{NAME[s.id]}</b>
            </button>
          );
        })}
      </div>
      <section className={p.open} aria-labelledby="buoi-mo">
        <h3 id="buoi-mo">{HEAD[picked.id]}</h3>
        <MomentList key={picked.id} events={[...picked.events.filter((e) => e.teller !== "app"), ...picked.events.filter((e) => e.teller === "app")]} onDay={onDay} empty={picked.id === "trong_ngay" ? "Chưa có ai kể." : "Chưa có ai kể về buổi này."} />
      </section>
      <ToldByChild events={view.timeline} onDay={onDay} />
    </div>
  );
}
