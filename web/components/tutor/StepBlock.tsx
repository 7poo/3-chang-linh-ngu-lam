"use client";
// Một bước trong cuốn vở: tên, lời Lạc, dòng viết vào vở, chỗ bé điền. Chạm bước cũ để hỏi lại.
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { splitBlank } from "@/lib/tutor/player";
import type { StepView } from "@/lib/tutor/contract";
import { Keypad, typeKey } from "./Keypad";
import css from "./tutor.module.css";

export type Note = { say: string; kind: "hint" | "shown" | "right" };

export type AskProps = {
  value: string;
  onValue: (v: string) => void;
  /** Trả lời; null là "Chỉ mình". */
  onAnswer: (v: string | null) => void;
  onLost: () => void;
  busy: boolean;
  touch: boolean;
  comma: boolean;
  slash: boolean;
  wrong: ReadonlySet<string>;
  wrongShake?: number;
  heard: string | null;
  onHeard: (yes: boolean) => void;
  picked: number;
};

type Props = {
  step: StepView; n: number; current: boolean; speaking: string | null; waiting: boolean; chosen: boolean; dim: boolean;
  note?: Note; ask?: AskProps; onPick: () => void; blockRef?: Ref<HTMLLIElement>; children?: ReactNode;
};

const TICK = { alone: "Con tự làm", hinted: "Làm được sau gợi ý", shown: "Lạc chỉ", read: "Đã nghe" };

