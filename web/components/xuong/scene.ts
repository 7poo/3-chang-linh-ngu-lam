// Phần vẽ của Xưởng: nền nhiều lớp, đồ, nhân vật, trùm, hạt bay, bảng điểm. Chỉ đọc State, không đổi luật chơi.
import { accuseRect, askLine, boardRect, canStep, canWeigh, cardRect, cellCenter, clueRect, codeFull, codeKeyRect, codeSlotRect, column, crossRect, floorY, gateRect, grow, isStatic, itemRect, panRect, pathButtons, pointRect, ruleLine, trayTop, tryRect, weighRect, stepRect, stoneRect, undoRect, type GameEvent, type Item, type Rect, type State } from "@/lib/xuong/engine";
import { gateText } from "@/lib/xuong/boards";
import { scoreGuess, type Mark } from "@/lib/xuong/secret";
import { SHAPES } from "@/lib/xuong/shapes";
import { makeRound, type FilterBrain } from "@/lib/xuong/puzzle";
import { HEX, makeCase, type Suspect } from "@/lib/xuong/clues";
import type { GameSpec } from "@/lib/lac/contract";
import { placeholder, type Art } from "./art";

const INK = "#1f2a44";
const TAU = Math.PI * 2;
export const FONT = "\"Baloo 2\", \"Nunito\", system-ui, sans-serif";

type Particle = { x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; color: string; shape: 0 | 1 | 2; rot: number };
type Pop = { x: number; y: number; t: number; text: string; color: string; size: number };
export type Fx = {
  parts: Particle[]; pops: Pop[]; ghosts: { x: number; y: number; t: number; key: string }[]; shake: number; flash: number; slow: number; squash: number; cheer: number; bossHurt: number;
  clock: number; reduced: boolean;
};
export const newFx = (reduced: boolean): Fx => ({ parts: [], pops: [], ghosts: [], shake: 0, flash: 0, slow: 0, squash: 0, cheer: 0, bossHurt: 0, clock: 0, reduced });

const CONFETTI = ["#ff5d8f", "#ffd166", "#4cc9f0", "#80ed99", "#b388ff", "#ff9f1c"];
export function burst(fx: Fx, x: number, y: number, n: number, colors: string[], power = 260): void {
  const count = fx.reduced ? Math.min(n, 5) : n;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + Math.random() * 0.6, v = power * (0.45 + Math.random() * 0.7);
    fx.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.35, t: 0, life: 0.5 + Math.random() * 0.4, size: 5 + Math.random() * 7, color: colors[i % colors.length], shape: (i % 3) as 0 | 1 | 2, rot: Math.random() * TAU });
  }
}

/** Đổi sự kiện của luật chơi thành hình ảnh. */
export function react(fx: Fx, s: State, e: GameEvent): void {
  if ((e.type === "tap" || e.type === "jump") && e.text) fx.pops.push({ x: e.x, y: e.y - 10, t: e.type === "tap" && s.spec.kind === "duong" ? -0.3 : 0, text: e.text, color: "#ffffff", size: 30 });
  if (e.type === "good") {
    burst(fx, e.x, e.y, 14 + Math.min(12, s.combo * 2), ["#ffe066", "#fff3b0", "#ff9f1c"]);
    fx.pops.push({ x: e.x, y: e.y - 20, t: 0, text: `+${e.n}`, color: "#ffd000", size: 34 + Math.min(14, s.combo * 2) });
    fx.pops.push({ x: s.w / 2, y: s.h * 0.4, t: 0, text: s.combo >= 3 ? `Đúng ${s.combo} lần liền!` : "Đúng rồi!", color: "#40d67a", size: 40 });
    fx.squash = 1;
    fx.cheer = 0.4;
  } else if (e.type === "bad") {
    burst(fx, e.x, e.y, 14, ["#ff6b6b", "#8a7f99", "#ffd6d6"]);
    // Đồ chọn nhầm hóa thành món xấu của truyện: sai cũng phải vui.
    const bad = s.spec.things.find((t) => !t.good);
    if (bad) fx.ghosts.push({ x: e.x, y: e.y, t: 0, key: bad.id });
    fx.flash = 0.7;
    if (!fx.reduced) { fx.shake = 12; fx.slow = 0.2; }
  } else if (e.type === "land") {
    fx.squash = 0.8;
    burst(fx, e.x, e.y + s.hero.r * 0.6, 6, ["#ffffff"], 90);
  } else if (e.type === "tap" || e.type === "cross") {
    burst(fx, e.x, e.y, 6, ["#ffffff"], 110);
  } else if (e.type === "bossin") {
    fx.pops.push({ x: s.w / 2, y: s.h * 0.5, t: -0.7, text: `${s.spec.boss!.name} tới! Câu khó đây`, color: "#ff5d8f", size: 34 });
    if (!fx.reduced) fx.shake = 10;
  } else if (e.type === "bossdown") {
    fx.pops.push({ x: s.w / 2, y: s.h * 0.5, t: -0.2, text: `${s.spec.boss!.name} chịu thua!`, color: "#ffd000", size: 44 });
    burst(fx, e.x, e.y, 40, CONFETTI, 420);
    if (!fx.reduced) { fx.shake = 14; fx.slow = 0.4; }
  } else if (e.type === "win") {
    for (let i = 0; i < 5; i++) burst(fx, (s.w * (i + 0.5)) / 5, s.h * (0.25 + (i % 2) * 0.12), 18, CONFETTI, 380);
  }
}

export function tickFx(fx: Fx, dt: number): void {
  fx.clock += dt;
  for (const p of fx.parts) { p.t += dt; p.vy += 800 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 8; }
  fx.parts = fx.parts.filter((p) => p.t < p.life).slice(-260);
  for (const p of fx.ghosts) p.t += dt;
  fx.ghosts = fx.ghosts.filter((p) => p.t < 1);
  for (const p of fx.pops) { p.t += dt; p.y -= 34 * dt; }
  fx.pops = fx.pops.filter((p) => p.t < 1.1);
  fx.shake = Math.max(0, fx.shake - dt * 42);
  fx.flash = Math.max(0, fx.flash - dt * 2.6);
  fx.slow = Math.max(0, fx.slow - dt);
  fx.squash = Math.max(0, fx.squash - dt * 5);
  fx.cheer = Math.max(0, fx.cheer - dt);
  fx.bossHurt = Math.max(0, fx.bossHurt - dt);
}

