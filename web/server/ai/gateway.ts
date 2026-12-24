// Cổng gọi mô hình, không phụ thuộc nhà cung cấp. Chưa có bản triển khai thật: chỉ giao diện và nơi đăng ký.
// Đầu ra của nhà cung cấp luôn là dữ liệu chưa tin cậy (unknown); nơi dùng phải kiểm trước khi trả cho ai.
import { AI_TIMEOUT_MS } from "./config.ts";

export type TaskSuggestInput = { text: string; ageBand: "8-12" };
export interface TaskSuggestProvider {
  suggest(input: TaskSuggestInput, signal: AbortSignal): Promise<unknown>;
}

let registered: TaskSuggestProvider | null = null;
export function registerTaskSuggestProvider(p: TaskSuggestProvider | null): void { registered = p; }
export const taskSuggestProvider = (): TaskSuggestProvider | null => registered;

/** Gọi một lần với hạn thời gian. Lỗi, quá hạn: trả null (không ghi log nội dung). Hủy tín hiệu khi quá hạn. */
export async function callProvider(provider: TaskSuggestProvider, input: TaskSuggestInput, timeoutMs = AI_TIMEOUT_MS): Promise<unknown> {
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Đua với đồng hồ: nhà cung cấp bỏ qua signal cũng không treo yêu cầu.
  const timeout = new Promise<null>((resolve) => { timer = setTimeout(() => { ctl.abort(); resolve(null); }, timeoutMs); });
  try {
    return await Promise.race([Promise.resolve().then(() => provider.suggest(input, ctl.signal)), timeout]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
