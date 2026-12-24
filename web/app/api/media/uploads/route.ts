import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { createUpload } from "../../../../server/media/service.ts";

export const dynamic = "force-dynamic";

export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "photo" }, db);
  const b = await readJson(req);
  return json(createUpload(db, p, { contentType: b.content_type, sizeBytes: b.size_bytes, idempotencyKey: req.headers.get("idempotency-key") }), { status: 201 });
});
