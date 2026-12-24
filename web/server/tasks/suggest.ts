// Gợi ý việc cho phụ huynh (docs/27 mục 4). Không tạo, không lưu, không log câu ba mẹ gõ.
import { get, type Db } from "../db/index.ts";
import { errors, HttpError } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertChildInFamily } from "../auth/service.ts";
import { assertSessionLive } from "../auth/guard.ts";
import { suggestFromText, type SuggestOptions } from "../ai/task-suggest.ts";
import { SUGGEST_LIMITS, type TaskSuggestion } from "../../lib/task-catalog.ts";

export const SUGGEST_RATE = { max: 20, windowMs: 10 * 60_000 } as const;

// Chỉ giữ mốc thời gian trong bộ nhớ tiến trình (khởi động lại thì tính lại). Mỗi gia đình một tài khoản ba mẹ.
const g = globalThis as unknown as { __lacSuggestHits?: Map<string, number[]> };
const hits = (g.__lacSuggestHits ??= new Map<string, number[]>());

function throttle(familyId: string): void {
  const t = now();
  const recent = (hits.get(familyId) ?? []).filter((x) => x > t - SUGGEST_RATE.windowMs);
  if (recent.length >= SUGGEST_RATE.max) throw new HttpError(429, "rate_limited", "Ba mẹ xin gợi ý hơi nhiều rồi. Chờ vài phút rồi thử lại nhé.");
  hits.set(familyId, [...recent, t]);
}

export async function suggestTaskFor(db: Db, p: Principal, input: { childId: string; text: string; variant?: number }, o: SuggestOptions = {}): Promise<TaskSuggestion> {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh xin gợi ý việc");
  const check = () => { assertSessionLive(db, p); assertChildInFamily(db, p.familyId, input.childId); };
  check();
  const text = input.text.trim();
  if (text.length < 2 || text.length > SUGGEST_LIMITS.textMax) throw errors.badRequest("invalid_field", "text cần 2–200 ký tự");
  throttle(p.familyId);
  const nickname = get<{ nickname: string }>(db, "SELECT nickname FROM children WHERE id = ? AND family_id = ?", input.childId, p.familyId)?.nickname;
  const out = await suggestFromText({ text, nickname, variant: input.variant }, o);
  check(); // phiên hoặc hồ sơ có thể đã đổi trong lúc chờ mô hình
  return out;
}
