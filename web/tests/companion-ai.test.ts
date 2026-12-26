// docs/33 mục 7.5: cấu hình và adapter nhà cung cấp AI với máy chủ HTTP giả tại chỗ. KHÔNG gọi mô hình thật.
import test from "node:test";
import assert from "node:assert/strict";
import { createServer, type IncomingHttpHeaders } from "node:http";
import { once } from "node:events";

for (const k of ["LAC_AI_MODE", "LAC_AI_KEY", "LAC_AI_PROVIDER", "LAC_AI_MODEL", "LAC_AI_BASE_URL"]) delete process.env[k];
const { companionAiReady, companionAiConfig } = await import("../server/companion/ai/config.ts");
const { anthropicProvider, callWithTimeout } = await import("../server/companion/ai/provider.ts");
type Req = import("../server/companion/ai/provider.ts").ProviderRequest;

test("AI tắt mặc định; thiếu một điều kiện là tắt; production bỏ qua địa chỉ thay thế", () => {
  assert.equal(companionAiReady(), false);
  Object.assign(process.env, { LAC_AI_MODE: "live", LAC_AI_KEY: "test-key" });
  assert.equal(companionAiReady(), false);
  process.env.LAC_AI_PROVIDER = "khac";
  assert.equal(companionAiReady(), false);
  process.env.LAC_AI_PROVIDER = "anthropic";
  process.env.LAC_AI_BASE_URL = "http://127.0.0.1:1";
  assert.equal(companionAiConfig()!.baseUrl, "http://127.0.0.1:1");
  const env = process.env as Record<string, string | undefined>, old = env.NODE_ENV;
  env.NODE_ENV = "production";
  assert.equal(companionAiConfig()!.baseUrl, "https://api.anthropic.com");
  if (old === undefined) delete env.NODE_ENV; else env.NODE_ENV = old;
  for (const k of ["LAC_AI_MODE", "LAC_AI_KEY", "LAC_AI_PROVIDER", "LAC_AI_BASE_URL"]) delete process.env[k];
});

test("adapter Anthropic với máy chủ giả: đúng yêu cầu, đọc JSON; lỗi thì null", async () => {
  let reply: { status: number; body: string } = { status: 200, body: "" };
  let seen: { url?: string; headers: IncomingHttpHeaders; body: Record<string, any> } | null = null;
  const server = createServer((req, res) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => { seen = { url: req.url, headers: req.headers, body: JSON.parse(data) }; res.writeHead(reply.status, { "content-type": "application/json" }); res.end(reply.body); });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const provider = anthropicProvider({ provider: "anthropic", key: "test-key", model: "claude-opus-5-6", baseUrl: `http://127.0.0.1:${(server.address() as { port: number }).port}` });
  const req: Req = { system: "s", input: "i", schema: { type: "object" }, maxTokens: 50 };
  const msg = (text: string, stop_reason = "end_turn") => JSON.stringify({ stop_reason, content: [{ type: "thinking", thinking: "" }, { type: "text", text }] });
  try {
    reply = { status: 200, body: msg('{"ok":true}') };
    assert.deepEqual(await callWithTimeout(provider, req), { ok: true });
    assert.equal(seen!.url, "/v1/messages");
    assert.equal(seen!.headers["x-api-key"], "test-key");
    assert.equal(seen!.body.output_config.format.type, "json_schema");
    assert.deepEqual(seen!.body.messages, [{ role: "user", content: "i" }]);
    for (const r of [{ status: 500, body: "{}" }, { status: 200, body: "không phải json" }, { status: 200, body: msg("{sai") }, { status: 200, body: msg('{"ok":true}', "refusal") }, { status: 200, body: msg('{"ok":true}', "max_tokens") }]) {
      reply = r;
      assert.equal(await callWithTimeout(provider, req), null, r.body);
    }
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
