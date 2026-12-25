"use client";
// Ô "tự nghĩ" (docs/33 mục 5): một dòng và ba gợi ý chạm được. Mọi chữ qua guardInput TRƯỚC; chưa "ok" thì không đi đâu cả.
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { guardInput, PRIVATE_LINE } from "@/lib/companion/guard";
import c from "./say.module.css";

type Props = {
  placeholder: string;
  ideas: string[];
  max?: number;
  busy?: boolean;
  onSay(text: string): void;
  onDanger(): void;
};

export function SayInput({ placeholder, ideas, max = 60, busy, onSay, onDanger }: Props) {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");

  function send(raw: string) {
    const t = raw.trim();
    if (busy) return;
    if (!t) return setNote("Con gõ vài chữ, hoặc chạm một ý ở dưới nhé.");
    const g = guardInput(t);
    if (g === "private") return setNote(PRIVATE_LINE);
    setText(""); setNote("");
    if (g === "danger") return onDanger();
    onSay(t);
  }

  return (
    <div className={c.say}>
      <form className={c.bar} onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <input className={c.input} value={text} maxLength={max} placeholder={placeholder} aria-label={placeholder}
          autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="send"
          onChange={(e) => { setText(e.target.value); setNote(""); }}
          onKeyDown={(e) => { if (e.key === "Enter" && e.nativeEvent.isComposing) e.preventDefault(); }} />
        <button type="submit" className={c.send} aria-label="Gửi" title="Gửi"><Icon name="send" size={24} /></button>
      </form>
      {note && <p className={c.note} role="alert">{note}</p>}
      <div className={c.ideas}>
        {ideas.map((i) => <button key={i} type="button" className={c.idea} onClick={() => send(i)}>{i}</button>)}
      </div>
    </div>
  );
}