export function StepBlock({ step: s, n, current, speaking, waiting, chosen, dim, note, ask, onPick, blockRef, children }: Props) {
  const open = !!s.ask && !s.done;
  const full = current || chosen;
  const line = (text: string) => <span className={speaking === text ? css.said : undefined}>{text}</span>;
  const write = s.write;
  const blank = s.ask?.kind === "number" || s.ask?.kind === "choice" ? (write ? splitBlank(write) : null) : null;
  const got = s.ask?.kind === "choice" ? s.ask.options.find((o) => o.id === s.got || o.label === s.got)?.label ?? s.got : s.got;
  const unit = s.ask?.kind === "number" ? s.ask.unit : undefined;

  const input = useRef<HTMLInputElement>(null);
  const [shaking, setShaking] = useState(false);
  // Máy tính: tới câu hỏi là gõ được ngay. Cảm ứng thì không bật bàn phím của máy.
  useEffect(() => { if (ask && !ask.touch && waiting && s.ask?.kind === "number") input.current?.focus({ preventScroll: true }); }, [ask?.touch, waiting, s.ask?.kind]); // eslint-disable-line react-hooks/exhaustive-deps
  // Lắc nhẹ ô trống khi nhập chưa đúng (giá trị đã xóa ngay ở 0ms).
  useEffect(() => {
    if (!ask?.wrongShake) { setShaking(false); return; }
    setShaking(false);
    const raf = requestAnimationFrame(() => setShaking(true));
    const t = window.setTimeout(() => setShaking(false), 240);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(t); };
  }, [ask?.wrongShake]);

  const field = ask && s.ask?.kind === "number" ? (
    <span className={css.blankWrap}>
      <input ref={input} className={`${css.blank} ${shaking ? css.blankShake : ""}`} data-testid="blank" aria-label={s.ask.prompt} inputMode={ask.touch ? "none" : "decimal"} autoComplete="off" value={ask.value}
        size={Math.max(2, ask.value.length)} placeholder="?" disabled={ask.busy}
        onChange={(e) => ask.onValue([...e.target.value.replace(".", ",")].filter((c) => /[\d,/ ]/.test(c)).reduce((a, c) => (c === " " ? a : typeKey(a, c)), ""))}
        onKeyDown={(e) => { if (e.key === "Enter" && ask.value) { e.preventDefault(); ask.onAnswer(ask.value); } }} />
      {unit && !blank?.[1].trim().startsWith(unit) && <span className={css.unit}>{unit}</span>}
    </span>
  ) : <span className={css.blank} data-testid="blank">{s.done ? got ?? "?" : "?"}</span>;

  return (
    <li ref={blockRef} data-step={s.id} data-n={n} className={`${css.step} ${current && !chosen ? css.current : ""} ${chosen ? css.chosen : ""} ${dim ? css.dim : ""}`}>
      <button type="button" className={css.stepHead} onClick={onPick} aria-label={`Bước ${n}: ${s.title}. Hỏi lại bước này`} aria-expanded={chosen}>
        <span className={`${css.num} ${s.done && s.done !== "read" ? css.numDone : ""}`} aria-hidden="true">{s.done && s.done !== "read" ? <Icon name="check" size={18} strokeWidth={3} /> : n}</span>
        <span className={css.stepTitle}>{s.title}</span>
        {speaking !== null && current ? <span className={css.bars} aria-hidden="true"><i /><i /><i /></span> : <Icon name="help" size={20} />}
      </button>
      {full && <p className={css.say}>{line(s.say)}</p>}
      {(write || field) && (write || (s.ask?.kind === "number")) && (
        <p key={full ? "now" : "old"} className={`${css.write} ${current && !s.done ? css.wipe : ""}`}>
          {blank ? <>{blank[0]}{field}{blank[1]}</> : write}
          {!blank && s.ask?.kind === "number" && <span className={css.answerRow}>{write ? "Đáp: " : ""}{field}</span>}
        </p>
      )}
      {s.done && s.done !== "read" && full && <p className={css.tick}><Icon name="check" size={18} strokeWidth={3} />{TICK[s.done]}</p>}
      {note && full && (
        <p key={`${note.kind}-${note.say}`} className={`${css.note} ${note.kind === "hint" ? css.noteHint : css.noteOk}`} data-note={note.kind}>
          <Lac pose={note.kind === "right" ? "success" : "hint"} size={40} activity={note.kind === "right" ? "celebrating" : speaking === note.say ? "speaking" : "idle"} />
          <span>{line(note.say)}</span>
        </p>
      )}
      {s.done && full && s.after?.say && <p className={css.say}>{line(s.after.say)}</p>}
      {s.done && s.after?.write && <p className={`${css.write} ${current ? css.wipe : ""}`}>{s.after.write}</p>}

      {ask && open && (
        <div className={css.ask} data-ask="">
          {/* Câu hỏi trùng y dòng vở thì không viết hai lần, chỉ để trình đọc màn hình nghe. */}
          <p className={s.ask!.prompt === write ? "sr-only" : css.prompt}>{s.ask!.prompt}</p>
          {ask.heard !== null ? (
            <div className={css.heard} role="group" aria-label="Mình nghe có đúng không?">
              <p>Con nói <b>{ask.heard}</b>, đúng không?</p>
              <button type="button" className={css.primary} onClick={() => ask.onHeard(true)}><Icon name="check" />Đúng</button>
              <button type="button" className={css.secondary} onClick={() => ask.onHeard(false)}><Icon name="mic" />Nói lại</button>
            </div>
          ) : s.ask!.kind === "number" ? (
            <Keypad value={ask.value} onChange={ask.onValue} onSubmit={() => ask.value && ask.onAnswer(ask.value)} disabled={ask.busy} comma={ask.comma} slash={ask.slash} />
          ) : s.ask!.kind === "choice" ? (
            <div className={css.choices} role="group" aria-label={s.ask!.prompt}>
              {s.ask!.options.map((o) => (
                <button key={o.id} type="button" className={`${css.choice} ${ask.wrong.has(o.id) ? css.choiceWrong : ""}`} disabled={ask.busy} onClick={() => ask.onAnswer(o.id)}>{o.label}</button>
              ))}
            </div>
          ) : (
            <p className={css.tapHint}><Icon name="hand" size={22} />{s.ask!.need > 1 ? `Chạm ${s.ask!.need} chỗ trên hình (${ask.picked}/${s.ask!.need})` : "Chạm vào hình"}</p>
          )}
          <div className={css.askBtns}>
            <button type="button" className={css.ghost} onClick={ask.onLost}><Icon name="help" />Chưa hiểu</button>
            <button type="button" className={css.ghost} disabled={ask.busy} onClick={() => ask.onAnswer(null)}><Icon name="eye" />Chỉ mình</button>
          </div>
        </div>
      )}
      {children}
    </li>
  );
}
