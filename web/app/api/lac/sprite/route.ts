import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route, str } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { runGuarded } from "../../../../server/auth/guard.ts";
import { companionProvider } from "../../../../server/companion/ai/provider.ts";
import { admitLac } from "../../../../server/lac/quota.ts";
import { drawSprite } from "../../../../server/lac/sprite.ts";
import { cleanText } from "../../../../lib/xuong/spec.ts";

export const dynamic = "force-dynamic";
const TIMEOUT_MS = 14_000;

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child" }, db);
  const look = cleanText(str(await readJson(req, 4 * 1024), "look", { max: 200 }), 120);
  const provider = companionProvider();
  if (!look) return json({ off: "error" });
  if (!p.purposes.includes("companion_ai")) return json({ off: "consent" });
  if (!provider) return json({ off: "no_ai" });
  const release = admitLac(p.childId!, "sprite");
  if (!release) return json({ off: "quota" });
  try {
    const { result } = await runGuarded(db, p, { purpose: "companion_ai" }, {
      call: () => drawSprite(provider, look, AbortSignal.any([req.signal, AbortSignal.timeout(TIMEOUT_MS)])),
    });
    return json(result ? { svg: result } : { off: "error" });
  } finally {
    release();
  }
});
