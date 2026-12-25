"use client";
// docs/33 mục 5: "Truyện ba món" nhờ AI viết truyện riêng từ ba món của bé. Bé luôn có thể khỏi chờ; hỏng thì kể bản soạn sẵn.
import { useEffect, useRef, useState } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import type { Companion } from "@/lib/companion/contract";
import { checkScript } from "@/lib/companion/check";
import type { RunState, Script } from "@/lib/companion/types";
import { SafetyStop } from "./SafetyStop";
import { Stage } from "./Stage";
import c from "./player.module.css";

export const AI_STORY = "truyen-ba-mon";
const WAIT_MS = 60_000;

type Props = {
  state: RunState; cover: string; title: string; companion: Companion; onExit(): void;
  /** Có truyện thì trả kịch bản; chậm, hỏng hoặc bé không chờ thì null. Gọi đúng một lần. */
  onReady(script: Script | null): void;
};

export function Cooking({ state, cover, title, companion, onExit, onReady }: Props) {
  const [danger, setDanger] = useState(false);
  const ready = useRef(onReady);
  ready.current = onReady;
  const over = useRef(false);
  const finish = useRef((s: Script | null) => { if (!over.current) { over.current = true; ready.current(s); } });
  const agent = useRef(companion.agent);
  const job = useRef<ReturnType<Companion["agent"]> | null>(null); // một màn chỉ xin một truyện, kể cả khi hiệu ứng chạy lại

  useEffect(() => {
    let live = true;
    const t = setTimeout(() => { if (live) finish.current(null); }, WAIT_MS);
    const { nhan_vat = "", noi_chon = "", rac_roi = "" } = state.slots;
    job.current ??= agent.current({ agent: "story", hero: nhan_vat, place: noi_chon, trouble: rac_roi });
    job.current.then((r) => {
      if (!live) return;
      if (r.source === "danger") { clearTimeout(t); return setDanger(true); }
      // Máy chủ đã kiểm; kiểm lại ở đây để một kịch bản hỏng không bao giờ thành màn kẹt.
      finish.current(r.source === "ai" && r.script && !checkScript(r.script).length ? r.script : null);
    }, () => { if (live) finish.current(null); });
    return () => { live = false; clearTimeout(t); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (danger) return <SafetyStop onBack={() => finish.current(null)} />;
  const say = "Ba món vào nồi rồi. Mình đang viết một truyện chỉ có ở đây, chờ mình một chút.";
  return (
    <div className={c.player} data-cooking="">
      <FocusMode />
      <KidHeader title={title} onExit={onExit} say={say} />
      <Stage scene="bep" art={cover} at="cooking" />
      <div className={c.speech} role="status">
        <p className={c.line}>{say}</p>
        <p className={c.thinking}>Lạc đang nghĩ<i /><i /><i /></p>
      </div>
      <button type="button" className={c.second} onClick={() => finish.current(null)}>Kể bản có sẵn</button>
    </div>
  );
}
