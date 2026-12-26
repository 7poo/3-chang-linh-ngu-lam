// Cổng gọi mô hình của các vai bạn đồng hành. Đầu ra luôn là dữ liệu chưa tin cậy (unknown).
// Không log nội dung, không log khóa: lỗi chỉ mang mã ngắn.
import { DEFAULT_MODEL, companionAiConfig, type CompanionAiConfig } from "./config.ts";

export const COMPANION_TIMEOUT_MS = 12_000;
/** Viết cả một truyện dài hơn hẳn một câu. Con số ước chừng, chưa đo với mô hình thật. */
export const STORY_TIMEOUT_MS = 40_000;

export type Usage = { input_tokens?: number; output_tokens?: number; cache_creation_input_tokens?: number; cache_read_input_tokens?: number };
export type ProviderRequest = {
  system: string; input: string; schema: Record<string, unknown>; maxTokens: number;
  /** Dùng cho "Lạc giảng bài": ảnh đề, lưu đệm lời dặn dài, mức suy nghĩ, và báo số token cho lệnh thử. */
  images?: { mediaType: string; data: string }[]; cache?: boolean; effort?: "low" | "medium"; onUsage?: (u: Usage) => void;
};
export interface Provider {
  complete(req: ProviderRequest, signal: AbortSignal): Promise<unknown>;
}
/** Trò chuyện nhiều lượt, chữ thuần trả dần. Chữ ra là dữ liệu CHƯA qua cổng kiểm: nơi gọi phải tự kiểm trước khi đưa cho bé. */
export type ChatRequest = {
  system: string; messages: { role: "user" | "assistant"; content: string }[]; maxTokens: number;
  /** Thấp thì câu chữ bớt chệch choạc (chỉ DeepSeek, khi không bật suy nghĩ). */ temperature?: number;
  cache?: boolean; effort?: "low" | "medium"; onUsage?: (u: Usage) => void;
  /** Ảnh đi kèm lượt nói CUỐI của bé. */
  images?: { mediaType: string; data: string }[];
};
export interface ChatProvider extends Provider {
  /** Ném lỗi (kể cả sau khi đã trả một phần chữ) nếu lượt trả lời không kết thúc bình thường. */
  stream(req: ChatRequest, signal: AbortSignal): AsyncIterable<string>;
}

/** Các sự kiện `data:` của một luồng SSE, đã đọc JSON. Dòng chú thích giữ kết nối và `[DONE]` bị bỏ qua. */
async function* sse(res: Response): AsyncGenerator<Record<string, any>> {
  if (!res.body) throw new Error("provider_empty");
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      const lines = (buf + (done ? "\n" : value)).split("\n");
      buf = lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data && data !== "[DONE]") yield JSON.parse(data) as Record<string, any>;
      }
      if (done) return;
    }
  } finally {
    void reader.cancel().catch(() => {}); // nơi gọi dừng giữa chừng thì đóng kết nối
  }
}

/** Gắn ảnh vào lượt nói cuối; không có ảnh thì giữ nguyên. */
function withImages(req: ChatRequest, part: (i: { mediaType: string; data: string }) => unknown): unknown[] {
  if (!req.images?.length) return req.messages;
  const last = req.messages[req.messages.length - 1];
  return [...req.messages.slice(0, -1), { role: last.role, content: [...req.images.map(part), { type: "text", text: last.content }] }];
}

