import { getDb } from "../../../../server/db/index.ts";
import { errors, json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { confirmTextProblem } from "../../../../server/media/service.ts";

export const dynamic = "force-dynamic";

/** Đề gõ chữ. Có problem_key thì là sửa đề (version tăng). */
export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "guidance" }, db);
  const b = await readJson(req);
  if (b.problem_key !== undefined && typeof b.problem_key !== "string") throw errors.badRequest("invalid_field", "problem_key không hợp lệ");
  if (b.expected_version !== undefined && (typeof b.expected_version !== "number" || !Number.isInteger(b.expected_version))) throw errors.badRequest("invalid_field", "expected_version không hợp lệ");
  return json(confirmTextProblem(db, p, { text: b.text, quantities: b.quantities, problemKey: b.problem_key as string | undefined, expectedVersion: b.expected_version as number | undefined, bankItemId: b.bank_item_id }), { status: 201 });
});
