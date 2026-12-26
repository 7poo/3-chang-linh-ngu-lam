// Câu hỏi thêm về một bước: tối đa 3 dòng, không lộ số đang giấu (cả chữ số lẫn số viết bằng chữ).
import { dataBlock } from "../../companion/ai/agents.ts";
import type { Aside, Id, Lesson } from "../../../lib/tutor/contract.ts";
import { values } from "../../../lib/tutor/check.ts";
import { view } from "../../../lib/tutor/engine.ts";
import { type Q, eq } from "../../../lib/tutor/num.ts";
import { limits, type Call } from "./pipeline.ts";
import { ASIDE_SYSTEM } from "./prompt.ts";
import { ASIDE_SCHEMA } from "./schema.ts";
import { SAFETY_LINE } from "../../../lib/growth-catalog.ts";
import { numbersIn, syllables, unsafeText } from "./text.ts";

export const OFF_TOPIC = "Mình đang cùng con làm bài này. Con hỏi về bước đang làm nhé.";

export async function writeAside(lesson: Lesson, stepId: Id, sent: { problem: string; question: string }, call: Call): Promise<Aside | null> {
  const i = lesson.steps.findIndex((s) => s.id === stepId);
  if (i < 0) return null;
  const vals = values(lesson), given = numbersIn(lesson.problem);
  // Coi mọi câu hỏi từ bước này trở đi là chưa trả lời.
  const hidden = lesson.steps.slice(i).flatMap((s): Q[] => {
    const v = s.ask?.kind === "number" ? vals.get(s.ask.answer) : undefined;
    return v && !given.some((g) => eq(g, v)) ? [v] : [];
  });
  const done = Object.fromEntries(lesson.steps.slice(0, i).filter((s) => s.ask).map((s) => [s.id, { done: "shown" as const, hinted: false, wrong: [] }]));
  const step = view({ id: "aside", lesson, results: done }).steps[i];
  if (!step) return null;
  const input = dataBlock({ de_bai: sent.problem, ten_buoc: step.title, loi_dang_noi: step.say, dong_vo: step.write ?? "", cau_hoi: sent.question });
  const end = Date.now() + limits.aside;
  for (let attempt = 0; attempt < 2; attempt++) {
    let raw: { nguy?: unknown; on_topic?: unknown; lines?: unknown } | null;
    try { raw = (await call({ system: ASIDE_SYSTEM, input, schema: ASIDE_SCHEMA, maxTokens: 3000, cache: true }, end - Date.now())) as typeof raw; }
    catch { continue; }
    if (raw?.nguy === true) return { lines: [{ say: SAFETY_LINE }], tone: "danger" }; // bỏ hết chữ của mô hình; không lưu, không báo ai
    if (raw?.on_topic === false) return { lines: [{ say: OFF_TOPIC }], tone: "help" };
    const lines = Array.isArray(raw?.lines) ? raw.lines : [];
    const ok = lines.length >= 1 && lines.length <= 3 && lines.every((l) => typeof l === "string" && l.trim() && l.length <= 300 && syllables(l) <= 30
      && !/[{}]/.test(l) && !unsafeText(l) && !numbersIn(l).some((v) => hidden.some((h) => eq(h, v))));
    if (ok) return { lines: (lines as string[]).map((say) => ({ say: say.trim() })), tone: "help" };
  }
  return null;
}
