// Tiếng bíp tự tổng hợp bằng WebAudio (không tải tệp nào) và rung nhẹ. Máy không có thì im lặng.
const KEY = "lac-xuong-tat-tieng";
let ctx: AudioContext | null = null;
let off: boolean | null = null;

export const muted = (): boolean => {
  if (off === null) { try { off = localStorage.getItem(KEY) === "1"; } catch { off = false; } }
  return off;
};
export function setMuted(v: boolean): void {
  off = v;
  try { localStorage.setItem(KEY, v ? "1" : "0"); } catch { /* chế độ riêng tư */ }
}
/** Gọi trong một lần chạm: trình duyệt chỉ cho phát tiếng sau đó. */
export function unlockSound(): void {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch { ctx = null; }
}

function tone(freq: number, dur: number, o: { type?: OscillatorType; to?: number; at?: number; gain?: number } = {}): void {
  if (muted() || !ctx || ctx.state !== "running") return;
  const t = ctx.currentTime + (o.at ?? 0);
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = o.type ?? "triangle";
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain ?? 0.14, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}
const semi = (base: number, n: number) => base * 2 ** (n / 12);
/** Ăn liên tiếp thì tiếng cao dần theo thang ngũ cung. */
const STEPS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

export const sfx = {
  good(combo: number) { const f = semi(523, STEPS[Math.min(combo - 1, STEPS.length - 1)] ?? 0); tone(f, 0.11); tone(f * 1.5, 0.13, { at: 0.06, gain: 0.1 }); },
  bad() { tone(220, 0.32, { type: "sawtooth", to: 60, gain: 0.16 }); },
  miss() { tone(300, 0.14, { type: "square", to: 220, gain: 0.07 }); },
  jump(n: number) { tone(n > 1 ? 440 : 300, 0.16, { type: "square", to: n > 1 ? 900 : 640, gain: 0.06 }); },
  bounce() { tone(190, 0.13, { type: "sine", to: 420, gain: 0.1 }); },
  stomp() { tone(500, 0.1, { type: "square", to: 120, gain: 0.1 }); tone(700, 0.12, { at: 0.07 }); },
  step(n: number) { tone(semi(330, STEPS[n % STEPS.length]), 0.07, { type: "sine", gain: 0.08 }); },
  tap() { tone(700, 0.05, { type: "sine", gain: 0.05 }); },
  boss() { tone(110, 0.5, { type: "sawtooth", to: 165, gain: 0.12 }); tone(110, 0.4, { type: "sawtooth", at: 0.45, gain: 0.12 }); },
  bossHit() { tone(160, 0.16, { type: "square", to: 90, gain: 0.1 }); },
  bossDown() { tone(1200, 1.1, { type: "sine", to: 130, gain: 0.14 }); tone(90, 0.4, { type: "square", at: 1.1, gain: 0.18 }); },
  count(n: number) { tone(n ? 440 : 880, n ? 0.12 : 0.3); },
  win() { [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(semi(523, n), 0.18, { at: i * 0.11 })); },
  lose() { [7, 4, 0, -5].forEach((n, i) => tone(semi(392, n), 0.24, { at: i * 0.18, type: "sine" })); },
};

export function buzz(ms: number | number[]): void {
  if (muted()) return;
  try { navigator.vibrate?.(ms); } catch { /* không hỗ trợ */ }
}
