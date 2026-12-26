"use client";
// "Thử số khác" (docs/39): đề cùng dạng ngay trong khung chat. Máy chủ sinh đề, giữ đáp án và chấm.
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Keypad } from "@/components/tutor/Keypad";
import { call } from "@/lib/api";
import type { TryReply, TryView } from "@/lib/tutor/contract";
import { TryPicture } from "./TryPicture";
import css from "./try.module.css";

type Shown = Extract<TryReply, { kind: "shown" }>;
const path = (id: string) => `/api/tutor/${encodeURIComponent(id)}/try`;

export function TryCard({ lessonId, onRight, onLost }: { lessonId: string; onRight: () => void; onLost: (e: unknown) => void }) {
  const [task, setTask] = useState<TryView | null>(null);
  const [value, setValue] = useState("");
  const [state, setState] = useState<"asking" | "wrong" | "right" | "shown">("asking");
  const [say, setSay] = useState("");
  const [method, setMethod] = useState<Shown | null>(null);
  const [busy, setBusy] = useState(false);
  const [solved, setSolved] = useState("");
  const lost = useRef(onLost);
  lost.current = onLost;

  const load = useCallback(async (from: string) => {
    try {
      const r = await call<{ try: TryView | null }>("POST", path(from), {});
      // Bài không có đề cùng dạng thì không hiện thẻ.
      if (!r.try) return;
      setTask(r.try); setValue(""); setState("asking"); setSay(""); setMethod(null); setSolved("");
    } catch (e) { lost.current(e); }
  }, []);
  useEffect(() => { void load(lessonId); }, [lessonId, load]);

  async function submit() {
    if (!task || !value || busy) return;
    setBusy(true);
    try {
      const r = await call<TryReply>("POST", `${path(task.id)}/answer`, { value });
      if (r.kind === "unread") setSay(r.say);
      else if (r.kind === "right") { setState("right"); setSolved(`${value}${task.unit ? ` ${task.unit}` : ""}`); setSay(""); onRight(); }
      else if (r.kind === "wrong") { setState("wrong"); setSay("Chưa đúng. Con nhìn hình rồi thử lại nhé."); setValue(""); }
      else if (r.kind === "shown") { setState("shown"); setSay(""); setMethod(r); }
      else if (r.right) { setState("right"); setSolved(r.answer); setSay(""); onRight(); }
      else { setState("shown"); setSay(""); setMethod({ kind: "shown", answer: r.answer, lines: r.lines }); }
    } catch (e) {
      lost.current(e);
      setSay("Chưa gửi được. Con thử lại nhé.");
    } finally { setBusy(false); }
  }

  if (!task) return null;
  const open = state === "asking" || state === "wrong";
  return (
    <section className={css.card} data-testid="try-card" data-state={state} aria-label="Thử số khác">
      <h2 className={css.title}><Icon name="pencil" size={20} />Thử số khác</h2>
      <p className={css.problem}>{task.problem}</p>
      {task.picture && <TryPicture p={task.picture} show={state !== "asking"} />}
      {say && <p className={css.say} role="status">{say}</p>}
      {open && (
        <form onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <label className={css.answer}>
            <span className="sr-only">Đáp số của con</span>
            <input data-testid="try-input" value={value} inputMode="none" autoComplete="off" placeholder="?" onChange={(e) => setValue(e.target.value.replace(/[^\d,/ ]/g, "").slice(0, 12))} />
            {task.unit && <b>{task.unit}</b>}
          </label>
          <Keypad value={value} onChange={setValue} onSubmit={() => void submit()} disabled={busy} comma={task.comma} slash={task.slash} />
        </form>
      )}
      {state === "right" && (
        <>
          <p className={css.yes} role="status"><Icon name="check" size={26} strokeWidth={2.8} />Đúng rồi: {solved}</p>
          <button type="button" className={css.again} onClick={() => void load(task.id)}>Thử số khác nữa</button>
        </>
      )}
      {state === "shown" && method && (
        <>
          <div className={css.method} role="status">
            <p>Mình làm cùng con nhé.</p>
            {method.lines.map((l) => <p key={l}>{l}</p>)}
            <p><b>Đáp số: {method.answer}</b></p>
          </div>
          <button type="button" className={css.again} onClick={() => void load(task.id)}>Làm đề mới</button>
        </>
      )}
    </section>
  );
}
