import s from "./visualB.module.css";
import { stepStates } from "./logic-b.ts";

/** Chấm bước: đã xong (đặc + ✓), hiện tại (to, vàng), chưa làm (nét đứt). Không chỉ dựa vào màu. */
export function StepDots({ total, completed, size = "md", label, count = false }: { total: number; completed: number; size?: "sm" | "md" | "lg"; label?: string; count?: boolean }) {
  const st = stepStates(total, completed);
  if (!st.length) return null;
  const done = st.filter((x) => x === "done").length;
  const dots = (
    <span className={`${s.dots} ${size === "sm" ? s.sm : size === "lg" ? s.lg : ""}`} role="img" aria-label={label ?? `Bước ${Math.min(done + 1, st.length)} trên ${st.length}`}>
      {st.map((x, i) => (
        <span key={i} aria-hidden="true" className={`${s.dot} ${x === "done" ? s.dotDone : x === "current" ? s.dotCurrent : s.dotTodo}`}>
          {x === "done" ? (
            <svg className={s.dotCheck} viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M2.5 6.3 5 8.8 9.6 3.5"
                pathLength={1}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
        </span>
      ))}
    </span>
  );
  // count: thêm "2/3 bước" (có đơn vị, trẻ thấy được) bên cạnh để đọc nhanh; vẫn là MỘT hình cho trình đọc màn hình (nhãn nằm ở dãy chấm).
  return count ? <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>{dots}<span aria-hidden="true">{Math.min(completed, total)}/{total} bước</span></span> : dots;
}
