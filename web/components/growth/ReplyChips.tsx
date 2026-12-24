"use client";
// Ba mẹ đáp điều con kể bằng một lời có sẵn (docs/30 3.3). Không hiện con đã đọc hay chưa.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { friendly } from "@/lib/api";
import { PARENT_REPLIES, REPLY_LABEL, type ParentReply } from "@/lib/growth-catalog";
import type { JourneyEvent } from "@/lib/growth";
import { useStore } from "@/lib/store";
import r from "./reply.module.css";

/** Cuốn sổ tải lại sau khi đáp, để đổi trang không thấy lời cũ. */
export const RepliedContext = createContext<() => void>(() => {});
/** Phát sau khi đáp (hoặc bỏ đáp) thành công: dòng "Con vừa kể một chuyện" nằm ngoài cuốn sổ cũng tải lại. */
export const REPLIED_EVENT = "lac:replied";

/** open: trang ngày bày sẵn bốn lời; chỗ khác gấp sau một nút để khỏi nhiều chữ. short: tờ lịch Tháng chỉ còn một chữ trên nút. */
export function ReplyChips({ event, open: startOpen = false, short }: { event: JourneyEvent; open?: boolean; short?: boolean }) {
  const { journal } = useStore();
  const onReplied = useContext(RepliedContext);
  const [value, setValue] = useState<ParentReply | null>(event.reply ?? null);
  const [open, setOpen] = useState(startOpen);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sending = useRef(false);
  useEffect(() => { if (!sending.current) setValue(event.reply ?? null); }, [event.reply]);
  if (event.teller !== "con" || event.source !== "entry") return null;
  async function pick(next: ParentReply | null) {
    if (sending.current) return;
    sending.current = true;
    const before = value;
    setValue(next); setBusy(true); setError("");
    try { await journal.reply(event.refId, next); onReplied(); window.dispatchEvent(new Event(REPLIED_EVENT)); }
    catch (e) { setValue(before); setError(friendly(e)); }
    setBusy(false); sending.current = false;
  }
  return (
    <div className={r.box} data-reply-box={event.refId}>
      {!startOpen && (
        <button type="button" className={r.toggle} aria-expanded={open} data-answered={value || undefined} aria-label={short ? (value ? `Đã đáp: ${REPLY_LABEL[value]}` : "Đáp con") : undefined} onClick={() => setOpen(!open)}>
          {short ? (value ? "✓ Đáp" : "Đáp") : value ? <>Đã đáp: {REPLY_LABEL[value]}</> : "Đáp con"}
        </button>
      )}
      {open && (
        <>
          <div className={r.chips} role="group" aria-label="Đáp con bằng một lời">
            {PARENT_REPLIES.map((p) => (
              <button key={p} type="button" data-reply={p} aria-pressed={value === p} disabled={busy} onClick={() => void pick(value === p ? null : p)}>{REPLY_LABEL[p]}</button>
            ))}
          </div>
          <p className={r.caption}>Con sẽ thấy lời này{value && <button type="button" disabled={busy} onClick={() => void pick(null)}>Bỏ lời đáp</button>}</p>
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
