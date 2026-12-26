// Lời ngắn khi có trục trặc: nói thật, chỉ cách đi tiếp.
import { ApiError, friendly } from "@/lib/api";

export function failLine(e: unknown): string {
  return e instanceof ApiError && e.status !== 0 ? friendly(e) : "Mình chưa nối được. Con thử lại nhé.";
}
export function micLine(error: "denied" | "none" | "network" | "unsupported" | "nomic"): string {
  return error === "denied" ? "Máy chưa cho mình nghe. Con gõ nhé."
    : error === "none" ? "Mình chưa nghe rõ. Con nói lại hoặc gõ nhé."
    : error === "network" ? "Mạng đang chậm. Con gõ nhé."
    : "Máy này chưa nghe được. Con gõ nhé.";
}
