// Hình nhỏ của trang ba mẹ: cùng một bộ nét với hình của app (viền mực, màu phẳng).
import { ActArt, MoodFace, TaskArt, Tree } from "@/components/scene";
import type { AreaId } from "@/lib/journey/types";
import s from "./parent.module.css";

export function Lotus({ size = 50 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 44" width={size} height={size} aria-hidden="true">
      <g stroke="#33170d" strokeWidth="2.4" strokeLinejoin="round">
        <ellipse cx="32" cy="34" rx="30" ry="9" fill="#5c9e55" />
        <path d="M32 34C14 30 12 16 14 10C24 12 32 22 32 34ZM32 34C50 30 52 16 50 10C40 12 32 22 32 34Z" fill="#f28d8a" />
        <path d="M32 34C20 22 24 8 32 2C40 8 44 22 32 34Z" fill="#ffb3a7" />
      </g>
    </svg>
  );
}

export function Moon() {
  return (
    <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
      <path d="M20 3a13 13 0 1 0 9 20A11 11 0 0 1 20 3Z" fill="#ffc53d" stroke="#33170d" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
}

export function AreaIcon({ id, size = 50 }: { id: AreaId; size?: number }) {
  return (
    <span className={s.areaIcon} style={{ width: size, height: size }} aria-hidden="true">
      {id === "hoc" ? <ActArt kind="bai" size={size} />
        : id === "suy_luan" ? <Tree skill="nghi.suy_luan" stage={3} size={size} />
        : id === "tu_lap" ? <TaskArt category="cap" size={size} />
        : id === "cam_xuc" ? <MoodFace mood="vui" size={size} title="" />
        : <Lotus size={size} />}
    </span>
  );
}

export function Chevron({ back }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
