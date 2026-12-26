"use client";
// "Con gặp khó": 2–3 cách gỡ của đúng bước đó. AI bật thì có "Hỏi Lạc" một câu, trả lời ngay trên màn rồi quay lại đúng bước.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import { hasDangerWords, SAFETY_LINE } from "@/lib/growth-catalog";
import { chat } from "@/lib/lac/client";
import type { ChatRequestBody } from "@/lib/lac/contract";
import type { useSpeech } from "@/lib/tutor/useSpeech";
import s from "./together.module.css";

export function StuckPanel({ task, step, ways, speech, ai, onBack, onAdult }: { task: string; step: string; ways: string[]; speech: ReturnType<typeof useSpeech>; ai: boolean; onBack: () => void; onAdult: () => void }) {
  const [text, setText] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => { abort.current?.abort(); speech.cancelListening(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function ask(e?: FormEvent) {
    e?.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    // Câu nguy hiểm: mở Tìm người lớn ngay trên máy, không gửi đi đâu.
    if (hasDangerWords(q)) { setReply(SAFETY_LINE); onAdult(); return; }
    speech.unlock();
    setBusy(true); setReply("");
    abort.current = new AbortController();
    const body: ChatRequestBody & { chore: { title: string; step: string } } = { text: q, history: [], chore: { title: task, step } };
    let said = "";
    for await (const ev of chat(body, abort.current.signal)) {
      if (ev.t === "say") { said = `${said} ${ev.text}`.trim(); setReply(said); }
      else if (ev.t === "off") setReply(ev.text);
      else if (ev.t === "adult") { said = ""; setReply(SAFETY_LINE); onAdult(); break; }
    }
    if (abort.current.signal.aborted) return;
    setBusy(false); setText("");
    if (said && speech.on) void speech.speak(said);
  }
  async function hear() {
    if (speech.listening) return speech.stopListening();
    const got = await speech.listen({ localOnly: true });
    if ("text" in got) setText(got.text.slice(0, 200));
    else if (got.error !== "none") setReply("Mình chưa nghe được. Con gõ giúp mình nhé.");
  }

  return (
    <>
      <div className={s.scroll}>
        <div className={s.talk}>
          <img src="/lac/hint.webp" alt="" width={96} height={104} />
          <p>Không sao, thử mấy cách này nhé.</p>
        </div>
        <ol className={s.ways}>{ways.map((w) => <li key={w}>{w}</li>)}</ol>
        {ai && (
          <form className={s.ask} onSubmit={ask} aria-label="Hỏi Lạc">
            <label htmlFor="hoi-lac">Hỏi Lạc</label>
            <div>
              <input id="hoi-lac" value={speech.listening ? speech.partial : text} maxLength={200} placeholder="Con hỏi một câu" enterKeyHint="send" onChange={(e) => setText(e.target.value)} />
              {speech.canListenLocal && <button type="button" className={s.mic} aria-pressed={speech.listening} aria-label={speech.listening ? "Nói xong rồi" : "Nói với Lạc"} onClick={() => void hear()}><Icon name="mic" size={24} /></button>}
              <button type="submit" className={s.send} disabled={busy || !text.trim()}>Hỏi</button>
            </div>
            {(busy || reply) && <p className={s.reply} role="status">{reply || "Lạc đang nghĩ…"}</p>}
          </form>
        )}
      </div>
      <footer className={s.foot}>
        <button type="button" className={s.big} onClick={onBack}>Làm tiếp bước này</button>
        <div className={s.links}><button type="button" onClick={onAdult}>Cần người lớn</button></div>
      </footer>
    </>
  );
}
