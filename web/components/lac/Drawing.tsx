"use client";
// Hình Lạc vẽ (SVG đã làm sạch ở máy chủ): hiện từng nét, rồi mới lên màu. Giảm chuyển động thì hiện luôn.
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import css from "./lac.module.css";

const SHAPES = "path,circle,ellipse,rect,line,polyline,polygon,text";

export function Drawing({ svg, alt }: { svg: string; alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const drawn = useRef("");
  useEffect(() => {
    const el = box.current;
    if (!el || drawn.current === svg) return;
    drawn.current = svg;
    el.innerHTML = svg;
    const root = el.querySelector("svg");
    if (!root) return;
    root.removeAttribute("width");
    root.removeAttribute("height");
    root.setAttribute("aria-hidden", "true");
    if (prefersReducedMotion() || typeof el.animate !== "function") return;
    const shapes = [...root.querySelectorAll<SVGElement>(SHAPES)].filter((x) => !x.closest("defs,clipPath,mask"));
    const gap = Math.min(160, 2200 / Math.max(1, shapes.length));
    shapes.forEach((x, i) => {
      const timing: KeyframeAnimationOptions = { duration: 800, delay: i * gap, fill: "backwards", easing: "ease-in-out" };
      if (x.tagName === "text") { x.animate([{ opacity: 0 }, { opacity: 1 }], timing); return; }
      const look = getComputedStyle(x);
      const bare = look.stroke === "none";
      const pen = bare ? (look.fill === "none" ? "#253653" : look.fill) : look.stroke;
      const width = bare ? "2px" : look.strokeWidth;
      x.setAttribute("pathLength", "1");
      x.animate([
        { strokeDasharray: "1", strokeDashoffset: "1", fillOpacity: 0, stroke: pen, strokeWidth: width, opacity: 0 },
        { opacity: 1, offset: 0.05 },
        { strokeDasharray: "1", strokeDashoffset: "0", fillOpacity: 0, stroke: pen, strokeWidth: width, offset: 0.65 },
        { strokeDasharray: "1", strokeDashoffset: "0", fillOpacity: Number(look.fillOpacity) || 1, stroke: pen, strokeWidth: width },
      ], timing);
      // Nét có pathLength chỉ để vẽ; vẽ xong thì trả lại để nét đứt (nếu có) đúng như gốc.
      window.setTimeout(() => x.removeAttribute("pathLength"), i * gap + 820);
    });
  }, [svg]);
  return (
    <figure className={css.drawing}>
      <div ref={box} className={css.paper} role="img" aria-label={alt} data-testid="drawing" />
    </figure>
  );
}
