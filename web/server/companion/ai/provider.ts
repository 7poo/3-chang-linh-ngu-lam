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

/** Messages API gọi thẳng bằng fetch, đầu ra JSON theo schema (output_config.format). */
export function anthropicProvider(cfg: CompanionAiConfig): Provider {
  return {
    async complete(req, signal) {
      // `effort` không có trên Haiku 4.5 và Sonnet 4.5. `fallbacks` chỉ gửi với model mặc định.
      const effort = /haiku-4|sonnet-4-5/.test(cfg.model) ? {} : { effort: req.effort ?? "low" };
      const fallback = cfg.model === DEFAULT_MODEL;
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
          max_tokens: req.maxTokens,
          system: req.cache ? [{ type: "text", text: req.system, cache_control: { type: "ephemeral" } }] : req.system,
          messages: [{ role: "user", content: req.images?.length
            ? [...req.images.map((i) => ({ type: "image", source: { type: "base64", media_type: i.mediaType, data: i.data } })), { type: "text", text: req.input }]
            : req.input }],
          output_config: { ...effort, format: { type: "json_schema", schema: req.schema } },
          ...(fallback ? { fallbacks: "default" } : {}),
        }),
      });
      if (!res.ok) throw new Error(`provider_http_${res.status}`);
      const body = (await res.json()) as { stop_reason?: unknown; content?: unknown; usage?: Usage };
      if (body.usage) req.onUsage?.(body.usage); // lượt bị bỏ vẫn tính tiền
      // refusal, max_tokens, schema_enforcement_failed... đều bỏ.
      if (body.stop_reason !== "end_turn" || !Array.isArray(body.content)) throw new Error("provider_stop", { cause: body.stop_reason });
      const last = (body.content as { type?: unknown; text?: unknown }[]).filter((b) => b?.type === "text").at(-1);
      if (typeof last?.text !== "string") throw new Error("provider_empty");
      return JSON.parse(last.text) as unknown;
    },
  };
}

let registered: Provider | null = null;
/** Test đăng ký nhà cung cấp giả; không đăng ký thì dùng adapter theo cấu hình. */
export function registerCompanionProvider(p: Provider | null): void { registered = p; }
export function companionProvider(): Provider | null {
  const cfg = companionAiConfig();
  return cfg ? registered ?? anthropicProvider(cfg) : null;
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
