// Adapter DeepSeek và đường trả chữ dần, với máy chủ HTTP giả tại chỗ. KHÔNG gọi mô hình thật.
import test from "node:test";
import assert from "node:assert/strict";
import { createServer, type IncomingHttpHeaders } from "node:http";
import { once } from "node:events";

for (const k of ["LAC_AI_MODE", "LAC_AI_KEY", "LAC_AI_PROVIDER", "LAC_AI_MODEL", "LAC_AI_BASE_URL"]) delete process.env[k];
const { companionAiConfig } = await import("../server/companion/ai/config.ts");
const { anthropicProvider, deepseekProvider, providerFromConfig, callWithTimeout } = await import("../server/companion/ai/provider.ts");
type Req = import("../server/companion/ai/provider.ts").ProviderRequest;
type Chat = import("../server/companion/ai/provider.ts").ChatRequest;
type Usage = import("../server/companion/ai/provider.ts").Usage;

type Reply = { status: number; body: string; headers?: Record<string, string> };
async function fakeServer() {
  const state: { reply: Reply; seen: { url?: string; headers: IncomingHttpHeaders; body: Record<string, any> }[] } = { reply: { status: 200, body: "" }, seen: [] };
  const server = createServer((req, res) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      state.seen.push({ url: req.url, headers: req.headers, body: JSON.parse(data || "{}") });
      res.writeHead(state.reply.status, { "content-type": "application/json", ...state.reply.headers });
      // Chia đôi giữa chừng: trình đọc luồng phải ghép được dòng bị cắt.
      const half = Math.floor(state.reply.body.length / 2);
      res.write(state.reply.body.slice(0, half));
      setTimeout(() => res.end(state.reply.body.slice(half)), 5);
    });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const baseUrl = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  return { state, baseUrl, close: () => { server.closeAllConnections(); server.close(); } };
}

const req: Req = { system: "s", input: "i", schema: { type: "object", required: ["ok"] }, maxTokens: 50 };
const chat: Chat = { system: "s", messages: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }, { role: "user", content: "c" }], maxTokens: 50 };
const sse = (...events: unknown[]) => `: keep-alive\n\n${events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("")}data: [DONE]\n\n`;
const drain = async (it: AsyncIterable<string>) => { const out: string[] = []; for await (const s of it) out.push(s); return out.join(""); };

test("cấu hình DeepSeek: model và địa chỉ mặc định; production bỏ qua địa chỉ thay thế", () => {
  Object.assign(process.env, { LAC_AI_MODE: "live", LAC_AI_KEY: "test-key", LAC_AI_PROVIDER: "deepseek" });
  assert.deepEqual(companionAiConfig(), { provider: "deepseek", key: "test-key", model: "deepseek-flash", baseUrl: "https://api.deepseek.com" });
  process.env.LAC_AI_BASE_URL = "http://127.0.0.1:1/";
  assert.equal(companionAiConfig()!.baseUrl, "http://127.0.0.1:1");
  const env = process.env as Record<string, string | undefined>, old = env.NODE_ENV;
  env.NODE_ENV = "production";
  assert.equal(companionAiConfig()!.baseUrl, "https://api.deepseek.com");
  if (old === undefined) delete env.NODE_ENV; else env.NODE_ENV = old;
  for (const k of ["LAC_AI_MODE", "LAC_AI_KEY", "LAC_AI_PROVIDER", "LAC_AI_BASE_URL"]) delete process.env[k];
});

test("adapter DeepSeek: schema đóng thì ép bằng strict tool ở /beta", async () => {
  const s = await fakeServer();
  const provider = deepseekProvider({ provider: "deepseek", key: "test-key", model: "deepseek-flash", baseUrl: s.baseUrl });
  const schema = { type: "object", additionalProperties: false, required: ["ok"], properties: { ok: { type: "boolean" } } };
  const call = (args: string, finish_reason = "tool_calls") => JSON.stringify({ choices: [{ finish_reason, message: { content: "", tool_calls: [{ function: { name: "tra_loi", arguments: args } }] } }] });
  try {
    s.state.reply = { status: 200, body: call('{"ok":true}') };
    assert.deepEqual(await callWithTimeout(provider, { ...req, schema }), { ok: true });
    const sent = s.state.seen[0];
    assert.equal(sent.url, "/beta/chat/completions");
    assert.deepEqual([sent.body.tools[0].function.strict, sent.body.tools[0].function.parameters, sent.body.response_format], [true, schema, undefined]);
    assert.equal(sent.body.messages[0].content, "s");
    for (const body of [call('{"ok":true}', "length"), call('{"ok":true}', "stop"), call("{sai")]) {
      s.state.reply = { status: 200, body };
      assert.equal(await callWithTimeout(provider, { ...req, schema }), null, body);
    }
  } finally {
    s.close();
  }
});

