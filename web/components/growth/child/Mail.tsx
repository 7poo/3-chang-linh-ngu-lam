"use client";
// Thư (docs/30 3.4): ghi chú "Con cùng xem" là phong bì mở, lời đáp là bưu thiếp. Mở trang là hết mới; không cho ba mẹ biết đã đọc.
import { useEffect, useRef, useState } from "react";
import { Lac } from "@/components/Lac";
import { REPLY_LABEL } from "@/lib/growth-catalog";
import type { MineEntry } from "@/lib/growth";
import { useStore } from "@/lib/store";
import { dayMonth } from "../dates";
import { Mark } from "../marks";
import { ChildPage } from "./ChildPage";
import { byNewest, ownWords } from "./words";
import m from "./mail.module.css";

export function Mail() {
  const { childJournal, journal } = useStore();
  const { entries, loaded, failed, reload } = childJournal;
  const [fetched, setFetched] = useState(false);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const [all, setAll] = useState(false);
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
  return (
    <ChildPage title="Thư" journal>
      {failed && <p role="status">Chưa lấy được thư. <button type="button" className="btn" onClick={() => void reload()}>Thử lại</button></p>}
      {loaded && !failed && letters.length === 0 && <EmptyBox />}
      <ul className={m.letters} data-parent-mail="">
        {shown.map((e) => (
          <li key={e.id} data-mail={e.id} data-new={isNew(e) || undefined} className={e.reply && e.author === "child" ? m.card : m.letter}>
            <p className={m.top}>
              {isNew(e) && <span className={m.new}>Mới</span>}
              <span>{e.author === "parent" ? "Ba mẹ viết" : "Ba mẹ đáp"} · {dayMonth(e.happenedOn)}</span>
              <Stamp />
            </p>
            {e.author === "parent" ? <p className={m.words} data-user-text="">{e.text}</p> : (
              <>
                <p className={m.reply} data-reply={e.reply!} data-user-text="">{REPLY_LABEL[e.reply!]}</p>
                <blockquote data-user-text="">{ownWords(e)}</blockquote>
              </>
            )}
          </li>
        ))}
      </ul>
      {!all && letters.length > shown.length && <button type="button" className="btn" onClick={() => setAll(true)}>Thư cũ hơn</button>}
    </ChildPage>
  );
}

function Stamp() {
  return <span className={m.stampBox} aria-hidden="true"><Mark aspect="so_thich" size={24} /></span>;
}

function EmptyBox() {
  return (
    <section className={m.empty} data-empty-mail="">
      <svg viewBox="0 0 220 190" width="220" aria-hidden="true">
        <g stroke="#253653" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M96 128h22v52H96z" fill="#b97e4c" /><path d="M70 182h74" />
          <path d="M40 128V72c0-52 108-52 108 0v56z" fill="#e8564a" />
          <path d="M40 128V72c0-52 58-52 58 0v56z" fill="#5a2320" />
          <path d="M40 128l-24 30h58l24-30z" fill="#c8362b" />
          <path d="M150 90h8V44h26l-9 10 9 10h-26" fill="#ffd257" />
        </g>
      </svg>
      <Lac pose="welcome" size={104} />
      <p>Hộp thư đang trống. Có thư, mình để ở đây.</p>
    </section>
  );
}