function mix(a: string, b: string, k: number): string {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k).toString(16).padStart(2, "0")).join("")}`;
}
const night = (spec: GameSpec) => spec.twists.includes("ban_dem");
/** Trời và đất sau khi tính đêm: chữ và hình vẫn phải nổi. */
export function palette(spec: GameSpec) {
  const dark = night(spec);
  const sky = dark ? mix(spec.sky, "#10133a", 0.65) : spec.sky;
  const ground = dark ? mix(spec.ground, "#1a1f3d", 0.4) : spec.ground;
  return { sky, ground, dark };
}

export type View = { cw: number; ch: number; k: number; ox: number; oy: number };

function hills(g: CanvasRenderingContext2D, v: View, base: number, height: number, width: number, shift: number, color: string): void {
  g.fillStyle = color;
  const off = ((shift % width) + width) % width;
  g.beginPath();
  g.moveTo(0, v.ch);
  for (let x = -off - width; x < v.cw + width; x += width) {
    g.lineTo(x, base);
    g.quadraticCurveTo(x + width * 0.25, base - height, x + width * 0.5, base - height * 0.45);
    g.quadraticCurveTo(x + width * 0.75, base - height * 0.05, x + width, base);
  }
  g.lineTo(v.cw, v.ch);
  g.closePath();
  g.fill();
}
function cloud(g: CanvasRenderingContext2D, x: number, y: number, s: number): void {
  g.beginPath();
  for (const [dx, dy, r] of [[0, 0, 22], [24, -10, 28], [52, 0, 20], [26, 6, 24]]) { g.moveTo(x + (dx + r) * s, y + dy * s); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); }
  g.fill();
}

/** Nền phủ kín cả canvas (kể cả phần ngoài thế giới chơi), ba lớp trôi nhanh chậm khác nhau. */
export function background(g: CanvasRenderingContext2D, v: View, spec: GameSpec, s: State | null, fx: Fx): void {
  const { sky, ground, dark } = palette(spec);
  const grad = g.createLinearGradient(0, 0, 0, v.ch);
  grad.addColorStop(0, mix(sky, "#1b3a8a", dark ? 0.35 : 0.12));
  grad.addColorStop(0.75, mix(sky, "#ffffff", dark ? 0.1 : 0.55));
  g.fillStyle = grad;
  g.fillRect(0, 0, v.cw, v.ch);

  const still = fx.reduced;
  const chay = spec.kind === "chay";
  const run = still || !s ? 0 : fx.clock * (chay ? 26 : 9) + s.hero.x * 0.25;
  const climb = 0;

  if (dark) {
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 46; i++) {
      const x = (i * 149.3) % v.cw, y = ((i * 83.7 + climb * 0.08) % (v.ch * 0.8));
      g.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin((still ? 0 : fx.clock * 1.7) + i));
      g.beginPath();
      g.arc(x, y, i % 7 === 0 ? 2.6 : 1.4, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  // Mặt trời hoặc mặt trăng.
  const sx = v.cw * 0.82, sy = v.ch * 0.2, sr = Math.min(v.cw, v.ch) * 0.07;
  g.fillStyle = dark ? "rgba(255,246,200,.16)" : "rgba(255,230,120,.35)";
  g.beginPath(); g.arc(sx, sy, sr * 1.6, 0, TAU); g.fill();
  g.fillStyle = dark ? "#fff3c4" : "#ffe066";
  g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();

  g.fillStyle = dark ? "rgba(180,190,255,.16)" : "rgba(255,255,255,.85)";
  for (let i = 0; i < 5; i++) {
    const span = v.cw + 220;
    const x = ((i * 263 - run * (0.18 + (i % 3) * 0.05)) % span + span) % span - 120;
    const y = ((v.ch * (0.14 + ((i * 37) % 40) / 100) + climb * 0.25) % (v.ch * 0.9));
    cloud(g, x, y, 0.7 + (i % 3) * 0.25);
  }

  const floor = v.oy + (s ? floorY(s) : v.ch * 0.8) * v.k + climb;
  const horizon = spec.kind === "bat" ? v.ch * 0.72 : floor;
  hills(g, v, horizon + 6 - climb * 0.6, v.ch * 0.2, 340, run * 0.25, mix(ground, sky, 0.6));
  hills(g, v, horizon + 14 - climb * 0.3, v.ch * 0.12, 240, run * 0.5, mix(ground, sky, 0.3));

  const top = horizon;
  if (top < v.ch) {
    g.fillStyle = ground;
    g.fillRect(0, top, v.cw, v.ch - top);
    g.fillStyle = mix(ground, "#ffffff", 0.28);
    g.fillRect(0, top, v.cw, 9 * v.k);
    // Cỏ và sỏi trôi theo chân, cho thấy mình đang chạy.
    g.fillStyle = mix(ground, "#000000", 0.14);
    const gap = 74 * v.k, shift = chay ? (run * v.k) % gap : 0;
    for (let i = -1, x = -shift; x < v.cw + gap; i++, x += gap) {
      const y = top + 26 * v.k + ((Math.abs(i + (chay ? Math.floor((run * v.k) / gap) : 0)) * 31) % 46) * v.k;
      g.beginPath();
      g.ellipse(x, y, 13 * v.k, 5 * v.k, 0, 0, TAU);
      g.fill();
    }
  }
}

function sprite(g: CanvasRenderingContext2D, art: Art, key: string, good: boolean, r: number): void {
  const img = art.get(key)?.img;
  // Hình đã cắt sát nét nên chỉ phóng nhỉnh hơn vùng đụng một chút.
  if (img) g.drawImage(img, -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
  else placeholder(g, key, good, r);
}
function halo(g: CanvasRenderingContext2D, r: number, _clock: number): void {
  const grad = g.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.55);
  grad.addColorStop(0, "rgba(255,247,170,.95)");
  grad.addColorStop(1, "rgba(255,230,90,0)");
  g.fillStyle = grad;
  g.beginPath(); g.arc(0, 0, r * 1.55, 0, TAU); g.fill();
}

function label(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill: string, stroke = INK): void {
  g.font = `800 ${size}px ${FONT}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = Math.max(4, size * 0.18);
  g.strokeStyle = stroke;
  g.strokeText(text, x, y);
  g.fillStyle = fill;
  g.fillText(text, x, y);
}

function wrap(g: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const w of text.split(" ")) {
    const next = line ? `${line} ${w}` : w;
    if (line && g.measureText(next).width > width) { out.push(line); line = w; }
    else line = next;
  }
  return line ? [...out, line] : out;
}

/** Thẻ trắng viền đậm ghi số hay chữ, cỡ chữ tự co cho vừa. */
function tag(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, base: number, fill = "#ffffff"): void {
  let size = /^[\d/]+$/.test(text) ? base + 6 : base;
  g.font = `800 ${size}px ${FONT}`;
  let lines = wrap(g, text, maxW - 16);
  while (size > 13 && (lines.length > 2 || lines.some((l) => g.measureText(l).width > maxW - 16))) {
    g.font = `800 ${--size}px ${FONT}`;
    lines = wrap(g, text, maxW - 16);
  }
  const w = Math.max(46, ...lines.map((l) => g.measureText(l).width + 22)), h = lines.length * size * 1.1 + 12;
  g.fillStyle = fill;
  g.strokeStyle = INK;
  g.lineWidth = 3.5;
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 14); g.fill(); g.stroke();
  g.fillStyle = INK;
  g.textAlign = "center";
  g.textBaseline = "middle";
  lines.forEach((l, i) => g.fillText(l, x, y - ((lines.length - 1) / 2 - i) * size * 1.1 + 1));
}

function panel(g: CanvasRenderingContext2D, r: Rect, fill: string, radius = 18): void {
  g.fillStyle = fill;
  g.strokeStyle = INK;
  g.lineWidth = 3.5;
  g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, radius); g.fill(); g.stroke();
}

function choice(g: CanvasRenderingContext2D, s: State, art: Art, it: Item, clock: number): void {
  const r = it.r * grow(s, it), maxW = s.spec.kind === "bat" ? 150 : column(s).w / 3 - 8;
  g.save();
  g.translate(it.x, it.y);
  // Mọi thứ cùng một quầng sáng: không lộ cái nào đúng.
  halo(g, r * 0.9, clock);
  if (s.picked === it.uid) { g.strokeStyle = "#ff8a1f"; g.lineWidth = 7; g.beginPath(); g.arc(0, 4, r * 1.05 + Math.sin(clock * 8) * 2, 0, TAU); g.stroke(); }
  g.rotate(Math.sin(clock * 3 + it.phase) * 0.1);
  sprite(g, art, it.key, true, r * 0.82);
  g.restore();
  // Hứng: thẻ số treo dưới hình, không che mặt con vật.
  tag(g, it.label, it.x, it.y + r * (s.spec.kind === "hung" ? 1.06 : 0.6), maxW, 24, s.picked === it.uid ? "#fff0b8" : "#ffffff");
}

