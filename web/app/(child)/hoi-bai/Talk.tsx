"use client";
// Chỗ con nói với Lạc (docs/31): gõ một câu, hoặc bật trò chuyện để Lạc đọc to và (khi được mở) nghe con nói.
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { micAllowed, type useVoice } from "@/lib/useVoice";
import t from "./talk.module.css";

type Voice = ReturnType<typeof useVoice>;

export function Composer({ onSend, busy, voice, talking, onTalk }: { onSend: (text: string) => void; busy: boolean; voice: Voice; talking: boolean; onTalk: (on: boolean) => void }) {
  const [text, setText] = useState("");
  const status = voice.state === "speaking" ? "Lạc đang nói" : voice.state === "listening" ? (voice.partial || "Con nói đi") : "";
  return (
    <div className={t.wrap}>
      {talking && (
        <div className={t.live} data-state={voice.state} data-testid="live">
          <span className={t.wave} aria-hidden="true"><i /><i /><i /><i /></span>
          <span className={t.status} role="status">{status || voice.problem || (voice.canListen ? "Chạm micro để nói" : "Con chạm hoặc gõ")}</span>
          {voice.canListen && <button type="button" className={t.mic} aria-label={voice.state === "listening" ? "Thôi nghe" : "Nói"} aria-pressed={voice.state === "listening"} onClick={() => (voice.state === "listening" ? voice.stop() : voice.listen())}><Icon name="mic" size={26} /></button>}
          <button type="button" className={t.off} aria-label="Tắt trò chuyện" onClick={() => onTalk(false)}><Icon name="close" /></button>
        </div>
      )}
      <form className={t.bar} onSubmit={(e) => { e.preventDefault(); const s = text.trim(); if (!s || busy) return; setText(""); onSend(s); }}>
        <input className={t.input} aria-label="Nhắn Lạc" placeholder="Nhắn Lạc…" value={text} maxLength={200} autoComplete="off" enterKeyHint="send" onChange={(e) => setText(e.target.value)} />
        {text.trim() || talking ? <button type="submit" className={t.round} aria-label="Gửi" disabled={!text.trim() || busy}><Icon name="send" /></button>
          : <button type="button" className={t.talk} onClick={() => onTalk(true)}><Icon name={micAllowed ? "mic" : "speaker"} />{micAllowed ? "Nói chuyện" : "Nghe Lạc"}</button>}
      </form>
    </div>
  );
}
/** Câu con vừa gõ hoặc nói. */
export const ChildSaid = ({ text }: { text: string }) => text ? <p className={t.mine} data-testid="child-said"><span className="sr-only">Con: </span>{text}</p> : null;
/** Máy nghe trẻ em hay nhầm: số và phép tính nghe được thì hỏi lại trước khi chấm. */
export function HeardCheck({ value, onYes, onNo }: { value: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className={t.heard} role="group" aria-label="Mình nghe có đúng không?">
      <span>Con nói <b>{value}</b>?</span>
      <button type="button" className={t.yes} onClick={onYes}><Icon name="check" />Phải</button>
      <button type="button" className={t.no} onClick={onNo}>Không</button>
    </div>
  );
}
