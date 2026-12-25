"use client";
// Nút "Nghe" (docs/32 6.0): chỉ đọc khi bé bấm, chỉ dùng giọng có sẵn trong máy; không có giọng thì ẩn.
import { useEffect, useRef } from "react";
import { Icon } from "@/components/Icon";
import { useReportVoiceActivity } from "@/lib/motion";
import { useVoice } from "@/lib/useVoice";
import c from "./child.module.css";
import r from "./rail.module.css";

export function HearButton({ text }: { text: string }) {
  const { state, canSpeak, speak, stop } = useVoice(() => {});
  const speaking = state === "speaking";
  useReportVoiceActivity(speaking ? "speaking" : "idle");
  const busy = useRef(false);
  useEffect(() => { busy.current = speaking; }, [speaking]);
  // Câu trên màn đổi thì im. Chỉ dừng khi chính nút này đang đọc, để không cắt giọng chỗ khác.
  useEffect(() => () => { if (busy.current) stop(); }, [text, stop]);
  if (!canSpeak || !text) return null;
  const label = speaking ? "Thôi nghe" : "Nghe";
  return (
    <button
      type="button"
      className={`icon-btn ${c.round} ${r.hearBtn} ${speaking ? `active ${r.hearSpeaking}` : ""}`}
      aria-label={label}
      title={label}
      aria-pressed={speaking}
      onClick={() => (speaking ? stop() : speak(text, false))}
    >
      <Icon name={speaking ? "pause" : "speaker"} size={26} />
    </button>
  );
}
