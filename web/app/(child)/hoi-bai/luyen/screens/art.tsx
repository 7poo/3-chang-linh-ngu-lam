// Cảnh tự vẽ của Hỏi bài: tấm bảng và Lạc đứng cạnh. Cùng nét với public/companion (viền #253653, màu phẳng).
import type { ReactNode } from "react";
import { Lac, type LacPose } from "@/components/Lac";
import css from "../hoi.module.css";

const INK = "#253653";
export type Doodle = "beans" | "photo" | "star" | "hand" | "moon";

function Art({ kind }: { kind: Doodle }) {
  const dot = (x: number, y: number, fill: string) => <circle key={`${x}-${y}`} cx={x} cy={y} r="9" fill={fill} stroke={INK} strokeWidth="3" />;
  return (
    <svg viewBox="0 0 240 130" aria-hidden="true">
      {kind === "beans" && <>
        {[38, 120, 202].map((x) => <ellipse key={x} cx={x} cy="94" rx="34" ry="15" fill="#fff" stroke={INK} strokeWidth="3" />)}
        {[[28, 90, "#ff8a65"], [48, 92, "#ff8a65"], [38, 77, "#ff8a65"], [110, 90, "#4db6e8"], [130, 92, "#4db6e8"], [120, 77, "#4db6e8"], [192, 90, "#66c07a"], [212, 92, "#66c07a"], [202, 77, "#66c07a"]].map(([x, y, f]) => dot(x as number, y as number, f as string))}
        {[[82, 32, "#ffd25c"], [120, 18, "#ffd25c"], [158, 32, "#ffd25c"]].map(([x, y, f]) => dot(x as number, y as number, f as string))}
        <path d="M76 46 52 62M120 34v24M164 46l24 16" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9" />
      </>}
      {kind === "photo" && <>
        <rect x="62" y="30" width="116" height="82" rx="16" fill="#4db6e8" stroke={INK} strokeWidth="3" />
        <path d="M92 30l8-14h40l8 14" fill="#4db6e8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="120" cy="72" r="27" fill="#fff" stroke={INK} strokeWidth="3" /><circle cx="120" cy="72" r="13" fill="#253653" />
        <circle cx="160" cy="48" r="6" fill="#ffd25c" stroke={INK} strokeWidth="3" />
      </>}
      {kind === "star" && <>
        <path d="M120 12l16 33 36 5-26 25 6 36-32-17-32 17 6-36-26-25 36-5z" fill="#ffd25c" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        {[[36, 40, "#ff8a65"], [204, 34, "#66c07a"], [52, 100, "#4db6e8"], [194, 96, "#ff8a65"]].map(([x, y, f]) => dot(x as number, y as number, f as string))}
      </>}
      {kind === "hand" && <path d="M92 116c-16-8-30-34-36-48-3-9 9-13 15-5l13 18V30c0-11 15-11 15 0v32-44c0-11 16-11 16 0v44-38c0-11 16-11 16 0v42-26c0-11 15-11 15 0v46c0 20-14 30-28 30z" fill="#ffcf9e" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />}
      {kind === "moon" && <>
        <path d="M138 16a52 52 0 1 0 40 82 46 46 0 0 1-40-82z" fill="#ffd25c" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        {[[58, 36, "#fff"], [198, 40, "#fff"], [46, 92, "#fff"]].map(([x, y, f]) => dot(x as number, y as number, f as string))}
      </>}
    </svg>
  );
}

/** Tấm bảng trên tường, Lạc đứng cạnh. `children` là chữ người viết (đề) đặt trên bảng thay cho hình. */
export function BoardScene({ pose = "welcome", art = "beans", children }: { pose?: LacPose; art?: Doodle; children?: ReactNode }) {
  return (
    <div className={`${css.scene} ${children ? css.sceneText : ""}`}>
      <div className={css.board}>{children ?? <Art kind={art} />}</div>
      <div className={css.floor} aria-hidden="true"><Lac pose={pose} size={120} className={css.lacArt} /></div>
    </div>
  );
}

/** Hình của một đề mẫu: hạt vẽ theo đúng chuyện kể của đề (chỉ số có trong đề, không có kết quả). */
export function SampleArt({ text }: { text: string }) {
  const kind = /bi\b/.test(text) ? "#4db6e8" : /cam/.test(text) ? "#ff9d3c" : /bút/.test(text) ? "#66c07a" : /que/.test(text) ? "#d79a5b" : "#e8739a";
  const boxes = /hộp/.test(text) ? 4 : 0;
  return (
    <svg viewBox="0 0 96 72" aria-hidden="true" className={css.sampleArt}>
      {boxes ? Array.from({ length: boxes }, (_, i) => (
        <g key={i} transform={`translate(${6 + (i % 2) * 44} ${6 + Math.floor(i / 2) * 32})`}>
          <rect width="38" height="26" rx="6" fill="#fff3cf" stroke={INK} strokeWidth="2.5" />
          {[11, 27].map((x) => <circle key={x} cx={x} cy="13" r="6" fill={kind} stroke={INK} strokeWidth="2.5" />)}
        </g>
      )) : <>
        <path d="M12 40h72l-8 26H20z" fill="#fff3cf" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        {[[30, 34], [50, 30], [68, 35], [40, 18], [61, 16]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" fill={kind} stroke={INK} strokeWidth="2.5" />)}
      </>}
    </svg>
  );
}
