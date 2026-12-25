"use client";
// "Tính cùng Lạc" (docs/36): đề máy chưa chắc cách giải. Bé tự chọn số và phép tính, máy chỉ kiểm phép tính, không đoán đáp số.
// Chạy trọn trong trình duyệt (lib/tutor/workpad.ts). Không khen "đúng đáp số", không sao, không lưu.
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import { prefersReducedMotion, useReportVoiceActivity } from "@/lib/motion";
import { AGAIN, EMPTY, GUIDE, INTRO, OPS, OP_NAMES, accept, blocked, canRemain, expression, finish, judge, lineText, numbersIn, pickNum, pickOp, questionSpans, ready, removeLast, type Num, type Op, type Pad, type Val } from "@/lib/tutor/workpad";
import type { Voice } from "./Composer";
import { Keypad, typeKey } from "./Keypad";
import css from "./tutor.module.css";

/** Đề nguyên văn: số là nút chạm được, câu đang hỏi được tô nhẹ. */
function Problem({ text, onPick, disabled }: { text: string; onPick: (n: Val) => void; disabled: boolean }) {
  const nums = numbersIn(text), asked = questionSpans(text);
  const cuts = [...new Set([0, text.length, ...nums.flatMap((n) => [n.start, n.end]), ...asked.flat()])].sort((a, b) => a - b);
  return (
    <p className={css.problem} data-user-text="">
      {cuts.slice(0, -1).map((from, i) => {
        const n: Num | undefined = nums.find((x) => x.start <= from && from < x.end);
        if (n && n.start !== from) return null;
        const hot = asked.some(([a, b]) => a <= from && from < b);
        const body = n ? <button type="button" className={css.num} data-num="" disabled={disabled} onClick={() => onPick(n)}>{text.slice(n.start, n.end)}</button> : text.slice(from, cuts[i + 1]);
        return hot ? <mark key={from} className={css.asked}>{body}</mark> : <span key={from}>{body}</span>;
      })}
    </p>
  );
}

