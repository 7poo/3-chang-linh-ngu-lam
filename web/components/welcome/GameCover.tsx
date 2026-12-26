"use client";
// Bìa của một trò, vẽ từ chính dữ liệu trò đó: trời, đồi, đất bằng hàm vẽ nền của Xưởng, hình đã lưu của nhân vật và đồ,
// cộng vài nét theo kiểu chơi (đá qua suối, mê cung, kính lúp, cổng số). Không chạy ván, không gọi mạng.
import { useEffect, useRef } from "react";
import { loadArt, placeholder, type Art } from "@/components/xuong/art";
import { background, badge, newFx, suspect, symbol } from "@/components/xuong/scene";
import type { GameSpec, Sprites } from "@/lib/lac/contract";
import { suspectsFor } from "@/lib/xuong/clues";
import { shuffle } from "@/lib/xuong/rng";
import { cleanSpec } from "@/lib/xuong/spec";

const INK = "#1f2a44";
const W = 320, H = 224;

/** Số riêng của từng trò (từ tên, nhân vật, đồ): hai trò cùng kiểu vẫn có bố cục và màu nhấn khác nhau. */
export function coverSeed(spec: GameSpec): number {
  const text = `${spec.title}|${spec.hero.name}|${spec.things.map((t) => t.name).join()}`;
  return [...text].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)!) | 0, 7) >>> 0;
}
const RAYS = ["#ffd166", "#ff9db0", "#9be7ff", "#b9f6a5", "#d9c2ff", "#ffb86b"];

