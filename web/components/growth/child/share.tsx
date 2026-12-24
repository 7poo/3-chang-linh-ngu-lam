"use client";
// Gửi điều con kể. An toàn (docs/28 mục 5): người con sợ có thể chính là người sẽ đọc, nên kiểm từ khóa TRƯỚC khi gửi; chưa gửi gì tới khi con chọn.
import Link from "next/link";
import { useRef, useState } from "react";
import { friendly, newKey, type ChildShare } from "@/lib/api";
import { hasDangerWords, SAFETY_LINE } from "@/lib/growth-catalog";
import { useStore } from "@/lib/store";
import c from "./child.module.css";

export const textsOf = (b: ChildShare) => (b.kind === "reflection" ? [b.happy, b.hard, b.try].filter(Boolean).join(" ") : b.text ?? "");
export type Stage = "idle" | "held" | "sent" | "kept";

export function useShare() {
  const { journal } = useStore();
  const [stage, setStage] = useState<Stage>("idle");
  const [held, setHeld] = useState<ChildShare | null>(null);
  const [safety, setSafety] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ code: string; text: string } | null>(null);
  const key = useRef({ value: newKey(), sig: "" });
  const sending = useRef(false);
  async function deliver(body: ChildShare, done: (sent: ChildShare) => void) {
    if (sending.current) return;
    sending.current = true;
    const sig = JSON.stringify(body);
    if (key.current.sig && key.current.sig !== sig) key.current.value = newKey();
    key.current.sig = sig;
    setBusy(true); setError(null);
    try {
      const r = await journal.share(body, key.current.value);
      key.current = { value: newKey(), sig: "" };
      setHeld(null); setSafety(r.safety); setStage("sent"); done(body);
    } catch (e) { setError({ code: (e as { code?: string })?.code ?? "", text: friendly(e) }); }
    setBusy(false); sending.current = false;
  }
  return {
    stage, safety, busy, error,
    submit(body: ChildShare, done: (sent: ChildShare) => void) {
      if (hasDangerWords(textsOf(body))) { setHeld(body); setStage("held"); setError(null); return; }
      void deliver(body, done);
    },
    sendHeld(done: (sent: ChildShare) => void) { if (held) void deliver(held, done); },
    drop(done: () => void) { setHeld(null); setStage("kept"); setError(null); done(); },
    reset() { setHeld(null); setStage("idle"); setSafety(false); setError(null); },
  };
}

/** Lời nhắn bình tĩnh: không đỏ, không hỏi vì sao. */
export function Care() {
  return (
    <div className={c.care} data-safety="">
      <p>{SAFETY_LINE}</p>
      <Link href="/gioi-thieu/nguoi-lon" className="btn">Tìm người lớn</Link>
    </div>
  );
}
export function Held({ onSend, onDrop, busy }: { onSend: () => void; onDrop: () => void; busy: boolean }) {
  return (
    <div className={c.held} data-held="">
      <Care />
      <div className={c.pair}>
        <button type="button" className="btn" disabled={busy} onClick={onSend}>Gửi cho ba mẹ</button>
        <button type="button" className="btn" disabled={busy} onClick={onDrop}>Không gửi</button>
      </div>
    </div>
  );
}
export const sentMessage = (stage: Stage) => (stage === "sent" ? "Đã gửi cho ba mẹ." : stage === "kept" ? "Đã bỏ, không gửi đi đâu cả." : "");
