"use client";
// Phần hiển thị của Hỏi bài: không giữ đáp án, không tự chấm. Mọi "đúng/sai", gợi ý và kết quả do máy chủ trả (useLesson).
import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Lac, type LacPose } from "@/components/Lac";
import type { LessonFacts } from "@/lib/api";
import css from "./hoi.module.css";

/** Lạc + MỘT câu ngắn. `say` là nội dung đã soạn sẵn (không phải lời của model). */
export function Says({ pose = "hint", size = 72, children, after }: { pose?: LacPose; size?: number; children: ReactNode; after?: ReactNode }) {
  return (
    <div className={css.says} data-testid="lac-say">
      <Lac pose={pose} size={size} />
      <div className={css.bubbleT} role="status">{children}</div>
      {after}
    </div>
  );
}

function Dots({ n }: { n: number }) {
  const rows: number[] = [];
  for (let left = n; left > 0; left -= 5) rows.push(Math.min(5, left));
  return <span className={css.dotGrid} aria-hidden="true">{rows.map((g, i) => <span key={i} className={css.dotRow}>{Array.from({ length: g }, (_, k) => <i key={k} />)}</span>)}</span>;
}

/** Minh họa dữ kiện (BE09/10) do máy chủ trả: số + chấm, chỉ cộng/trừ số nhỏ, không chứa kết quả. Không có thì không hiện gì, đề chữ vẫn đủ. */
export function Facts({ facts, compact }: { facts: LessonFacts; compact?: boolean }) {
  if (!facts) return null;
  // Không đặt nhãn truy cập nhắc lại nội dung bên trong (trình đọc màn hình sẽ đọc hai lần).
  return (
    <div className={`${css.facts} ${compact ? css.factsSm : ""}`} data-testid="facts">
      {facts.rows.map((r, i) => (
        <div key={r.label} className={`${css.fact} ${i === 1 ? (facts.kind === "add" ? css.add : css.take) : ""}`}>
          <span className={css.factNum}>{r.value}</span>
          <b>{r.label}</b>
          {r.dots && !compact && <Dots n={r.value} />}
        </div>
      ))}
    </div>
  );
}

/** Gợi ý theo nấc: ba bóng đèn sáng dần + MỘT câu của nấc hiện tại. Nấc 4 là cách làm (đã được máy chủ ghi sự kiện). */
export function Hint({ level, lines }: { level: number; lines: string[] }) {
  const last = lines[lines.length - 1];
  if (level <= 0 || !last) return null;
  return (
    <div className={css.hint} data-testid="hint" aria-live="polite">
      <span className={css.bulb} aria-hidden="true">
        <Icon name="bulb" size={32} />
        <span className={css.pips}>{[1, 2, 3].map((n) => <i key={n} className={level >= n || level >= 4 ? css.on : ""} />)}</span>
      </span>
      <span className="sr-only">{level >= 4 ? "Cách làm" : `Gợi ý ${level}`}</span>
      <p>{last}</p>
    </div>
  );
}

/** Có nên hiện bàn phím số trên màn hình? Cảm ứng hoặc màn hẹp thì có; máy có bàn phím thật thì gõ trực tiếp. */
export function usePad() {
  const [pad, setPad] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(pointer: coarse), (max-width: 720px)");
    const on = () => setPad(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return pad;
}

/** Bàn phím số lớn cho bước tính. Chỉ đổi chuỗi số, tối đa 6 chữ số. */
export function Keypad({ value, onChange, disabled, go }: { value: string; onChange: (v: string) => void; disabled?: boolean; go?: { disabled: boolean; label: string } }) {
  const add = (d: string) => onChange((value + d).replace(/^0+(?=\d)/, "").slice(0, 6));
  return (
    <div className={css.keys} role="group" aria-label="Bàn phím số">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => <button key={d} type="button" className={css.key} disabled={disabled} onClick={() => add(d)}>{d}</button>)}
      <button type="button" className={css.key} disabled={disabled || !value} aria-label="Xóa" onClick={() => onChange(value.slice(0, -1))}><span aria-hidden="true">⌫</span></button>
      <button type="button" className={css.key} disabled={disabled} onClick={() => add("0")}>0</button>
      {go ? <button type="submit" className={`${css.key} ${css.keyGo}`} data-cta="" aria-label={go.label} disabled={go.disabled}><Icon name="check" size={30} strokeWidth={2.6} /></button> : <span />}
    </div>
  );
}
