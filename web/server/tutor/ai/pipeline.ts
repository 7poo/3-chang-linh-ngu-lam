// Viết bài → đổi sang hợp đồng → cổng kiểm → giải độc lập (Toán) hoặc soát (môn khác). Trượt thì thử đúng một lần. Không biết gì về DB.
import { SAFETY_LINE } from "../../../lib/growth-catalog.ts";
import { dataBlock } from "../../companion/ai/agents.ts";
import type { Provider, ProviderRequest } from "../../companion/ai/provider.ts";
import type { Lesson } from "../../../lib/tutor/contract.ts";
import { Bad, toLesson } from "./convert.ts";
import { gate, keepTwin, looksLikeMaths, sameAnswers } from "./gate.ts";
import { LESSON_SYSTEM, REVIEW_SYSTEM, SOLVE_SYSTEM } from "./prompt.ts";
import { LESSON_SCHEMA, REASONS, REVIEW_SCHEMA, SOLVE_SCHEMA } from "./schema.ts";
import { numbersIn } from "./text.ts";

/** Màn hình chờ tối đa 45 giây (lib/tutor/client.ts) nên máy chủ dừng sớm hơn một chút. */
export const limits = { lesson: 42_000, aside: 12_000, photo: 30_000 };
const RETRY_MIN = 0.2; // phần hạn tối thiểu còn lại mới đáng thử lại

export type Reason = (typeof REASONS)[number];
export const CANNOT: Record<Reason, string> = {
  nguy: SAFETY_LINE, // server/tutor/service.ts đổi câu này thành lượt "Tìm người lớn"
  unsafe: "Chuyện này mình không giảng được. Con hỏi ba mẹ hoặc thầy cô nhé.",
  not_school: "Mình chỉ giúp chuyện học thôi. Con hỏi mình một bài ở trường nhé.",
  unclear: "Mình chưa hiểu câu này. Con viết rõ hơn giúp mình nhé.",
  need_picture: "Câu này cần nhìn hình mà mình chưa thấy. Con tả hình bằng chữ, hoặc hỏi thầy cô nhé.",
};

/** Một lượt gọi có hạn giờ. Khác callWithTimeout: ném lỗi để biết vì sao trượt (từ chối thì không thử lại). */
export async function timed(provider: Provider, req: ProviderRequest, ms: number): Promise<unknown> {
  if (ms <= 0) throw new Error("provider_timeout");
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => { timer = setTimeout(() => { ctl.abort(); reject(new Error("provider_timeout")); }, ms); });
  try { return await Promise.race([Promise.resolve().then(() => provider.complete(req, ctl.signal)), late]); }
  finally { clearTimeout(timer); }
}

export type Call = (req: ProviderRequest, ms: number) => Promise<unknown>;
export type Written = { lesson: Lesson } | { cannot: Reason } | { lesson: null; errors: string[] };

/** `problem`: chữ của bé (vào bài); `sent`: bản đã che, là thứ duy nhất được gửi đi. */
export async function writeLesson(problem: string, sent: string, call: Call, onFail?: (errors: string[]) => void): Promise<Written> {
  const end = Date.now() + limits.lesson, left = () => end - Date.now();
  const text = problem.normalize("NFC").trim();
  const hasNumbers = numbersIn(text).length > 0;
  const solveNow = () => call({ system: SOLVE_SYSTEM, input: dataBlock({ de_bai: sent }), schema: SOLVE_SCHEMA, maxTokens: 4000, cache: true }, left()).catch(() => null);
  // Đề Toán: lượt giải độc lập chạy song song ngay từ đầu cho đỡ chờ.
  let solved: Promise<unknown> | null = looksLikeMaths(text) ? solveNow() : null;
  let errors: string[] = [];
  const fail = (list: string[]) => { errors = list.slice(0, 12).map((e) => e.slice(0, 200)); onFail?.(errors); };

  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt && left() < limits.lesson * RETRY_MIN) break;
    let raw: unknown;
    try {
      const input = dataBlock({ cau_hoi: sent, ...(errors.length ? { loi_lan_truoc: errors.join("\n") } : {}) });
      raw = await call({ system: LESSON_SYSTEM, input, schema: LESSON_SCHEMA, maxTokens: 16000, cache: true }, left());
    } catch (e) {
      const cause = e instanceof Error ? e.cause : undefined;
      fail([e instanceof Error ? e.message + (typeof cause === "string" ? `:${cause}` : "") : "provider_error"]);
      if (cause === "refusal") break;
      errors = []; // lỗi đường truyền, không phải lỗi bài: gửi lại như cũ
      continue;
    }
    const o = raw as { status?: unknown; reason?: unknown } | null;
    if (o?.status === "cannot") return { cannot: REASONS.find((r) => r === o.reason) ?? "unclear" };
    let lesson: Lesson, final: string[];
    try { ({ lesson, final } = toLesson(raw, text)); }
    catch (e) { fail([e instanceof Bad ? e.message : "bài sai khuôn"]); continue; }
    if (looksLikeMaths(text)) lesson.subject = "toan";
    const maths = lesson.subject === "toan" && hasNumbers;
    const bad = gate(lesson, final, maths);
    if (bad.length) { fail(bad); continue; }
    if (maths) {
      solved ??= solveNow();
      // Hai lượt phải ra cùng đáp số, không thì bỏ hẳn: không sửa bài cho khớp.
      if (!sameAnswers(lesson, final, await solved)) { fail(["hai lượt giải không ra cùng đáp số"]); break; }
    } else {
      // doubt=true vẫn cho qua: bài AI luôn mang dòng "Mình là máy, có thể sai".
      const verdict = await call({ system: REVIEW_SYSTEM, input: dataBlock({ cau_hoi: sent, bai_giang: JSON.stringify(raw) }), schema: REVIEW_SCHEMA, maxTokens: 3000 }, left()).catch(() => null);
      if ((verdict as { ok?: unknown } | null)?.ok !== true) { fail(["lượt soát không cho qua: sai kiến thức hoặc không hợp tuổi"]); continue; }
    }
    return { lesson: keepTwin(lesson) };
  }
  return { lesson: null, errors };
}
