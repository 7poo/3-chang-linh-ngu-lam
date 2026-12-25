// Cầu nối tới máy chủ giọng nói tự chạy (docs/36 mục 8). Không lưu chữ hay tiếng xuống đâu, không ghi nhật ký nội dung.
import { createHash } from "node:crypto";
import { HttpError } from "../http.ts";
import { now } from "../clock.ts";
import { spoken } from "../../lib/tutor/speech.ts";

export const MAX_TEXT = 400;
/** 15 giây WAV 16 kHz, 16 bit, một kênh, cộng phần đầu tệp. */
export const MAX_WAV = 16000 * 2 * 15 + 4096;

/** Địa chỉ máy giọng nói. Chỉ máy này (loopback) hoặc https: chữ bài học không đi qua mạng trần. */
export function voiceUrl(env: NodeJS.ProcessEnv = process.env): string | null {
  const raw = env.LAC_VOICE_URL?.trim() || (env.NODE_ENV !== "production" ? "http://127.0.0.1:3399" : "");
  if (!raw) return null;
  try {
    const u = new URL(raw);
    const local = ["127.0.0.1", "localhost", "[::1]"].includes(u.hostname);
    if (u.username || u.password || !(u.protocol === "https:" || (u.protocol === "http:" && local))) return null;
    return u.origin + u.pathname.replace(/\/+$/, "");
  } catch { return null; }
}
export const listenOn = (): boolean => process.env.LAC_LISTEN === "1";

const off = () => new HttpError(503, "voice_off", "Giọng nói đang tắt");
async function call(path: string, init: RequestInit, ms: number): Promise<Response> {
  const base = voiceUrl();
  if (!base) throw off();
  try {
    // redirect "error": không để chữ bị chuyển sang máy khác.
    return await fetch(base + path, { ...init, redirect: "error", signal: AbortSignal.timeout(ms), cache: "no-store" });
  } catch { throw off(); }
}

let health: { at: number; url: string | null; value: Promise<{ tts: boolean; stt: boolean }> } | null = null;
export function voiceHealth(): Promise<{ tts: boolean; stt: boolean }> {
  const url = voiceUrl(), t = now();
  if (health && health.url === url && t - health.at < 5000) return health.value;
  const value = call("/health", {}, 1000)
    .then(async (r) => { const h = (await r.json()) as { tts?: unknown; stt?: unknown }; return { tts: r.ok && h.tts === true, stt: r.ok && h.stt === true }; })
    .catch(() => ({ tts: false, stt: false }));
  health = { at: t, url, value };
  return value;
}

const hits = new Map<string, number[]>();
/** Giới hạn theo từng bé, trong một phút. Giữ trong bộ nhớ: chỉ để chặn vòng lặp hỏng, không phải hàng rào bảo mật. */
export function limit(childId: string, kind: "voice" | "listen"): void {
  const key = `${kind}:${childId}`, t = now(), list = (hits.get(key) ?? []).filter((x) => t - x < 60_000);
  if (list.length >= (kind === "voice" ? 90 : 20)) throw new HttpError(429, "rate_limited", "Gửi nhiều quá rồi, đợi một lát nhé");
  list.push(t);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
}

const CACHE_ITEMS = 200, CACHE_BYTES = 24 * 1024 * 1024;
const cache = new Map<string, Uint8Array>();
let cached = 0;
/** Chỉ có lời bài học đã đổi thành tiếng, khóa là mã băm; mất khi khởi động lại. */
export async function synthesize(text: string): Promise<Uint8Array> {
  const words = spoken(text);
  if (!words) throw new HttpError(400, "invalid_field", "Không có gì để đọc");
  const key = createHash("sha256").update(words).digest("base64");
  const hit = cache.get(key);
  if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
  const r = await call("/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: words }) }, 15_000);
  if (!r.ok || !(r.headers.get("content-type") ?? "").startsWith("audio/")) throw off();
  const audio = new Uint8Array(await r.arrayBuffer());
  if (!cache.has(key)) { cache.set(key, audio); cached += audio.byteLength; }
  for (const [k, v] of cache) {
    if (cache.size <= CACHE_ITEMS && cached <= CACHE_BYTES) break;
    cache.delete(k);
    cached -= v.byteLength;
  }
  return audio;
}
export function resetVoice(): void { cache.clear(); cached = 0; hits.clear(); health = null; }

/** WAV PCM 16 bit, một kênh, 16 kHz, không quá 15 giây. */
export function checkWav(b: Uint8Array): boolean {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), tag = (at: number) => String.fromCharCode(...b.subarray(at, at + 4));
  if (b.length < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE") return false;
  let fmt = false;
  for (let at = 12; at + 8 <= b.length;) {
    const id = tag(at), size = v.getUint32(at + 4, true), from = at + 8;
    if (id === "fmt " && from + 16 <= b.length) fmt = v.getUint16(from, true) === 1 && v.getUint16(from + 2, true) === 1 && v.getUint32(from + 4, true) === 16000 && v.getUint16(from + 14, true) === 16;
    if (id === "data") { const n = Math.min(size, b.length - from); return fmt && n >= 2 && n <= 16000 * 2 * 15; }
    at = from + size + (size & 1);
  }
  return false;
}

export async function transcribe(wav: Uint8Array): Promise<string> {
  const r = await call("/stt", { method: "POST", headers: { "content-type": "audio/wav" }, body: wav as unknown as BodyInit }, 15_000);
  if (!r.ok) throw off();
  const text = ((await r.json()) as { text?: unknown }).text;
  return typeof text === "string" ? text.slice(0, MAX_TEXT) : "";
}
