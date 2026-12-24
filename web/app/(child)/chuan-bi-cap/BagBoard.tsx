"use client";
// Cặp cho ngày mai: chiếc cặp ở trên, các món ở dưới. Chạm một món thì vào cặp, chạm lại thì lấy ra. Không gõ chữ.
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { useBag } from "@/lib/bag-client";
import { bagItems, bagStatus, dayName, familyClock, nextDay, packedFor, SUBJECTS, WEEKDAYS, weekdayOf, type BagItem, type SubjectId } from "@/lib/bag";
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
        <button type="button" className="btn primary" disabled={!sel.length} onClick={() => onDone(sel)}>Xong</button>
        <button type="button" className="btn" onClick={() => onDone([])}>Nghỉ học</button>
      </div>
    </>
  );
}

/** `practice` (tập thử) chỉ còn ý nghĩa khi chưa có môn nào để soạn thật. */
export function BagBoard({ practice }: { practice: ReactNode }) {
  const { mode, localReady } = useStore();
  const bag = useBag(mode, localReady);
  const [editDay, setEditDay] = useState<number | null>(null);
  const date = nextDay(familyClock(Date.now()).date);
  const weekday = weekdayOf(date);

  if (!bag.view) {
    return bag.failed
      ? <div className={`card ${css.retry}`}><span className="grow">Chưa xem được cặp.</span><button type="button" className="btn" onClick={() => void bag.reload()}><Icon name="refresh" />Thử lại</button></div>
      : <Loading>Đang mở…</Loading>;
  }
  const view = bag.view;
  const status = bagStatus(view, date);
  const saveNote = bag.saveError && <p className="error" role="alert">Chưa lưu được. Con chạm lại nhé.</p>;

  if (editDay !== null) {
    return (
      <section className={css.board} aria-label="Môn học">
        {saveNote}
        <div className={css.days} role="group" aria-label="Chọn thứ">
          {WEEKDAYS.map((d) => (
            <button key={d} type="button" className={css.day} aria-pressed={d === editDay} aria-label={dayName(d)} onClick={() => setEditDay(d)}>T{d + 1}</button>
          ))}
        </div>
        <h2 className={css.ask}>{dayName(editDay)} học gì?</h2>
        <Picker key={editDay} value={view.days[editDay] ?? []} onDone={(s) => { bag.setDay(editDay, s); setEditDay(null); }} />
      </section>
    );
  }

  const edit = <button type="button" className={`btn ghost ${css.edit}`} onClick={() => setEditDay(weekday || 1)}><Icon name="calendar" />Sửa môn</button>;
  if (status === "off") {
    return (
      <section className={css.board} aria-label="Cặp ngày mai">
        <div className={css.off}><Lac pose="welcome" size={112} /><p>Ngày mai không học.</p></div>
        {edit}
      </section>
    );
  }
  if (status === "unset") {
    return (
      <section className={css.board} aria-label="Cặp ngày mai">
        {saveNote}
        <div className={css.off}>
          <img className={css.invite} src={art("bag")} alt="" aria-hidden="true" />
          <h2 className={css.ask}>Mai con học gì?</h2>
          <button type="button" className={`btn primary ${css.choose}`} onClick={() => setEditDay(weekday)}>Chọn môn</button>
        </div>
        {practice}
      </section>
    );
  }

  const items = bagItems(view.days[weekday]);
  const packed = packedFor(view, date).filter((id) => items.some((i) => i.id === id));
  const full = status === "done";
  const toggle = (id: string) => bag.setPacked(date, packed.includes(id) ? packed.filter((x) => x !== id) : [...packed, id]);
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
                <button type="button" className={`${css.item} ${inBag ? css.itemIn : ""}`} aria-pressed={inBag} aria-label={name} onClick={() => toggle(i.id)}>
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
  return (
    <section className={css.board} aria-label="Cặp ngày mai">
      {saveNote}
      <div className={`${css.satchel} ${full ? css.satchelFull : ""}`} data-testid="bag" aria-hidden="true">
        <span className={css.handle} />
        <div className={css.pocket}>
          {items.filter((i) => packed.includes(i.id)).map((i) => <img key={i.id} data-item={i.id} src={art(i.art)} alt="" />)}
        </div>
      </div>
      <p className={css.done} role="status">{full ? "Cặp ngày mai đủ đồ rồi." : ""}</p>
      {group("sach", "Sách vở")}
      {group("khac")}
      {edit}
    </section>
  );
}

/** "Cho ngày mai · Thứ 6": ngày đang soạn. */
export const bagDayLabel = () => dayName(weekdayOf(nextDay(familyClock(Date.now()).date)));
