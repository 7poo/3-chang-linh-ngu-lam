import { getDb } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { createSelfTask } from "../../../../server/tasks/service.ts";

export const dynamic = "force-dynamic";

// docs/30: chỉ nhận mã thẻ và mã thời điểm (tùy chọn). Mọi trường khác trong thân bị bỏ qua.
export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child" }, db);
  const b = await readJson(req);
  const out = createSelfTask(db, p, req.headers.get("idempotency-key"), b.template_id, b.plan);
  return json(out.task, { status: out.replayed ? 200 : out.status });
});
