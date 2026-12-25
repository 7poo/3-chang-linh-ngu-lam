"use client";
// Phần hiển thị của Hỏi bài: không giữ đáp án, không tự chấm. Mọi "đúng/sai", gợi ý và kết quả do máy chủ trả (useLesson).
import { useEffect, useState, type CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import type { LessonFacts } from "@/lib/api";
import css from "./hoi.module.css";

function Dots({ n, offset = 0 }: { n: number; offset?: number }) {
  const rows: number[] = [];
  for (let left = n; left > 0; left -= 5) rows.push(Math.min(5, left));
  return (
    <span className={css.dotGrid} aria-hidden="true">
      {rows.map((g, i) => (
        <span key={i} className={css.dotRow}>
          {Array.from({ length: g }, (_, k) => (
            <i key={k} style={{ "--dot-delay": `${Math.min(offset + i * 5 + k, 14) * 28}ms` } as CSSProperties} />
          ))}
        </span>
      ))}
    </span>
  );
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
          {r.dots && !compact && <Dots n={r.value} offset={i * 3} />}
        </div>
      ))}
    </div>
  );
}

/** Tia sáng ăn mừng một lần quanh phép tính thắng: chỉ SVG trang trí, không chữ, tự dừng <= 600ms. */
export function SparkleBurst() {
  return (
    <svg className={css.sparkles} viewBox="0 0 220 90" aria-hidden="true">
      <path className={css.sp1} d="M22 22l3-8 3 8 8 3-8 3-3 8-3-8-8-3z" />
      <path className={css.sp2} d="M196 20l2.5-7 2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5z" />
      <path className={css.sp3} d="M34 70l2-6 2 6 6 2-6 2-2 6-2-6-6-2z" />
      <path className={css.sp4} d="M186 68l2.5-6.5 2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5z" />
      <circle className={css.sp5} cx="12" cy="48" r="3.5" />
      <circle className={css.sp6} cx="208" cy="46" r="3.5" />
    </svg>
  );
}

/** Gợi ý theo nấc nằm NGAY trong câu của Lạc (không thêm hộp): mức 1–3 là câu mới nhất, mức 4 là cách làm từng dòng. */
export function HintSay({ level, lines, miss }: { level: number; lines: string[]; miss: boolean }) {
  const clean = lines.map((l) => l.trim()).filter(Boolean);
  const worked = level >= 4;
  const steps = worked ? clean.flatMap((l) => l.split(/(?<=\.)\s+/).filter(Boolean)) : clean.slice(-1);
  return (
    <span className={css.hint} data-testid="hint" data-level={level}>
      <span className="sr-only">{worked ? "Cách làm: " : `Gợi ý ${level}: `}</span>
      {miss && !worked && <span>Chưa đúng. </span>}
      {steps.map((s, i) => <span key={i} className={worked ? css.hintStep : undefined}>{s}</span>)}
    </span>
  );
}

/** Máy cảm ứng hoặc màn hẹp: không bật bàn phím của máy, bé bấm phím số trên màn. */
export function useTouch() {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(pointer: coarse), (max-width: 720px)");
    const on = () => setTouch(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return touch;
}

/** Bàn phím số, hiện ở mọi máy (máy tính bấm chuột hoặc gõ phím đều được). Chỉ đổi chuỗi số, tối đa 6 chữ số. */
export function Keypad({ value, onChange, disabled, go }: { value: string; onChange: (v: string) => void; disabled?: boolean; go: { disabled?: boolean; label: string; form: string } }) {
  const add = (d: string) => onChange(typeDigit(value, d));
  return (
    <div className={css.keys} role="group" aria-label="Bàn phím số" onMouseDown={(e) => e.preventDefault() /* bấm chuột không giữ tiêu điểm ở phím, kẻo Enter gõ thêm số đó lần nữa */}>
      {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => <button key={d} type="button" className={css.key} disabled={disabled} onClick={() => add(d)}>{d}</button>)}
      <button type="button" className={css.key} disabled={disabled || !value} aria-label="Xóa" onClick={() => onChange(value.slice(0, -1))}><span aria-hidden="true">⌫</span></button>
      <button type="button" className={css.key} disabled={disabled} onClick={() => add("0")}>0</button>
      <button type="submit" form={go.form} className={`${css.key} ${css.keyGo}`} data-cta="" aria-label={go.label} disabled={go.disabled}><Icon name="check" size={30} strokeWidth={2.6} /></button>
    </div>
  );
}
export const typeDigit = (value: string, d: string) => (value + d).replace(/^0+(?=\d)/, "").slice(0, 6);
