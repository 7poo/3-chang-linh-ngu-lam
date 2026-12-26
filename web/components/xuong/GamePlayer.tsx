"use client";
// Một ván: đếm 3-2-1, vòng lặp bước cố định, một ngón tay hoặc bàn phím, tạm dừng khi ẩn thẻ.
import { useEffect, useMemo, useRef, useState } from "react";
import { cleanSpec } from "@/lib/xuong/spec";
import { accuseRect, cardRect, cellCenter, codeKeyRect, codeSlotRect, createGame, crossRect, DT, extend, gateRect, itemRect, pathButtons, pointRect, ruleLine, step, stepRect, tryRect, undoRect, weighRect, type GameEvent, type Input, type Rect, type State } from "@/lib/xuong/engine";
import type { GameSpec, Sprites } from "@/lib/lac/contract";
import { loadArt, type Art } from "./art";
import { background, countdown, hud, intro, newFx, react, tickFx, world, type View } from "./scene";
import { buzz, muted, setMuted, sfx, unlockSound } from "./sound";
import css from "./xuong.module.css";

/** `level`, `errors`, `seed`: mức, số lần chọn sai và hạt giống của bàn, lấy từ engine để ghi vào hành trình. */
export type Result = { win: boolean; score: number; level: number; errors: number; seed: number; lesson?: string };
type Props = { spec: GameSpec; sprites: Sprites; level: number; paused: boolean; onPause: () => void; onStart?: () => void; onOver: (r: Result) => void; onClose: () => void };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Màn dọc hẹp 400 đơn vị, màn ngang cao 640: nhân vật to cỡ như nhau trên điện thoại và máy tính. */
function worldSize(cw: number, ch: number): { w: number; h: number } {
  const a = cw / Math.max(1, ch);
  return a < 1 ? { w: 400, h: Math.round(clamp(400 / a, 600, 880)) } : { h: 640, w: Math.round(clamp(640 * a, 640, 1100)) };
}

function sound(s: State, e: GameEvent): void {
  if (e.type === "good") { sfx.good(s.combo); buzz(12); }
  else if (e.type === "bad") { sfx.bad(); buzz([40, 40, 60]); }
  else if (e.type === "jump") sfx.jump(e.n ?? 1);
  else if (e.type === "land") sfx.bounce();
  else if (e.type === "tap" || e.type === "cross") sfx.tap();
  else if (e.type === "step") sfx.step(e.n ?? 0);
  else if (e.type === "bossin") { sfx.boss(); buzz(60); }
  else if (e.type === "bossdown") { sfx.bossDown(); buzz([30, 50, 120]); }
  else if (e.type === "win") sfx.win();
  else if (e.type === "lose") sfx.lose();
}

