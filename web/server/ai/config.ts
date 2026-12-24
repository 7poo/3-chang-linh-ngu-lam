// Cấu hình AI. Mặc định "mock": không gọi mô hình. Chưa có nhà cung cấp nào được duyệt (docs/09, B03c).
export type AiMode = "mock" | "live";
export const aiMode = (): AiMode => (process.env.LAC_AI_MODE?.trim() === "live" ? "live" : "mock");
export const AI_TIMEOUT_MS = 8000;
