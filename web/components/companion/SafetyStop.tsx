"use client";
// docs/33 mục 5: màn soạn sẵn khi có dấu hiệu nguy hiểm, và tấm "Tìm người lớn" mở tại chỗ để không mất chỗ đang chơi.
// Không gửi yêu cầu nào, không lưu, không báo ai.
import Link from "next/link";
import { useEffect, useRef } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { HearButton } from "@/components/child/HearButton";
import { illustrationSrc } from "@/components/visual/logic-b";
import c from "./safety.module.css";

const LINES = ["Cảm ơn con đã nói.", "Con không có lỗi.", "Chuyện này cần người lớn giúp."];
const AT_HOME = "Nếu người đó là người trong nhà, con nói với thầy cô, ông bà hoặc gọi 111.";

export function SafetyStop({ onBack }: { onBack(): void }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <section className={c.stop} aria-labelledby="can-nguoi-lon" data-safety="">
      <FocusMode />
      <img className={c.pic} src="/illustrations/two-hands.svg" alt="" aria-hidden="true" />
      <h1 id="can-nguoi-lon" className={c.head} tabIndex={-1} ref={ref}>{LINES[0]}</h1>
      <p className={c.lead}>{LINES[1]} {LINES[2]}</p>
      <HearButton text={`${LINES.join(" ")} ${AT_HOME}`} />
      <Link href="/gioi-thieu/nguoi-lon" className={c.main}>Tìm người lớn</Link>
      <a href="tel:111" className={c.call}>Gọi 111</a>
      <p className={c.home}>{AT_HOME}</p>
      <button type="button" className={c.back} onClick={onBack}>Quay lại</button>
    </section>
  );
}

export function AdultSheet({ onClose }: { onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!, opener = document.activeElement as HTMLElement | null;
    d.showModal();
    return () => { d.close(); opener?.focus(); };
  }, []);
  return (
    <dialog ref={ref} className={c.sheet} aria-labelledby="tim-nguoi-lon" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <img className={c.pic} src={illustrationSrc("raised-hand")} alt="" aria-hidden="true" />
      <h2 id="tim-nguoi-lon" className={c.head}>Gọi ba mẹ hoặc thầy cô</h2>
      <a href="tel:111" className={c.call}>Gọi 111</a>
      <p className={c.home}>Lạc không tự gọi ai được.</p>
      <button type="button" className={c.main} autoFocus onClick={onClose}>Chơi tiếp</button>
    </dialog>
  );
}
