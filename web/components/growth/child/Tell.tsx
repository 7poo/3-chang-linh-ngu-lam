"use client";
// Kể chuyện (docs/30 3.1, docs/31 phần C): một trang vở, mỗi lúc một câu hỏi: khuôn mặt, chuyện về gì, rồi viết (có câu mở sẵn).
// Lối nhanh: chỉ khuôn mặt rồi Gửi. Chuyện đã kể nằm ở trang Thư.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import { Table } from "@/components/child/Table";
import { Icon } from "@/components/Icon";
import type { ChildShare } from "@/lib/api";
import { MOOD_LABEL, MOODS, SAFETY_LINE, SEEN_BY_PARENTS, TEXT_MAX, type Aspect, type Mood } from "@/lib/growth-catalog";
import { Face } from "../marks";
import { Breathe } from "./Breathe";
import { useJournalPage } from "./ChildPage";
import { Care, Held, sentMessage, useShare } from "./share";
import { openersFor, storyOf, tellBody, withOpener } from "./tellStep";
import { TELL } from "./words";
import t from "./tell.module.css";

const HEAVY: readonly Mood[] = ["met", "buon", "lo"];
type Step = "mood" | "topic" | "write";

export function Tell() {
  const open = useJournalPage();
  return open ? <Story /> : null;
}

