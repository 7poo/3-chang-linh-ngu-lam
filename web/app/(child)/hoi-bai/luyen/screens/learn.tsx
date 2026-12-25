"use client";
// Mảnh của các màn học (docs/34 mục 6): đề trên bảng, hình của bé, phép tính bằng ô, tấm "Giúp tớ".
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Lac, type LacPose } from "@/components/Lac";
import { ActBoard } from "@/components/math/ActBoard";
import type { LessonPicture } from "@/lib/api";
import { MarkedText, PictureView } from "../Board";
import css from "../hoi.module.css";

/** Tờ giấy trong cảnh: đề (chữ người viết), hình bên dưới, Lạc đứng ở góc. */
export function Paper({ pose = "hint", children }: { pose?: LacPose; children: ReactNode }) {
  return (
    <div className={css.paper}>
      {children}
      <Lac pose={pose} size={76} className={css.paperLac} />
    </div>
  );
}

/** Đề đã xác nhận. Đề dài thì thu gọn sau khi đọc, luôn có “Xem đề”. */
export function Question({ text, compact, numbers, ask }: { text: string; compact?: boolean; numbers: ReadonlySet<number> | "all"; ask: boolean }) {
  const body = <MarkedText text={text} numbers={numbers} ask={ask} />;
  return compact ? <details className={css.fold}><summary>Xem đề</summary>{body}</details> : body;
}

/**
 * Hình trên bàn khi làm bài: máy chủ gửi kiểu hình (từ gợi ý mức 2) thì dùng hình đó, chỗ cần tìm là dấu hỏi;
 * chưa có thì là hình bé tự dựng, giữ nguyên để nhìn lại.
 */
export function TableArt({ server, built }: { server: LessonPicture | null; built: LessonPicture | null }) {
  if (server) return <PictureView p={server} />;
  return built ? <div className={css.built}><ActBoard picture={built} still /></div> : null;
}

/** Phép tính ghép từ các ô: số, ô phép, số, =, ô trống (hoặc ô gõ đáp số). */
export function Tiles({ a, op, b, result }: { a: ReactNode; op: ReactNode; b: ReactNode; result: ReactNode }) {
  return (
    <div className={css.tiles}>
      <span className={css.tile}>{a}</span>
      <span className={`${css.tile} ${css.opTile}`}>{op}</span>
      <span className={css.tile}>{b}</span>
      <span className={css.eqSign}>=</span>
      {result}
    </div>
  );
}
export const Blank = () => <><span aria-hidden="true">?</span><span className="sr-only">chỗ trống</span></>;

/** Tấm "Giúp tớ": những lối ít dùng gom vào một chỗ. Mở ra thì focus lối đầu, Escape đóng. */
export function HelpSheet({ items, onClose }: { items: { label: string; icon: "help" | "bulb" | "pencil" | "edit" | "math"; onClick: () => void }[]; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.querySelector("button")?.focus(); box.current?.scrollIntoView({ block: "nearest" }); }, []);
  return (
    <div ref={box} className={css.sheet} role="group" aria-label="Giúp tớ" onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
      {items.map((m) => <button key={m.label} type="button" className={css.sheetBtn} onClick={m.onClick}><Icon name={m.icon} />{m.label}</button>)}
    </div>
  );
}
