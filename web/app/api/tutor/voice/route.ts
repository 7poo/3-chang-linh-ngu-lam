import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route, str } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { limit, listenOn, MAX_TEXT, synthesize, voiceHealth } from "../../../../server/voice/service.ts";

export const dynamic = "force-dynamic";

const child = (req: Request) => requirePrincipal(req, { role: "child", purpose: "guidance" }, getDb());

export const GET = route(async (req) => {
  child(req);
  const h = await voiceHealth();
  return json({ tts: h.tts, stt: listenOn() && h.stt });
});

export const POST = route(async (req) => {
  const p = child(req);
  const text = str(await readJson(req, 4096), "text", { max: MAX_TEXT });
  limit(p.childId!, "voice");
  const audio = await synthesize(text);
  return new Response(audio as unknown as BodyInit, { headers: { "content-type": "audio/wav", "cache-control": "no-store" } });
});
