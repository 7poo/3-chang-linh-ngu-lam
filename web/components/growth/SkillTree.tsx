"use client";
// Kĩ năng = cái cây năm cành (docs/29 mục 6): mỗi khoảnh khắc một lá, cột mốc là hoa, "còn đang khó" là nụ. Cành chưa có lá vẫn vẽ bình thường.
import { useState } from "react";
import { TOPICS } from "@/lib/growth-catalog";
import type { AspectView, JourneyEvent } from "@/lib/growth";
import { BRANCHES, leafPos, TREE_MAX } from "./layout";
import { Art, INK } from "./marks";
import { MomentList } from "./MomentList";
import { byChild, ToldByChild } from "./ToldByChild";
import p from "./page.module.css";

const LABEL_AT: [number, number][] = [[46, 270], [54, 72], [180, 18], [306, 68], [314, 270]];

export function Leaf({ kind }: { kind: "leaf" | "flower" | "bud" }) {
  if (kind === "flower") return <g stroke={INK} strokeWidth="1.8">{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos(a / 57.3) * 7} cy={Math.sin(a / 57.3) * 7} r="6" fill="#ffd1df" />)}<circle r="4.500" fill="#ffc53d" /></g>;
  if (kind === "bud") return <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round"><path d="M-9 0c4-10 14-8 18 0-4 8-14 10-18 0z" fill="#f4a6b8" /><path d="M-10 0c4-2 7-6 8-9M-10 0c4 2 7 6 8 9M-14 0h4" fill="none" /></g>;
  return <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round"><path d="M-12 0C-6-10 6-10 13 0 6 10-6 10-12 0z" fill="#8fd3a0" /><path d="M-11 0H7" /></g>;
}
const kindOf = (e: JourneyEvent) => (e.marker === "cot_moc" ? "flower" : e.marker === "con_kho" ? "bud" : "leaf");

export function SkillTree({ view, onDay }: { view: AspectView; onDay: (date: string) => void }) {
  const branches = TOPICS.ki_nang.map((t) => ({ t, events: view.timeline.filter((e) => e.topic === t.id) }));
  const rest = view.timeline.filter((e) => !byChild(e) && !TOPICS.ki_nang.some((t) => t.id === e.topic));
  const [open, setOpen] = useState<string | null>(null);
  const picked = branches.find((b) => b.t.id === open) ?? branches.find((b) => b.events.some((e) => e.teller !== "app")) ?? branches.find((b) => b.events.length) ?? branches[0];
  // Lá do người kể mọc ở ngọn trước, việc app ghi mọc phía trong.
  const order = (list: JourneyEvent[]) => [...list.filter((e) => e.teller !== "app"), ...list.filter((e) => e.teller === "app")].slice(0, TREE_MAX);
  return (
    <div className={p.stack}>
      <div className={p.tree} data-scene="tree">
        <svg viewBox="0 0 360 390" aria-hidden="true">
          <ellipse cx="180" cy="366" rx="170" ry="24" fill="#cdeab4" stroke={INK} strokeWidth="2.500" />
          {/* tán cây phía sau, để cành chưa có lá vẫn là một cái cây đầy đặn */}
          <g fill="#d9f0c9">
            {[[78, 205, 70], [100, 130, 66], [180, 92, 82], [262, 128, 66], [286, 205, 68], [180, 190, 88]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}
          </g>
          <g fill="none" stroke="#b9df9f" strokeWidth="3" strokeLinecap="round">
            {[[60, 180], [110, 108], [215, 66], [290, 160], [142, 232], [238, 236], [150, 120]].map(([x, y]) => <path key={x} d={`M${x} ${y}q9-9 18 0`} />)}
          </g>
          <g fill="none" strokeLinecap="round">
            {BRANCHES.map((b, i) => {
              const d = `M${b.from} Q${b.mid} ${b.tip}`;
              return <g key={i}><path d={d} stroke={INK} strokeWidth="14" /><path d={d} stroke="#b98353" strokeWidth="9" /></g>;
            })}
          </g>
          <path d="M150 366c22-8 16-70 14-114 0-30 4-60 16-80 12 20 16 50 16 80-2 44-8 106 14 114-20-6-20-2-30 2-10-4-12-8-30-2z" fill="#b98353" stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />
          <path d="M176 340c2-30 0-60 2-86M188 346c-2-24 0-40 0-52" stroke="#8a5a33" strokeWidth="2" fill="none" strokeLinecap="round" />
          {branches.map((b, i) => order(b.events).map((e, k) => {
            const q = leafPos(i, k), kind = kindOf(e);
            return <g key={e.id} transform={`translate(${q.x} ${q.y}) rotate(${kind === "flower" ? 0 : q.angle})`} data-leaf={kind}><Leaf kind={kind} /></g>;
          }))}
          {[[70, 362], [112, 372], [262, 370], [300, 360]].map(([x, y]) => <path key={x} d={`M${x} ${y}l4-12 3 9 5-10 2 13`} fill="#8fd3a0" stroke={INK} strokeWidth="1.800" strokeLinejoin="round" />)}
        </svg>
        <img className={p.bird} src="/lac/avatar.webp" alt="" aria-hidden="true" />
        {branches.map((b, i) => (
          <button key={b.t.id} type="button" className={p.branch} style={{ left: `${(LABEL_AT[i][0] / 360) * 100}%`, top: `${(LABEL_AT[i][1] / 390) * 100}%` }}
            aria-pressed={picked.t.id === b.t.id} data-branch={b.t.id} onClick={() => setOpen(b.t.id)} aria-label={`Cành ${b.t.label}. ${b.events.length ? "Có lá" : "Chưa có ai kể"}`}>
            {b.t.label}
          </button>
        ))}
      </div>
      <p className={p.legend}>
        {([["leaf", "một chuyện"], ["flower", "cột mốc"], ["bud", "còn đang khó"]] as const).map(([k, t]) => <span key={k}><svg width="30" height="30" viewBox="-16 -16 32 32" aria-hidden="true"><Leaf kind={k} /></svg>{t}</span>)}
      </p>
      <section className={p.open} aria-labelledby="canh-mo">
        <h3 id="canh-mo"><Art name={picked.t.art} size={36} />{picked.t.label}</h3>
        <MomentList key={picked.t.id} events={[...picked.events.filter((e) => e.teller !== "app"), ...picked.events.filter((e) => e.teller === "app")]} onDay={onDay} empty="Chưa có ai kể về cành này." />
      </section>
      <ToldByChild events={view.timeline} onDay={onDay} />
      {rest.length > 0 && <details className={p.open}><summary>Việc khác</summary><MomentList events={rest} onDay={onDay} /></details>}
    </div>
  );
}
