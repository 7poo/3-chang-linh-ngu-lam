// docs/33 mục 5: cấu hình vai AI của "Chơi với Lạc". Mặc định TẮT; thiếu một điều kiện là tắt.
import { aiMode } from "../../ai/config.ts";

export const DEFAULT_MODEL = "claude-opus-5-6";
export type CompanionAiConfig = { provider: "anthropic"; key: string; model: string; baseUrl: string };

export function companionAiConfig(): CompanionAiConfig | null {
  const key = process.env.LAC_AI_KEY?.trim();
  if (aiMode() !== "live" || !key || process.env.LAC_AI_PROVIDER?.trim() !== "anthropic") return null;
  // Đổi địa chỉ chỉ để thử bằng máy chủ giả tại chỗ; bản production luôn gọi địa chỉ chính thức.
  const override = process.env.NODE_ENV === "production" ? "" : process.env.LAC_AI_BASE_URL?.trim();
  return { provider: "anthropic", key, model: process.env.LAC_AI_MODEL?.trim() || DEFAULT_MODEL, baseUrl: (override || "https://api.anthropic.com").replace(/\/+$/, "") };
}
export const companionAiReady = (): boolean => companionAiConfig() !== null;
