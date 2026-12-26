// docs/33 mục 5: cấu hình vai AI của "Chơi với Lạc". Mặc định TẮT; thiếu một điều kiện là tắt.
import { aiMode } from "../../ai/config.ts";

export const DEFAULT_MODEL = "claude-opus-5-6";
export const DEEPSEEK_MODEL = "deepseek-flash";
export type ProviderName = "anthropic" | "deepseek";
export type CompanionAiConfig = { provider: ProviderName; key: string; model: string; baseUrl: string };
const PROVIDERS: Record<ProviderName, { model: string; url: string }> = {
  anthropic: { model: DEFAULT_MODEL, url: "https://api.anthropic.com" },
  deepseek: { model: DEEPSEEK_MODEL, url: "https://api.deepseek.com" },
};

export function companionAiConfig(): CompanionAiConfig | null {
  const key = process.env.LAC_AI_KEY?.trim();
  const provider = process.env.LAC_AI_PROVIDER?.trim();
  if (aiMode() !== "live" || !key || (provider !== "anthropic" && provider !== "deepseek")) return null;
  // Đổi địa chỉ chỉ để thử bằng máy chủ giả tại chỗ; bản production luôn gọi địa chỉ chính thức.
  const override = process.env.NODE_ENV === "production" ? "" : process.env.LAC_AI_BASE_URL?.trim();
  return { provider, key, model: process.env.LAC_AI_MODEL?.trim() || PROVIDERS[provider].model, baseUrl: (override || PROVIDERS[provider].url).replace(/\/+$/, "") };
}
export const companionAiReady = (): boolean => companionAiConfig() !== null;
