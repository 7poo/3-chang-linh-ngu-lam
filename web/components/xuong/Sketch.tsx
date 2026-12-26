"use client";
// Lúc chờ: nét bút đang vẽ nguệch ngoạc. Hình về: từng nét của chính hình đó được vẽ ra rồi mới tô màu.
import { useMemo } from "react";
import css from "./xuong.module.css";

const DOODLE = "M22 62c6-28 30-42 46-34s2 30-14 24-6-34 20-30 22 34 4 46-48 14-50-2 26-20 40-10";

export function Scribble({ big }: { big?: boolean }) {
  return (
    <svg className={big ? css.scribbleBig : css.scribble} viewBox="0 0 100 100" aria-hidden="true">
      <path d={DOODLE} pathLength={1} />
    </svg>
  );
}

/** `svg` đã qua cleanSvg ở máy chủ (chỉ hình khối và màu), nên được đặt thẳng vào trang để làm hoạt cảnh từng nét. */
export function Sketch({ svg }: { svg: string }) {
  const html = useMemo(() => {
    let i = 0;
    return svg.replace(/<(path|circle|ellipse|rect|polygon|polyline|line)\b/g, (_, tag: string) => `<${tag} pathLength="1" style="animation-delay:${Math.min(i++ * 55, 900)}ms"`);
  }, [svg]);
  return <span className={css.sketch} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}
