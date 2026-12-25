"use client";
// docs/34 mục 4: các món trên mặt bàn làm việc: chọn kiểu làm, vòng thời gian, đếm nhịp, ba mặt.
import { useEffect, useState } from "react";
import { FACES, type Face } from "@/lib/work-lines";
import type { Mode } from "@/lib/work-session";
import css from "./guide.module.css";

const INK = "#253653";
const line = { fill: "none", stroke: INK, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Múi còn lại của đĩa tròn, quét từ đỉnh theo chiều kim đồng hồ. */
function Pie({ part, r = 22, fill }: { part: number; r?: number; fill: string }) {
  if (part >= 0.999) return <circle cx="32" cy="32" r={r} fill={fill} />;
  if (part <= 0) return null;
  const a = part * 2 * Math.PI;
  return <path d={`M32 32 V${32 - r} A${r} ${r} 0 ${part > 0.5 ? 1 : 0} 1 ${32 + r * Math.sin(a)} ${32 - r * Math.cos(a)} Z`} fill={fill} />;
}

const dial = (part: number, color: string) => (
  <><circle cx="32" cy="32" r="28" fill="#fff" stroke={INK} strokeWidth="3" /><Pie part={part} fill={color} /><circle cx="32" cy="32" r="3.5" fill={INK} /></>
);
const numeral = (n: number, color: string) => (
  <>
    <circle cx="32" cy="32" r="28" fill={color} stroke={INK} strokeWidth="3" />
    <text x="32" y="42" textAnchor="middle" fontSize="28" fontWeight="800" fill={INK}>{n}</text>
  </>
);
const MODE: Record<Mode, { label: string; art: React.ReactNode }> = {
  t10: { label: "10 phút", art: dial(10 / 30, "#ffb23e") },
  t15: { label: "15 phút", art: dial(15 / 30, "#ff8748") },
  free: { label: "Không hẹn giờ", art: <><circle cx="32" cy="32" r="28" fill="#e3f4ff" stroke={INK} strokeWidth="3" /><path d="M32 32c-5-8-17-8-17 0s12 8 17 0 17-8 17 0-12 8-17 0z" {...line} /></> },
  tham_tu: { label: "Thám tử", art: <><path d="M38 38l16 16" stroke={INK} strokeWidth="11" strokeLinecap="round" /><path d="M39 39l14 14" stroke="#c9844a" strokeWidth="5" strokeLinecap="round" /><circle cx="26" cy="26" r="20" fill="#bfe6ff" stroke={INK} strokeWidth="3" /><path d="M16 23a11 11 0 0 1 10-9" {...line} stroke="#fff" /></> },
  thuyen_truong: {
    label: "Thuyền trưởng",
    art: (
      <>
        {[0, 45, 90, 135].map((a) => <path key={a} d="M32 4v56" transform={`rotate(${a} 32 32)`} stroke={INK} strokeWidth="7" strokeLinecap="round" />)}
        <circle cx="32" cy="32" r="18" fill="#ffd25c" stroke={INK} strokeWidth="3" /><circle cx="32" cy="32" r="7" fill="#e8392b" stroke={INK} strokeWidth="3" />
      </>
    ),
  },
  thuong: { label: "Cứ làm thôi", art: <><circle cx="32" cy="32" r="28" fill="#daf1df" stroke={INK} strokeWidth="3" /><path d="M18 33l10 10 19-21" {...line} strokeWidth={6} /></> },
  c10: { label: "Đếm tới 10", art: numeral(10, "#ffd25c") },
  c20: { label: "Đếm tới 20", art: numeral(20, "#ffab7a") },
  tu: { label: "Tự làm", art: <><circle cx="32" cy="32" r="28" fill="#eee4ff" stroke={INK} strokeWidth="3" /><circle cx="35" cy="17" r="6" fill="#fff" stroke={INK} strokeWidth="3" /><path d="M32 26l-3 14-10 4M29 40l11 6-2 10M31 29l13 5 7-7M31 29l-11 2-4-8" {...line} /></> },
};
/** Câu hỏi của Lạc trước khi bắt đầu: chính là lời hỏi của hàng nút chọn. */
export const modeQuestion = (modes: Mode[]) => (modes[0] === "t10" ? "Mình làm trong bao lâu?" : modes[0] === "c10" ? "Mình đếm tới mấy nhé?" : "Hôm nay con muốn là ai?");

export function ModeChooser({ modes, value, onPick }: { modes: Mode[]; value: Mode | null; onPick: (m: Mode | null) => void }) {
  return (
    <div className={css.modes} role="group" aria-label="Chọn kiểu làm">
      {modes.map((m) => (
        <button key={m} type="button" data-mode={m} aria-pressed={value === m} onClick={() => onPick(value === m ? null : m)}>
          <svg viewBox="0 0 64 64" aria-hidden="true">{MODE[m].art}</svg>
          <span>{MODE[m].label}</span>
        </button>
      ))}
    </div>
  );
}

const DISC_R = 11;
const DISC_C = 2 * Math.PI * DISC_R;

/** Đĩa vơi dần đặt trên cảnh: không số giây, không chuông. */
export function TimeDisc({ part }: { part: number }) {
  const clamped = Math.max(0, Math.min(1, part));
  const label = part > 0.6 ? "Còn nhiều thời gian" : part > 0.25 ? "Còn chừng một nửa" : part > 0 ? "Sắp hết giờ" : "Hết giờ";
  const color = clamped > 0.25 ? "#4fb0e8" : "#ffb23e";
  const offset = clamped <= 0 ? DISC_C + 0.5 : DISC_C * (1 - clamped);
  return (
    <svg className={css.disc} viewBox="0 0 64 64" role="img" aria-label={label} data-testid="time-disc" data-left={part.toFixed(3)}>
      <circle cx="32" cy="32" r="28" fill="#fff" stroke={INK} strokeWidth="3" />
      <circle
        className={css.discSweep}
        cx="32"
        cy="32"
        r={DISC_R}
        fill="none"
        stroke={color}
        strokeWidth={DISC_R * 2}
        strokeDasharray={`${DISC_C} ${DISC_C + 2}`}
        strokeDashoffset={offset}
        transform="rotate(-90 32 32)"
      />
      <circle cx="32" cy="32" r="3.5" fill={INK} />
    </svg>
  );
}

/** Lạc đếm cùng theo nhịp: bé bấm mới đếm, dừng được, đếm tiếp được. */
export function Counter({ to }: { to: number }) {
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => { setN(n + 1); if (n + 1 >= to) setOn(false); }, n ? 1100 : 500);
    return () => clearTimeout(t);
  }, [on, n, to]);
  return (
    <div className={css.counter} data-testid="counter">
      <output key={n} className={css.beat} aria-live="polite">{n}</output>
      <button type="button" className="btn" onClick={() => { if (!on && n >= to) setN(0); setOn(!on); }}>
        {on ? "Dừng đếm" : n >= to ? "Đếm lại" : n ? "Đếm tiếp" : "Đếm cùng Lạc"}
      </button>
    </div>
  );
}

const MOUTH: Record<Face, string> = { de: "M19 38q13 15 26 0z", vua: "M21 41q11 6 22 0", kho: "M21 45q11-9 22 0" };
const SKIN: Record<Face, string> = { de: "#a9dfae", vua: "#ffd25c", kho: "#ffab7a" };

export function Faces({ value, onPick }: { value: Face | null; onPick: (f: Face) => void }) {
  return (
    <div className={css.modes} role="group" aria-label="Việc này thế nào?">
      {FACES.map((f) => (
        <button key={f.id} type="button" className={css.faceBtn} data-face={f.id} aria-pressed={value === f.id} onClick={() => onPick(f.id)}>
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="28" fill={SKIN[f.id]} stroke={INK} strokeWidth="3" />
            <circle cx="23" cy="26" r="3.5" fill={INK} /><circle cx="41" cy="26" r="3.5" fill={INK} />
            <path d={MOUTH[f.id]} {...line} fill={f.id === "de" ? "#fff" : "none"} />
          </svg>
          <span>{f.label}</span>
        </button>
      ))}
    </div>
  );
}