function drawGates(g: CanvasRenderingContext2D, s: State, clock: number): void {
  const data = s.gates!;
  data.rows.forEach((row, i) => row.forEach((gate, col) => {
    const r = gateRect(s, i, col), now = i === s.row, taken = i < s.row && s.trail[i] === col;
    g.save();
    g.globalAlpha = i < s.row && !taken ? 0.3 : now || taken ? 1 : 0.85;
    panel(g, now ? { x: r.x, y: r.y + Math.sin(clock * 4 + col) * 2, w: r.w, h: r.h } : r, taken ? "#ffe39a" : now ? "#ffffff" : "#dfe8ff", 20);
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${Math.min(34, r.h * 0.56)}px ${FONT}`;
    // Cổng đã qua có nhân vật đứng bên trái nên chữ né sang phải; còn lại căn giữa.
    g.fillText(gateText(gate), r.x + r.w / 2 + (taken ? 16 : 0), r.y + r.h / 2 + 2);
    g.restore();
  }));
  if (s.row > 0 && s.row < data.rows.length) {
    const u = undoRect(s);
    panel(g, u, "#ffffff", 28);
    g.font = `800 20px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK;
    g.fillText("↺ Lùi lại", u.x + u.w / 2, u.y + u.h / 2 + 1);
  }
}

function drawStream(g: CanvasRenderingContext2D, s: State, art: Art, clock: number): void {
  const h = s.hop!, first = stoneRect(s, 0), last = stoneRect(s, h.size - 1), c = column(s);
  panel(g, { x: c.x + 4, y: last.y - 14, w: c.w - 8, h: first.y + first.h - last.y + 28 }, "#7cc8f2", 26);
  const bad = s.spec.things.find((t) => !t.good)!.id, good = s.spec.things.find((t) => t.good)!.id;
  for (let i = 0; i < h.size; i++) {
    const r = stoneRect(s, i), cx = r.x + r.w / 2;
    panel(g, r, i === s.pos ? "#ffe39a" : i === h.goal ? "#c9f7cf" : "#efe6d6", r.h * 0.45);
    if (i === h.goal) flag(g, cx + 4, r.y + r.h * 0.36, r.h * 0.8);
    if (h.seen && h.crocs.includes(i)) { g.save(); g.translate(cx, r.y + r.h * 0.36); sprite(g, art, bad, false, r.h * 0.36); g.restore(); }
    if (h.items.includes(i) && !s.taken.includes(i)) {
      g.save(); g.translate(cx, r.y + r.h * 0.34 + Math.sin(clock * 3 + i) * 2); halo(g, r.h * 0.26, clock); sprite(g, art, good, true, r.h * 0.34); g.restore();
    }
    label(g, String(i), cx, r.y + r.h - 8, 19, "#ffffff");
  }
  h.steps.forEach((d, j) => {
    const r = stepRect(s, j), on = canStep(s, j) && s.air <= 0;
    panel(g, r, on ? (d > 0 ? "#ffc53d" : "#b8d8ff") : "#d9dbe4", 26);
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 32px ${FONT}`;
    g.fillText(d > 0 ? `+${d}` : `−${-d}`, r.x + r.w / 2, r.y + r.h / 2 + 2);
  });
}

/** Phụ kiện của nghi phạm do mã vẽ đè lên hình: nón, kính, khăn, áo. */
export function suspect(g: CanvasRenderingContext2D, art: Art, key: string, x: Suspect, r: Rect): void {
  const cx = r.x + r.w / 2, u = Math.min(r.w, r.h / 1.25);
  const top = r.y + (r.h - u * 1.18) / 2, head = u * 0.3, hy = top + u * 0.5;
  // Áo nằm dưới, đầu (hình nhân vật) chồng lên cổ áo.
  g.fillStyle = HEX[x.shirt]; g.strokeStyle = INK; g.lineWidth = 3;
  const sy = hy + head * 0.75, sw = u * 0.34;
  g.beginPath();
  g.moveTo(cx - sw * 0.6, sy); g.lineTo(cx - sw * 1.15, sy + u * 0.12); g.lineTo(cx - sw * 0.85, sy + u * 0.21); g.lineTo(cx - sw * 0.62, sy + u * 0.16);
  g.lineTo(cx - sw * 0.62, sy + u * 0.36); g.lineTo(cx + sw * 0.62, sy + u * 0.36); g.lineTo(cx + sw * 0.62, sy + u * 0.16);
  g.lineTo(cx + sw * 0.85, sy + u * 0.21); g.lineTo(cx + sw * 1.15, sy + u * 0.12); g.lineTo(cx + sw * 0.6, sy); g.closePath();
  g.fill(); g.stroke();
  g.save(); g.translate(cx, hy); sprite(g, art, key, true, head); g.restore();
  if (x.scarf) {
    const y = hy + head * 0.82;
    panel(g, { x: cx - u * 0.24, y, w: u * 0.48, h: u * 0.1 }, "#ffffff", u * 0.05);
    g.fillStyle = "#8b5cf6";
    for (let i = -2; i <= 2; i++) g.fillRect(cx + i * u * 0.085 - u * 0.02, y + 2, u * 0.04, u * 0.1 - 4);
    panel(g, { x: cx + u * 0.08, y: y + u * 0.07, w: u * 0.1, h: u * 0.2 }, "#8b5cf6", 4);
  }
  if (x.glasses) {
    g.strokeStyle = "#111111"; g.lineWidth = Math.max(3, u * 0.035);
    g.fillStyle = "rgba(190,230,255,.45)";
    for (const d of [-1, 1]) { g.beginPath(); g.arc(cx + d * u * 0.13, hy - head * 0.1, u * 0.105, 0, TAU); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(cx - u * 0.03, hy - head * 0.1); g.lineTo(cx + u * 0.03, hy - head * 0.1); g.stroke();
  }
  if (x.hat >= 0) {
    const y = hy - head * 0.82;
    g.fillStyle = HEX[x.hat as 0 | 1 | 2]; g.strokeStyle = INK; g.lineWidth = 3;
    g.beginPath(); g.moveTo(cx - u * 0.2, y); g.bezierCurveTo(cx - u * 0.2, y - u * 0.27, cx + u * 0.2, y - u * 0.27, cx + u * 0.2, y); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(cx - u * 0.3, y - 4, u * 0.6, u * 0.07, 6); g.fill(); g.stroke();
  }
}

function drawCase(g: CanvasRenderingContext2D, s: State, art: Art): void {
  const c = s.case!, clue = clueRect(s);
  panel(g, clue, "#fffdf3");
  if (c.lies) {
    g.fillStyle = "#d6336c"; g.font = `800 19px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("Coi chừng: đúng 1 câu NÓI DỐI!", clue.x + clue.w / 2, clue.y + 27);
  }
  c.clues.forEach((k, i) => {
    const y = clue.y + 27 + (i + c.lies) * 34;
    g.fillStyle = k.color === undefined ? INK : HEX[k.color];
    g.beginPath(); g.arc(clue.x + 24, y, k.color === undefined ? 5 : 11, 0, TAU); g.fill();
    g.fillStyle = INK; g.font = `800 ${Math.min(21, clue.w / 17)}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle";
    g.fillText(k.text, clue.x + 44, y + 1, clue.w - 54);
  });
  const key = s.spec.things.find((t) => t.good)!.id, at = s.picked;
  c.suspects.forEach((x, i) => {
    const r = cardRect(s, i);
    panel(g, r, i === at ? "#fff0b8" : s.crossed[i] ? "#d9dbe4" : "#ffffff");
    g.save();
    if (s.crossed[i]) g.globalAlpha = 0.3;
    suspect(g, art, key, x, r);
    g.restore();
    if (s.crossed[i]) {
      g.strokeStyle = "#e5383b"; g.lineWidth = 7; g.lineCap = "round";
      g.beginPath(); g.moveTo(r.x + 16, r.y + 16); g.lineTo(r.x + r.w - 16, r.y + r.h - 16); g.moveTo(r.x + r.w - 16, r.y + 16); g.lineTo(r.x + 16, r.y + r.h - 16); g.stroke();
      g.lineCap = "butt";
    }
  });
  if (at === null) return label(g, "Chạm một bạn để chọn", s.w / 2, accuseRect(s).y + accuseRect(s).h / 2, 20, "#ffffff");
  const r = cardRect(s, at);
  g.strokeStyle = "#ff8a1f"; g.lineWidth = 7; g.beginPath(); g.roundRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 20); g.stroke();
  button(g, crossRect(s), s.crossed[at] ? "Bỏ gạch" : "✗ Gạch", "#ffffff");
  button(g, accuseRect(s), "Bắt!", "#ffc53d", 28);
}

function button(g: CanvasRenderingContext2D, r: Rect, text: string, fill: string, size = 22): void {
  panel(g, r, fill, 30);
  g.font = `800 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK;
  g.fillText(text, r.x + r.w / 2, r.y + r.h / 2 + 1, r.w - 10);
}

// ---------- mật mã ----------

const SYMBOL = ["#ff4d5e", "#2f7df6", "#ffc21a", "#1fae54", "#9b5de5", "#ff8a1f"];
const TINT = ["#ffd9dd", "#d6e6ff", "#fff0b8", "#d5f5e0", "#eaddff", "#ffe4c9"];
/** Một hình của dãy: ô màu riêng, bên trong là hình của trò; chưa có hình thì một trong sáu dáng khác nhau. Số ở góc như trên phím. */
export function symbol(g: CanvasRenderingContext2D, spec: GameSpec, art: Art, k: number, r: Rect): void {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, u = Math.min(r.w, r.h) / 2;
  g.fillStyle = TINT[k]; g.strokeStyle = SYMBOL[k]; g.lineWidth = Math.max(3, u * 0.14);
  g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, u * 0.45); g.fill(); g.stroke();
  const thing = spec.things[k];
  if (thing && art.get(thing.id)?.img) { g.save(); g.translate(cx, cy); sprite(g, art, thing.id, thing.good, u * 0.68); g.restore(); }
  else {
    const z = u * 0.62;
    g.fillStyle = SYMBOL[k]; g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = "round";
    g.beginPath();
    SHAPES[k].forEach(([x, y], i) => (i ? g.lineTo(cx + x * z, cy + y * z) : g.moveTo(cx + x * z, cy + y * z)));
    g.closePath(); g.fill(); g.stroke();
  }
  const n = Math.max(8, u * 0.4);
  g.fillStyle = INK; g.beginPath(); g.arc(r.x + n * 0.75, r.y + n * 0.75, n, 0, TAU); g.fill();
  g.fillStyle = "#ffffff"; g.font = `800 ${n * 1.45}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(String(k + 1), r.x + n * 0.75, r.y + n * 0.8);
}

/** Dấu phản hồi: ✓ xanh đúng chỗ, ⇄ vàng sai chỗ, ✗ xám không có. Khác cả màu lẫn hình. */
export function badge(g: CanvasRenderingContext2D, m: Mark, x: number, y: number, r: number): void {
  g.fillStyle = m === 2 ? "#1fae54" : m === 1 ? "#ffc21a" : "#9aa0b4"; g.strokeStyle = INK; g.lineWidth = 2.5;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = m === 1 ? INK : "#ffffff"; g.font = `800 ${r * 1.35}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(m === 2 ? "✓" : m === 1 ? "⇄" : "✗", x, y + 1);
}

function drawCode(g: CanvasRenderingContext2D, s: State, art: Art, clock: number): void {
  const code = s.code!, { n, len, budget, repeat } = code.rule;
  const now = code.rows.length;
  for (let row = 0; row < budget; row++) {
    const past = code.rows[row];
    for (let i = 0; i < len; i++) {
      const r = codeSlotRect(s, row, i), k = past ? past.guess[i] : row === now ? code.cur[i] : null;
      if (k !== null && k !== undefined) symbol(g, s.spec, art, k, r);
      else {
        g.fillStyle = row === now ? "#ffffff" : "rgba(255,255,255,.5)"; g.strokeStyle = row === now ? INK : "rgba(31,42,68,.35)"; g.lineWidth = row === now ? 3 : 2;
        g.setLineDash(row === now ? [7, 6] : []);
        g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, r.w * 0.22); g.fill(); g.stroke(); g.setLineDash([]);
      }
      if (past) badge(g, past.marks[i], r.x + r.w - 5, r.y + r.h - 4, Math.max(9, r.w * 0.2));
    }
  }
  if (now < budget && !s.over && !code.reveal) {
    const first = codeSlotRect(s, now, 0), rad = Math.min(30, first.h * 0.55);
    g.save(); g.translate(Math.max(rad, first.x - rad - 6), first.y + first.h / 2 + Math.sin(clock * 4) * 2); sprite(g, art, "hero", true, rad); g.restore();
  }
  for (let k = 0; k < n; k++) {
    const r = codeKeyRect(s, k);
    const gone = code.rows.some((row) => row.guess.includes(k)) && !code.rows.some((row) => row.guess.some((x, i) => x === k && row.marks[i] > 0));
    const used = !repeat && code.cur.includes(k);
    g.save();
    if (gone || used) g.globalAlpha = 0.35;
    symbol(g, s.spec, art, k, r);
    g.restore();
    if (gone) badge(g, 0, r.x + r.w - 8, r.y + 8, 11);
  }
  const ready = codeFull(s);
  button(g, tryRect(s), ready ? "Thử!" : "Xếp đủ rồi thử", ready ? "#ffc53d" : "#e4e4ea", ready ? 28 : 20);
  if (code.reveal) {
    const w = len * 60 + 24, box = { x: s.w / 2 - w / 2, y: s.h - 270, w, h: 92 };
    panel(g, box, "#fffdf3");
    label(g, "Dãy đúng", s.w / 2, box.y, 20, "#ffffff");
    code.secret.forEach((k, i) => symbol(g, s.spec, art, k, { x: box.x + 14 + i * 60, y: box.y + 24, w: 52, h: 52 }));
  }
}

// ---------- cân ----------

function weighItem(g: CanvasRenderingContext2D, s: State, art: Art, i: number, r: Rect, fill: string): void {
  const key = s.spec.things.find((t) => t.good)!.id, u = Math.min(r.w, r.h);
  panel(g, r, fill, u * 0.34);
  g.save(); g.translate(r.x + r.w / 2, r.y + r.h * 0.46); sprite(g, art, key, true, u * 0.32); g.restore();
  label(g, String(i + 1), r.x + r.w / 2, r.y + r.h - Math.max(7, u * 0.14), Math.max(14, u * 0.28), "#ffffff");
}

function drawScale(g: CanvasRenderingContext2D, s: State, art: Art, clock: number): void {
  const data = s.scale!, c = column(s);
  const pans = [panRect(s, 1), panRect(s, 2)];
  const mid = 322, ends = pans.map((p) => ({ x: p.x + p.w / 2, y: p.y + p.h + 14 }));
  // Trụ, đòn cân, đĩa.
  g.fillStyle = "#c99a6b"; g.strokeStyle = INK; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(s.w / 2, mid - 4); g.lineTo(s.w / 2 + 22, mid + 24); g.lineTo(s.w / 2 - 22, mid + 24); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = INK; g.lineCap = "round";
  for (const [w, color] of [[13, INK], [7, "#ffd166"]] as const) {
    g.strokeStyle = color; g.lineWidth = w;
    g.beginPath(); g.moveTo(ends[0].x, ends[0].y); g.lineTo(s.w / 2, mid - 4); g.lineTo(ends[1].x, ends[1].y); g.stroke();
  }
  g.lineCap = "butt";
  pans.forEach((p, i) => {
    g.fillStyle = "rgba(255,255,255,.55)"; g.strokeStyle = INK; g.lineWidth = 2.5; g.setLineDash([6, 6]);
    g.beginPath(); g.roundRect(p.x, p.y, p.w, p.h, 16); g.fill(); g.stroke(); g.setLineDash([]);
    panel(g, { x: p.x - 4, y: p.y + p.h, w: p.w + 8, h: 14 }, "#b8c4d9", 7);
    if (!data.place.includes((i + 1) as 1 | 2)) label(g, i ? "Đĩa phải" : "Đĩa trái", p.x + p.w / 2, p.y + p.h / 2, 18, "#ffffff");
  });
  g.save(); g.translate(s.w / 2, 280 + Math.sin(clock * 4) * 2);
  if (data.tilt) g.rotate(data.tilt * 0.14);
  sprite(g, art, "hero", true, 27); g.restore();

  // Sổ các lần cân: để loại trừ mà không phải nhớ.
  const names = (l: number[]) => l.map((i) => i + 1).join(" ");
  data.log.slice(-3).forEach((l, i) => {
    const text = `${names(l.left)}  ${l.tilt === -1 ? "NẶNG HƠN" : l.tilt === 1 ? "NHẸ HƠN" : "bằng"}  ${names(l.right)}`;
    g.font = `800 15px ${FONT}`;
    const w = Math.min(c.w - 12, g.measureText(text).width + 24);
    panel(g, { x: s.w / 2 - w / 2, y: 350 + i * 20 - 9, w, h: 19 }, "#fffdf3", 9);
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 15px ${FONT}`;
    g.fillText(text, s.w / 2, 350 + i * 20 + 1, w - 10);
  });
  const hint = data.pointing ? "Chạm món lạ" : !data.log.length ? "Chạm hoặc kéo món lên hai đĩa" : data.tilt !== null && data.left ? "Chạm một món để xếp lại" : "";
  // Sổ cân dài ba dòng thì không còn chỗ cho lời nhắc.
  if (hint && data.log.length < 3) label(g, hint, s.w / 2, trayTop(s) - (data.log.length ? 14 : 26), 17, "#ffffff");

  const dragging = data.drag?.moved ? data.drag : null;
  for (let i = 0; i < data.rule.n; i++) {
    if (dragging?.i === i) continue;
    const r = itemRect(s, i);
    weighItem(g, s, art, i, r, data.reveal === i ? "#ffd166" : "#ffffff");
    if (s.picked === i) { g.strokeStyle = "#3a86ff"; g.lineWidth = 5; g.beginPath(); g.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 14); g.stroke(); }
    if (data.pointing) { g.strokeStyle = "#ff8a1f"; g.lineWidth = 4 + Math.sin(clock * 8); g.beginPath(); g.roundRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 14); g.stroke(); }
    if (data.reveal === i) { g.strokeStyle = "#e5383b"; g.lineWidth = 6; g.beginPath(); g.arc(r.x + r.w / 2, r.y + r.h / 2, r.w * 0.7, 0, TAU); g.stroke(); }
  }
  if (dragging) weighItem(g, s, art, dragging.i, { x: dragging.x - 30, y: dragging.y - 40, w: 60, h: 60 }, "#fff0b8");
  const ready = canWeigh(data);
  button(g, weighRect(s), data.left ? "⚖ Cân!" : "Hết lượt cân", ready ? "#ffc53d" : "#e4e4ea", data.left ? 24 : 19);
  button(g, pointRect(s), data.pointing ? "Thôi" : "Chỉ món lạ", data.pointing ? "#ff9db0" : data.left ? "#ffffff" : "#ffc53d", 21);
}

function flag(g: CanvasRenderingContext2D, x: number, y: number, c: number): void {
  g.strokeStyle = INK; g.lineWidth = 4;
  g.beginPath(); g.moveTo(x - c * 0.18, y + c * 0.32); g.lineTo(x - c * 0.18, y - c * 0.34); g.stroke();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    g.fillStyle = (i + j) % 2 ? INK : "#ffffff";
    g.fillRect(x - c * 0.18 + i * c * 0.16, y - c * 0.34 + j * c * 0.16, c * 0.16, c * 0.16);
  }
  g.strokeRect(x - c * 0.18, y - c * 0.34, c * 0.48, c * 0.32);
}

function drawBoard(g: CanvasRenderingContext2D, s: State, art: Art, clock: number): void {
  const b = s.board!, r = boardRect(s), cell = r.cell;
  panel(g, { x: r.x - 8, y: r.y - 8, w: r.w + 16, h: r.h + 16 }, "#fff6e0", 20);
  for (let i = 0; i < b.size * b.size; i++) {
    const c = cellCenter(s, i);
    g.fillStyle = s.path.includes(i) ? "#ffe39a" : (i % b.size + Math.floor(i / b.size)) % 2 ? "#e9f6dc" : "#dcefc9";
    g.beginPath(); g.roundRect(c.x - cell / 2 + 2, c.y - cell / 2 + 2, cell - 4, cell - 4, 10); g.fill();
  }
  if (s.path.length > 1) {
    g.strokeStyle = "#ff8a1f"; g.lineWidth = cell * 0.16; g.lineCap = "round"; g.lineJoin = "round";
    g.setLineDash([cell * 0.12, cell * 0.2]); g.lineDashOffset = -clock * 26;
    g.beginPath();
    s.path.forEach((i, n) => { const c = cellCenter(s, i); if (n) g.lineTo(c.x, c.y); else g.moveTo(c.x, c.y); });
    g.stroke();
    g.setLineDash([]); g.lineCap = "butt";
  }
  const bad = s.spec.things.find((t) => !t.good)!.id, goods = s.spec.things.filter((t) => t.good);
  for (const w of b.walls) { const c = cellCenter(s, w); g.save(); g.translate(c.x, c.y); sprite(g, art, bad, false, cell * 0.36); g.restore(); }
  if (b.door !== undefined) {
    const d = cellCenter(s, b.door), key = cellCenter(s, b.key!), open = s.path.includes(b.key!);
    panel(g, { x: d.x - cell * 0.4, y: d.y - cell * 0.4, w: cell * 0.8, h: cell * 0.8 }, open ? "#c9f7cf" : "#c99a6b", 12);
    g.font = `${cell * 0.46}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK;
    g.fillText(open ? "🔓" : "🔒", d.x, d.y + 2);
    if (!open) g.fillText("🔑", key.x, key.y + 2);
  }
  const exit = cellCenter(s, b.exit);
  flag(g, exit.x, exit.y, cell);
  b.items.forEach((i, n) => {
    if (s.taken.includes(i)) return;
    const c = cellCenter(s, i);
    g.save(); g.translate(c.x, c.y + Math.sin(clock * 3 + n) * 3); halo(g, cell * 0.27, clock); sprite(g, art, goods[n % goods.length].id, true, cell * 0.34); g.restore();
  });
  // Đầu đường đang vẽ: chỗ đặt ngón tay.
  if (s.running < 0 && s.path.length > 1) {
    const end = cellCenter(s, s.path[s.path.length - 1]);
    g.strokeStyle = "#ff8a1f"; g.lineWidth = 5; g.beginPath(); g.arc(end.x, end.y, cell * 0.3 + Math.sin(clock * 6) * 2, 0, TAU); g.stroke();
  }
  g.save(); g.translate(s.hero.x, s.hero.y + (s.running >= 0 ? -Math.abs(Math.sin(clock * 14)) * 7 : Math.sin(clock * 4) * 2));
  g.scale(s.hero.face, 1); sprite(g, art, "hero", true, cell * 0.42); g.restore();
  const btn = pathButtons(s), ready = s.path.length > 1;
  for (const [rect, text, fill] of [[btn.clear, "↺ Vẽ lại", "#ffffff"], [btn.run, "▶ Chạy!", ready ? "#ffc53d" : "#e4e4ea"]] as const) {
    panel(g, rect, fill, 30);
    g.font = `800 21px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK;
    g.fillText(text, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  }
}

function drawBoss(g: CanvasRenderingContext2D, s: State, art: Art, fx: Fx, clock: number): void {
  const b = s.boss;
  if (b) {
    g.save();
    g.translate(b.x, b.y);
    if (b.state === "down") g.rotate(fx.reduced ? Math.PI / 2 : b.t * 9);
    else g.rotate(Math.sin(clock * 2.2) * 0.09);
    halo(g, b.r, clock);
    sprite(g, art, "boss", false, b.r);
    g.restore();
    if (b.state === "down") for (let i = 0; i < 4; i++) label(g, "✦", b.x + Math.cos(b.t * 8 + i * 1.6) * b.r, b.y - b.r * 0.6 + Math.sin(b.t * 8 + i * 1.6) * 20, 28, "#ffe066");
    else for (let i = 0; i < s.goal - s.got; i++) {
      // Lá chắn của trùm: mỗi câu giải đúng là vỡ một mảnh.
      g.fillStyle = "#7bdff2"; g.strokeStyle = INK; g.lineWidth = 2.5;
      g.beginPath(); g.arc(b.x - (i - (s.goal - s.got - 1) / 2) * 22, b.y - b.r - 12, 8, 0, TAU); g.fill(); g.stroke();
    }
  }
}

export function world(g: CanvasRenderingContext2D, v: View, s: State, art: Art, fx: Fx): void {
  const k = s.spec.kind;
  const { ground, dark } = palette(s.spec);
  const clock = fx.reduced ? 0 : fx.clock;
  const board = isStatic(k);
  g.save();
  g.translate(v.ox, v.oy);
  g.scale(v.k, v.k);
  if (fx.shake > 0) g.translate((Math.random() - 0.5) * fx.shake, (Math.random() - 0.5) * fx.shake);
  if (s.spec.twists.includes("rung_lac") && !fx.reduced && !board) g.translate(Math.sin(clock * 23) * 2.5, Math.cos(clock * 29) * 2);

  if (k === "duong") drawBoard(g, s, art, clock);
  if (k === "tham_tu") drawCase(g, s, art);
  if (k === "mat_ma") drawCode(g, s, art, clock);
  if (k === "can") drawScale(g, s, art, clock);
  // Ở các sân chạy, trùm đứng sau: không được che số hay nhân vật của bé.
  if (!board) drawBoss(g, s, art, fx, clock);

  if (k === "chay") drawGates(g, s, clock);
  if (k === "nhay") drawStream(g, s, art, clock);
  if (!board) for (const it of s.items) if (!it.gone) choice(g, s, art, it, clock);

  for (const p of fx.ghosts) {
    g.save(); g.globalAlpha = Math.min(1, (1 - p.t) * 2); g.translate(p.x, p.y - p.t * 30); g.rotate(p.t * 7);
    sprite(g, art, p.key, false, 34 + p.t * 16); g.restore();
  }

  if (board) drawBoss(g, s, art, fx, clock);

  // Nhân vật: nhún theo nhịp, nghiêng theo đà, dẹt khi chạm đất, nhảy cẫng khi đúng.
  const h = s.hero;
  if (k !== "duong" && k !== "tham_tu" && k !== "mat_ma" && k !== "can") {
    const feet = h.y + h.r * 0.9;
    if (!board) {
      g.fillStyle = "rgba(20,30,60,.2)";
      g.beginPath(); g.ellipse(h.x, feet, h.r, 9, 0, 0, TAU); g.fill();
    }
    const bob = fx.reduced ? 0 : Math.sin(clock * 4) * 2.5;
    const lean = Math.max(-0.28, Math.min(0.28, h.vx / 1600));
    const q = fx.reduced ? 0 : fx.squash * 0.2;
    g.save();
    g.translate(h.x, feet + bob - (fx.cheer > 0 && !fx.reduced ? Math.sin((fx.cheer / 0.4) * Math.PI) * 16 : 0));
    if (palette(s.spec).dark) { g.translate(0, -h.r); halo(g, h.r * 0.95, clock); g.translate(0, h.r); }
    g.rotate(s.over === "lose" ? 1.35 : s.why ? Math.sin(s.why.t * 22) * 0.12 : lean);
    g.scale((1 + q) * (k === "chay" ? 1 : h.face), 1 - q);
    g.translate(0, -h.r);
    sprite(g, art, "hero", true, h.r);
    g.restore();
    if (s.why) label(g, "?", h.x + h.r * 0.8, feet - h.r * 2.1, 34, "#ffffff");
    // Số bé đang mang, ngay trên đầu nhân vật.
    if (k === "chay") tag(g, String(s.num), h.x, h.y - h.r * 1.05, 120, 22, "#fff0b8");
    if (s.spec.brain.t === "luat" && s.spec.brain.rule === "tong_bang") tag(g, `${s.sum}/${s.spec.brain.n}`, h.x, feet - h.r * 2.2, 130, 22, "#fff0b8");
  }

  for (const p of fx.parts) {
    g.save();
    g.globalAlpha = Math.max(0, 1 - p.t / p.life);
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    g.fillStyle = p.color;
    g.beginPath();
    if (p.shape === 0) g.arc(0, 0, p.size / 2, 0, TAU);
    else if (p.shape === 1) g.rect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
    else for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? p.size * 0.35 : p.size * 0.85; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.fill();
    g.restore();
  }
  if (s.why) {
    g.font = `800 25px ${FONT}`;
    const w = Math.min(column(s).w - 24, 380), lines = wrap(g, s.why.text, w - 30);
    const box = { x: s.w / 2 - w / 2, y: s.h * (board ? 0.5 : 0.45) - lines.length * 16, w, h: lines.length * 32 + 26 };
    panel(g, box, "#ffe9ea", 22);
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 25px ${FONT}`;
    lines.forEach((l, i) => g.fillText(l, s.w / 2, box.y + 29 + i * 32));
  }
  for (const p of fx.pops) {
    if (p.t < 0) continue;
    const scale = p.t < 0.16 && !fx.reduced ? 0.5 + (p.t / 0.16) * 0.7 : 1;
    g.globalAlpha = Math.max(0, Math.min(1, (1.1 - p.t) * 3));
    const size = Math.min(p.size, (s.w * 1.7) / Math.max(6, p.text.length)) * scale;
    label(g, p.text, Math.max(size * p.text.length * 0.28, Math.min(s.w - size * p.text.length * 0.28, p.x)), p.y, size, p.color);
    g.globalAlpha = 1;
  }
  g.restore();
}

function heart(g: CanvasRenderingContext2D, x: number, y: number, r: number, full: boolean): void {
  g.fillStyle = full ? "#ff4d6d" : "rgba(255,255,255,.55)";
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x, y + r * 0.9);
  g.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.4);
  g.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.5, y - r * 0.1, x, y + r * 0.9);
  g.fill();
  g.stroke();
}

/** Bảng điểm vẽ theo pixel màn hình: tim, tiến độ, một dòng luật và câu đang hỏi. Góc phải trên chừa cho nút. */
export function hud(g: CanvasRenderingContext2D, v: View, s: State, top: number, question = true): void {
  for (let i = 0; i < s.max; i++) heart(g, 26 + i * 29, top + 26, 12, i < s.lives);
  const bw = Math.min(v.cw - 28, 420), bx = (v.cw - bw) / 2, by = top + 58;
  g.fillStyle = "rgba(255,255,255,.85)";
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.beginPath(); g.roundRect(bx, by, bw, 20, 10); g.fill(); g.stroke();
  const gap = (bw - 6) / s.goal;
  for (let i = 0; i < s.got; i++) {
    g.fillStyle = "#40d67a";
    g.beginPath(); g.roundRect(bx + 3 + i * gap + 1, by + 3, gap - 2, 14, 7); g.fill();
  }
  for (let i = s.got; i < s.goal; i++) label(g, "★", bx + 3 + (i + 0.5) * gap, by + 11, 13, "#ffc53d");
  if (!question || s.spec.kind === "tham_tu") return;
  const rule = s.board ? `${s.board.door === undefined ? "" : "Lấy chìa mới mở cửa. "}Lấy đủ ${s.board.items.length} món rồi về cờ · còn ${s.board.budget - (s.path.length - 1)} bước` : ruleLine(s.spec.brain, s.spec.kind);
  let ry = by + 26;
  g.font = `800 17px ${FONT}`;
  const lines = wrap(g, rule, Math.min(v.cw, 460) - 36);
  const rw = Math.max(...lines.map((l) => g.measureText(l).width)) + 30, rh = lines.length * 20 + 10;
  g.fillStyle = "#fff0b8"; g.strokeStyle = INK; g.lineWidth = 3;
  g.beginPath(); g.roundRect((v.cw - rw) / 2, ry, rw, rh, 15); g.fill(); g.stroke();
  g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((l, i) => g.fillText(l, v.cw / 2, ry + 16 + i * 20));
  ry += rh;
  const ask = askLine(s);
  if (ask) {
    g.font = `800 ${Math.min(26, (v.cw - 40) / (ask.length * 0.5))}px ${FONT}`;
    const w = g.measureText(ask).width + 34;
    g.fillStyle = "#ffffff"; g.lineWidth = 3.5;
    g.beginPath(); g.roundRect((v.cw - w) / 2, ry + 5, w, 38, 14); g.fill(); g.stroke();
    g.fillStyle = INK; g.fillText(ask, v.cw / 2, ry + 25);
  }
}

function howTo(spec: GameSpec): string {
  switch (spec.kind) {
    case "hung": return spec.brain.t === "luat" && spec.brain.rule === "tong_bang" ? "Kéo ngón tay: chỉ hứng số còn vừa" : "Kéo ngón tay: chỉ hứng thứ đúng luật";
    case "bat": return spec.brain.t === "tinh" ? "Chạm số thứ nhất, rồi số thứ hai" : "Chạm số bé nhất trước";
    case "chay": return "Tính trước cả đường, rồi chọn mỗi hàng một cổng";
    case "nhay": return "Bấm bước nhảy. Đếm trước kẻo hết lượt";
    case "duong": return "Kéo ngón tay vẽ đường, rồi bấm Chạy";
    case "mat_ma": return "Xếp đủ hình rồi bấm Thử. Đọc dấu để đoán tiếp";
    case "can": return "Hai đĩa bằng số món. Biết chắc rồi hãy chỉ";
    default: return "Chạm một bạn, rồi bấm Bắt!";
  }
}

/** Ví dụ bằng hình, mỗi kiểu một cách. Chữ nhỏ nhất 17 đơn vị (hơn 16px trên màn 390). */
function example(g: CanvasRenderingContext2D, spec: GameSpec, art: Art, x: number, y: number, width: number, scene?: State): void {
  const cx = x + width / 2, good = spec.things.find((t) => t.good)!.id, bad = spec.things.find((t) => !t.good)!.id;
  const text = (t: string, at: number, ty: number, size = 18, max = width - 16) => { g.fillStyle = INK; g.font = `800 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, at, ty, max); };
  const chip = (t: string, at: number, ty: number, w: number, fill: string) => { panel(g, { x: at - w / 2, y: ty - 24, w, h: 48 }, fill, 16); text(t, at, ty + 2, 24, w - 8); };
  const two = (draw: (i: number, r: Rect) => void, words: [string, string]) => {
    for (const i of [0, 1]) {
      const r = { x: x + i * (width / 2 + 6), y, w: width / 2 - 6, h: 180 };
      panel(g, r, i ? "#ffe6e8" : "#e4ffe9", 22);
      draw(i, r);
      label(g, i ? "✗" : "✓", r.x + 24, r.y + 24, 34, i ? "#e5383b" : "#1fae54", "#ffffff");
      text(words[i], r.x + r.w / 2, r.y + r.h - 22, 18, r.w - 12);
    }
  };
  const full = () => panel(g, { x, y, w: width, h: 180 }, "#e4ffe9", 22);
  const b = spec.brain, k = spec.kind;
  if (k === "tham_tu") {
    const c = makeCase({ seed: 41 }, 4, 1), clue = c.clues[0];
    const yes = c.suspects[c.culprit], no = c.suspects.find((p, i) => !clue.test(p, i, c.suspects))!;
    text("", cx, y);
    label(g, `“${clue.text}”`, cx, y - 14, 19, "#ffffff");
    two((i, r) => suspect(g, art, good, i ? no : yes, { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 52 }), ["Khớp: giữ", "Không khớp: gạch"]);
  } else if (k === "mat_ma") {
    full();
    // Một lần đoán mẫu: thấy ngay ba dấu nghĩa là gì, không cần đọc dài.
    const secret = [1, 0, 2], guess = [1, 2, 3], marks = scoreGuess(secret, guess);
    const row = (code: number[], ty: number, hide: boolean) => code.forEach((k2, i) => {
      const r = { x: x + width * 0.36 + i * 56, y: ty, w: 48, h: 48 };
      if (!hide) return symbol(g, spec, art, k2, r);
      panel(g, r, "#1f2a44", 12); label(g, "?", r.x + 24, r.y + 26, 28, "#ffffff");
    });
    text("Dãy bí mật", x + width * 0.18, y + 34, 16, width * 0.3);
    row(secret, y + 10, true);
    text("Đoán thử", x + width * 0.18, y + 94, 16, width * 0.3);
    row(guess, y + 70, false);
    marks.forEach((m, i) => badge(g, m, x + width * 0.36 + i * 56 + 24, y + 134, 14));
    ["đúng chỗ", "sai chỗ", "không có"].forEach((t, i) => text(t, x + width * 0.36 + i * 56 + 24, y + 162, 14, 56));
  } else if (k === "can") {
    const rule = scene!.scale!.rule;
    panel(g, { x, y, w: width, h: 206 }, "#e4ffe9", 22);
    text(`${rule.n} món · cân được ${rule.weighs} lần`, cx, y + 20, 19);
    const per = Math.min(9, rule.n), step = Math.min(32, (width - 20) / per);
    for (let i = 0; i < rule.n; i++) {
      g.save(); g.translate(cx + ((i % per) - (per - 1) / 2) * step, y + 46 + Math.floor(i / per) * 26); sprite(g, art, good, true, 10); g.restore();
    }
    // Hai cân nhỏ chỉ nói ý nghĩa: trên đĩa là dấu hỏi.
    const mini = (mx: number, tilt: number) => {
      const base = y + 128;
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(mx - 52, base + tilt); g.lineTo(mx + 52, base - tilt); g.stroke();
      g.fillStyle = "#c99a6b"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(mx, base); g.lineTo(mx + 14, base + 30); g.lineTo(mx - 14, base + 30); g.closePath(); g.fill(); g.stroke();
      for (const [dx, dy] of [[-42, tilt], [42, -tilt]]) { panel(g, { x: mx + dx - 20, y: base + dy - 28, w: 40, h: 24 }, "#ffffff", 8); text("?", mx + dx, base + dy - 15, 19); }
    };
    mini(x + width * 0.27, 13); mini(x + width * 0.73, 0);
    const half = width / 2 - 12;
    text(rule.both ? "Nghiêng: món lạ" : "Nghiêng bên nào,", x + width * 0.27, y + 170, 15, half);
    text(rule.both ? "đang ở trên cân" : "món nặng ở đó", x + width * 0.27, y + 188, 15, half);
    text("Bằng nhau:", x + width * 0.73, y + 170, 15, half);
    text("món lạ ở ngoài", x + width * 0.73, y + 188, 15, half);
  } else if (k === "duong") {
    full();
    const at = (i: number) => x + (width * (i + 0.5)) / 3, mid = y + 74;
    g.strokeStyle = "#ff8a1f"; g.lineWidth = 9; g.setLineDash([8, 12]);
    g.beginPath(); g.moveTo(at(0), mid); g.lineTo(at(2), mid); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(at(0), mid); sprite(g, art, "hero", true, 36); g.restore();
    g.save(); g.translate(at(1), mid); sprite(g, art, good, true, 28); g.restore();
    flag(g, at(2), mid, 80);
    text("Vẽ hết đường trước, có hạn số bước", cx, y + 150);
  } else if (k === "chay") {
    full();
    text("Muốn về đúng 13:", cx, y + 30, 20);
    const xs = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => x + width * f);
    ["5", "×2", "10", "+3", "13"].forEach((t, i) => chip(t, xs[i], y + 90, width * 0.17, i % 2 ? "#ffc53d" : "#ffffff"));
    text("Mỗi hàng chọn một cổng", cx, y + 148);
  } else if (k === "nhay") {
    full();
    const xs = [0.14, 0.5, 0.86].map((f) => x + width * f);
    ["0", "3", "8"].forEach((t, i) => chip(t, xs[i], y + 92, 66, i === 2 ? "#c9f7cf" : "#efe6d6"));
    label(g, "+3 →", (xs[0] + xs[1]) / 2, y + 92, 22, "#ffd166");
    label(g, "+5 →", (xs[1] + xs[2]) / 2, y + 92, 22, "#ffd166");
    g.save(); g.translate(xs[0], y + 46); sprite(g, art, "hero", true, 26); g.restore();
    flag(g, xs[2], y + 44, 46);
    const seen = spec.level <= 2;
    if (seen) { g.save(); g.translate(x + 30, y + 146); sprite(g, art, bad, false, 18); g.restore(); }
    text(seen ? "Đáp xuống đá này là ngã!" : "Cá sấu nấp: 3, 7, 11 thì kế là 15", cx + (seen ? 16 : 0), y + 148, 18, width - 70);
  } else if (k === "bat") {
    full();
    const sum = b.t === "tinh";
    const sign = b.t === "tinh" ? { cong: "+", tru: "−", nhan: "×", chia: ":" }[b.op] : "";
    const sample = b.t !== "tinh" ? [] : b.op === "cong" ? ["6", "7", "13"] : b.op === "tru" ? ["9", "4", "5"] : b.op === "nhan" ? ["6", "7", "42"] : ["42", "6", "7"];
    if (sum) {
      text(`Đề: ra ${sample[2]}`, cx, y + 30, 21);
      chip(sample[0], x + width * 0.22, y + 92, 74, "#fff0b8"); text(sign, x + width * 0.36, y + 92, 32); chip(sample[1], x + width * 0.5, y + 92, 74, "#fff0b8");
      text(`= ${sample[2]}`, x + width * 0.75, y + 92, 30);
      text("Chạm hai số đó", cx, y + 148);
    } else {
      const seq = b.t === "luat" ? ["1/4", "1/3", "1/2"] : ["13", "31", "57"];
      seq.forEach((t, i) => chip(t, x + width * (0.18 + i * 0.32), y + 80, 78, "#ffffff"));
      seq.slice(1).forEach((_, i) => text("<", x + width * (0.34 + i * 0.32), y + 80, 32));
      text("Chạm theo đúng thứ tự này", cx, y + 148);
    }
  } else if (b.t === "luat" && b.rule === "tong_bang") {
    const n = b.n, a = Math.floor(n / 2), rest = n - a;
    two((i, r) => {
      text(`Đang có ${a}`, r.x + r.w / 2, r.y + 54, 20);
      chip(`+${i ? rest + 2 : rest}`, r.x + r.w / 2, r.y + 100, 90, "#ffffff");
    }, [`Vừa đúng ${n}`, `Quá ${n}: đổ`]);
  } else {
    const round = makeRound({ seed: 17 }, b as FilterBrain, spec.level, 4);
    const pair = [round.options.find((o) => o.ok)!, round.options.find((o) => !o.ok)!];
    two((i, r) => {
      g.save(); g.translate(r.x + r.w / 2, r.y + 60); sprite(g, art, good, true, 40); g.restore();
      tag(g, pair[i].label, r.x + r.w / 2, r.y + 112, r.w - 16, 24);
    }, ["Hứng", "Để rơi"]);
  }
}

export function intro(g: CanvasRenderingContext2D, v: View, s: State, art: Art): void {
  const spec = s.spec;
  g.fillStyle = "rgba(20,26,60,.94)";
  g.fillRect(0, 0, v.cw, v.ch);
  const width = Math.min(v.cw - 24, 420), cx = v.cw / 2;
  // Màn thấp (máy tính) thì dồn lên để nút Chơi không đè chữ.
  let y = Math.max(72, v.ch * 0.11);
  g.font = `800 28px ${FONT}`;
  for (const line of wrap(g, spec.title, width)) { label(g, line, cx, y, 28, "#ffffff"); y += 33; g.font = `800 28px ${FONT}`; }
  g.font = `800 23px ${FONT}`;
  const rule = wrap(g, ruleLine(spec.brain, spec.kind), width - 30);
  panel(g, { x: cx - width / 2, y, w: width, h: rule.length * 29 + 20 }, "#fff0b8", 20);
  g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 23px ${FONT}`;
  rule.forEach((l, i) => g.fillText(l, cx, y + 25 + i * 29));
  y += rule.length * 29 + 52;
  example(g, spec, art, cx - width / 2, y, width, s);
  y += spec.kind === "can" ? 232 : 206;
  g.font = `800 19px ${FONT}`;
  for (const line of wrap(g, howTo(spec), width)) { label(g, line, cx, y, 19, "#ffffff"); y += 25; g.font = `800 19px ${FONT}`; }
}

/** Đếm 3-2-1 ngay trên sân. */
export function countdown(g: CanvasRenderingContext2D, v: View, left: number): void {
  g.fillStyle = "rgba(20,26,60,.28)";
  g.fillRect(0, 0, v.cw, v.ch);
  const n = Math.ceil(left);
  label(g, n > 0 ? String(n) : "Chơi!", v.cw / 2, v.ch * 0.45, 92 * (1 + (left % 1) * 0.35), "#ffd166");
}