export function WorkPad({ text, voice, active, onNew, onEdit, onShow, showError }: {
  text: string; voice: Voice; active: boolean; onNew: () => void; onEdit: (text: string) => void; onShow: (expression: string) => void; showError: string;
}) {
  const [pad, setPad] = useState<Pad>(EMPTY);
  const [value, setValue] = useState("");
  const [say, setSay] = useState<string[]>([INTRO]);
  const [guide, setGuide] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [shaking, setShaking] = useState(false);
  const entry = useRef<HTMLDivElement>(null);
  const v = useRef(voice);
  useEffect(() => { v.current = voice; });
  useReportVoiceActivity(active && voice.speaking ? "speaking" : "idle");

  // Lạc đọc lời đang hiện; đổi lời, tắt tiếng hay rời màn thì im.
  const spoken = say.join(" ");
  const loud = voice.on && voice.canSpeak && active;
  useEffect(() => {
    if (!loud) return;
    void v.current.speak(spoken);
    return () => v.current.stop();
  }, [say, loud]); // eslint-disable-line react-hooks/exhaustive-deps

  const waiting = ready(pad) && !blocked(pad);
  // Hiện bàn phím (hay thêm nút bên trên nó) thì đưa trọn vào màn.
  useEffect(() => {
    if (waiting) entry.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [waiting, pad.wrong]);

  useEffect(() => {
    if (!pad.wrong) { setShaking(false); return; }
    setShaking(false);
    const raf = requestAnimationFrame(() => setShaking(true));
    const t = window.setTimeout(() => setShaking(false), 240);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(t); };
  }, [pad.wrong]);

  const set = (next: Pad) => {
    v.current.stop(); setPad(next); setValue(""); setDone(false);
    const no = blocked(next);
    if (no) setSay([no]);
  };
  function submit() {
    if (!waiting || !value) return;
    v.current.stop();
    const line = judge(pad, value);
    if (line) { setPad(accept(pad, line)); setSay([`${lineText(line)}. Con làm đúng phép tính này.`]); }
    else { setPad({ ...pad, wrong: pad.wrong + 1 }); setSay([AGAIN]); }
    setValue("");
  }

  useEffect(() => {
    if (!active || !waiting) return;
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || t.closest("input, textarea")) return;
      if (/^[\d,./]$/.test(e.key)) { e.preventDefault(); setValue((x) => typeKey(x, e.key === "." ? "," : e.key)); }
      else if (e.key === "Backspace") { e.preventDefault(); setValue((x) => x.slice(0, -1)); }
      else if (e.key === "Enter" && !t.closest("button, a")) { e.preventDefault(); submit(); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });

  const named = guide === 2 && !pad.op;
  const step = (i: number) => { setGuide(i); setSay([GUIDE[i]]); };
  const results = pad.lines.flatMap((l) => (l.rest ? [l.result, l.rest] : [l.result]));
  const pick = (n: Val) => set(pickNum(pad, n));

  return (
    <div className={`${css.lesson} ${css.pad}`} data-testid="workpad">
      {active && <FocusMode />}
      <KidHeader title="Tính cùng Lạc" onBack={onNew} backLabel="Về chỗ hỏi">
        {voice.canSpeak && (
          <button type="button" className={css.headBtn} aria-label="Tiếng của Lạc" aria-pressed={voice.on} onClick={() => voice.setOn(!voice.on)}>
            <Icon name="speaker" size={24} />{!voice.on && <span className={css.slash} aria-hidden="true" />}
          </button>
        )}
        <button type="button" className={css.headBtn} aria-label="Bài mới" title="Bài mới" onClick={onNew}><Icon name="plus" size={26} /></button>
      </KidHeader>

      <div className={css.says}>
        <Lac pose={done ? "success" : "hint"} size={56} activity={done ? "celebrating" : active && voice.speaking ? "speaking" : "idle"} />
        <div aria-live="polite">{say.map((s) => <p key={s}>{s}</p>)}</div>
      </div>

      <Problem text={text} onPick={pick} disabled={ready(pad)} />

      {(pad.lines.length > 0 || pad.a) && (
        <div className={css.paper} aria-label="Vở của con" role="group">
          {pad.lines.map((l, i) => <p key={i} className={css.workLine} data-testid="work-line">{lineText(l)}</p>)}
          {pad.a && (
            <p data-testid="work-now">{expression(pad)}{ready(pad) ? <> = <span className={`${css.answer} ${shaking ? css.blankShake : ""}`} data-testid="work-answer">{value || "?"}</span></> : " …"}</p>
          )}
        </div>
      )}
      {results.length > 0 && (
        <div className={css.results} role="group" aria-label="Số con vừa tính được">
          {results.map((r, i) => <button key={i} type="button" className={`${css.num} ${css.resultChip}`} disabled={ready(pad)} onClick={() => pick(r)}>{r.s}</button>)}
        </div>
      )}

      {!done && (
        <div className={`${css.ops} ${named ? css.opsNamed : ""}`} role="group" aria-label="Phép tính">
          {OPS.map((op: Op) => (
            <button key={op} type="button" className={css.key} aria-label={OP_NAMES[op] + " " + op} aria-pressed={pad.op === op} disabled={!pad.a} onClick={() => set(pickOp(pad, op))}>
              {op}{named && <small>{OP_NAMES[op]}</small>}
            </button>
          ))}
        </div>
      )}

      {waiting && (
        <div ref={entry} className={css.entry}>
          <div className={css.entryBtns}>
            {canRemain(pad) && <button type="button" className={css.secondary} disabled={!/\d$/.test(value) || value.includes("dư")} onClick={() => setValue(value + " dư ")}>Có số dư</button>}
            {pad.wrong >= 2 && <button type="button" className={css.secondary} onClick={() => { v.current.stop(); onShow(expression(pad)); }}><Icon name="eye" />Xem cách tính</button>}
          </div>
          {showError && <p role="status">{showError}</p>}
          <Keypad value={value} onChange={(x) => setValue(x.replace(/ dư?$/, ""))} onSubmit={submit} comma slash />
        </div>
      )}

      <div className={css.tools}>
        {(pad.a || pad.lines.length > 0) && <button type="button" className={css.secondary} onClick={() => { set(removeLast(pad)); setSay([pad.a ? "Mình xóa dòng đang viết rồi." : "Mình xóa dòng cuối rồi."]); }}><Icon name="trash" />Xóa dòng cuối</button>}
        {!done && pad.lines.length > 0 && !pad.a && <button type="button" className={css.primary} onClick={() => { setDone(true); setGuide(null); setSay(finish(text, pad)); window.scrollTo(0, 0); }}><Icon name="check" />Đây là đáp số</button>}
        {!done && (guide === null
          ? <button type="button" className={css.secondary} onClick={() => step(0)}><Icon name="help" />Chưa biết bắt đầu từ đâu</button>
          : guide < 2 && <button type="button" className={css.secondary} onClick={() => step(guide + 1)}>Câu tiếp theo<Icon name="arrowRight" /></button>)}
        <button type="button" className={css.ghost} onClick={() => onEdit(text)}><Icon name="edit" size={20} />Viết lại đề</button>
        {done && <button type="button" className={css.secondary} onClick={onNew}><Icon name="plus" />Hỏi câu khác</button>}
      </div>
    </div>
  );
}
