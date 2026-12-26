"use client";
// Điều con tự chọn chia sẻ, từng lần có giờ; ba mẹ đáp lại bằng một lời có sẵn.
import { useState } from "react";
import { MoodFace } from "@/components/scene";
import { MOOD_LABEL, PARENT_REPLIES, REPLY_LABEL, type Mood, type ParentReply } from "@/lib/growth-catalog";
import { replyEntry } from "../data";
import { clock, dayName, moodWord } from "../words";
import s from "./parent.module.css";

export type Told = { id: string; at: number; day: string; mood?: Mood; text?: string; reply?: ParentReply };

export function Share({ told, demo, dated, onSent }: { told: Told; demo: boolean; dated?: boolean; onSent: () => void }) {
  const [sent, setSent] = useState<ParentReply | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const reply = sent ?? told.reply ?? null;
  const what = told.mood ? `Con thấy ${moodWord(told.mood)}` : "Con kể";
  async function send(r: ParentReply) {
    setBusy(true); setError("");
    try {
      if (!demo) await replyEntry(told.id, r);
      setSent(r); setOpen(false); onSent();
    } catch { setError("Chưa gửi được. Thử lại nhé."); }
    setBusy(false);
  }
  return (
    <li className={s.share}>
      <div className={s.row}>
        {told.mood && <MoodFace mood={told.mood} size={48} title={MOOD_LABEL[told.mood]} />}
        <p className={s.grow}>
          <b>{what}</b>
          <span className={s.muted}>{dated ? `${dayName(told.day)}, ` : ""}{clock(told.at)}</span>
          {told.text && <q data-user-text="">{told.text}</q>}
        </p>
        <button type="button" className={reply ? s.done : s.outline} aria-expanded={open} aria-label={reply ? `Đổi lời đáp: ${what}` : `Đáp lời: ${what}`} onClick={() => setOpen(!open)}>{reply ? "Đã đáp" : "Đáp lời"}</button>
      </div>
      {reply && !open && <p className={s.muted}>Đã gửi: {REPLY_LABEL[reply]}</p>}
      {open && (
        <div className={s.replies} role="group" aria-label="Gửi lại con một lời">
          {PARENT_REPLIES.map((r) => <button key={r} type="button" disabled={busy} aria-pressed={r === reply} onClick={() => void send(r)}>{REPLY_LABEL[r]}</button>)}
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </li>
  );
}
