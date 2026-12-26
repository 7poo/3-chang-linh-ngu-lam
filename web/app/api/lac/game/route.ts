import { get, getDb } from "../../../../server/db/index.ts";
import { errors, json, readJson, route, str } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { runGuarded } from "../../../../server/auth/guard.ts";
import { companionProvider } from "../../../../server/companion/ai/provider.ts";
import { scrub } from "../../../../server/tutor/ai/text.ts";
import { admitLac } from "../../../../server/lac/quota.ts";
import { levelOfAge, makeGame, Nguy } from "../../../../server/lac/game.ts";
import { guardInput, PRIVATE_LINE } from "../../../../lib/companion/guard.ts";
import { cleanSpec } from "../../../../lib/xuong/spec.ts";

export const dynamic = "force-dynamic";
const TIMEOUT_MS = 13_000;
const ADULT = { off: "adult", text: "Chuyện này con nói với ba mẹ hoặc thầy cô ngay nhé. Họ giúp được con." };

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child" }, db);
  const body = await readJson(req, 16 * 1024);
  const idea = str(body, "idea", { max: 300 });
  const from = body.from === undefined || body.from === null ? null : cleanSpec(body.from);
  if (body.from && !from) throw errors.unprocessable("validation_failed", "from không hợp lệ");
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 120) : "";
  const guard = guardInput(idea);
  if (guard === "danger") return json(ADULT);
  if (guard === "private") return json({ off: "private", text: PRIVATE_LINE });
  if (!p.purposes.includes("companion_ai")) return json({ off: "consent", text: "Ba mẹ chưa bật cho Lạc dựng trò mới. Con chơi trò có sẵn nhé." });
  const provider = companionProvider();
  if (!provider) return json({ off: "no_ai", text: "Lạc chưa dựng được trò mới. Con chơi trò có sẵn nhé." });
  const release = admitLac(p.childId!, "game");
  if (!release) return json({ off: "quota", text: "Lạc đang bận dựng trò. Con đợi một chút rồi thử lại nhé." });
  try {
    const child = get<{ nickname: string; age: number }>(db, "SELECT nickname, age FROM children WHERE id = ?", p.childId!);
    const about = topic && guardInput(topic) === "ok" ? scrub(topic, child?.nickname) : undefined;
    let fresh = false;
    const { result } = await runGuarded(db, p, { purpose: "companion_ai" }, {
      call: () => makeGame(provider, scrub(idea, child?.nickname), from, AbortSignal.any([req.signal, AbortSignal.timeout(TIMEOUT_MS)]), { level: levelOfAge(child?.age ?? 9), topic: about, onFresh: () => { fresh = true; } }),
    });
    return json(result ? { spec: result, ...(fresh ? { fresh: true } : {}) } : { off: "error", text: "Lạc dựng hụt mất rồi. Con bấm thử lại nha." });
  } catch (e) {
    if (e instanceof Nguy) return json(ADULT); // không dựng, không lưu, không báo ai
    throw e;
  } finally {
    release();
  }
});
