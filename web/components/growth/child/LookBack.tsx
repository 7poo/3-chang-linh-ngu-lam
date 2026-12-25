"use client";
// Nhìn lại (docs/28 mục 4, docs/30): trời đêm, ba đèn lồng là ba câu. Bỏ qua câu nào cũng được, mỗi tháng một lần, không nhắc.
import Link from "next/link";
import { useState } from "react";
import { ConfirmButton } from "@/app/phu-huynh/_components/ConfirmButton";
import { KidHeader } from "@/components/child/KidHeader";
import { Table } from "@/components/child/Table";
import { friendly } from "@/lib/api";
import { REFLECT_QUESTIONS, REPLY_LABEL, SAFETY_LINE, SEEN_BY_PARENTS, TEXT_MAX } from "@/lib/growth-catalog";
import type { MineEntry } from "@/lib/growth";
import { today, useStore } from "@/lib/store";
import { useJournalPage } from "./ChildPage";
import { Care, Held, sentMessage, textsOf, useShare } from "./share";
import { mineOf, ownWords } from "./words";
import n from "./lookback.module.css";

const SHORT = { happy: "Điều vui", hard: "Còn khó", try: "Muốn thử" } as const;
type Key = keyof typeof SHORT;
const COLOR: Record<Key, string> = { happy: "#ff8f80", hard: "#ffd257", try: "#8fd9c2" };
const EMPTY = { happy: "", hard: "", try: "" };

function Lantern({ fill, lit }: { fill: string; lit: boolean }) {
  return (
    <svg viewBox="0 0 70 100" aria-hidden="true">
      <circle className={lit ? n.haloLit : n.halo} cx="35" cy="48" r="33" fill="#fff0a8" />
      <g stroke="#1b2547" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M35 0v16" stroke="#e8dcc0" /><path d="M23 16h24v8H23z" fill="#ffc53d" /><ellipse cx="35" cy="48" rx="28" ry="24" fill={lit ? "#fff0a8" : fill} />
        <path d="M35 24c-14 10-14 38 0 48 14-10 14-38 0-48M12 37q23 8 46 0M12 59q23 8 46 0" fill="none" strokeWidth="1.5" />
        <path d="M23 72h24v8H23z" fill="#ffc53d" /><path d="M35 80v10M29 90l-2 8M35 90v9M41 90l2 8" stroke="#ff8f80" strokeWidth="3" />
      </g>
    </svg>
  );
}

export function LookBack() {
  const open = useJournalPage();
  return open ? <Night /> : null;
}

