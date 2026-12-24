import { getDb } from "../../../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../../server/auth/principal.ts";
import { resetChildPin } from "../../../../../../../server/auth/child-account.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };

// Đặt lại PIN của bé (tự sinh nếu không gửi pin). PIN mới chỉ hiện một lần; mọi phiên đang mở của bé bị cắt.
export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  const b = req.headers.get("content-length") === "0" ? {} : await readJson(req, 1024);
  return json(await resetChildPin(db, p, childId, b));
});
