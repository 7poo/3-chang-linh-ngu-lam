"use client";
// Cảnh làm việc (docs/34 mục 4): mỗi loại việc một nơi, đổi thật theo từng bước xong. Chỉ để trang trí.
import { useId } from "react";
import { Lac, type LacPose } from "@/components/Lac";
import type { TaskCategory } from "@/lib/task-catalog";
import { caNhan } from "./scenes/ca-nhan";
import { cap } from "./scenes/cap";
import { doc } from "./scenes/doc";
import { giaDinh } from "./scenes/gia-dinh";
import { hoc } from "./scenes/hoc";
import { khac } from "./scenes/khac";
import { INK, Glint, line, starPath, type Ctx, type Scene } from "./scenes/kit";
import { itemsDone, progressOf } from "./scenes/progress";
import { sangTao } from "./scenes/sang-tao";
import { vanDong } from "./scenes/van-dong";
import { viecNha } from "./scenes/viec-nha";
import s from "./scene.module.css";

export type WorkState = "ready" | "working" | "paused" | "finished";
const SCENES: Record<TaskCategory, (c: Ctx) => Scene> = { hoc, doc, cap, viec_nha: viecNha, ca_nhan: caNhan, van_dong: vanDong, sang_tao: sangTao, gia_dinh: giaDinh, khac };
const POSE: Record<WorkState, LacPose> = { ready: "welcome", working: "hint", paused: "welcome", finished: "success" };
const CONFETTI = ["#e8564a", "#ffc53d", "#3f8fd2", "#4cab6d", "#ef7f9a", "#9a7bd0"];

/** Cảnh của một loại việc, vẽ kín khung cha. `done`/`total` làm cảnh đổi thật sự: phòng gọn dần, cặp đầy dần... total 0 thì theo `state`. */
export function WorkScene({ kind, done, total, state, lac = true }: { kind: TaskCategory; done: number; total: number; state: WorkState; lac?: boolean }) {
  const uid = "ws" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const p = progressOf(done, total, state), paused = state === "paused";
  const { art, lac: at, held } = SCENES[kind]({ n: itemsDone(p), p, paused, uid });
  const top = at.floor - at.w * (688 / 640);
  return (
    <div className={s.wrap} data-work-scene={kind} data-done={done} data-total={total} data-state={state}>
      <svg className={`${s.svg} ${state === "ready" || state === "working" ? s.alive : ""}`} viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
        {art}
        {paused && <rect width="400" height="300" fill="#1c2748" opacity=".34" />}
        {lac && (
          <g className={s.move} style={{ transform: `translate(${at.x}px, ${top}px)` }}>
            <ellipse cx={at.w * 0.5} cy={at.floor - top - 1} rx={at.w * 0.4} ry="6" fill={INK} opacity=".22" />
            <foreignObject width={at.w} height={at.w * 1.1} className={s.buddy}>
              <Lac pose={POSE[state]} size={at.w} />
            </foreignObject>
            {paused ? <Rest w={at.w} h={at.floor - top} /> : state !== "finished" && <g transform={`scale(${at.w / 100})`}>{held}</g>}
          </g>
        )}
        {state === "finished" && <Cheer />}
      </svg>
    </div>
  );
}

/** Lạc ngồi nghỉ: lún vào gối, vài chữ z bay lên. */
function Rest({ w, h }: { w: number; h: number }) {
  return (
    <g>
      <path d={`M-2 ${h - 18}Q4 ${h - 38} ${w * 0.3} ${h - 28}Q${w * 0.55} ${h - 20} ${w * 0.8} ${h - 30}Q${w + 6} ${h - 36} ${w + 2} ${h - 10}Q${w + 4} ${h + 6} ${w * 0.5} ${h + 4}Q-6 ${h + 6} -2 ${h - 18}Z`} fill="#8c7fc4" {...line} strokeWidth="3" />
      <path d={`M10 ${h - 12}Q${w * 0.5} ${h - 3} ${w - 10} ${h - 14}`} fill="none" stroke="#b9afe3" strokeWidth="3.4" strokeLinecap="round" />
      <path d={`M${w - 8} 26h11l-11 12h11M${w + 9} 6h9l-9 9h9`} fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** Mừng một lần khi xong rồi đứng yên. */
function Cheer() {
  const bits = [[92, 128], [124, 108], [164, 104], [206, 102], [252, 104], [296, 108], [316, 140], [84, 164], [318, 186], [186, 118], [272, 120]];
  return (
    <g data-cheer="">
      {bits.map(([x, y], i) => (
        <g key={x + "-" + y} className={s.cheer} style={{ animationDelay: `${(i % 4) * 0.06}s`, ["--dx" as string]: `${200 - x}px`, ["--dy" as string]: `${210 - y}px` }}>
          {i % 3 === 0 ? <path d={starPath(x, y, 8)} fill="#ffd257" {...line} strokeWidth="1.8" />
            : i % 3 === 1 ? <rect x={x - 3} y={y - 7} width="7" height="13" rx="2" fill={CONFETTI[i % 6]} stroke={INK} strokeWidth="1.6" transform={`rotate(${i * 37} ${x} ${y})`} />
              : <Glint x={x} y={y} r={8} fill="#fff" />}
        </g>
      ))}
    </g>
  );
}
