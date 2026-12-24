"use client";
// Học tập = kệ sách (docs/29 mục 6). Mọi gáy sách dày và cao bằng nhau (không ngầm xếp hạng); chạm thì sách mở ra.
import { SUBJECTS } from "@/lib/growth-catalog";
import type { AspectView, JourneyEvent } from "@/lib/growth";
import { Art, INK } from "./marks";
import { MomentList } from "./MomentList";
import { byChild, ToldByChild } from "./ToldByChild";
import p from "./page.module.css";

const SPINES: Record<string, [string, string]> = {
  toan: ["#8fc3f2", "bands"], tieng_viet: ["#ffb3a7", "dots"], tieng_anh: ["#c5aef0", "stripes"], khoa_hoc: ["#8fd9c2", "rings"], lich_su_dia_li: ["#f6cf8a", "zigzag"],
  tin_hoc: ["#b9c9d6", "grid"], nghe_thuat: ["#f7a1c0", "waves"], the_chat: ["#bfe08a", "band"], mon_khac: ["#f2dfb5", "plain"],
};
/** Sách đang mở mặc định: môn có chuyện mới nhất do người kể, rồi tới môn có chuyện mới nhất. */
export const defaultSubject = (events: JourneyEvent[]) => (events.find((e) => e.teller !== "app" && e.topic) ?? events.find((e) => e.topic))?.topic ?? "toan";

export function BookShelf({ view, open, onOpen, onDay, onMath }: { view: AspectView; open: string; onOpen: (subject: string) => void; onDay: (date: string) => void; onMath: (() => void) | null }) {
  const by = new Map(view.topics.map((t) => [t.topic ?? "mon_khac", t.events.filter((e) => !byChild(e))] as const).filter(([, list]) => list.length));
  const subject = SUBJECTS.find((s) => s.id === open) ?? SUBJECTS[0];
  const list = by.get(subject.id) ?? [];
  // Chuyện người kể lên trước bài app ghi, trong mỗi nhóm vẫn mới nhất trước.
  const ordered = [...list.filter((e) => e.teller !== "app"), ...list.filter((e) => e.teller === "app")];
  return (
    <div className={p.stack}>
      <div className={p.case} data-scene="shelf" role="group" aria-label="Kệ sách các môn">
        {[SUBJECTS.slice(0, 5), SUBJECTS.slice(5)].map((row, r) => (
          <div key={r} className={p.shelf}>
            {row.map((s) => (
              <button key={s.id} type="button" className={`${p.spine} ${p[SPINES[s.id][1]]}`} style={{ backgroundColor: SPINES[s.id][0] }} aria-pressed={s.id === subject.id}
                data-subject={s.id} data-has={by.has(s.id) || undefined} aria-label={`${s.label}. ${by.has(s.id) ? "Có chuyện" : "Chưa có ai kể"}`} onClick={() => onOpen(s.id)}>
                {by.has(s.id) && <i className={p.ribbon} aria-hidden="true" />}
                <span className={p.spineName}>{s.label}</span>
              </button>
            ))}
            {r === 1 && (
              <svg className={p.pot} viewBox="0 0 60 90" aria-hidden="true">
                <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
                  <path d="M30 56C30 40 16 40 12 26c14-2 22 10 18 30zM30 56c0-22 8-32 20-36 3 16-6 30-20 36z" fill="#8fd3a0" /><path d="M12 56h36l-6 32H18z" fill="#ff9d6c" />
                </g>
              </svg>
            )}
          </div>
        ))}
      </div>
      <section className={p.book} aria-labelledby="sach-mo" data-book={subject.id}>
        <header>
          <Art name={subject.art} size={44} />
          <h3 id="sach-mo">{subject.label}</h3>
        </header>
        <MomentList key={subject.id} events={ordered} onDay={onDay} empty="Chưa có ai kể về môn này. Con học được gì hay ở lớp?" />
        {subject.id === "toan" && onMath && <button type="button" className="btn primary" onClick={onMath}>Xem cách con làm bài</button>}
      </section>
      <ToldByChild events={view.timeline} onDay={onDay} />
    </div>
  );
}
