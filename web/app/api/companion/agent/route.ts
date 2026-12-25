import type { AgentRequest } from "../../../../lib/companion/contract.ts";
import { get, getDb } from "../../../../server/db/index.ts";
import { errors, json, readJson, route } from "../../../../server/http.ts";
import { runGuarded } from "../../../../server/auth/guard.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { runAgent } from "../../../../server/companion/ai/pipeline.ts";
import { companionProvider } from "../../../../server/companion/ai/provider.ts";
import { admit } from "../../../../server/companion/ai/quota.ts";

export const dynamic = "force-dynamic";

const PURPOSE = "companion_ai";

function parse(b: Record<string, unknown>): AgentRequest {
  const s = (v: unknown): v is string => typeof v === "string" && v.length <= 500;
  if (b.agent === "react" && s(b.script) && typeof b.state === "object" && b.state !== null) return { agent: "react", script: b.script, state: b.state as never };
  if (b.agent === "story" && s(b.hero) && s(b.place) && s(b.trouble)) return { agent: "story", hero: b.hero, place: b.place, trouble: b.trouble };
  if (b.agent === "why" && s(b.question)) return { agent: "why", question: b.question };
  throw errors.badRequest("invalid_body", "Yêu cầu không hợp lệ");
}

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child" }, db);
  const body = parse(await readJson(req));
  const provider = companionProvider();
  // Tắt hay chưa đồng ý đều trả giống nhau: không lộ lý do.
  if (!provider || !p.purposes.includes(PURPOSE)) return json({ source: "none" });
  const childId = p.childId!;
  const nickname = get<{ nickname: string }>(db, "SELECT nickname FROM children WHERE id = ?", childId)?.nickname;
    // Kiểm quyền trước khi gọi và sau khi có kết quả: thu hồi giữa chừng thì không trả.
  const { result } = await runGuarded(db, p, { purpose: PURPOSE }, { call: () => runAgent(body, { provider, nickname, admit: () => admit(childId) }) });
  return json(result);
});
