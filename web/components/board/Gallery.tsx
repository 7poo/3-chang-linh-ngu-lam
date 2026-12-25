"use client";
import { useState } from "react";
import { BoardFigure } from "./Board.tsx";
import { SAMPLES, allIds, type Sample } from "./samples.ts";
import { FLOW_ICONS, ITEM_ICONS } from "@/lib/tutor/contract.ts";
import { Glyph } from "./icons.tsx";

function One({ s, i }: { s: Sample; i: number }) {
  const all = s.shown ?? allIds(s.board);
  const [step, setStep] = useState<number | null>(null);
  const [picked, setPicked] = useState(s.tap?.picked ?? []);
  const shown = step === null ? all : all.slice(0, step);
  return (
    <section id={`s${i}`} data-kind={s.board.kind} style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <strong style={{ flex: 1 }}>{i}. {s.name}</strong>
        <button type="button" onClick={() => setStep((v) => (v === null || v >= all.length ? 1 : v + 1))}>Vẽ dần</button>
      </div>
      <BoardFigure board={s.board} shown={shown} fresh={step === null ? s.fresh : [all[step - 1]]} focus={s.focus} zoom={s.zoom}
        tap={s.tap && { ...s.tap, picked, onTap: (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])) }} />
    </section>
  );
}

export function Gallery() {
  return (
    <main style={{ padding: 12, maxWidth: 1260, margin: "0 auto" }}>
      <h1>Bảng vẽ của Lạc (dữ liệu giả)</h1>
      <svg id="icons" viewBox="0 0 640 450" style={{ width: "100%", maxWidth: 640, background: "#fffdf7", fill: "none" }} role="img" aria-label="Các hình nhỏ">
        {[...new Set<string>([...FLOW_ICONS, ...ITEM_ICONS])].map((n, i) => (
          <g key={n}>
            <Glyph name={n} x={(i % 8) * 80 + 20} y={Math.floor(i / 8) * 56 + 2} s={40} />
            <text x={(i % 8) * 80 + 40} y={Math.floor(i / 8) * 56 + 52} textAnchor="middle" fontSize={11} fill="#3d120b">{n}</text>
          </g>
        ))}
      </svg>
      <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 380px), 1fr))", alignItems: "start" }}>
        {SAMPLES.map((s, i) => <One key={i} s={s} i={i} />)}
      </div>
    </main>
  );
}
