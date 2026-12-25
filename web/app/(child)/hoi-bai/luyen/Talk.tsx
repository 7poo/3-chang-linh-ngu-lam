"use client";
// Chỗ con nói với Lạc (docs/31): thanh nhắn dạng viên thuốc có ô nhập, bật tiếng/micro và nút gửi. Công cụ khác nằm ở tấm "Giúp tớ".
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { prefersReducedMotion } from "@/lib/motion";
import { micAllowed, type useVoice } from "@/lib/useVoice";
import t from "./talk.module.css";

type Voice = ReturnType<typeof useVoice>;

export type ChatTurn = { id: number; child: string; lac: string; safety?: boolean };

export function Composer({
  onSend,
  busy,
  voice,
  talking,
  onTalk,
  placeholder,
}: {
  onSend: (text: string) => void;
  busy: boolean;
  voice: Voice;
  talking: boolean;
  onTalk: (on: boolean) => void;
  placeholder?: string;
}) {
  const [text, setText] = useState("");

  const status = voice.state === "speaking" ? "Lạc đang nói" : voice.state === "listening" ? (voice.partial || "Con nói đi") : "";

  return (
    <div className={t.wrap}>
      {talking && (
        <div className={t.live} data-state={voice.state} data-testid="live">
          <span className={t.wave} aria-hidden="true"><i /><i /><i /><i /></span>
          <span className={t.status} role="status">{status || voice.problem || (voice.canListen ? "Chạm micro để nói" : "Con chạm hoặc gõ")}</span>
          {voice.canListen && (
            <button
              type="button"
              className={t.mic}
              aria-label={voice.state === "listening" ? "Thôi nghe" : "Nói"}
              aria-pressed={voice.state === "listening"}
              onClick={() => (voice.state === "listening" ? voice.stop() : voice.listen())}
            >
              <Icon name="mic" size={22} />
            </button>
          )}
          <button type="button" className={t.off} aria-label="Tắt trò chuyện" onClick={() => onTalk(false)}>
            <Icon name="close" size={20} />
          </button>
        </div>
      )}
      <form
        className={t.bar}
        onSubmit={(e) => {
          e.preventDefault();
          const s = text.trim();
          if (!s || busy) return;
          setText("");
          onSend(s);
        }}
      >
        <input
          className={t.input}
          aria-label="Nhắn Lạc"
          placeholder={placeholder ?? "Trả lời hoặc hỏi Lạc…"}
          value={text}
          maxLength={200}
          autoComplete="off"
          enterKeyHint="send"
          onChange={(e) => setText(e.target.value)}
        />
        {!talking && (
          <button
            type="button"
            className={t.ghostBtn}
            aria-label={micAllowed ? "Nói chuyện" : "Nghe Lạc"}
            onClick={() => onTalk(true)}
          >
            <Icon name={micAllowed ? "mic" : "speaker"} size={20} />
          </button>
        )}
        {text.trim() && (
          <button type="submit" className={t.sendBtn} aria-label="Gửi" disabled={busy}>
            <Icon name="send" size={18} />
          </button>
        )}
      </form>
    </div>
  );
}

/** Ô "Hỏi Lạc": hai câu hỏi sẵn và thanh nhắn. Mở ra thì focus vào ô gõ; Escape đóng ngay lập tức (0ms). */
export function HelpPanel({ onClose, ...composer }: Parameters<typeof Composer>[0] & { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.querySelector("input")?.focus(); }, []);
  return (
    <div ref={box} className={t.wrap} role="group" aria-label="Hỏi Lạc"
      onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
      <div className={t.chips}>
        {["Con chưa hiểu", "Vì sao?"].map((q) => <button key={q} type="button" className={t.chip} disabled={composer.busy} onClick={() => composer.onSend(q)}>{q}</button>)}
      </div>
      <Composer {...composer} />
    </div>
  );
}

/** Câu con vừa gõ hoặc nói. Đánh dấu data-user-text để không tính vào ngân sách chữ giao diện. */
export function ChildSaid({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (text) {
      ref.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }, [text]);
  return text ? <p ref={ref} className={t.mine} data-testid="child-said" data-user-text=""><span className="sr-only">Con: </span>{text}</p> : null;
}

/** Ba chấm đang suy nghĩ bên trong SVG (không thêm chữ giao diện). */
export function ThinkingBubble() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);
  return (
    <div ref={ref} className={t.thinking} aria-hidden="true">
      <svg className={t.thinkingDots} viewBox="0 0 44 16" width="44" height="16" aria-hidden="true">
        <circle className={t.dot1} cx="8" cy="10" r="3.5" />
        <circle className={t.dot2} cx="22" cy="10" r="3.5" />
        <circle className={t.dot3} cx="36" cy="10" r="3.5" />
      </svg>
    </div>
  );
}

/** Lịch sử các lượt hỏi đáp gần đây (chỉ giữ trong trạng thái phiên, không lưu CSDL). */
export function ChatHistory({ turns, onSpeak }: { turns: ChatTurn[]; onSpeak?: (text: string) => void }) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (turns.length) {
      endRef.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }, [turns.length]);
  if (!turns.length) return null;
  return (
    <div className={t.history} aria-label="Các câu vừa hỏi">
      {turns.map((turn) => (
        <div key={turn.id} className={t.turn}>
          <p className={t.mine} data-user-text=""><span className="sr-only">Con: </span>{turn.child}</p>
          <div className={t.replyBlock}>
            <div className={t.replyRow}>
              <Lac pose={turn.safety ? "hint" : "welcome"} size={32} />
              <div className={t.replyText} data-user-text="">{turn.lac}</div>
            </div>
            {onSpeak && (
              <div className={t.replyActions}>
                <button type="button" className={t.replyActionBtn} aria-label="Đọc to" onClick={() => onSpeak(turn.lac)}>
                  <Icon name="speaker" size={16} />
                </button>
              </div>
            )}
            {turn.safety && (
              <div className={t.replySafety}>
                <Link className={t.safetyLink} href="/gioi-thieu/nguoi-lon">
                  <Icon name="family" size={18} />Tìm người lớn
                </Link>
              </div>
            )}
          </div>
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
}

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