function Story() {
  const share = useShare();
  const [step, setStep] = useState<Step>("mood");
  const [aspect, setAspect] = useState<Aspect | null>(null);
  const [text, setText] = useState("");
  const [mood, setMood] = useState<Mood | null>(null);
  const [calm, setCalm] = useState(false);
  const [gone, setGone] = useState(false);
  const [breathing, setBreathing] = useState(false);
  const heading = useRef<HTMLParagraphElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const moved = useRef(false);
  const caret = useRef(false);
  // Bé bấm làm đổi nội dung thì đưa tiêu điểm tới câu hỏi (không làm vậy lúc mới mở trang).
  useEffect(() => { if (moved.current) { moved.current = false; heading.current?.focus(); } }, [step, mood]);
  useEffect(() => { if (caret.current) { caret.current = false; const t = box.current!; t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, [text]);
  const clear = () => { setStep("mood"); setAspect(null); setText(""); setMood(null); };
  const done = (sent?: ChildShare) => { moved.current = true; clear(); setGone(false); setCalm(!!sent && sent.kind !== "reflection" && !!sent.mood && HEAVY.includes(sent.mood)); };
  // Đổi lựa chọn thì bỏ thông báo cũ; chữ đã gõ giữ nguyên.
  const touch = () => { share.reset(); setCalm(false); };
  const go = (next: Step) => { touch(); moved.current = true; setStep(next); };
  const pick = (next: Mood | null) => { touch(); moved.current = true; setMood(next); };
  const story = storyOf(text);
  const body = tellBody(text, aspect, mood);
  const picked = TELL.find((x) => x.aspect === aspect);
  const held = share.stage === "held";
  const prev: Step = step === "write" ? "topic" : "mood";
  const question = step === "topic" ? "Chuyện về gì?" : step === "write" ? picked?.ask ?? "Kể gì cũng được." : mood ? `Con thấy ${MOOD_LABEL[mood].toLowerCase()}.` : "Hôm nay con thấy thế nào?";
  const line = held ? "Chuyện này cần người lớn giúp con." : calm ? "Con thử một cách nhỏ nhé." : question;
  const spoken = held ? SAFETY_LINE
    : calm ? `${sentMessage(share.stage)} Con có thể tìm người lớn, thở cùng mình, uống ngụm nước hoặc đi lại một chút.`
      : step === "topic" ? `${question} ${TELL.map((x) => x.name).join(", ")}.`
        : step === "write" || mood ? `${question} ${SEEN_BY_PARENTS}.`
          : `${sentMessage(share.stage)} ${question} ${MOODS.map((m) => MOOD_LABEL[m]).join(", ")}.`.trim();

  const scene = held || calm ? null
    : step === "mood" ? (mood ? (
      <div key={`picked-${mood}`} className={`${t.picked} ${t[mood]} ${t.stepIn}`} data-picked={mood}>
        <Face mood={mood} size={170} alt={false} />
        <b>{MOOD_LABEL[mood]}</b>
        <button type="button" className={t.change} onClick={() => pick(null)}>Đổi</button>
      </div>
    ) : (
      <div key="faces" className={`${t.faces} ${t.stepIn}`}>
        {MOODS.map((m) => (
          <button key={m} type="button" className={t[m]} data-pick={m} onClick={() => pick(m)}>
            <Face mood={m} size={88} alt={false} /><span>{MOOD_LABEL[m]}</span>
          </button>
        ))}
      </div>
    )) : step === "topic" ? (
      <div key="topic" className={`${t.stickers} ${t.stepIn}`}>
        {TELL.map((x) => (
          <button key={x.aspect} type="button" aria-pressed={aspect === x.aspect} data-aspect={x.aspect} onClick={() => { setAspect(x.aspect); go("write"); }}>
            <img src={`/illustrations/${x.art}.svg`} width={64} height={64} alt="" aria-hidden="true" />
            <span>{x.name}</span>
          </button>
        ))}
      </div>
    ) : (
      <label key="write" className={`${t.paper} ${t.stepIn}`}>
        <span className="sr-only">Chuyện của tớ</span>
        <textarea ref={box} value={text} maxLength={TEXT_MAX} onChange={(e) => { if (share.stage !== "idle") touch(); setText(e.target.value); }} />
      </label>
    );

  return (
    <div data-mood-card="" data-step={step} style={{ display: "contents" }}>
      <Table tall
        head={<>{step !== "mood" && <FocusMode />}<KidHeader title="Kể chuyện" say={spoken} back="/tien-bo/thu" backLabel={step !== "mood" && !held ? "Quay lại" : "Về Thư"} onBack={step !== "mood" && !held ? () => go(prev) : undefined} /></>}
        scene={scene}
        sceneLabel={step === "mood" ? "Khuôn mặt, không bắt buộc" : step === "topic" ? "Chuyện về" : "Trang vở"}
        say={<span data-ask="">{line}</span>}
        sayRef={heading}
        dock={!held && !calm && (
          <>
            {body && <p className={t.seen}><Icon name="eye" size={20} />{SEEN_BY_PARENTS}</p>}
            {body && <button type="submit" form="ke-chuyen" className={`btn primary ${t.main}`} disabled={share.busy}>{share.busy ? "Đang gửi" : "Gửi"}</button>}
            {step === "mood" && <button type="button" className={`btn ${t.next}`} data-next="" onClick={() => go("topic")}>{body ? "Kể thêm" : "Kể chuyện khác"}</button>}
            {step === "topic" && <button type="button" className={`btn ${t.next}`} data-next="" onClick={() => { setAspect(null); go("write"); }}>Bỏ qua</button>}
          </>
        )}
      >
        <form id="ke-chuyen" hidden onSubmit={(e) => { e.preventDefault(); if (body) share.submit(body, done); }} />
        {held && <Held busy={share.busy} onSend={() => share.sendHeld(done)} onDrop={() => share.drop(clear)} />}
        {!held && !calm && step === "write" && (
          <div className={t.openers} role="group" aria-label="Câu mở sẵn">
            {openersFor(aspect, mood).map((o) => (
              <button key={o} type="button" data-opener="" onClick={() => { touch(); caret.current = true; setText(withOpener(text, o, TEXT_MAX)); }}>{o}…</button>
            ))}
          </div>
        )}
        {!held && !calm && story && step === "mood" && <p className={t.hint}>Gửi cả chữ con đã viết.</p>}
        {!held && !calm && step === "write" && !!text.trim() && !story && <p className={t.hint}>{mood ? "Chưa viết thêm thì chỉ gửi khuôn mặt." : "Viết thêm một chút rồi gửi."}</p>}
        {sentMessage(share.stage) && <p role="status" className={t.done}>{sentMessage(share.stage)}</p>}
        {share.stage === "sent" && share.safety && <Care />}
        {share.error && <p className="error" role="alert">{share.error.text}</p>}
        {calm && <Calm gone={gone} onGo={() => setGone(true)} onBreathe={() => setBreathing(true)} onLater={() => setCalm(false)} />}
      </Table>
      {breathing && <Breathe onClose={() => setBreathing(false)} />}
    </div>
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