/** Messages API gọi thẳng bằng fetch, đầu ra JSON theo schema (output_config.format). */
export function anthropicProvider(cfg: CompanionAiConfig): ChatProvider {
  // `effort` không có trên Haiku 4.5 và Sonnet 4.5. `fallbacks` chỉ gửi với model mặc định.
  const effortOf = (e?: "low" | "medium") => (/haiku-4|sonnet-4-5/.test(cfg.model) ? {} : { effort: e ?? "low" });
  const fallback = cfg.model === DEFAULT_MODEL;
  const post = async (signal: AbortSignal, system: string, cache: boolean | undefined, body: Record<string, unknown>) => {
    const res = await fetch(`${cfg.baseUrl}/v1/messages`, {
      method: "POST",
      signal,
      redirect: "error", // không để khóa đi theo chuyển hướng
      headers: {
        "content-type": "application/json",
        "x-api-key": cfg.key,
        "anthropic-version": "2026-10-21",
        ...(fallback ? { "anthropic-beta": "server-side-fallback-2026-07-01" } : {}),
      },
      body: JSON.stringify({
        model: cfg.model,
        system: cache ? [{ type: "text", text: system, cache_control: { type: "ephemeral" } }] : system,
        ...body,
        ...(fallback ? { fallbacks: "default" } : {}),
      }),
    });
    if (!res.ok) throw new Error(`provider_http_${res.status}`);
    return res;
  };
  return {
    async complete(req, signal) {
      const res = await post(signal, req.system, req.cache, {
        max_tokens: req.maxTokens,
        messages: [{ role: "user", content: req.images?.length
          ? [...req.images.map((i) => ({ type: "image", source: { type: "base64", media_type: i.mediaType, data: i.data } })), { type: "text", text: req.input }]
          : req.input }],
        output_config: { ...effortOf(req.effort), format: { type: "json_schema", schema: req.schema } },
      });
      const body = (await res.json()) as { stop_reason?: unknown; content?: unknown; usage?: Usage };
      if (body.usage) req.onUsage?.(body.usage); // lượt bị bỏ vẫn tính tiền
      // refusal, max_tokens, schema_enforcement_failed... đều bỏ.
      if (body.stop_reason !== "end_turn" || !Array.isArray(body.content)) throw new Error("provider_stop", { cause: body.stop_reason });
      const last = (body.content as { type?: unknown; text?: unknown }[]).filter((b) => b?.type === "text").at(-1);
      if (typeof last?.text !== "string") throw new Error("provider_empty");
      return JSON.parse(last.text) as unknown;
    },
    async *stream(req, signal) {
      const effort = effortOf(req.effort);
      const res = await post(signal, req.system, req.cache, {
        max_tokens: req.maxTokens, stream: true,
        messages: withImages(req, (i) => ({ type: "image", source: { type: "base64", media_type: i.mediaType, data: i.data } })),
        ...("effort" in effort ? { output_config: effort } : {}),
      });
      let stop: unknown, usage: Usage = {};
      for await (const e of sse(res)) {
        if (e.type === "error") throw new Error("provider_stream");
        if (e.type === "message_start") usage = { ...usage, ...e.message?.usage };
        if (e.type === "message_delta") { usage = { ...usage, ...e.usage }; stop = e.delta?.stop_reason ?? stop; }
        if (e.type === "content_block_delta" && e.delta?.type === "text_delta" && e.delta.text) yield e.delta.text as string;
      }
      req.onUsage?.(usage);
      if (stop !== "end_turn") throw new Error("provider_stop", { cause: stop });
    },
  };
}

/** `prompt_cache_hit_tokens` là phần đọc đệm; `completion_tokens` đã gồm phần suy nghĩ. */
function deepseekUsage(u: Record<string, any>): Usage {
  const read = u.prompt_cache_hit_tokens ?? u.prompt_tokens_details?.cached_tokens ?? 0;
  return { input_tokens: (u.prompt_tokens ?? 0) - read, output_tokens: u.completion_tokens ?? 0, cache_read_input_tokens: read, cache_creation_input_tokens: 0 };
}

/** Strict tool của DeepSeek chỉ nhận schema mà mọi object đều đóng và bắt buộc đủ mọi trường. */
function strictable(s: unknown): boolean {
  if (Array.isArray(s)) return s.every(strictable);
  if (typeof s !== "object" || s === null) return true;
  const o = s as Record<string, any>;
  if (o.type === "object" && (o.additionalProperties !== false || !o.properties || Object.keys(o.properties).some((k) => !o.required?.includes(k)))) return false;
  return Object.values(o).every(strictable);
}

/**
 * Chat Completions của DeepSeek (api-docs.deepseek.com, đọc ngày 2026-12-25). response_format chỉ có json_object, không
 * nhận JSON Schema. Schema đủ điều kiện thì ép bằng strict tool (còn là beta, ở `/beta`); không thì (truyện có trường
 * tùy chọn, hoặc bật suy nghĩ) schema nằm trong lời dặn. Cả hai đường: các cổng kiểm của mã vẫn quyết định.
 * Suy nghĩ mặc định BẬT ở phía DeepSeek: ở đây tắt trừ khi yêu cầu có `effort`.
 */