function draw(g: CanvasRenderingContext2D, spec: GameSpec, art: Art) {
  const fx = newFx(true), seed = coverSeed(spec), flip = (seed & 1) === 1;
  background(g, { cw: W, ch: H, k: 0.5, ox: 0, oy: 0 }, spec, null, fx);
  const goods = spec.things.filter((t) => t.good), bad = spec.things.filter((t) => !t.good);
  const X = (x: number) => (flip ? W - x : x);
  const put = (key: string, x: number, y: number, r: number, ok = true, tilt = 0) => {
    g.save();
    g.translate(X(x), y);
    g.rotate(flip ? -tilt : tilt);
    const img = art.get(key)?.img;
    if (img) g.drawImage(img, -r, -r, r * 2, r * 2);
    else placeholder(g, key, ok, r * 0.8);
    g.restore();
  };
  const box = (x: number, y: number, w: number, h: number, fill: string, radius = 10) => {
    g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = 3;
    g.beginPath(); g.roundRect(flip ? W - x - w : x, y, w, h, radius); g.fill(); g.stroke();
  };
  const shadow = (x: number, y: number, r: number) => { g.fillStyle = "rgba(20,30,60,.18)"; g.beginPath(); g.ellipse(X(x), y, r, r * 0.16, 0, 0, Math.PI * 2); g.fill(); };
  const line = (points: [number, number][]) => { g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(X(x), y) : g.moveTo(X(x), y))); g.stroke(); };
  /** Nhân vật của trò: to, có tia sáng màu riêng phía sau để nhận ra ngay. */
  const hero = (x: number, y: number, r: number, tilt = 0) => {
    g.save();
    g.translate(X(x), y);
    g.fillStyle = RAYS[seed % RAYS.length];
    for (let i = 0; i < 12; i++) {
      const at = ((i + (seed % 7) / 7) / 12) * Math.PI * 2;
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 1.32, at, at + Math.PI / 14); g.fill();
    }
    g.beginPath(); g.arc(0, 0, r * 0.98, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.restore();
    put("hero", x, y, r, true, tilt);
  };
  // Đồ xếp theo số riêng: trò nào cũng khoe món của chính nó.
  const a = goods[seed % goods.length], b = goods[(seed + 1) % goods.length], c = bad[seed % bad.length];

  if (spec.kind === "duong") {
    for (let i = 0; i < 12; i++) box(150 + (i % 4) * 40, 66 + Math.floor(i / 4) * 40, 37, 37, i % 2 ? "#ffffff" : spec.ground, 8);
    g.strokeStyle = "#ff8a1f"; g.lineWidth = 7; g.lineCap = "round"; g.setLineDash([7, 11]);
    line([[108, 180], [168, 164], [168, 84], [288, 84]]); g.setLineDash([]);
    put(c.id, 248, 124, 26, false);
    put(a.id, 170, 100, 26);
    put(b.id, 288, 84, 26);
    shadow(82, 206, 52); hero(82, 144, 62);
    return;
  }
  if (spec.kind === "tham_tu") {
    // Ba nghi phạm mặc theo số riêng của trò, một bạn bị gạch.
    const people = suspectsFor({ seed }, 3), crossed = seed % 3;
    people.forEach((x, i) => {
      const r = { x: flip ? W - 150 - i * 55 - 52 : 150 + i * 55, y: 52, w: 52, h: 76 };
      box(150 + i * 55, 52, 52, 76, i === (crossed + 1) % 3 ? "#fff0b8" : "#ffffff");
      suspect(g, art, a.id, x, r);
    });
    g.strokeStyle = "#e5383b"; g.lineWidth = 6; g.lineCap = "round";
    line([[156 + crossed * 55, 60], [196 + crossed * 55, 120]]); line([[196 + crossed * 55, 60], [156 + crossed * 55, 120]]);
    shadow(90, 208, 56); hero(90, 134, 68);
    put(b.id, 250, 172, 36);
    g.lineWidth = 12; g.strokeStyle = INK; line([[158, 176], [186, 206]]);
    g.fillStyle = "rgba(200,235,255,.55)"; g.lineWidth = 8; g.beginPath(); g.arc(X(142), 158, 25, 0, Math.PI * 2); g.fill(); g.stroke();
    return;
  }
  if (spec.kind === "mat_ma") {
    const order = shuffle({ seed }, [0, 1, 2, 3, 4, 5]).slice(0, 3);
    box(140, 70, 170, 66, "#fffdf3", 18);
    order.forEach((k, i) => symbol(g, spec, art, k, { x: flip ? W - 148 - i * 54 - 46 : 148 + i * 54, y: 80, w: 46, h: 46 }));
    for (let i = 0; i < 3; i++) badge(g, ((seed >> i) % 3) as 0 | 1 | 2, X(171 + i * 54), 144, 12);
    shadow(78, 208, 52); hero(78, 140, 64);
    box(206, 164, 46, 42, "#ffd166", 9); g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.arc(X(229), 164, 14, Math.PI, 0); g.stroke();
    return;
  }
  if (spec.kind === "can") {
    const tilt = (seed >> 3) & 1 ? 18 : -18;
    g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = "round"; line([[150, 140 + tilt], [296, 140 - tilt]]);
    box(214, 140, 18, 58, "#c99a6b", 5);
    for (const [x, y] of [[158, 140 + tilt], [288, 140 - tilt]]) {
      box(x - 30, y - 6, 60, 12, "#b8c4d9", 6);
      put(a.id, x - 13, y - 26, 20); put(a.id, x + 14, y - 26, 20);
    }
    put(c.id, 270, 190, 24, false);
    shadow(78, 208, 52); hero(78, 134, 66);
    return;
  }
  if (spec.kind === "nhay") {
    box(-10, 160, W + 20, 70, "#7cc8f2", 0);
    for (let i = 0; i < 4; i++) box(14 + i * 80, 172 - i * 6, 62, 26, i === 3 ? "#c9f7cf" : "#efe6d6", 13);
    shadow(62, 174, 30);
    hero(74, 104, 54, -0.18);
    put(a.id, 186, 130, 28);
    put(c.id, 206, 196, 26, false);
    if (spec.boss) put("boss", 266, 70, 46, false);
    else put(b.id, 266, 116, 32);
    return;
  }
  if (spec.kind === "chay") {
    for (let i = 0; i < 3; i++) box(166 + (i % 2) * 76, 56 + i * 44, 66, 34, "#ffffff");
    g.fillStyle = INK; g.font = "800 20px system-ui"; g.textAlign = "center"; g.textBaseline = "middle";
    const k = 2 + (seed % 7);
    [`+${k + 2}`, "×2", `−${k}`].forEach((t, i) => g.fillText(t, X(199 + (i % 2) * 76), 74 + i * 44));
    shadow(84, 206, 54); hero(84, 136, 68);
    put(a.id, 176, 182, 26); put(c.id, 276, 188, 24, false);
    return;
  }
  if (spec.boss) put("boss", 254, 68, 52, false, 0.08);
  else put(c.id, 260, 66, 36, false);
  put(a.id, 54, 56, 32, true, -0.25);
  put(b.id, 162, 40, 28, true, 0.2);
  put(c.id, 270, 162, 30, false, -0.3);
  put(a.id, 206, 122, 26, true, 0.3);
  shadow(110, 208, 58); hero(110, 144, 68);
}

export function GameCover({ spec: given, sprites, className }: { spec: GameSpec; sprites: Sprites; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const spec = cleanSpec(given) ?? given;
    const art: Art = new Map();
    loadArt(art, sprites);
    let timer = 0, tries = 0;
    const paint = () => {
      g.setTransform(2, 0, 0, 2, 0, 0);
      draw(g, spec, art);
      if ([...art.values()].some((v) => !v.img) && tries++ < 40) timer = window.setTimeout(paint, 80);
      else ref.current?.setAttribute("data-drawn", "1");
    };
    paint();
    return () => window.clearTimeout(timer);
  }, [given, sprites]);
  return <canvas ref={ref} width={W * 2} height={H * 2} className={className} aria-hidden="true" />;
}
