"use client";
// Thư (docs/34 mục 5): một mặt bàn viết thư. Thư ba mẹ viết là phong bì, lời đáp là bưu thiếp; chạm để mở.
// Mở trang là hết mới; không cho ba mẹ biết con đã đọc. Dưới bàn là chuyện con đã kể.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ConfirmButton } from "@/app/phu-huynh/_components/ConfirmButton";
import { KidHeader } from "@/components/child/KidHeader";
import { Table } from "@/components/child/Table";
import { Lac } from "@/components/Lac";
import { friendly } from "@/lib/api";
import { MOOD_LABEL, REPLY_LABEL } from "@/lib/growth-catalog";
import type { MineEntry } from "@/lib/growth";
import { useStore } from "@/lib/store";
import { dayMonth } from "../dates";
import { Face, Mark } from "../marks";
import { useJournalPage } from "./ChildPage";
import { byNewest, mineOf, nameOfAspect, ownWords } from "./words";
import m from "./mail.module.css";

export function Mail() {
  const open = useJournalPage();
  return open ? <Desk /> : null;
}

const head = (e: MineEntry) => `${e.author === "parent" ? "Ba mẹ viết" : "Ba mẹ đáp"} · ${dayMonth(e.happenedOn)}`;

function Desk() {
  const { childJournal, journal } = useStore();
  const { entries, loaded, failed, reload } = childJournal;
  const [fetched, setFetched] = useState(false);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const [all, setAll] = useState(false);
  const [reading, setReading] = useState<string | null>(null);
  const marked = useRef(false);
  useEffect(() => {
    let alive = true;
    void reload().then(() => { if (alive) setFetched(true); });
    return () => { alive = false; };
  }, [reload]);
  // Giữ dấu "Mới" trên máy rồi mới báo đã mở, một lần, sau khi thư đã hiện ra. Lỗi thì máy chủ vẫn coi là chưa mở.
  useEffect(() => {
    const unread = entries.filter((e) => e.unread).map((e) => e.id);
    if (unread.some((id) => !fresh.has(id))) { setFresh(new Set([...fresh, ...unread])); return; }
    if (!fetched || !loaded || failed || marked.current || unread.length === 0) return;
    marked.current = true;
    journal.markSeen().catch(() => { /* lần mở sau thử lại */ });
  }, [entries, fetched, loaded, failed, fresh, journal]);

  const isNew = (e: MineEntry) => e.unread || fresh.has(e.id);
  const letters = entries.filter((e) => e.author === "parent" || e.reply).sort((a, b) => Number(isNew(b)) - Number(isNew(a)) || byNewest(a, b));
  const shown = all ? letters : letters.slice(0, 4);
  const picked = letters.find((e) => e.id === reading);
  const say = failed ? "Mình chưa lấy được thư."
    : !loaded ? "Mình đang xem hộp thư."
      : letters.length === 0 ? "Hộp thư đang chờ lá đầu tiên."
        : shown.some(isNew) ? "Có thư mới này." : "Con muốn mở thư nào?";

  return (
    <>
      <Table tall className={m.first}
        head={<KidHeader title="Thư" back="/tien-bo" backLabel="Về căn phòng" say={say} />}
        sceneLabel="Thư trên bàn"
        scene={
          <div className={m.desk}>
            {failed && <button type="button" className="btn" onClick={() => void reload()}>Thử lại</button>}
            <ul className={m.letters} data-parent-mail="">
              {shown.map((e) => {
                const card = e.author === "child";
                return (
                  <li key={e.id} data-mail={e.id} data-new={isNew(e) || undefined}>
                    <button type="button" aria-haspopup="dialog" aria-label={`${isNew(e) ? "Mới. " : ""}${head(e)}`} onClick={() => setReading(e.id)}>
                      {card ? <Postcard /> : <Envelope />}
                      <span>{isNew(e) && <b>Mới</b>}{dayMonth(e.happenedOn)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {!all && letters.length > shown.length && <button type="button" className="btn" onClick={() => setAll(true)}>Thư cũ hơn</button>}
            {loaded && !failed && letters.length === 0 && <EmptyBox />}
            <Inkwell />
          </div>
        }
        say={say}
        dock={<Link href="/tien-bo/ke" className={`btn primary block ${m.go}`}>Viết cho ba mẹ</Link>}
      >
        <Link href="/tien-bo/nhin-lai" className={m.lantern}><SmallLantern />Nhìn lại</Link>
      </Table>
      <Told />
      {picked && <Letter e={picked} onClose={() => setReading(null)} />}
    </>
  );
}

function Letter({ e, onClose }: { e: MineEntry; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!, from = document.activeElement as HTMLElement | null;
    d.showModal();
    return () => { if (d.open) d.close(); if (from?.isConnected) from.focus(); };
  }, []);
  return (
    <dialog ref={ref} className={m.open} aria-label={head(e)} onClose={(e) => { if (!e.currentTarget.open) onClose(); }} onClick={(x) => { if (x.target === x.currentTarget) onClose(); }} data-letter={e.id}>
      <div className={e.author === "child" ? m.card : m.sheet}>
        <p className={m.top}>{head(e)}<span className={m.stampBox} aria-hidden="true"><Mark aspect="so_thich" size={24} /></span></p>
        {e.author === "parent" ? <p className={m.words} data-user-text="">{e.text}</p> : (
          <>
            <p className={m.reply} data-reply={e.reply!} data-user-text="">{REPLY_LABEL[e.reply!]}</p>
            <blockquote data-user-text="">{ownWords(e)}</blockquote>
          </>
        )}
        {e.author === "parent" && <Link href={`/tien-bo?dat=thu:${e.id}`} className="btn primary block">Ghim lên tường</Link>}
        <button type="button" className="btn" onClick={onClose}>Đóng</button>
      </div>
    </dialog>
  );
}

/** Chuyện tớ đã kể: nhóm theo tháng, xóa được, thấy lời đáp. */
function Told() {
  const { childJournal, journal } = useStore();
  const [all, setAll] = useState(false);
  const [error, setError] = useState("");
  const mine = mineOf(childJournal.entries);
  const shown = all ? mine : mine.slice(0, 2);
  const months = new Map<string, MineEntry[]>();
  for (const e of shown) months.set(e.happenedOn.slice(0, 7), [...(months.get(e.happenedOn.slice(0, 7)) ?? []), e]);
  // Chưa kể gì thì không bày mục trống.
  if (mine.length === 0) return null;
  return (
    <section className={m.told} aria-labelledby="da-ke">
      <h2 id="da-ke">Chuyện tớ đã kể</h2>
      {[...months].map(([month, list]) => (
        <div key={month}>
          <h3>Tháng {+month.slice(5)}</h3>
          <ul>
            {list.map((e) => (
              <li key={e.id} data-mine={e.id}>
                {e.mood ? <Face mood={e.mood} size={40} alt={false} /> : <Mark aspect={e.aspect} size={32} />}
                <div>
                  <b>{dayMonth(e.happenedOn)}<span className="sr-only">, {e.kind === "reflection" ? "Nhìn lại" : e.kind === "mood" ? MOOD_LABEL[e.mood!] : nameOfAspect(e.aspect)}</span></b>
                  <p data-user-text="">{ownWords(e)}</p>
                  {e.reply && <p className={m.stamp} data-reply={e.reply} data-user-text=""><Mark aspect="so_thich" size={18} />{REPLY_LABEL[e.reply]}</p>}
                </div>
                <ConfirmButton label="Xóa" confirmLabel="Xóa đi" question="Xóa điều này? Ba mẹ cũng sẽ không thấy nữa." onConfirm={async () => {
                  try { await journal.deleteMoment(e.id); setError(""); } catch (x) { setError(friendly(x)); }
                }} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!all && mine.length > shown.length && <button type="button" className={`btn ${m.more}`} onClick={() => setAll(true)}>Xem thêm</button>}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}

const Envelope = () => (
  <svg viewBox="0 0 120 84" aria-hidden="true">
    <g stroke="#253653" strokeWidth="3" strokeLinejoin="round">
      <path d="M4 8h112v72H4z" fill="#fff0c4" /><path d="M4 80l42-38M116 80L74 42" fill="none" />
      <path className={m.flap} d="M4 8l56 44 56-44z" fill="#ffe29a" />
      <circle className={m.heartGlow} cx="60" cy="48" r="14" fill="#ffd257" stroke="none" />
      <path className={m.heart} d="M60 58c-12-7-12-18-6-19 3-1 5 1 6 3 1-2 3-4 6-3 6 1 6 12-6 19z" fill="#e8392b" />
    </g>
  </svg>
);
const Postcard = () => (
  <svg viewBox="0 0 120 84" aria-hidden="true">
    <g stroke="#253653" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M4 8h112v72H4z" fill="#fffdf5" /><path d="M10 14h50v60H10z" fill="#bfe6f7" />
      <path d="M10 56q16-16 30-2 10-8 20 0v20H10z" fill="#7fc474" /><circle cx="44" cy="30" r="8" fill="#ffd257" />
      <rect className={m.heartGlow} x="84" y="12" width="28" height="32" rx="4" fill="#ffd257" stroke="none" />
      <path d="M88 16h20v24H88z" fill="#ff9d8f" /><path d="M70 52h38M70 64h30" fill="none" />
    </g>
  </svg>
);
const Inkwell = () => (
  <svg className={m.ink} viewBox="0 0 120 90" aria-hidden="true">
    <g stroke="#253653" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M62 58C70 30 90 8 114 4c-2 24-18 44-44 52z" fill="#8fd9c2" /><path d="M58 66L96 22" fill="none" />
      <path d="M34 50h30v10H34z" fill="#c98f5a" /><path d="M24 60h50l6 26H18z" fill="#3a78c2" />
    </g>
  </svg>
);
const SmallLantern = () => (
  <svg viewBox="0 0 48 60" width="40" height="50" aria-hidden="true">
    <g stroke="#253653" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M24 2v7" /><path d="M15 9h18v6H15z" fill="#ffc53d" /><ellipse cx="24" cy="30" rx="20" ry="16" fill="#ff8f80" />
      <path d="M24 14c-10 8-10 24 0 32 10-8 10-24 0-32" fill="none" strokeWidth="1.5" /><path d="M15 45h18v6H15z" fill="#ffc53d" /><path d="M24 51v7" />
    </g>
  </svg>
);

function EmptyBox() {
  return (
    <div className={m.empty} data-empty-mail="" aria-hidden="true">
      <svg viewBox="0 0 220 190">
        <g stroke="#253653" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M96 128h22v52H96z" fill="#b97e4c" /><path d="M70 182h74" />
          <path d="M40 128V72c0-52 108-52 108 0v56z" fill="#e8564a" />
          <path d="M40 128V72c0-52 58-52 58 0v56z" fill="#5a2320" />
          <path d="M40 128l-24 30h58l24-30z" fill="#c8362b" />
          <path d="M150 90h8V44h26l-9 10 9 10h-26" fill="#ffd257" />
        </g>
      </svg>
      <Lac pose="welcome" size={96} />
    </div>
  );
}
