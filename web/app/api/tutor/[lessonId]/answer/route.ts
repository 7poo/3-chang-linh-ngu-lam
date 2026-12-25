import { getDb } from "../../../../../server/db/index.ts";
import { errors, json, readJson, route, str } from "../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../server/auth/principal.ts";
import { answerStep } from "../../../../../server/tutor/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ lessonId: string }> };

const short = (v: unknown): v is string => typeof v === "string" && v.length <= 100;

// value: chữ/mã lựa chọn, danh sách mã đã chạm, hoặc null là "Chỉ mình bước này".
export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const { lessonId } = await ctx.params;
  const b = await readJson(req, 2048);
  const value = b.value;
  if (!(value === null || short(value) || (Array.isArray(value) && value.length <= 20 && value.every(short)))) throw errors.badRequest("invalid_field", "Giá trị không hợp lệ: value");
  return json(answerStep(db, p, lessonId, str(b, "step", { max: 40 }), value as string | string[] | null));
});
