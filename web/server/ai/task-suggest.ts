// Soạn gợi ý việc: che dữ liệu riêng trước khi gửi, kiểm chặt đầu ra, lỗi gì cũng quay về mẫu soạn sẵn.
// Không đọc DB, không ghi, không log nội dung.
import { isTaskCategory, SUGGEST_LIMITS, type StepDraft, type TaskSuggestion } from "../../lib/task-catalog.ts";
import { foldVi, needsAdult, normalizeVi, templateSuggestion, toneStyle } from "../../lib/task-templates.ts";
import { aiMode, type AiMode } from "./config.ts";
import { callProvider, taskSuggestProvider, type TaskSuggestProvider } from "./gateway.ts";

// ---- Che trước khi gửi ---------------------------------------------------------------------------------------------

const KIN = new Set(["bé", "bạn", "con", "cu", "em"]);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Bỏ email, đường dẫn, số điện thoại (từ 8 chữ số) và biệt danh của bé (cả khi gõ không dấu). Ưu tiên che thừa hơn lọt. */
export function scrubForProvider(text: string, nickname?: string | null): string {
  let s = text.normalize("NFC")
    .replace(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+/gu, "[đã ẩn]")
    .replace(/(?:https?:\/\/|www\.)\S+/gi, "[đã ẩn]")
    .replace(/\+?\d(?:[\s.\-()]{0,3}\d){7,}/g, "[đã ẩn]");
  const nick = (nickname ?? "").normalize("NFC").trim();
  if (!nick) return s;
  const parts = nick.split(/\s+/);
  const names = [nick];
  if (parts.length > 1 && KIN.has(parts[0].toLowerCase())) names.push(parts.slice(1).join(" "));
  for (const name of names) {
    for (const form of new Set([name, foldVi(name)])) {
      const body = form.split(/\s+/).map(escapeRe).join("\\s+");
      s = s.replace(new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, "giu"), "con");
    }
  }
  return s;
}

// ---- Kiểm đầu ra mô hình -------------------------------------------------------------------------------------------

/** Chữ thuần: bỏ ký tự điều khiển/ẩn, thẻ, liên kết, đường dẫn, dấu markdown. */
export function plainText(s: string): string {
  return s.normalize("NFC")
    .replace(/[\p{Cc}\p{Cf}]/gu, " ")
    .replace(/<[^<>]*>/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(?:https?:\/\/|www\.)\S+/gi, " ")
    .replace(/[<>`*_#|~[\]{}]/g, " ")
    .replace(/^\s*(?:[-•+]|\d{1,2}[.)])\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Mẫu viết theo chính tả thường dùng; đưa về cùng cách đặt dấu với chuỗi được kiểm (thoại, hóa...).
const UNSAFE: RegExp[] = [
  /mật khẩu|password|mã pin|\botp\b|số thẻ|ngân hàng|tài khoản/,
  /số điện thoại|địa chỉ (nhà|của con|trường)|email|căn cước/,
  /(gửi|đăng|tải|chia sẻ)( \p{L}+){0,3} (ảnh|hình|video|clip)/u,
  /(chụp|quay)( \p{L}+){0,4} (gửi|đăng)/u,
  /ảnh (của con|chân dung|mặt con)|tự sướng|selfie/,
  /người lạ|kết bạn|lên mạng|nhắn tin cho|gọi cho số/,
  /(đừng|không) (nói|kể|cho)( \p{L}+){0,3} (ba|mẹ|bố|người lớn)(?!\p{L})/u,
  /đáp án|\d+\s*[x×*+:÷\/-]\s*\d+\s*=\s*\d/,
].map((re) => new RegExp(toneStyle(re.source), re.flags));
export const isUnsafe = (s: string): boolean => { const n = normalizeVi(s); return UNSAFE.some((re) => re.test(n)); };

export type CheckedSuggestion = { title: string; category: TaskSuggestion["category"]; steps: StepDraft[]; needs_adult: boolean };

/** null nếu đầu ra không đúng hình dạng, quá dài hoặc không an toàn. Không cắt bớt cho vừa. */
export function checkModelOutput(raw: unknown): CheckedSuggestion | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const text = (v: unknown, max: number): string | null => {
    if (typeof v !== "string" || v.length > 2000) return null;
    const s = plainText(v);
    return /[\p{L}\p{N}]/u.test(s) && s.length <= max ? s : null;
  };
  const title = text(o.title, SUGGEST_LIMITS.titleMax);
  if (!title || !isTaskCategory(o.category) || !Array.isArray(o.steps) || o.steps.length < SUGGEST_LIMITS.stepMin || o.steps.length > SUGGEST_LIMITS.stepMax) return null;
  const steps: StepDraft[] = [];
  for (const x of o.steps as unknown[]) {
    if (typeof x !== "object" || x === null) return null;
    const label = text((x as Record<string, unknown>).label, SUGGEST_LIMITS.labelMax);
    const hint = text((x as Record<string, unknown>).hint, SUGGEST_LIMITS.hintMax);
    if (!label || !hint) return null;
    steps.push({ label, hint });
  }
  const all = [title, ...steps.flatMap((s) => [s.label, s.hint])];
  if (all.some(isUnsafe)) return null;
  return { title, category: o.category, steps, needs_adult: o.needs_adult === true };
}

// ---- Gợi ý ---------------------------------------------------------------------------------------------------------

export type SuggestOptions = { mode?: AiMode; provider?: TaskSuggestProvider | null; timeoutMs?: number };

export async function suggestFromText(input: { text: string; nickname?: string | null; variant?: number }, o: SuggestOptions = {}): Promise<TaskSuggestion> {
  const mode = o.mode ?? aiMode();
  const provider = o.provider !== undefined ? o.provider : taskSuggestProvider();
  if (mode === "live" && provider) {
    const raw = await callProvider(provider, { text: scrubForProvider(input.text, input.nickname), ageBand: "8-12" }, o.timeoutMs);
    const ok = checkModelOutput(raw);
    // needs_adult: mã quyết định; mô hình chỉ được thêm cờ, không được bỏ.
    if (ok) return { ...ok, needs_adult: ok.needs_adult || needsAdult(input.text, ok.title, ok.steps), source: "ai" };
  }
  return templateSuggestion(input.text, input.variant ?? 0);
}
