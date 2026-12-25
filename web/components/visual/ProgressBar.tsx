import s from "./visualB.module.css";
import { percent } from "./logic-b.ts";

/** Thanh tiến độ thật (value/max). Nhãn số ngắn "2/5" hoặc tùy chỉnh. */
export function ProgressBar({ value, max, tone = "default", showCount = true, label, className = "" }: { value: number; max: number; tone?: "default" | "warm" | "ok"; showCount?: boolean; label?: string; className?: string }) {
  const p = percent(value, max);
  const ratio = Math.max(0, Math.min(1, p / 100));
  const shown = Math.max(0, Math.min(max > 0 ? max : 0, Math.floor(value) || 0));
  return (
    <div className={`${s.bar} ${tone === "warm" ? s.warm : tone === "ok" ? s.ok : ""} ${className}`}>
      <div className={s.track} role="progressbar" aria-valuemin={0} aria-valuemax={Math.max(0, max)} aria-valuenow={shown} aria-label={label ?? "Tiến độ"}>
        <div className={s.fill} style={{ transform: `scaleX(${ratio})` }} />
      </div>
      {showCount && <span className={s.count} aria-hidden="true">{shown}/{Math.max(0, max)}</span>}
    </div>
  );
}
