"use client";
// Màn diễn ở trang chào: con gõ ý tưởng, Lạc đáp, hình được vẽ ra, rồi trò mẫu chạy thật bằng chính luật và nét vẽ của Xưởng.
// Toàn bộ là dữ liệu mẫu có sẵn: không gọi AI, không cần mạng.
import { useEffect, useRef, useState } from "react";
import { loadArt, type Art } from "@/components/xuong/art";
import { background, hud, newFx, react, tickFx, world, type View } from "@/components/xuong/scene";
import { Sketch } from "@/components/xuong/Sketch";
import type { SavedGame } from "@/lib/lac/contract";
import { createGame, DT, step, type State } from "@/lib/xuong/engine";
import { SAMPLES } from "@/lib/xuong/samples";
import { spriteSlots } from "@/lib/xuong/spec";
import { makeBot } from "./bot";
import s from "./demo.module.css";

const byId = (id: string) => SAMPLES.find((g) => g.id === id)!;
const ACTS: { game: SavedGame; idea: string; reply: string }[] = [
  { game: byId("mau-dino"), idea: "Khủng long hứng bánh, né thiên thạch", reply: "Làm liền nè!" },
  { game: byId("mau-ca"), idea: "Tìm xem ai ăn trộm cá của bà", reply: "Vụ án có ngay!" },
].map((a) => ({ ...a, game: a.game ?? SAMPLES[0] }));

/** Mốc giây trong một lượt. */
const SEND = 2.6, DRAW = 4.4, PLAY = 7.2, END = 19;
const VW = 400, VH = 700;

type Stage = "type" | "reply" | "draw" | "play";
const stageAt = (t: number): Stage => (t < SEND ? "type" : t < DRAW ? "reply" : t < PLAY ? "draw" : "play");

export default function Demo({ halted, still, onOpen }: { halted: boolean; still: boolean; onOpen: (g: SavedGame) => void }) {
  const [view, setView] = useState<{ act: number; stage: Stage; typed: number }>({ act: 0, stage: still ? "play" : "type", typed: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const stop = useRef(halted);
  stop.current = halted;
  const { game, idea, reply } = ACTS[view.act];

  useEffect(() => {
    const cv = canvas.current!, g = cv.getContext("2d")!;
    let act = 0, t = 0, last = performance.now(), bank = 0, raf = 0, shown = "";
    const arts = ACTS.map((a) => { const m: Art = new Map(); loadArt(m, a.game.sprites); return m; });
    let fx = newFx(still), bot = makeBot(), state: State;
    const fresh = () => { fx = newFx(still); bot = makeBot(); state = createGame(ACTS[act].game.spec, { w: VW, h: VH, seed: 7 + act, level: 1 }); };
    fresh();
    const tick = (dt: number) => {
      tickFx(fx, dt);
      for (const e of step(state, bot(state, dt))) react(fx, state, e);
      if (state.over && state.t - state.overAt > 2) fresh();
    };
    const paint = () => {
      const scale = Math.max(0.4, Math.min(2, (cv.clientWidth * (window.devicePixelRatio || 1)) / VW));
      const w = Math.round(VW * scale), h = Math.round(VH * scale);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const v: View = { cw: VW, ch: VH, k: 1, ox: 0, oy: 0 };
      g.setTransform(scale, 0, 0, scale, 0, 0);
      background(g, v, state.spec, state, fx);
      world(g, v, state, arts[act], fx);
      hud(g, v, state, 6);
    };
    if (still) {
      // Người chọn giảm chuyển động: một khung hình đang chơi, không tự chạy.
      for (let i = 0; i < 260; i++) tick(DT);
      const timer = window.setTimeout(paint, 350);
      paint();
      return () => window.clearTimeout(timer);
    }
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const real = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (stop.current || document.hidden) return;
      t += real;
      if (t > END) { t = 0; act = (act + 1) % ACTS.length; fresh(); }
      const stage = stageAt(t);
      const typed = Math.min(ACTS[act].idea.length, Math.floor(Math.max(0, t - 0.4) * 22));
      const key = `${act}|${stage}|${stage === "type" ? typed : 0}`;
      if (key !== shown) { shown = key; setView({ act, stage, typed }); }
      if (stage !== "play") return;
      bank += real;
      while (bank >= DT) { bank -= DT; tick(DT); }
      paint();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  const talking = view.stage === "type" || view.stage === "reply";
  return (
    <button type="button" className={s.device} onClick={() => onOpen(game)} aria-label={`Chơi thử trò ${game.spec.title}`} data-demo="" data-stage={view.stage}>
      <span className={s.screen}>
        <canvas ref={canvas} className={s.canvas} style={{ visibility: view.stage === "play" ? "visible" : "hidden" }} />
        {talking && (
          <span className={s.chat}>
            <span className={s.who}><img src="/lac/avatar.webp" alt="" />Lạc</span>
            <span className={s.talk}>
              <img className={s.hello} src={view.stage === "type" ? "/lac/welcome.webp" : "/lac/success.webp"} alt="" />
              {view.stage === "reply" && (
                <>
                  <span className={s.mine}>{idea}</span>
                  <span className={s.lac}>{reply}</span>
                </>
              )}
            </span>
            <span className={s.input}>
              <span className={s.words}>{view.stage === "type" ? idea.slice(0, view.typed) : ""}<i /></span>
              <b className={view.stage === "type" && view.typed >= idea.length ? s.pressed : ""}>➤</b>
            </span>
          </span>
        )}
        {view.stage === "draw" && (
          <span className={s.draw} style={{ background: `linear-gradient(${game.spec.sky} 0 66%, ${game.spec.ground} 66%)` }}>
            <span className={s.title}>{game.spec.title}</span>
            <span className={s.cast}>
              {spriteSlots(game.spec).slice(0, 4).map((slot) => <span key={slot.key}><Sketch svg={game.sprites[slot.key]} /></span>)}
            </span>
          </span>
        )}
      </span>
    </button>
  );
}
