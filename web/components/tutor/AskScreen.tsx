"use client";
// Màn hỏi (docs/36 mục 4.1): một ô to như ô chat, bốn gợi ý có hình máy vẽ, một lối nhỏ sang Luyện Toán.
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { BoardFigure } from "@/components/board/Board";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { KidHeader } from "@/components/child/KidHeader";
import { prefersReducedMotion, useReportVoiceActivity } from "@/lib/motion";
import type { OpenReply } from "@/lib/tutor/contract";
import { Composer, type Voice } from "./Composer";
import { Safety } from "./Safety";
import { micLine } from "./words";
import { pickSuggestions, type Suggestion } from "./suggestions";
import css from "./tutor.module.css";

export type Reply = Exclude<OpenReply, { kind: "lesson" }> | { kind: "error"; say: string } | null;

export function AskScreen({ text, onText, onSend, reading, reply, voice, photoOn }: {
  text: string; onText: (v: string) => void; onSend: (q: string) => void;
  /** Câu đang được đọc; null là không. */
  reading: string | null; reply: Reply; voice: Voice; photoOn: boolean;
}) {
  const [cards, setCards] = useState<Suggestion[]>([]);
  const [mic, setMic] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const composerWrapRef = useRef<HTMLDivElement>(null);
  const lastComposerRect = useRef<DOMRect | null>(null);
  const talking = !!reading || !!reply;
  const prevTalking = useRef(talking);

  useReportVoiceActivity(voice.listening ? "listening" : voice.speaking ? "speaking" : "idle");

  const lacActivity = reading !== null
    ? "thinking"
    : voice.listening
      ? "listening"
      : voice.speaking
        ? "speaking"
        : "idle";

  // Đổi gợi ý mỗi lần vào; chọn sau khi vẽ lần đầu để máy chủ và trình duyệt không lệch nhau.
  useEffect(() => setCards(pickSuggestions(Math.floor(Math.random() * 1000))), []);
  useEffect(() => {
    if (reply || reading) {
      end.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }, [reply, reading]);

  // Giữ vị trí mới nhất của ô hỏi trước khi chuyển giữa màn chào và màn trò chuyện (FLIP).
  useEffect(() => {
    const capture = () => {
      const el = composerWrapRef.current;
      if (el) lastComposerRect.current = el.getBoundingClientRect();
    };
    capture();
    window.addEventListener("resize", capture, { passive: true });
    return () => window.removeEventListener("resize", capture);
  }, [cards.length, talking]);

  useLayoutEffect(() => {
    const el = composerWrapRef.current;
    if (!el) return;
    const nextRect = el.getBoundingClientRect();
    const prevRect = lastComposerRect.current;
    const changed = prevTalking.current !== talking;
    prevTalking.current = talking;
    lastComposerRect.current = nextRect;
    if (!changed || !prevRect || prefersReducedMotion() || typeof el.animate !== "function") return;
    const dx = prevRect.left - nextRect.left;
    const dy = prevRect.top - nextRect.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    try {
      el.animate(
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0)` },
          { transform: "translate3d(0, 0, 0)" },
        ],
        { duration: 300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    } catch {
      // Trình duyệt không hỗ trợ WAAPI sẽ rơi về vị trí mới ngay lập tức.
    }
  }, [talking]);

  async function onMic() {
    if (voice.listening) { voice.stopListening(); return; }
    voice.stop(); setMic("");
    const r = await voice.listen();
    if ("error" in r) setMic(micLine(r.error));
    else onText(r.text);
  }

  return (
    <div className={`${css.askPage} ${talking ? css.askTalking : ""}`}>
      <KidHeader title="Hỏi bài" say={talking ? undefined : "Hôm nay con hỏi gì?"} />
      {!talking && (
        <div className={css.hello}>
          <Lac pose="welcome" size={132} activity={lacActivity} />
          <h2>Hôm nay con hỏi gì?</h2>
        </div>
      )}
      {talking && (
        <div className={css.chat}>
          <p className={`${css.mine} ${css.fly}`} data-user-text=""><span className="sr-only">Con hỏi: </span>{reading ?? text}</p>
          {reading !== null && (
            <div className={css.lacSays} role="status">
              <Lac pose="hint" size={44} activity="thinking" />
              <p>Mình đang đọc đề <span className={css.dots} aria-hidden="true"><i /><i /><i /></span></p>
            </div>
          )}
          {reading === null && reply?.kind === "danger" && <Safety say={reply.say} />}
          {reading === null && reply && reply.kind !== "danger" && (
            <div className={css.lacSays} data-testid="reply" data-kind={reply.kind} role="status">
              <Lac pose="hint" size={44} activity={voice.speaking ? "speaking" : "idle"} />
              <div>
                <p>{reply.say}</p>
                {reply.kind === "clarify" && reply.choices && (
                  <div className={css.modes}>
                    {reply.choices.map((c) => <button key={c.label} type="button" className={css.mode} onClick={() => { onText(c.text); onSend(c.text); }}>{c.label}</button>)}
                  </div>
                )}
                {reply.kind === "error" && <button type="button" className={css.secondary} onClick={() => onSend(text)}><Icon name="refresh" />Thử lại</button>}
              </div>
            </div>
          )}
          <div ref={end} />
        </div>
      )}

      <div ref={composerWrapRef} className={`${css.composerWrap} ${talking ? css.bottom : ""}`}>
        {mic && <p className={css.micNote} role="status">{mic}</p>}
        <Composer big={!talking} value={reading !== null ? "" : text} onChange={(v) => { onText(v); setMic(""); }} onSend={() => onSend(text)} onMic={() => void onMic()} voice={voice}
          busy={reading !== null} label="Câu hỏi của con" placeholder="Gõ câu hỏi của con…" inputRef={box}
          left={photoOn ? <Link className={css.round} href="/hoi-bai/luyen?anh=chup&ve=giang" aria-label="Chụp bài"><Icon name="camera" size={24} /></Link> : undefined} />
      </div>

      {!talking && (
        <>
          <ul className={css.cards} aria-label="Gợi ý">
            {cards.map((c, i) => (
              <li key={c.text} style={{ "--stagger": `${i * 40}ms` } as CSSProperties}>
                <button type="button" className={`${css.card} ${css[c.tone]}`} onClick={() => { onText(c.text); onSend(c.text); }}>
                  <span className={css.thumb} aria-hidden="true">
                    {c.board ? <BoardFigure board={c.board} shown={c.shown ?? []} className={css.thumbBoard} /> : <Icon name={c.icon ?? "bulb"} size={40} />}
                  </span>
                  <span className={css.cardText}>{c.text}</span>
                </button>
              </li>
            ))}
          </ul>
          <Link className={css.practice} href="/hoi-bai/luyen"><Icon name="math" />Luyện Toán</Link>
        </>
      )}
    </div>
  );
}
