// Máy chủ giọng nói tự chạy của Lạc (docs/36 mục 8). Chỉ nghe ở 127.0.0.1, không gọi ra ngoài,
// không ghi chữ hay tiếng ra nhật ký hoặc đĩa: đó là lời bài học và tiếng nói của trẻ.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { availableParallelism } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
export const TTS_DIR = join(here, "models", "vits-piper-vi_VN-vais1000-medium");
export const STT_DIR = join(here, "models", "sherpa-onnx-zipformer-vi-int8-2025-04-20");
const PORT = Number(process.env.LAC_VOICE_PORT) || 3399;
// Đường web nhận tối đa 400 ký tự chữ trên vở; đổi thành lời thì dài ra nên ở đây rộng hơn.
const MAX_TEXT = 1600, MAX_SECONDS = 15, MAX_WAV = 16000 * 2 * MAX_SECONDS + 4096, MAX_QUEUE = 8;
const wantStt = process.env.LAC_VOICE_STT === "1";

if (!existsSync(join(TTS_DIR, "vi_VN-vais1000-medium.onnx"))) {
  console.error("Chưa có mô hình. Chạy: node voice/setup.mjs");
  process.exit(1);
}
const so = createRequire(import.meta.url)("sherpa-onnx-node");
const numThreads = Math.min(4, availableParallelism());
const tts = new so.OfflineTts({
  model: { vits: { model: join(TTS_DIR, "vi_VN-vais1000-medium.onnx"), tokens: join(TTS_DIR, "tokens.txt"), dataDir: join(TTS_DIR, "espeak-ng-data") }, numThreads, provider: "cpu" },
  maxNumSentences: 1,
});
// Bộ nghe chỉ nạp khi được bật rõ ràng.
let asr = null;
if (wantStt) {
  if (!existsSync(join(STT_DIR, "tokens.txt"))) console.error("LAC_VOICE_STT=1 nhưng chưa có mô hình nghe. Chạy: node voice/setup.mjs");
  else asr = new so.OfflineRecognizer({
    featConfig: { sampleRate: 16000, featureDim: 80 },
    modelConfig: {
      transducer: { encoder: join(STT_DIR, "encoder-epoch-12-avg-8.int8.onnx"), decoder: join(STT_DIR, "decoder-epoch-12-avg-8.onnx"), joiner: join(STT_DIR, "joiner-epoch-12-avg-8.int8.onnx") },
      tokens: join(STT_DIR, "tokens.txt"), numThreads,
    },
  });
}

function wavOf(samples, rate) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  return b;
}
/** Chỉ nhận đúng WAV PCM 16 bit, một kênh, 16 kHz. Sai thì null. */
function pcmOf(b) {
  if (b.length < 44 || b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WAVE") return null;
  let ok = false;
  for (let at = 12; at + 8 <= b.length;) {
    const id = b.toString("ascii", at, at + 4), size = b.readUInt32LE(at + 4), from = at + 8;
    if (id === "fmt " && from + 16 <= b.length) ok = b.readUInt16LE(from) === 1 && b.readUInt16LE(from + 2) === 1 && b.readUInt32LE(from + 4) === 16000 && b.readUInt16LE(from + 14) === 16;
    if (id === "data") {
      if (!ok) return null;
      const n = Math.floor(Math.min(size, b.length - from) / 2);
      if (!n || n > 16000 * MAX_SECONDS) return null;
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) out[i] = b.readInt16LE(from + i * 2) / 32768;
      return out;
    }
    at = from + size + (size & 1);
  }
  return null;
}

// Mỗi lúc một việc: mô hình đã tự chia luồng, chạy chồng chỉ làm mọi người cùng chậm.
let chain = Promise.resolve(), waiting = 0;
function queued(job) {
  if (waiting >= MAX_QUEUE) return Promise.reject(Object.assign(new Error("busy"), { status: 429 }));
  waiting++;
  const run = chain.then(job).finally(() => { waiting--; });
  chain = run.catch(() => {});
  return run;
}

async function body(req, max) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > max) throw Object.assign(new Error("too_large"), { status: 413 });
    chunks.push(c);
  }
  return Buffer.concat(chunks);
}
const send = (res, status, type, data) => { res.writeHead(status, { "content-type": type, "content-length": Buffer.byteLength(data), "cache-control": "no-store" }); res.end(data); };
const sendJson = (res, status, o) => send(res, status, "application/json; charset=utf-8", JSON.stringify(o));

const server = createServer(async (req, res) => {
  try {
    // Chặn trang web lạ trong trình duyệt của máy này gọi vào (kể cả DNS rebinding). Chỉ máy chủ Lạc gọi, không kèm Origin.
    if (!/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(req.headers.host ?? "") || req.headers.origin) return sendJson(res, 403, { error: "forbidden" });
    if (req.method === "GET" && req.url === "/health") return sendJson(res, 200, { ok: true, tts: true, stt: !!asr });
    if (req.method === "POST" && req.url === "/tts") {
      if (!(req.headers["content-type"] ?? "").startsWith("application/json")) return sendJson(res, 415, { error: "need_json" });
      let o;
      try { o = JSON.parse((await body(req, 16384)).toString("utf8")); } catch (e) { if (e.status) throw e; return sendJson(res, 400, { error: "bad_json" }); }
      // Gạch nối trong "xăng-ti-mét" làm máy đọc nuốt tiếng.
      let text = typeof o?.text === "string" ? o.text.replace(/(?<=\p{L})-(?=\p{L})/gu, " ").trim() : "";
      if (!text || o.text.length > MAX_TEXT) return sendJson(res, 400, { error: "bad_text" });
      if (!/[.?!,:;]$/.test(text)) text += ".";
      // 0,9: chậm hơn người lớn nói một chút để bé kịp nghe.
      const speed = Math.max(0.6, Math.min(1.4, Number(o.speed) || 0.9));
      const audio = await queued(() => tts.generateAsync({ text, sid: 0, speed, enableExternalBuffer: false }));
      if (!audio.samples.length) return sendJson(res, 422, { error: "no_audio" });
      // Đệm 0,1 giây im lặng ở đầu: vài loa nuốt mất tiếng đầu tiên.
      const lead = Math.round(audio.sampleRate / 10), all = new Float32Array(lead + audio.samples.length);
      all.set(audio.samples, lead);
      return send(res, 200, "audio/wav", wavOf(all, audio.sampleRate));
    }
    if (req.method === "POST" && req.url === "/stt") {
      if (!asr) return sendJson(res, 404, { error: "stt_off" });
      const samples = pcmOf(await body(req, MAX_WAV));
      if (!samples) return sendJson(res, 400, { error: "bad_wav" });
      const out = await queued(async () => {
        const s = asr.createStream();
        s.acceptWaveform({ sampleRate: 16000, samples });
        await asr.decodeAsync(s);
        return asr.getResult(s).text;
      });
      return sendJson(res, 200, { text: out.trim().toLocaleLowerCase("vi") });
    }
    return sendJson(res, 404, { error: "not_found" });
  } catch (e) {
    // Không in e.message: có thể chứa chữ đang đọc.
    if (!res.headersSent) sendJson(res, e?.status ?? 500, { error: e?.status ? e.message : "failed" });
    else res.destroy();
  }
});
server.requestTimeout = 20_000;
server.listen(PORT, "127.0.0.1", () => console.log(`[voice] http://127.0.0.1:${PORT} (đọc: có, nghe: ${asr ? "có" : "tắt"})`));
