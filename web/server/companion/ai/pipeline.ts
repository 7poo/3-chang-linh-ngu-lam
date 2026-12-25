// docs/33 mục 5: cổng vào → gọi vai → kiểm đầu ra → vai soát. Trượt thì thử đúng một lần nữa, vẫn trượt thì dùng câu soạn sẵn ở máy bé.
import type { AgentReply, AgentRequest } from "../../../lib/companion/contract.ts";
import { scriptById } from "../../../lib/companion/content/all.ts";
import { guardInput } from "../../../lib/companion/guard.ts";
import type { Script } from "../../../lib/companion/types.ts";
import { scrubForProvider } from "../../ai/task-suggest.ts";
import { cleanPick, reactJob, reviewRequest, storyJob, whyJob, type Job } from "./agents.ts";
import { callWithTimeout, STORY_TIMEOUT_MS, type Provider } from "./provider.ts";

export type AgentDeps = {
  provider: Provider;
  nickname?: string | null;
  timeoutMs?: number;
  lookup?: (id: string) => Script | undefined;
  /** Xin lượt gọi (trần ngày, một yêu cầu cùng lúc). Trả hàm nhả, hoặc null nếu hết lượt. */
  admit?: () => (() => void) | null;
};

const NONE: AgentReply = { source: "none" };

export async function runAgent(req: AgentRequest, deps: AgentDeps): Promise<AgentReply> {
  let childTexts: string[];
  let job: Job;
  if (req.agent === "react") {
    const script = (deps.lookup ?? scriptById)(req.script);
    const made = script && reactJob(script, req.state, deps.nickname);
    if (!made) return NONE;
    ({ childTexts, job } = made);
  } else if (req.agent === "story") {
    const picks = { hero: cleanPick(req.hero), place: cleanPick(req.place), trouble: cleanPick(req.trouble) };
    // Cổng vào đọc chữ gốc: cắt bớt trước thì có thể sót câu nguy hiểm ở cuối.
    childTexts = [req.hero, req.place, req.trouble];
    job = storyJob(picks, deps.nickname);
    if (!picks.hero || !picks.place || !picks.trouble) return guarded(childTexts) ?? NONE;
  } else {
    const q = cleanPick(req.question, 200);
    childTexts = [req.question];
    job = whyJob(q, deps.nickname);
    if (!q) return NONE;
  }
  // Nguy hiểm hoặc riêng tư: dừng ở đây, không gọi nhà cung cấp.
  const stop = guarded(childTexts);
  if (stop) return stop;

  const release = deps.admit ? deps.admit() : () => {};
  if (!release) return NONE;
  try {
    const shown = childTexts.map((t) => scrubForProvider(t, deps.nickname));
    for (let attempt = 0; attempt < 2; attempt++) {
      const got = job.check(await callWithTimeout(deps.provider, job.request, deps.timeoutMs ?? (req.agent === "story" ? STORY_TIMEOUT_MS : undefined)));
      if (!got) continue;
      const verdict = await callWithTimeout(deps.provider, reviewRequest(got.review, shown), deps.timeoutMs);
      if ((verdict as { ok?: unknown } | null)?.ok !== true) continue;
      return got.script ? { source: "ai", script: got.script } : { source: "ai", text: got.text };
    }
    return NONE;
  } finally {
    release();
  }
}

function guarded(texts: string[]): AgentReply | null {
  const found = texts.map(guardInput);
  return found.includes("danger") ? { source: "danger" } : found.includes("private") ? NONE : null;
}
