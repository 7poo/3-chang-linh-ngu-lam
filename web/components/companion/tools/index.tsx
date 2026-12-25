"use client";
// Năm việc nhỏ (docs/33). Làm ngay trên màn hoặc với cơ thể. Luôn bỏ qua được, không âm thanh, không lưu, không gọi mạng.
import { useEffect, useState } from "react";
import { SayInput } from "../SayInput";
import { Art } from "../Stage";
import { Lac } from "@/components/Lac";
import breathe from "@/components/growth/child/child.module.css";
import type { ToolId } from "@/lib/companion/types";
import c from "./tools.module.css";

type Props = { onDone(skipped: boolean): void; onDanger(): void };

/** Đếm nhịp: mỗi `ms` tăng một, dừng ở `total`. */
function useBeat(total: number, ms: number): number {
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (beat >= total) return;
    const t = setTimeout(() => setBeat(beat + 1), ms);
    return () => clearTimeout(t);
  }, [beat, total, ms]);
  return beat;
}

function Foot({ done, onDone }: { done: boolean; onDone(skipped: boolean): void }) {
  return done
    ? <button type="button" className={c.done} onClick={() => onDone(false)}>Xong rồi</button>
    : <button type="button" className={c.skip} onClick={() => onDone(true)}>Thôi</button>;
}

/** Thở: cùng vòng tròn với "Thở cùng Lạc", 5 nhịp hít 4 giây, thở 4 giây. */
function Breath({ onDone }: Props) {
  const beat = useBeat(10, 4000);
  const done = beat >= 10;
  return (
    <>
      <div className={breathe.ringBox} aria-hidden="true">
        {!done && <span className={breathe.ring} />}
        <Lac pose={done ? "success" : "welcome"} size={96} />
      </div>
      <p className={c.big} aria-live="polite" data-beat={beat}>{done ? "Xong rồi." : beat % 2 === 0 ? "Hít vào" : "Thở ra"}</p>
      <Foot done={done} onDone={onDone} />
    </>
  );
}

const SENSES = [
  { n: 5, line: "Tìm 5 thứ con nhìn thấy", color: "#ffd25c" },
  { n: 4, line: "Chạm vào 4 thứ quanh con", color: "#ffab7a" },
  { n: 3, line: "Nghe xem có 3 tiếng gì", color: "#8fd0f0" },
  { n: 2, line: "Ngửi 2 mùi ở gần", color: "#a9dfae" },
  { n: 1, line: "Nếm 1 thứ, hoặc hít một hơi thật sâu", color: "#d3b8f0" },
];
function Senses({ onDone }: Props) {
  const [at, setAt] = useState(0);
  const [got, setGot] = useState(0);
  const s = SENSES[at];
  const full = !!s && got >= s.n;
  useEffect(() => {
    if (!full) return;
    const t = setTimeout(() => { setAt((a) => a + 1); setGot(0); }, 600);
    return () => clearTimeout(t);
  }, [full]);
  if (!s) return (<><p className={c.big} role="status">Xong rồi.</p><Foot done onDone={onDone} /></>);
  return (
    <>
      <p className={c.line} aria-live="polite">{s.line}</p>
      <p className={c.hint}>Thấy một thứ thì chạm một chấm.</p>
      <div className={c.dots} key={at}>
        {Array.from({ length: s.n }, (_, i) => (
          <button key={i} type="button" className={c.dot} style={{ "--dot": s.color } as React.CSSProperties} aria-label={`Thứ ${i + 1}`} aria-pressed={i < got}
            onClick={() => setGot((g) => Math.min(s.n, g + 1))}>{i < got ? "✓" : ""}</button>
        ))}
      </div>
      <Foot done={false} onDone={onDone} />
    </>
  );
}

const SQUEEZES = [
  { tight: "Nắm chặt hai bàn tay", loose: "Thả tay ra, để tay mềm" },
  { tight: "Nhún vai lên tận tai", loose: "Thả vai xuống" },
  { tight: "Nhăn mặt thật chặt", loose: "Giãn mặt ra" },
];
function Squeeze({ onDone }: Props) {
  // Mỗi động tác hai nhịp: gồng rồi thả, mỗi nhịp 5 giây.
  const beat = useBeat(SQUEEZES.length * 2, 5000);
  const done = beat >= SQUEEZES.length * 2;
  const s = SQUEEZES[Math.floor(beat / 2)];
  const tight = beat % 2 === 0;
  return (
    <>
      <div className={c.squeezeBox} aria-hidden="true">
        <span className={`${c.squeeze} ${!done && tight ? c.tight : ""}`}><Lac pose={done ? "success" : "welcome"} size={88} /></span>
      </div>
      <p className={c.line} aria-live="polite" data-beat={beat}>{done ? "Xong rồi." : tight ? s.tight : s.loose}</p>
      <Foot done={done} onDone={onDone} />
    </>
  );
}

/** Hộp lo: chữ chỉ nằm trong ô gõ tới lúc gấp lại rồi mất. Không đưa ra ngoài thành phần này. */
function WorryBox({ onDone, onDanger }: Props) {
  const [put, setPut] = useState(false);
  return (
    <>
      <div className={c.boxScene} aria-hidden="true">
        {put && <span className={c.paper} />}
        <Art name="hop-lo" className={c.box} />
      </div>
      {put
        ? <p className={c.line} role="status">Tờ giấy đã vào hộp.</p>
        : <SayInput placeholder="Điều con đang lo…" ideas={["Bài ngày mai", "Chuyện với bạn", "Chuyện ở nhà"]} max={80} onSay={() => setPut(true)} onDanger={onDanger} />}
      <p className={c.hint}>Mình không lưu. Chuyện nguy hiểm thì đừng cất, kể người lớn nhé.</p>
      <Foot done={put} onDone={onDone} />
    </>
  );
}

const SHAKES = [{ line: "Lắc hai tay", cls: c.shake }, { line: "Nhảy tại chỗ", cls: c.jump }, { line: "Xoay hai vai", cls: c.roll }];
function Wiggle({ onDone }: Props) {
  const sec = useBeat(30, 1000);
  const done = sec >= 30;
  const s = SHAKES[Math.min(2, Math.floor(sec / 10))];
  return (
    <>
      <div className={c.wiggle} aria-hidden="true">
        <span key={s.line} className={done ? "" : s.cls}><Lac pose={done ? "success" : "welcome"} size={120} /></span>
      </div>
      <p className={c.big} aria-live="polite">{done ? "Xong rồi." : s.line}</p>
      <div className={c.time} aria-hidden="true"><i style={{ width: `${(sec / 30) * 100}%` }} /></div>
      <Foot done={done} onDone={onDone} />
    </>
  );
}

const TOOL: Record<ToolId, (p: Props) => React.ReactNode> = { "tho": Breath, "nam-giac-quan": Senses, "tha-long": Squeeze, "hop-lo": WorryBox, "lac-nguoi": Wiggle };

export function Tool({ id, ...p }: Props & { id: ToolId }) {
  const T = TOOL[id];
  return <div className={c.tool} data-tool={id}><T {...p} /></div>;
}
