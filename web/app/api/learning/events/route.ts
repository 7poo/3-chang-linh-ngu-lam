import { getDb, tx } from "../../../../server/db/index.ts";
import { json, readJson, route } from "../../../../server/http.ts";
import { requirePrincipal } from "../../../../server/auth/principal.ts";
import { hashInput, parseInput, recordObservation } from "../../../../server/learning/service.ts";
import { verifyClientObservation } from "../../../../server/learning/verify.ts";

export const dynamic = "force-dynamic";

/**
 * Nhận sự kiện lần thử. Scope lấy từ phiên trẻ + đồng ý learning_profile; mọi familyId/childId/purpose trong body bị bỏ qua.
 * H-01: source/outcome/supportBefore/indicator do trình duyệt khai KHÔNG được tin. Máy chủ xác minh với phiên hỏi bài, sự kiện
 * và kho bài; muốn vào mẫu chuẩn phải gửi thêm `answer` (không được lưu) để máy chủ tự chấm. Không xác minh được => chỉ "supporting".
 */
export const POST = route(async (req) => {
  const db = getDb();
  const p = requirePrincipal(req, { role: "child", purpose: "learning_profile" }, db);
  const body = await readJson(req);
  const payloadHash = hashInput(parseInput(body)); // R3-06: băm payload bất biến do client khai, không phải giá trị server suy ra
  const r = tx(db, () => {
    const { input, prior, verifiedBank, grantId } = verifyClientObservation(db, p, body);
    // R4-03/R5-05: lần thử đã chấm trước đó vào hồ sơ trước, theo thứ tự seq trong cùng giao dịch; lần đúng sau lần đầu là lần ôn, không đóng cơ hội lần hai.
    for (const pi of prior ?? []) recordObservation(db, p, pi, { allowAfterClose: true, grantId });
    return recordObservation(db, p, input, { payloadHash, allowAfterClose: verifiedBank, grantId });
  });
  return json({ attempt_id: r.attemptId, opportunity_id: r.opportunityId, observation_id: r.observationId, replayed: r.replayed, counts_toward_standard: r.countsTowardStandard }, { status: r.replayed ? 200 : 201 });
});
