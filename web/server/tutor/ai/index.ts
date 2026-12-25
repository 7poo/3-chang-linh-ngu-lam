// AI thật của "Lạc giảng bài" (docs/36 mục 6, 9). Mặc định TẮT: thiếu khóa hoặc thiếu đồng ý `tutor_ai` thì coi như không có.
// Không log chữ của bé hay của mô hình.
import type { Db } from "../../db/index.ts";
import { checkAccess, runGuarded } from "../../auth/guard.ts";
import type { Principal } from "../../auth/principal.ts";
import { getChildProfile } from "../../auth/service.ts";
import { companionProvider, type Provider } from "../../companion/ai/provider.ts";
import { registerTutorAi, type TutorAi } from "../ai-hook.ts";
import { writeAside } from "./aside.ts";
import { CANNOT, timed, writeLesson, type Call } from "./pipeline.ts";
import { admit } from "./quota.ts";
import { scrub } from "./text.ts";

/** Nhà cung cấp dùng được cho bé này, hoặc null. */
export const providerFor = (p: Principal): Provider | null => (p.childId && p.purposes.includes("tutor_ai") ? companionProvider() : null);

async function guarded<T>(db: Db, p: Principal, run: (call: Call, hide: (s: string) => string) => Promise<T>): Promise<T | null> {
  const provider = providerFor(p);
  const release = provider && admit(p.childId!);
  if (!provider || !release) return null;
  try {
    const { nickname } = getChildProfile(db, p.familyId, p.childId!);
    // Thu hồi giữa chừng: lượt sau không được gửi, kết quả không được trả.
    const call: Call = async (req, ms) => { checkAccess(db, p, { purpose: "tutor_ai" }, "before_call"); return timed(provider, req, ms); };
    return (await runGuarded(db, p, { purpose: "tutor_ai" }, { call: () => run(call, (s) => scrub(s, nickname)) })).result;
  } finally {
    release();
  }
}

export const tutorAiLive: TutorAi = {
  async lesson(text, { db, principal }) {
    const r = await guarded(db, principal, (call, hide) => writeLesson(text, hide(text), call));
    if (!r) return null;
    if ("cannot" in r) return { say: CANNOT[r.cannot] };
    return r.lesson;
  },
  async aside({ lesson, stepId, text }, { db, principal }) {
    return guarded(db, principal, (call, hide) => writeAside(lesson, stepId, { problem: hide(lesson.problem), question: hide(text) }, call));
  },
};

export const register = (): void => registerTutorAi(tutorAiLive);
