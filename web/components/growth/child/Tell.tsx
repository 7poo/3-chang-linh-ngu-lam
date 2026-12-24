"use client";
// Kể chuyện (docs/30 3.1, docs/31 phần C): một trang vở, mỗi lúc một câu hỏi: khuôn mặt, chuyện về gì, rồi viết (có câu mở sẵn).
// Lối nhanh: chỉ khuôn mặt rồi Gửi.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ConfirmButton } from "@/app/phu-huynh/_components/ConfirmButton";
import { Icon } from "@/components/Icon";
import { friendly, type ChildShare } from "@/lib/api";
import { MOOD_LABEL, MOODS, REPLY_LABEL, SEEN_BY_PARENTS, TEXT_MAX, type Aspect, type Mood } from "@/lib/growth-catalog";
import type { MineEntry } from "@/lib/growth";
import { useStore } from "@/lib/store";
import { dayMonth } from "../dates";
import { Face, Mark } from "../marks";
import { Breathe } from "./Breathe";
import { ChildPage } from "./ChildPage";
import { Care, Held, sentMessage, useShare } from "./share";
import { openersFor, storyOf, tellBody, withOpener } from "./tellStep";
import { mineOf, nameOfAspect, ownWords, TELL } from "./words";
import c from "./child.module.css";
import t from "./tell.module.css";

const HEAVY: readonly Mood[] = ["met", "buon", "lo"];
type Step = "mood" | "topic" | "write";

