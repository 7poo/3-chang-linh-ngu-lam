"use client";
// Ô hỏi một hàng, kiểu ô chat: gõ, gửi, hoặc nói. Chữ nghe được hiện ngay trong ô để bé sửa.
import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { Icon } from "@/components/Icon";
import type { useSpeech } from "@/lib/tutor/useSpeech";
import css from "./tutor.module.css";

export type Voice = ReturnType<typeof useSpeech>;

export function Composer({ value, onChange, onSend, onMic, voice, busy, label, placeholder, left, big, inputRef, onFocus, max = 500 }: {
  value: string; onChange: (v: string) => void; onSend: () => void; onMic: () => void; voice: Voice; busy?: boolean;
  label: string; placeholder: string; left?: ReactNode; big?: boolean; inputRef?: Ref<HTMLTextAreaElement>; onFocus?: () => void; max?: number;
}) {
  const own = useRef<HTMLTextAreaElement | null>(null);
  const shown = voice.listening ? voice.partial : value;
  // Ô tự cao theo chữ, không để bé cuộn trong một khe hẹp.
  useEffect(() => {
    const el = own.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [shown, big]);
  const can = !!value.trim() && !busy && !voice.listening;
  return (
    <form className={`${css.composer} ${big ? css.composerBig : ""} ${voice.listening ? css.hearing : ""}`} onSubmit={(e) => { e.preventDefault(); if (can) onSend(); }}>
      {left}
      <textarea
        ref={(el) => { own.current = el; if (typeof inputRef === "function") inputRef(el); else if (inputRef) inputRef.current = el; }}
        className={css.input} rows={1} maxLength={max} aria-label={label} placeholder={voice.listening ? "Mình đang nghe…" : placeholder}
        value={shown} readOnly={voice.listening} data-user-text="" onFocus={onFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (can) onSend(); } }} />
      {voice.canListen && (voice.listening || !value.trim()) && (
        <button type="button" data-keep="" className={`${css.round} ${voice.listening ? css.live : ""}`} aria-label={voice.listening ? "Dừng nghe" : "Nói"} aria-pressed={voice.listening} onClick={onMic}>
          <Icon name={voice.listening ? "pause" : "mic"} size={24} />
        </button>
      )}
      {!(voice.canListen && (voice.listening || !value.trim())) && (
        <button type="submit" className={`${css.round} ${css.send}`} aria-label="Gửi" disabled={!can}><Icon name="send" size={22} /></button>
      )}
    </form>
  );
}
