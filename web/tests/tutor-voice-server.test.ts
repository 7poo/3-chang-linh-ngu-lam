// Đường giọng nói của máy chủ (docs/36 mục 8), với một máy giọng nói GIẢ trên loopback. Dữ liệu giả.
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { errCode, fullSetup, mkReq } from "./helpers-a.ts";

const svc = await import("../server/voice/service.ts");
const voice = await import("../app/api/tutor/voice/route.ts");
const listen = await import("../app/api/tutor/listen/route.ts");

const seen: string[] = [];
let redirect = false;
const fake = createServer((req, res) => {
  const chunks: Buffer[] = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    if (redirect) { res.writeHead(307, { location: "http://127.0.0.1:1/x" }); return res.end(); }
    if (req.url === "/health") return res.end(JSON.stringify({ tts: true, stt: true }));
    if (req.url === "/tts") { seen.push(JSON.parse(Buffer.concat(chunks).toString()).text); res.writeHead(200, { "content-type": "audio/wav" }); return res.end(Buffer.from("RIFFfake")); }
    res.end(JSON.stringify({ text: "mười ba" }));
  });
});
await new Promise<void>((r) => fake.listen(0, "127.0.0.1", r));
process.env.LAC_VOICE_URL = `http://127.0.0.1:${(fake.address() as { port: number }).port}`;
after(() => { fake.close(); });

const wav = (seconds: number, rate = 16000) => {
  const n = Math.round(seconds * rate) * 2, b = Buffer.alloc(44 + n);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n, 40);
  return b;
};
const say = (cookie: string | undefined, text: unknown) => voice.POST(mkReq("POST", { text }, cookie), undefined);
const hear = (cookie: string | undefined, body: Uint8Array, type = "audio/wav") =>
  listen.POST(new Request("http://x.test/api", { method: "POST", headers: { "content-type": type, ...(cookie ? { cookie } : {}) }, body: body as unknown as BodyInit }), undefined);

test("địa chỉ máy giọng: chỉ loopback hoặc https; sản phẩm thật phải cấu hình rõ", () => {
  const at = (LAC_VOICE_URL?: string, NODE_ENV?: string) => svc.voiceUrl({ LAC_VOICE_URL, NODE_ENV } as NodeJS.ProcessEnv);
  assert.equal(at(), "http://127.0.0.1:3399");
  assert.equal(at(undefined, "production"), null);
  assert.equal(at("http://localhost:3399/", "production"), "http://localhost:3399");
  assert.equal(at("https://giong.example.vn/v", "production"), "https://giong.example.vn/v");
  for (const bad of ["http://giong.example.vn", "http://10.0.0.5:3399", "ftp://127.0.0.1", "https://a:b@giong.example.vn", "http://127.0.0.1.evil.test", "rác"]) assert.equal(at(bad), null, bad);
});

test("đọc: cần phiên trẻ và đồng ý guidance, chữ được đổi thành lời, lần sau lấy từ bộ nhớ", async () => {
  svc.resetVoice();
  const a = await fullSetup(), no = await fullSetup([]);
  assert.equal((await say(undefined, "8 m")).status, 401);
  assert.equal((await say(await a.parentCookie(), "8 m")).status, 403);
  assert.deepEqual([(await say(no.child, "8 m")).status, seen.length], [403, 0]);
  const b = await fullSetup();
  const r = await say(b.child, "8 m");
  assert.deepEqual([r.status, r.headers.get("content-type"), seen.at(-1)], [200, "audio/wav", "tám mét"]);
  await say(b.child, "8 m");
  assert.equal(seen.length, 1, "câu giống nhau không đọc lại");
  for (const bad of ["", "a".repeat(401), 5]) assert.equal((await say(b.child, bad)).status, 400);
  assert.deepEqual(await (await voice.GET(mkReq("GET", undefined, b.child), undefined)).json(), { tts: true, stt: false });
});

test("giới hạn số lần theo từng bé", async () => {
  svc.resetVoice();
  const a = await fullSetup();
  for (let i = 0; i < 90; i++) assert.equal((await say(a.child, "chào con")).status, 200);
  const r = await say(a.child, "chào con");
  assert.deepEqual([r.status, await errCode(r)], [429, "rate_limited"]);
});

test("máy giọng tắt hoặc chuyển hướng thì 503 voice_off, GET trả false", async () => {
  const a = await fullSetup(), keep = process.env.LAC_VOICE_URL;
  for (const broken of [() => { process.env.LAC_VOICE_URL = "http://127.0.0.1:1"; }, () => { redirect = true; }]) {
    svc.resetVoice(); broken();
    const r = await say(a.child, "chưa có trong bộ nhớ");
    assert.deepEqual([r.status, await errCode(r)], [503, "voice_off"]);
    assert.deepEqual(await (await voice.GET(mkReq("GET", undefined, a.child), undefined)).json(), { tts: false, stt: false });
    process.env.LAC_VOICE_URL = keep; redirect = false;
  }
});

test("nghe: tắt sẵn; bật rồi vẫn cần quyền và đúng định dạng", async () => {
  svc.resetVoice();
  const a = await fullSetup();
  delete process.env.LAC_LISTEN;
  assert.equal((await hear(a.child, wav(1))).status, 404);
  process.env.LAC_LISTEN = "1";
  assert.equal((await hear(undefined, wav(1))).status, 401);
  assert.deepEqual(await (await hear(a.child, wav(1))).json(), { text: "mười ba" });
  assert.equal((await hear(a.child, wav(1), "audio/webm")).status, 415);
  assert.equal((await hear(a.child, wav(1, 44100))).status, 400);
  assert.equal((await hear(a.child, wav(15.05))).status, 400);
  assert.equal((await hear(a.child, wav(20))).status, 413);
  assert.deepEqual(await (await voice.GET(mkReq("GET", undefined, a.child), undefined)).json(), { tts: true, stt: true });
  delete process.env.LAC_LISTEN;
});
