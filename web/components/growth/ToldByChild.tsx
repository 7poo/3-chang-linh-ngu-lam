"use client";
// Chuyện con tự kể chưa gắn chủ đề: bày riêng ở trang mảng để không lẫn vào "Môn khác", "Việc khác" hay thẻ việc con thích.
import type { JourneyEvent } from "@/lib/growth";
import { MomentList } from "./MomentList";
import p from "./page.module.css";

export const byChild = (e: JourneyEvent) => e.teller === "con" && e.kind === "moment" && !e.topic;

export function ToldByChild({ events, onDay }: { events: JourneyEvent[]; onDay: (date: string) => void }) {
  const told = events.filter(byChild);
  if (!told.length) return null;
  return (
    <section className={p.open} aria-label="Con kể" data-told-by-child="">
      <h3>Con kể</h3>
      <MomentList events={told} onDay={onDay} first={3} />
    </section>
  );
}