export function GamePlayer({ spec: given, sprites, level, paused, onPause, onStart, onOver, onClose }: Props) {
  // Trò cất theo luật cũ (hay dữ liệu lạ) được làm sạch trước khi chơi: mưu nào đi sân nấy.
  const spec = useMemo(() => cleanSpec(given) ?? given, [given]);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const art = useRef<Art>(new Map());
  // Mức khó chốt lúc vào ván: hết ván tăng số lần chơi thì không được dựng lại ván đang đứng.
  const start = useRef(level);
  const props = useRef({ paused, onPause, onOver });
  props.current = { paused, onPause, onOver };
  const [quiet, setQuiet] = useState(false);
  const [started, setStarted] = useState(false);
  const go = useRef(false);

  useEffect(() => setQuiet(muted()), []);
  useEffect(() => loadArt(art.current, sprites), [sprites]);

  useEffect(() => {
    const root = box.current!, cv = canvas.current!, g = cv.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fx = newFx(reduced);
    let view: View = { cw: 1, ch: 1, k: 1, ox: 0, oy: 0 };
    let state: State | null = null;
    let dpr = 1;

    const resize = () => {
      const cw = root.clientWidth || 390, ch = root.clientHeight || 700;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      // Kích thước thế giới chốt lúc bắt đầu ván; xoay máy giữa chừng thì co cho vừa.
      const size = state ?? worldSize(cw, ch);
      const k = Math.min(cw / size.w, ch / size.h);
      view = { cw, ch, k, ox: (cw - size.w * k) / 2, oy: ch - size.h * k };
      if (!state) state = createGame(spec, { ...worldSize(cw, ch), seed: (Math.random() * 2 ** 31) | 0, level: start.current });
    };
    resize();
    const watch = new ResizeObserver(resize);
    watch.observe(root);

    let pointer: Input["pointer"] = null, press: Input["press"] = null;
    const keys = new Set<string>();
    let cursor = -1;
    const toWorld = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left - view.ox) / view.k, y: (e.clientY - r.top - view.oy) / view.k };
    };
    const down = (e: PointerEvent) => {
      e.preventDefault();
      unlockSound();
      try { cv.setPointerCapture(e.pointerId); } catch { /* đã nhả */ }
      pointer = press = toWorld(e);
    };
    const move = (e: PointerEvent) => { if (pointer) pointer = toWorld(e); };
    const up = () => { pointer = null; };
    const tapAt = (r: Rect) => { press = { x: r.x + r.w / 2, y: r.y + r.h / 2 }; };
    const keydown = (e: KeyboardEvent) => {
      const s = state;
      if (!s || !go.current || props.current.paused || (e.target as HTMLElement).closest("input,textarea,button")) return;
      const key = e.key.toLowerCase();
      if (key === "p") return props.current.onPause();
      const n = "12345678".indexOf(key);
      const arrow = ["arrowleft", "arrowright", "arrowup", "arrowdown"].indexOf(key);
      if (n < 0 && arrow < 0 && key !== " " && key !== "enter" && key !== "backspace" && !(s.spec.kind === "can" && key === "c") && !(s.spec.kind === "tham_tu" && key === "g")) return;
      e.preventDefault();
      unlockSound();
      keys.add(key);
      if (s.spec.kind === "duong" && s.board) {
        if (key === "enter" || key === " ") tapAt(pathButtons(s).run);
        else if (arrow >= 0 && s.running < 0) {
          const size = s.board.size, at = s.path[s.path.length - 1], x = at % size;
          const to = [x > 0 ? at - 1 : -1, x < size - 1 ? at + 1 : -1, at - size, at + size][arrow];
          const ev: GameEvent[] = [];
          if (to >= 0 && to < size * size) extend(s, to, ev);
          for (const x of ev) sound(s, x);
        }
      } else if (s.spec.kind === "tham_tu" && s.case) {
        if (n >= 0 && n < s.case.suspects.length) tapAt(cardRect(s, n));
        else if (key === "enter" && s.picked !== null) tapAt(accuseRect(s));
        else if (key === "g" && s.picked !== null) tapAt(crossRect(s));
      } else if (s.spec.kind === "mat_ma" && s.code) {
        if (n >= 0 && n < s.code.rule.n) tapAt(codeKeyRect(s, n));
        else if (key === "enter") tapAt(tryRect(s));
        else if (key === "backspace") { const i = s.code.cur.findLastIndex((v) => v !== null); if (i >= 0) tapAt(codeSlotRect(s, s.code.rows.length, i)); }
      } else if (s.spec.kind === "can" && s.scale) {
        // Mũi tên đi giữa các món, cách: đặt hoặc nhấc (khi đang chỉ thì là chọn). Enter cân, C chỉ món lạ.
        const count = s.scale.rule.n;
        if (arrow >= 0) { cursor = (Math.max(0, cursor) + (arrow === 0 || arrow === 2 ? count - 1 : 1)) % count; s.picked = cursor; }
        else if (n >= 0 && n < count) { cursor = n; s.picked = n; tapAt(itemRect(s, n)); }
        else if (key === " " && cursor >= 0) tapAt(itemRect(s, cursor));
        else if (key === "enter") tapAt(weighRect(s));
        else if (key === "c") tapAt(pointRect(s));
      } else if (s.spec.kind === "chay" && s.gates) {
        if (n >= 0 && s.row < s.gates.rows.length && n < s.gates.rows[s.row].length) tapAt(gateRect(s, s.row, n));
        else if (key === "arrowdown") tapAt(undoRect(s));
      } else if (s.spec.kind === "nhay" && s.hop) { if (n >= 0 && n < s.hop.steps.length) tapAt(stepRect(s, n)); }
      else if (n >= 0 && s.items[n]) press = { x: s.items[n].x, y: s.items[n].y };
    };
    const keyup = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    const hidden = () => { if (document.hidden && state && !state.over) props.current.onPause(); };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    document.addEventListener("visibilitychange", hidden);

    let count = 3, shown = 4, last = performance.now(), bank = 0, overFor = 0, told = false, raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const real = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = state!;
      const halted = props.current.paused || !go.current;
      if (!halted) {
        const dt = fx.slow > 0 ? real * 0.3 : real;
        tickFx(fx, dt);
        if (count > 0) {
          count -= real / 0.8;
          const n = Math.max(0, Math.ceil(count));
          if (n !== shown) { shown = n; sfx.count(n); }
          press = null;
        } else {
          bank += dt;
          while (bank >= DT) {
            bank -= DT;
            const dir = (keys.has("arrowright") || keys.has("d") ? 1 : 0) - (keys.has("arrowleft") || keys.has("a") ? 1 : 0);
            for (const e of step(s, { pointer: pointer && { ...pointer }, press, dir: dir as -1 | 0 | 1 })) { react(fx, s, e); sound(s, e); }
            press = null;
          }
          if (s.over) {
            overFor += real;
            if (!told && overFor > 1.3) { told = true; props.current.onOver({ win: s.over === "win", score: s.score, level: s.level, errors: s.hits, seed: s.seed, ...(s.over === "lose" && s.lesson ? { lesson: s.lesson } : {}) }); }
          }
        }
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      background(g, view, spec, s, fx);
      world(g, view, s, art.current, fx);
      if (fx.flash > 0) { g.fillStyle = `rgba(255,60,80,${fx.flash * 0.22})`; g.fillRect(0, 0, view.cw, view.ch); }
      hud(g, view, s, 6, count <= 0);
      if (!go.current) intro(g, view, s, art.current);
      else if (count > 0) countdown(g, view, count);
      // Cho bài kiểm trên trình duyệt đọc được ván đang ở đâu.
      root.dataset.state = !go.current ? "intro" : count > 0 ? "count" : s.over ?? "play";
      root.dataset.score = String(s.score);
    };
    raf = requestAnimationFrame(frame);
    Object.assign(root, { __xuong: () => state!, __engine: { cardRect, accuseRect, crossRect, cellCenter, gateRect, stepRect, codeKeyRect, codeSlotRect, tryRect, itemRect, weighRect, pointRect } });

    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [spec]);

  return (
    <div ref={box} className={css.stage} data-testid="game">
      <canvas ref={canvas} className={css.canvas} role="img" aria-label={`${spec.title}. ${ruleLine(spec.brain, spec.kind)}. Chạm hoặc kéo để chơi; bàn phím dùng phím số, mũi tên và Enter.`} />
      {!started && <button type="button" className={css.go} autoFocus onClick={() => { unlockSound(); go.current = true; setStarted(true); onStart?.(); }}>Chơi!</button>}
      <div className={css.tools}>
        <button type="button" aria-label={quiet ? "Bật tiếng" : "Tắt tiếng"} onClick={() => { setMuted(!quiet); setQuiet(!quiet); unlockSound(); }}>{quiet ? "🔇" : "🔊"}</button>
        <button type="button" aria-label="Tạm dừng" onClick={onPause}>⏸</button>
        <button type="button" aria-label="Đóng trò chơi" onClick={onClose}>✕</button>
      </div>
    </div>
  );
}
