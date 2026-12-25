"use client";
// Trang tranh của cuốn truyện: nền cảnh, vật nổi trên cảnh, Lạc đứng ở góc. Thiếu hình thì ẩn nhẹ, không vỡ.
import { useState } from "react";
import { Lac } from "@/components/Lac";
import { propSrc, sceneSrc } from "@/lib/companion/arts";
import type { Pose } from "@/lib/companion/types";
import c from "./stage.module.css";

/** Ảnh tải hỏng thì biến mất, không để biểu tượng ảnh vỡ. Đặt `key` theo src để thử lại khi đổi hình. */
export function Art({ name, className, scene }: { name: string; className?: string; scene?: boolean }) {
  const [bad, setBad] = useState(false);
  const src = scene ? sceneSrc(name) : propSrc(name);
  if (bad) return null;
  // Ảnh có thể hỏng trước khi React gắn onError (trang dựng sẵn), nên kiểm lại khi gắn.
  return <img src={src} alt="" aria-hidden="true" className={className} onError={() => setBad(true)} ref={(el) => { if (el?.complete && !el.naturalWidth) setBad(true); }} />;
}

export function Stage({ scene, art, pose = "welcome", at, compact }: { scene: string | null; art?: string; pose?: Pose; at: string; compact?: boolean }) {
  return (
    <div className={`${c.stage} ${compact ? c.compact : ""}`} data-stage="" data-scene={scene ?? ""} aria-hidden="true">
      {scene && <Art key={scene} name={scene} scene className={c.scene} />}
      {art && <span key={`${at}-${art}`} className={c.hero}><Art name={art} className={c.art} /></span>}
      <span key={pose} className={c.lac}><Lac pose={pose} size={120} /></span>
    </div>
  );
}
