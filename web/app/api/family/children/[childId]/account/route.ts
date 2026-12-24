import { getDb } from "../../../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { childAccountStatus, createChildAccount, deleteChildAccount, updateChildAccount } from "../../../../../../server/auth/child-account.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ childId: string }> };
const empty = (req: Request) => req.headers.get("content-length") === "0";

// Quyền - parent. Trạng thái tài khoản của bé (không trả PIN).
export const GET = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  return json(childAccountStatus(db, requirePrincipal(req, { role: "parent" }, db), (await ctx.params).childId));
});

// Tạo tài khoản. PIN (và tên đăng nhập gợi ý nếu không gửi login) chỉ trả một lần ở phản hồi này.
export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  const b = empty(req) ? {} : await readJson(req, 2048);
  return json(await createChildAccount(db, p, childId, b), { status: 201 });
});

// Tạm khóa/bật lại ({disabled}) và đổi thời lượng phiên ({sessionMinutes}). Tạm khóa cắt phiên đang mở.
export const PATCH = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  const { childId } = await ctx.params;
  return json(updateChildAccount(db, p, childId, await readJson(req, 1024)));
});

export const DELETE = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "parent" }, db);
  return json(deleteChildAccount(db, p, (await ctx.params).childId));
});
