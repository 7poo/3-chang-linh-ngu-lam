import { getDb } from "../../../../../../server/db/index.ts";
import { errors, json, readJson, route } from "../../../../../../server/http.ts";
import { requirePrincipal } from "../../../../../../server/auth/principal.ts";
import { confirmProblem } from "../../../../../../server/media/service.ts";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ uploadId: string }> };

export const POST = route<Ctx>(async (req, ctx) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "photo" }, db);
  const { uploadId } = await ctx.params;
  const b = await readJson(req);
  if (b.expected_version !== undefined && (typeof b.expected_version !== "number" || !Number.isInteger(b.expected_version))) throw errors.badRequest("invalid_field", "expected_version không hợp lệ");
  return json(confirmProblem(db, p, uploadId, { extractionVersion: b.extraction_version, selectedQuestionIndex: b.selected_question_index, corrections: b.corrections, expectedVersion: b.expected_version as number | undefined }));
});