export function Tell() {
  const share = useShare();
  const [step, setStep] = useState<Step>("mood");
  const [aspect, setAspect] = useState<Aspect | null>(null);
  const [text, setText] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [calm, setCalm] = useState(false);
  const [gone, setGone] = useState(false);
  const [breathing, setBreathing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const moved = useRef(false);
  const caret = useRef(false);
  // Chuyển bước do bé bấm thì đưa tiêu điểm tới câu hỏi mới (không làm vậy lúc mới mở trang).
  useEffect(() => { if (moved.current) { moved.current = false; heading.current?.focus(); } }, [step]);
  useEffect(() => { if (caret.current) { caret.current = false; const t = box.current!; t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, [text]);
  const clear = () => { setStep("mood"); setAspect(null); setText(""); setMood(null); };
  const done = (sent?: ChildShare) => { clear(); setGone(false); setCalm(!!sent && sent.kind !== "reflection" && !!sent.mood && HEAVY.includes(sent.mood)); };
  // Đổi lựa chọn thì bỏ thông báo cũ; chữ đã gõ giữ nguyên.
  const touch = () => { share.reset(); setCalm(false); };
  const go = (next: Step) => { touch(); moved.current = true; setStep(next); };
  const story = storyOf(text);
  const body = tellBody(text, aspect, mood);
  const picked = TELL.find((x) => x.aspect === aspect);
  const sendRow = (
    <>
      <p className={t.seen}><Icon name="eye" size={20} />{SEEN_BY_PARENTS}</p>
      <div className={c.pair}>
        <button type="submit" className="btn primary" disabled={share.busy || !body}>{share.busy ? "Đang gửi" : "Gửi"}</button>
        <button type="button" className={`btn ${t.send}`} onClick={() => { go("mood"); clear(); }}>Thôi</button>
      </div>
    </>
  );
  const ask = (q: string) => <h2 ref={heading} tabIndex={-1} className={t.ask}>{q}</h2>;
  const back = (to: Step) => <button type="button" className={t.back} onClick={() => go(to)}><Icon name="back" size={20} />Quay lại</button>;
  return (
    <ChildPage title="Kể chuyện" journal help>
      <section className={t.paper} data-mood-card="" data-step={step}>
        {share.stage === "held" ? (
          <Held busy={share.busy} onSend={() => share.sendHeld(done)} onDrop={() => share.drop(clear)} />
        ) : !calm && (
          <form onSubmit={(e) => { e.preventDefault(); if (body) share.submit(body, done); }}>
            {step === "mood" && (
              <>
                {ask("Hôm nay con thấy thế nào?")}
                <div className={t.faces} role="group" aria-label="Khuôn mặt, không bắt buộc">
                  {MOODS.map((m) => (
                    <button key={m} type="button" aria-pressed={mood === m} data-pick={m} onClick={() => { touch(); setMood(mood === m ? null : m); }}>
                      <Face mood={m} size={60} alt={false} /><span>{MOOD_LABEL[m]}</span>
                    </button>
                  ))}
                </div>
                <button type="button" className={`btn ${t.next}`} data-next="" onClick={() => go("topic")}>{mood || story ? "Kể thêm" : "Bỏ qua"}</button>
                {(mood || story) && (
                  <>
                    {story && <p className={t.hint}>Gửi cả chữ con đã viết.</p>}
                    {sendRow}
                  </>
                )}
              </>
            )}
            {step === "topic" && (
              <>
                {back("mood")}
                {ask("Chuyện về gì?")}
                <div className={t.stickers} role="group" aria-label="Chuyện về">
                  {TELL.map((x) => (
                    <button key={x.aspect} type="button" aria-pressed={aspect === x.aspect} data-aspect={x.aspect} onClick={() => { setAspect(x.aspect); go("write"); }}>
                      <img src={`/illustrations/${x.art}.svg`} width={52} height={52} alt="" aria-hidden="true" />
                      <span>{x.name}</span>
                    </button>
                  ))}
                </div>
                <button type="button" className={`btn ${t.next}`} data-next="" onClick={() => { setAspect(null); go("write"); }}>Bỏ qua</button>
              </>
            )}
            {step === "write" && (
              <>
                {back("topic")}
                {ask(picked?.ask ?? "Kể gì cũng được.")}
                <div className={t.openers} role="group" aria-label="Câu mở sẵn">
                  {openersFor(aspect, mood).map((o) => (
                    <button key={o} type="button" data-opener="" onClick={() => { touch(); caret.current = true; setText(withOpener(text, o, TEXT_MAX)); }}>{o}…</button>
                  ))}
                </div>
                <label className={t.line}>
                  <span className="sr-only">Chuyện của tớ</span>
                  <textarea ref={box} rows={3} value={text} maxLength={TEXT_MAX} onChange={(e) => { if (share.stage !== "idle") touch(); setText(e.target.value); }} />
                </label>
                {!!text.trim() && !story && <p className={t.hint}>{mood ? "Chưa viết thêm thì chỉ gửi khuôn mặt." : "Viết thêm một chút rồi gửi."}</p>}
                {sendRow}
              </>
            )}
          </form>
        )}
        <p role="status" className={t.done}>{sentMessage(share.stage)}</p>
        {share.stage === "sent" && share.safety && <Care />}
        {share.error && <p className="error" role="alert">{share.error.text}</p>}
      </section>

      {calm && <Calm gone={gone} onGo={() => setGone(true)} onBreathe={() => setBreathing(true)} onLater={() => setCalm(false)} />}
      {breathing && <Breathe onClose={() => setBreathing(false)} />}
      <Told />
    </ChildPage>
  );
}

/** Sau Mệt, Buồn, Lo: người lớn đứng trước; ba cách nhỏ ngang hàng nhau. Không hỏi vì sao, không ghi lại con chọn gì. */
function Calm({ gone, onGo, onBreathe, onLater }: { gone: boolean; onGo: () => void; onBreathe: () => void; onLater: () => void }) {
  return (
    <section className={t.calm} aria-label="Nếu con muốn" data-calm="">
      <Link className={`btn primary ${t.adult}`} href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={26} />Tìm người lớn</Link>
      {gone && <p className={t.go} role="status">Ừ, con đi nhé.</p>}
      <div className={t.small}>
        <button type="button" onClick={onBreathe}><Art kind="breathe" />Thở cùng Lạc</button>
        <button type="button" onClick={onGo}><Art kind="water" />Uống ngụm nước</button>
        <button type="button" onClick={onGo}><Art kind="walk" />Đi lại một chút</button>
      </div>
      <button type="button" className={t.later} onClick={onLater}>Để sau</button>
    </section>
  );
}

function Art({ kind }: { kind: "breathe" | "water" | "walk" }) {
  return (
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" fill="none" stroke="#253653" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      {kind === "water" ? <><path d="M12 8h24l-3 32H15z" fill="#fff" /><path d="M14 22q5-4 10 0t10 0l-2 18H15z" fill="#9ed3f0" /></>
        : kind === "walk" ? <><circle cx="27" cy="9" r="5" fill="#ffd880" /><path d="M26 16l-4 13 8 6 2 9M22 29l-6 13M25 19l-10 5M25 19l8 7 6 1" /></>
        : <><circle cx="24" cy="24" r="18" fill="#bfe3f7" /><circle cx="24" cy="24" r="9" fill="#fff" /></>}
    </svg>
  );
}

function Told() {
  const { childJournal, journal } = useStore();
  const [all, setAll] = useState(false);
  const [error, setError] = useState("");
  const mine = mineOf(childJournal.entries);
  const shown = all ? mine : mine.slice(0, 2);
  const months = new Map<string, MineEntry[]>();
  for (const e of shown) months.set(e.happenedOn.slice(0, 7), [...(months.get(e.happenedOn.slice(0, 7)) ?? []), e]);
  return (
    <section className={t.told} aria-labelledby="da-ke">
      <h2 id="da-ke">Chuyện tớ đã kể</h2>
      {childJournal.failed && <p role="status">Chưa mở được. <button type="button" className="btn" onClick={() => void childJournal.reload()}>Thử lại</button></p>}
      {childJournal.loaded && mine.length === 0 && <p className={t.none}>Trang này còn trắng.</p>}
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
                  {e.reply && <p className={t.stamp} data-reply={e.reply} data-user-text=""><Mark aspect="so_thich" size={18} />{REPLY_LABEL[e.reply]}</p>}
                </div>
                <ConfirmButton label="Xóa" confirmLabel="Xóa đi" question="Xóa điều này? Ba mẹ cũng sẽ không thấy nữa." onConfirm={async () => {
                  try { await journal.deleteMoment(e.id); setError(""); } catch (x) { setError(friendly(x)); }
                }} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!all && mine.length > shown.length && <button type="button" className={`btn ${t.more}`} onClick={() => setAll(true)}>Xem thêm</button>}
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}