test("adapter DeepSeek: schema trong lời dặn, JSON mode, ảnh, suy nghĩ, số token; lỗi thì null", async () => {
  const s = await fakeServer();
  const provider = providerFromConfig({ provider: "deepseek", key: "test-key", model: "deepseek-flash", baseUrl: s.baseUrl });
  const msg = (content: string, finish_reason = "stop") => JSON.stringify({ choices: [{ finish_reason, message: { content } }], usage: { prompt_tokens: 10, completion_tokens: 4, prompt_cache_hit_tokens: 6 } });
  try {
    s.state.reply = { status: 200, body: msg('{"ok":true}') };
    let usage: Usage | undefined;
    assert.deepEqual(await callWithTimeout(provider, { ...req, onUsage: (u) => { usage = u; } }), { ok: true });
    const sent = s.state.seen[0];
    assert.equal(sent.url, "/chat/completions");
    assert.equal(sent.headers.authorization, "Bearer test-key");
    assert.deepEqual(sent.body.response_format, { type: "json_object" });
    assert.deepEqual(sent.body.thinking, { type: "disabled" });
    assert.ok(sent.body.messages[0].content.includes(JSON.stringify(req.schema)) && /json/i.test(sent.body.messages[0].content));
    assert.deepEqual(sent.body.messages[1], { role: "user", content: "i" });
    assert.deepEqual(usage, { input_tokens: 4, output_tokens: 4, cache_read_input_tokens: 6, cache_creation_input_tokens: 0 });

    await callWithTimeout(provider, { ...req, effort: "low", images: [{ mediaType: "image/png", data: "QUJD" }] });
    const second = s.state.seen[1].body;
    assert.deepEqual([second.thinking, second.reasoning_effort], [{ type: "enabled" }, "low"]);
    assert.deepEqual(second.messages[1].content[0], { type: "image_url", image_url: { url: "data:image/png;base64,QUJD" } });

    for (const r of [{ status: 500, body: "{}" }, { status: 200, body: "không phải json" }, { status: 200, body: msg("{sai") }, { status: 200, body: msg("   ") },
      { status: 200, body: msg('{"ok":true}', "length") }, { status: 200, body: msg('{"ok":true}', "content_filter") },
      { status: 307, body: "", headers: { location: `${s.baseUrl}/khac` } }]) {
      s.state.reply = r;
      assert.equal(await callWithTimeout(provider, req), null, r.body);
    }
    assert.ok(!s.state.seen.some((x) => x.url === "/khac"));
    s.state.reply = { status: 200, body: msg("{}", "content_filter") };
    await assert.rejects(provider.complete(req, new AbortController().signal), { message: "provider_stop", cause: "refusal" });
  } finally {
    s.close();
  }
});

test("trả chữ dần DeepSeek: nhiều lượt, bỏ phần suy nghĩ; kết thúc bất thường thì ném lỗi", async () => {
  const s = await fakeServer();
  const provider = deepseekProvider({ provider: "deepseek", key: "test-key", model: "deepseek-flash", baseUrl: s.baseUrl });
  const delta = (d: unknown, finish_reason: string | null = null) => ({ choices: [{ delta: d, finish_reason }] });
  const signal = new AbortController().signal;
  try {
    s.state.reply = { status: 200, body: sse(delta({ reasoning_content: "nghĩ" }), delta({ content: "Chào " }), delta({ content: "con." }, "stop"), { choices: [], usage: { prompt_tokens: 7, completion_tokens: 2 } }) };
    let usage: Usage | undefined;
    assert.equal(await drain(provider.stream({ ...chat, onUsage: (u) => { usage = u; } }, signal)), "Chào con.");
    const body = s.state.seen[0].body;
    assert.deepEqual([body.stream, body.response_format, body.thinking], [true, undefined, { type: "disabled" }]);
    assert.deepEqual(body.messages, [{ role: "system", content: "s" }, ...chat.messages]);
    assert.equal(usage!.output_tokens, 2);
    for (const events of [[delta({ content: "Chào" }, "length")], [delta({ content: "Chào" })], [{ error: { message: "x" } }]]) {
      s.state.reply = { status: 200, body: sse(...events) };
      await assert.rejects(drain(provider.stream(chat, signal)), /provider_/);
    }
    s.state.reply = { status: 402, body: "{}" };
    await assert.rejects(drain(provider.stream(chat, signal)), /provider_http_402/);
  } finally {
    s.close();
  }
});

test("trả chữ dần Anthropic: chỉ lấy text_delta; không end_turn thì ném lỗi", async () => {
  const s = await fakeServer();
  const provider = anthropicProvider({ provider: "anthropic", key: "test-key", model: "claude-opus-5-6", baseUrl: s.baseUrl });
  const text = (t: string) => ({ type: "content_block_delta", delta: { type: "text_delta", text: t } });
  const end = (stop_reason: string) => ({ type: "message_delta", delta: { stop_reason }, usage: { output_tokens: 3 } });
  const signal = new AbortController().signal;
  try {
    s.state.reply = { status: 200, body: sse({ type: "message_start", message: { usage: { input_tokens: 9, output_tokens: 1 } } }, { type: "content_block_delta", delta: { type: "thinking_delta", thinking: "n" } }, text("Chào "), text("con."), end("end_turn")) };
    let usage: Usage | undefined;
    assert.equal(await drain(provider.stream({ ...chat, onUsage: (u) => { usage = u; } }, signal)), "Chào con.");
    const sent = s.state.seen[0];
    assert.equal(sent.url, "/v1/messages");
    assert.deepEqual([sent.body.stream, sent.body.system, sent.body.messages], [true, "s", chat.messages]);
    assert.equal(sent.body.output_config.format, undefined);
    assert.deepEqual([usage!.input_tokens, usage!.output_tokens], [9, 3]);
    for (const events of [[text("Chào"), end("refusal")], [text("Chào")], [{ type: "error" }]]) {
      s.state.reply = { status: 200, body: sse(...events) };
      await assert.rejects(drain(provider.stream(chat, signal)), /provider_/);
    }
  } finally {
    s.close();
  }
});