export function deepseekProvider(cfg: CompanionAiConfig): ChatProvider {
  const post = async (signal: AbortSignal, effort: "low" | "medium" | undefined, body: Record<string, unknown>, path = "") => {
    const res = await fetch(`${cfg.baseUrl}${path}/chat/completions`, {
      method: "POST",
      signal,
      redirect: "error", // không để khóa đi theo chuyển hướng
      headers: { "content-type": "application/json", authorization: `Bearer ${cfg.key}` },
      body: JSON.stringify({
        model: cfg.model,
        ...(effort ? { thinking: { type: "enabled" }, reasoning_effort: effort === "low" ? "low" : "high" } : { thinking: { type: "disabled" } }),
        ...body,
      }),
    });
    if (!res.ok) throw new Error(`provider_http_${res.status}`);
    return res;
  };
  // content_filter là từ chối: cùng mã với Anthropic để nơi gọi không thử lại.
  const stopped = (reason: unknown) => new Error("provider_stop", { cause: reason === "content_filter" ? "refusal" : reason });
  return {
    async complete(req, signal) {
      const strict = !req.effort && strictable(req.schema);
      const system = strict ? req.system : `${req.system}\n\nCHỈ trả về một đối tượng JSON (json), không chữ nào khác, đúng JSON Schema sau: đủ mọi trường trong "required", đúng kiểu, giá trị "enum" chép nguyên văn, không thêm trường lạ.\n${JSON.stringify(req.schema)}`;
      const shape = strict
        ? { tools: [{ type: "function", function: { name: "tra_loi", description: "Nộp kết quả.", strict: true, parameters: req.schema } }], tool_choice: { type: "function", function: { name: "tra_loi" } } }
        : { response_format: { type: "json_object" } };
      const res = await post(signal, req.effort, {
        max_tokens: req.maxTokens,
        ...shape,
        messages: [
          { role: "system", content: system },
          { role: "user", content: req.images?.length
            ? [...req.images.map((i) => ({ type: "image_url", image_url: { url: `data:${i.mediaType};base64,${i.data}` } })), { type: "text", text: req.input }]
            : req.input },
        ],
      }, strict ? "/beta" : "");
      const body = (await res.json()) as { choices?: { finish_reason?: unknown; message?: { content?: unknown; tool_calls?: { function?: { arguments?: unknown } }[] } }[]; usage?: Record<string, any> };
      if (body.usage) req.onUsage?.(deepseekUsage(body.usage)); // lượt bị bỏ vẫn tính tiền
      const choice = body.choices?.[0];
      if (choice?.finish_reason !== (strict ? "tool_calls" : "stop")) throw stopped(choice?.finish_reason);
      const content = strict ? choice?.message?.tool_calls?.[0]?.function?.arguments : choice?.message?.content;
      // Chế độ JSON đôi khi trả chuỗi toàn khoảng trắng.
      if (typeof content !== "string" || !content.trim()) throw new Error("provider_empty");
      return JSON.parse(content) as unknown;
    },
    async *stream(req, signal) {
      const res = await post(signal, req.effort, {
        max_tokens: req.maxTokens, stream: true, stream_options: { include_usage: true },
        ...(req.temperature !== undefined && !req.effort ? { temperature: req.temperature } : {}),
        messages: [{ role: "system", content: req.system }, ...withImages(req, (i) => ({ type: "image_url", image_url: { url: `data:${i.mediaType};base64,${i.data}` } }))],
      });
      let finish: unknown;
      for await (const e of sse(res)) {
        if (e.error) throw new Error("provider_stream");
        if (e.usage) req.onUsage?.(deepseekUsage(e.usage));
        const choice = e.choices?.[0];
        if (typeof choice?.delta?.content === "string" && choice.delta.content) yield choice.delta.content as string;
        finish = choice?.finish_reason ?? finish;
      }
      if (finish !== "stop") throw stopped(finish);
    },
  };
}

/** Adapter theo cấu hình. */
export const providerFromConfig = (cfg: CompanionAiConfig): ChatProvider => (cfg.provider === "deepseek" ? deepseekProvider(cfg) : anthropicProvider(cfg));

let registered: Provider | null = null;
/** Test đăng ký nhà cung cấp giả; không đăng ký thì dùng adapter theo cấu hình. */
export function registerCompanionProvider(p: Provider | null): void { registered = p; }
export function companionProvider(): Provider | null {
  const cfg = companionAiConfig();
  return cfg ? registered ?? providerFromConfig(cfg) : null;
}

/** Một lần gọi có hạn giờ, đua với đồng hồ. Lỗi hoặc quá giờ: null. */
export async function callWithTimeout(provider: Provider, req: ProviderRequest, timeoutMs = COMPANION_TIMEOUT_MS): Promise<unknown> {
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => { timer = setTimeout(() => { ctl.abort(); resolve(null); }, timeoutMs); });
  try {
    return await Promise.race([Promise.resolve().then(() => provider.complete(req, ctl.signal)), timeout]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