function Night() {
  const { childJournal, journal } = useStore();
  const share = useShare();
  const [a, setA] = useState(EMPTY);
  const [open, setOpen] = useState<Key | null>(null);
  const [all, setAll] = useState(false);
  const [error, setError] = useState("");
  const month = today().slice(0, 7);
  const told = mineOf(childJournal.entries).filter((e) => e.kind === "reflection");
  const mine = told.find((e) => e.happenedOn.startsWith(month));
  const older = told.filter((e) => e !== mine);
  const wish = told.find((e) => e.answers.try)?.id; // chỉ câu "Muốn thử" gần nhất có lối đi tiếp
  const clear = () => { setA(EMPTY); setOpen(null); };
  const body = () => ({ kind: "reflection" as const, happy: a.happy.trim(), hard: a.hard.trim(), try: a.try.trim() });
  const asking = REFLECT_QUESTIONS.find((q) => q.key === open);
  const remove = async (id: string) => { try { await journal.deleteMoment(id); setError(""); share.reset(); } catch (x) { setError(friendly(x)); } };
  const held = share.stage === "held";
  const writing = !held && childJournal.loaded && !childJournal.failed && !mine;
  const line = held ? "Chuyện này cần người lớn giúp con." : mine ? "Tháng này con đã nhìn lại rồi." : asking ? asking.label : "Chạm một đèn. Bỏ qua cũng được.";
  const spoken = held ? SAFETY_LINE
    : asking ? `${asking.label} ${SEEN_BY_PARENTS}.`
      : mine ? `Tháng này: ${ownWords(mine)}`
        : `Chạm một đèn: ${REFLECT_QUESTIONS.map((q) => SHORT[q.key]).join(", ")}.`;
  return (
    <div data-reflect="" style={{ display: "contents" }}>
      <Table tall className={older.length && open ? n.first : ""}
        head={<KidHeader title="Nhìn lại" say={spoken} back="/tien-bo/thu" backLabel="Về Thư" />}
        sceneLabel="Trời đêm"
        scene={
          <div className={n.night}>
            <svg className={n.stars} viewBox="0 0 320 60" aria-hidden="true">
              <path d="M270 8a20 20 0 1 0 22 30c-18 2-30-14-22-30z" fill="#fff0b0" stroke="#1b2547" strokeWidth="2" />
              {[[24, 20], [70, 44], [118, 14], [172, 38], [222, 12], [306, 52]].map(([x, y]) => <path key={x} className={n.star} d={`M${x} ${y - 6}l2 4 4 2-4 2-2 4-2-4-4-2 4-2z`} fill="#fff0b0" />)}
            </svg>
            <div className={n.row} role="group" aria-label="Ba đèn lồng">
              {REFLECT_QUESTIONS.map((q) => (
                <button key={q.key} type="button" data-lantern={q.key} aria-expanded={mine ? undefined : open === q.key} disabled={!!mine || held}
                  onClick={() => { share.reset(); setOpen(open === q.key ? null : q.key); }}>
                  <Lantern fill={COLOR[q.key]} lit={mine ? !!mine.answers[q.key] : !!a[q.key].trim()} />
                  <span>{SHORT[q.key]}</span>
                </button>
              ))}
            </div>
            <svg className={n.hills} viewBox="0 0 320 70" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 40Q60 0 130 34T320 24V70H0z" fill="#40705f" /><path d="M0 56Q90 30 180 54T320 46V70H0z" fill="#305646" />
            </svg>
          </div>
        }
        say={line}
        dock={writing && !!textsOf(body()).trim() && <button type="submit" form="nhin-lai" className={`btn primary block ${n.send}`} disabled={share.busy}>{share.busy ? "Đang gửi" : "Gửi"}</button>}
      >
        {held && <Held busy={share.busy} onSend={() => share.sendHeld(clear)} onDrop={() => share.drop(clear)} />}
        {writing && (
          <form id="nhin-lai" className={asking ? n.paper : n.quiet} onSubmit={(e) => { e.preventDefault(); if (textsOf(body()).trim()) share.submit(body(), clear); }}>
            {asking && <label><span className="sr-only">{asking.label}</span><input key={asking.key} autoFocus value={a[asking.key]} maxLength={TEXT_MAX} onChange={(e) => setA({ ...a, [asking.key]: e.target.value })} /></label>}
            <p className={n.seen}>{SEEN_BY_PARENTS}</p>
          </form>
        )}
        {sentMessage(share.stage) && <p role="status" className={n.done}>{sentMessage(share.stage)}</p>}
        {share.stage === "sent" && share.safety && <Care />}
        {share.error && <p className="error" role="alert">{share.error.code === "reflection_exists" ? "Tháng này tớ đã nhìn lại rồi." : share.error.text}</p>}
        {mine && <Month e={mine} title="Tháng này" onRemove={remove} seek={mine.id === wish} />}
        {childJournal.failed && <p role="status">Chưa mở được. <button type="button" className="btn" onClick={() => void childJournal.reload()}>Thử lại</button></p>}
      </Table>
      {older.length > 0 && (
        <div className={n.older}>
          {older.slice(0, all ? undefined : 1).map((e) => <Month key={e.id} e={e} title={`Tháng ${+e.happenedOn.slice(5, 7)}`} onRemove={remove} seek={e.id === wish} />)}
          {!all && older.length > 1 && <button type="button" className="btn" onClick={() => setAll(true)}>Xem thêm</button>}
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}

function Month({ e, title, onRemove, seek }: { e: MineEntry; title: string; onRemove: (id: string) => Promise<void>; seek?: boolean }) {
  return (
    <article className={n.month} data-mine={e.id}>
      <h2>{title}</h2>
      <dl>
        {REFLECT_QUESTIONS.map((q) => e.answers[q.key] ? <div key={q.key}><dt><i style={{ background: COLOR[q.key] }} />{SHORT[q.key]}</dt><dd data-user-text="">{e.answers[q.key]}</dd></div> : null)}
      </dl>
      {/* Chỉ mở thẻ việc: không đoán loại việc từ câu con viết. */}
      {seek && <Link className={`btn ${n.seek}`} href="/viec-hom-nay/tu-chon">Tìm việc để thử</Link>}
      {e.reply && <p className={n.reply} data-user-text="">{REPLY_LABEL[e.reply]}</p>}
      <ConfirmButton label="Xóa" confirmLabel="Xóa đi" question="Xóa điều này? Ba mẹ cũng sẽ không thấy nữa." onConfirm={() => onRemove(e.id)} />
    </article>
  );
}
