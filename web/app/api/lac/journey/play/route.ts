import { getDb } from "../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { startTicket } from "../../../../../server/lac/journey.ts";

export const dynamic = "force-dynamic";

/** Bắt đầu một ván: máy chủ cấp mã, ghi giờ bắt đầu và tự tính số câu đố. */
export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "growth_journal" }, db);
  return json(startTicket(db, p, await readJson(req, 1024)), { status: 201 });
});
