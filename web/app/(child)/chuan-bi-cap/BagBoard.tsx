"use client";
// Cặp cho ngày mai: chiếc cặp ở trên, các món ở dưới. Chạm một món thì vào cặp, chạm lại thì lấy ra. Không gõ chữ.
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { KidHeader } from "@/components/child/KidHeader";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { useBag } from "@/lib/bag-client";
import { bagItems, bagStatus, dayName, familyClock, nextDay, packedFor, SUBJECTS, WEEKDAYS, weekdayOf, type BagItem, type SubjectId } from "@/lib/bag";
import { flyImageToTarget, prefersReducedMotion } from "@/lib/motion";
import { useStore } from "@/lib/store";
import css from "./cap.module.css";

const art = (name: string) => `/illustrations/${name}.svg`;

function Picker({ value, onDone }: { value: SubjectId[]; onDone: (s: SubjectId[]) => void }) {
  const [sel, setSel] = useState<SubjectId[]>(value);
  return (
    <>
      <ul className={css.subjects}>
        {SUBJECTS.map((s) => {
          const on = sel.includes(s.id);
          return (
            <li key={s.id}>
              <button type="button" className={`${css.subject} ${on ? css.subjectOn : ""}`} aria-pressed={on} onClick={() => setSel(on ? sel.filter((x) => x !== s.id) : [...sel, s.id])}>
                <img src={art(s.art)} alt="" aria-hidden="true" />
                <span>{s.label}</span>
                {on && <Icon name="check" size={18} strokeWidth={3} />}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={css.pickActions}>
        {sel.length > 0 && <button type="button" className={`btn primary ${css.main}`} onClick={() => onDone(sel)}>Xong</button>}
        <button type="button" className={`btn ${css.minor}`} onClick={() => onDone([])}>Nghỉ học</button>
      </div>
    </>
  );
}

/** Trang Soạn cặp: đầu trang và phần cặp. Câu trên màn đổi theo trạng thái để Lạc đọc đúng. `after` (việc ba mẹ giao) ẩn lúc đang hỏi môn: mỗi màn một câu hỏi. */
export function BagBoard({ after }: { after?: ReactNode }) {
  const { mode, localReady } = useStore();
  const bag = useBag(mode, localReady);
  const [editDay, setEditDay] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const pocketRef = useRef<HTMLDivElement>(null);
  const [squishTick, setSquishTick] = useState(0);
  const squishDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const squishResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const wasFullRef = useRef<boolean | null>(null);
  // Bé bấm làm đổi nội dung thì tiêu điểm tới câu mới (không làm vậy lúc mới mở trang).
  useEffect(() => { if (moved.current && heading.current) { moved.current = false; heading.current.focus(); } });
  const date = nextDay(familyClock(Date.now()).date);
  const weekday = weekdayOf(date);
  const isFull = bag.view ? bagStatus(bag.view, date) === "done" : null;
  useEffect(() => {
    if (isFull === null) return;
    if (wasFullRef.current === false && isFull) {
      setBurstKey((k) => k + 1);
    }
    wasFullRef.current = isFull;
  }, [isFull]);
  useEffect(() => () => {
    if (squishDelayRef.current) clearTimeout(squishDelayRef.current);
    if (squishResetRef.current) clearTimeout(squishResetRef.current);
  }, []);
  const page = (say: string, body: ReactNode, asking = false) => (
    <>
      <KidHeader title="Soạn cặp" back="/" say={say} />
      {body}
      {!asking && after}
    </>
  );
  const title = (text: string, ref?: Ref<HTMLHeadingElement>) => <h2 ref={ref} tabIndex={-1} className={css.ask}>{text}</h2>;

  if (!bag.view) {
    return page("", bag.failed
      ? <div className={`card ${css.retry}`}><span className="grow">Chưa xem được cặp.</span><button type="button" className="btn" onClick={() => void bag.reload()}><Icon name="refresh" />Thử lại</button></div>
      : <Loading>Đang mở…</Loading>);
  }
  const view = bag.view;
  const status = bagStatus(view, date);
  const saveNote = bag.saveError && <p className="error" role="alert">Chưa lưu được. Con chạm lại nhé.</p>;
  const choose = (day: number, subjects: SubjectId[]) => { moved.current = true; bag.setDay(day, subjects); setEditDay(null); };
  const openDay = (day: number) => { moved.current = true; setEditDay(day); };

  if (editDay !== null) {
    return page(`${dayName(editDay)} học gì?`, (
      <section className={css.board} aria-label="Môn học">
        {saveNote}
        <div className={css.days} role="group" aria-label="Chọn thứ">
          {WEEKDAYS.map((d) => (
            <button key={d} type="button" className={css.day} aria-pressed={d === editDay} aria-label={dayName(d)} onClick={() => setEditDay(d)}>T{d + 1}</button>
          ))}
        </div>
        {title(`${dayName(editDay)} học gì?`, heading)}
        <Picker key={editDay} value={view.days[editDay] ?? []} onDone={(s) => choose(editDay, s)} />
      </section>
    ), true);
  }

  const edit = <button type="button" className={`btn ghost ${css.edit}`} onClick={() => openDay(weekday || 1)}><Icon name="calendar" />Sửa môn</button>;
  const home = <Link href="/" className={`btn primary block ${css.main}`}>Về Nhà</Link>;
  if (status === "off") {
    return page("Ngày mai không học.", (
      <section className={css.board} aria-label="Cặp ngày mai">
        {saveNote}
        <div className={css.off}><Lac pose="welcome" size={112} />{title("Ngày mai không học.", heading)}</div>
        {home}
        {edit}
      </section>
    ));
  }
  if (status === "unset") {
    return page("Mai con học gì?", (
      <section className={css.board} aria-label="Cặp ngày mai">
        {saveNote}
        {title("Mai con học gì?", heading)}
        <Picker value={[]} onDone={(s) => choose(weekday, s)} />
      </section>
    ), true);
  }
  const items = bagItems(view.days[weekday]);
  const packed = packedFor(view, date).filter((id) => items.some((i) => i.id === id));
  const full = status === "done";
  const toggle = (item: BagItem, fromEl?: HTMLElement | null) => {
    const alreadyIn = packed.includes(item.id);
    bag.setPacked(date, alreadyIn ? packed.filter((x) => x !== item.id) : [...packed, item.id]);
    if (!alreadyIn && !prefersReducedMotion()) {
      flyImageToTarget(fromEl ?? null, pocketRef.current, art(item.art), { duration: 260, size: 56 });
      if (squishDelayRef.current) clearTimeout(squishDelayRef.current);
      if (squishResetRef.current) clearTimeout(squishResetRef.current);
      squishDelayRef.current = setTimeout(() => {
        setSquishTick((t) => (t % 2) + 1);
        squishResetRef.current = setTimeout(() => setSquishTick(0), 280);
      }, 170);
    }
  };
  const group = (key: BagItem["group"], title?: string) => {
    const list = items.filter((i) => i.group === key);
    return list.length > 0 && (
      <>
        {title && <h2 className={css.group}>{title}</h2>}
        <ul className={css.items}>
          {list.map((i) => {
            const inBag = packed.includes(i.id);
            const name = key === "sach" ? `Sách vở ${i.label}` : i.label;
            return (
              <li key={i.id}>
                <button type="button" className={`${css.item} ${inBag ? css.itemIn : ""}`} aria-pressed={inBag} aria-label={name} onClick={(e) => toggle(i, e.currentTarget)}>
                  <img src={art(i.art)} alt="" aria-hidden="true" />
                  <span>{i.label}</span>
                  {inBag && <span className={css.tick} aria-hidden="true"><Icon name="check" size={16} strokeWidth={3} /></span>}
                </button>
              </li>
            );
          })}
        </ul>
      </>
    );
  };
  const squishClass = squishTick === 1 ? css.satchelSquishA : squishTick === 2 ? css.satchelSquishB : "";
  const when = `Cho ngày mai, ${dayName(weekday)}`;
  const say = full ? "Cặp ngày mai đủ đồ rồi." : `${when}. Con chạm món để bỏ vào cặp: ${items.filter((i) => !packed.includes(i.id)).map((i) => (i.group === "sach" ? `sách vở ${i.label}` : i.label)).join(", ")}.`;
  return page(say, (
    <section className={css.board} aria-label="Cặp ngày mai">
      {saveNote}
      {title(when, heading)}
      <div className={`${css.satchel} ${full ? css.satchelFull : ""} ${squishClass}`} data-testid="bag" aria-hidden="true">
        {full && burstKey > 0 && (
          <svg key={burstKey} className={css.burst} viewBox="0 0 160 80" aria-hidden="true">
            <path className={`${css.star} ${css.star1}`} d="M36 44l3.5 7 7.7 1.1-5.6 5.4 1.3 7.7L36 61.6l-6.9 3.6 1.3-7.7-5.6-5.4 7.7-1.1z" fill="#ffc53d" stroke="#8a5a12" strokeWidth="2" strokeLinejoin="round" />
            <path className={`${css.star} ${css.star2}`} d="M80 28l4.2 8.5 9.3 1.4-6.7 6.5 1.6 9.3L80 49.3l-8.4 4.4 1.6-9.3-6.7-6.5 9.3-1.4z" fill="#ff8748" stroke="#8a5a12" strokeWidth="2" strokeLinejoin="round" />
            <path className={`${css.star} ${css.star3}`} d="M124 44l3.5 7 7.7 1.1-5.6 5.4 1.3 7.7-6.9-3.6-6.9 3.6 1.3-7.7-5.6-5.4 7.7-1.1z" fill="#4fb0e8" stroke="#253653" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        )}
        <span className={css.handle} />
        <div ref={pocketRef} className={css.pocket}>
          {items.filter((i) => packed.includes(i.id)).map((i) => <img key={i.id} data-item={i.id} src={art(i.art)} alt="" />)}
        </div>
      </div>
      <p className={css.done} role="status">{full ? "Cặp ngày mai đủ đồ rồi." : ""}</p>
      {full && home}
      {group("sach", "Sách vở")}
      {group("khac")}
      {edit}
    </section>
  ));
}
