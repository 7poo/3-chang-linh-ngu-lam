// H-01: biên tin cậy của /api/learning/events. Trình duyệt chỉ nêu "sự kiện nào"; nguồn chuẩn (bank), kết quả đúng/sai,
// mức hỗ trợ và chỉ báo/track do MÁY CHỦ xác minh hoặc tự suy ra từ dữ liệu đã có (phiên hỏi bài, sự kiện, đề, kho bài).
// Không xác minh được thì chỉ ghi dưới dạng hỗ trợ ("supporting"): không bao giờ vào mẫu chuẩn.
import { get, all, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import type { Principal } from "../auth/principal.ts";
import type { Item } from "../../lib/math.ts";
import { answerHash, gradeAnswer, isGradeStep } from "./grade.ts";
import { resolveProblemSpec } from "./lesson-core.ts";
import { currentGeneration, openGrant } from "./generation.ts";
import { parseInput, supportRank, SUPPORT_LEVELS, type ObservationInput, type SupportLevel } from "./service.ts";

const OP_CODE = { "+": "ADD", "−": "SUB", "×": "MUL", ":": "DIV" } as const;

function trackFor(item: Item, skill: 0 | 1): { indicator: string; trackId: string; stepD: string } {
  const regroup = item.level === 1 && item.op !== "×" && item.op !== ":";
  const indicator = skill === 0 ? `PLAN.${OP_CODE[item.op]}` : `CALC.${OP_CODE[item.op]}${regroup ? "_REGROUP" : ""}`;
  const stepD = `D${item.level + 1}`;
  return { indicator, stepD, trackId: `${indicator}.${stepD}` };
}

/** `prior`: các lần thử đã chấm ở máy chủ nhưng chưa vào hồ sơ (mất mạng/gửi sai thứ tự); phải ghi trước lần này để "lần đầu" do máy chủ quyết định (R4-03). */
export type Verified = { input: ObservationInput; verifiedBank: boolean; prior?: ObservationInput[]; /** grant mà bằng chứng đã được xác minh khớp (null khi chỉ ghi dạng hỗ trợ) */ grantId?: string };

/** Bậc hỗ trợ suy từ sự kiện của phiên đứng trước lần thử (l1..l4, solution_viewed, after_solution). */
function supportFromEvents(events: { seq: number; type: string; detail: string | null }[]): { level: number; seq?: number } {
  let level = 0, seq: number | undefined;
  for (const e of events) {
    let l = 0;
    if (e.type === "solution_viewed") l = 4;
    else if (e.type === "hint") l = Math.max(1, Math.min(4, Number(/^l([1-4])$/.exec(e.detail ?? "")?.[1] ?? 1)));
    else if (e.type === "attempt" && e.detail === "after_solution") l = 4;
    if (l > level) { level = l; seq = e.seq; }
  }
  return { level, seq };
}

/**
 * R9-02: bằng chứng chỉ ở dạng hỗ trợ (không xác minh được) dùng khóa phiên bản đề RIÊNG (`<id>#support:<itemKey>`), không bao giờ dùng chung
 * `problemVersionId` với bài chuẩn. Nhờ đó yêu cầu thiếu dữ liệu (thiếu eventSeq, phiên lạ, thiếu answer, itemKey lệch) không chiếm bản ghi phiên bản đề
 * (source/item_key) làm lần gửi hợp lệ sau đó bị 409 problem_mismatch.
 */
export const SUPPORT_PV_MARK = "#support:";
const asSupport = (i: ObservationInput): ObservationInput => ({ ...i, problemVersionId: `${i.problemVersionId}${SUPPORT_PV_MARK}${i.itemKey}` });

export function verifyClientObservation(db: Db, p: Principal, body: Record<string, unknown>): Verified {
  const input = parseInput(body);
  const answer = typeof body.answer === "string" && body.answer.length <= 40 ? body.answer.trim() : undefined;
  const childId = p.childId;
  const unverified = (extra: Partial<ObservationInput> = {}): Verified => {
    const src: "photo" | "text" = extra.source === "photo" ? "photo" : "text";
    // FIX-00 mục 4: không có bản chấm của máy chủ thì KHÔNG tin outcome/closes của client: ghi unscorable, không đóng cơ hội.
    return { verifiedBank: false, input: asSupport({ ...input, source: src, itemKey: extra.itemKey ?? `${src}-unverified-${input.sessionId}`, variantGroup: undefined, outcome: "unscorable", ...extra, closes: false }) };
  };
  // R5-01/R5-04: thế hệ bằng chứng (số nguyên đơn điệu theo trẻ) được kiểm TRƯỚC mọi nhánh hạ cấp, không dựa đồng hồ.
  const gen = currentGeneration(db, childId ?? "");
  const revoked = () => errors.conflict("evidence_revoked", "Bằng chứng này có trước lúc dữ liệu học tập bị xóa nên không được ghi lại");
  const grant = openGrant(db, childId ?? "");
  const ss = get<{ id: string; problem_key: string; generation: number; profile_eligible: number; grant_id: string | null }>(db, "SELECT id, problem_key, generation, profile_eligible, grant_id FROM study_sessions WHERE id = ? AND family_id = ? AND child_id = ?", input.sessionId, p.familyId, childId ?? "");
  // R13-01: phiên phải là phiên thật của trẻ này (máy chủ xác thực, không tin client). Không tồn tại/ngoài phạm vi: 404 TRƯỚC mọi bản ghi,
  // kể cả dạng hỗ trợ (trước đây phiên giả kèm khóa đề giả vẫn được ghi và còn bản ghi active sau khi sửa đề).
  if (!ss) {
    if (gen > 0) throw revoked(); // hợp đồng R5-01: phiên nguồn đã bị xóa sau thu hồi/xóa dữ liệu thì 409 (cũng không ghi gì)
    throw errors.notFound("Không tìm thấy phiên học");
  }
  const ev = input.eventSeq === undefined ? undefined : get<{ generation: number; profile_eligible: number; grant_id: string | null }>(db, "SELECT generation, profile_eligible, grant_id FROM study_events WHERE session_id = ? AND seq = ?", ss.id, input.eventSeq);
  // R8-04: eventSeq nêu ra mà không tồn tại trong phiên: từ chối NGAY, trước mọi nhánh có thể tạo bản ghi phiên bản đề/hồ sơ.
  if (input.eventSeq !== undefined && !ev) throw errors.notFound("Không tìm thấy sự kiện của lần thử");
  if ((ev?.generation ?? ss.generation) !== gen) throw revoked();
  // R5-02: bằng chứng tạo lúc learning_profile tắt chỉ phục vụ hướng dẫn, kể cả sau khi cấp lại quyền.
  if ((ev?.profile_eligible ?? ss.profile_eligible) !== 1) throw errors.conflict("evidence_ineligible", "Lần thử này tạo ra lúc chưa đồng ý lưu hồ sơ học tập nên không được đưa vào hồ sơ");
  // R6-01: bằng chứng phải thuộc ĐÚNG lần cấp quyền hiện hành. Thu hồi rồi cấp lại sinh grant khác: bằng chứng của grant cũ bị từ chối.
  const evGrant = ev ? ev.grant_id : ss.grant_id;
  if (!grant) throw revoked();
  // R6-03/R7-02: dữ liệu lịch sử (trước grant_id) không chứng minh được quyền lúc tạo: bị từ chối rõ ràng, không ghi gì (kể cả dạng hỗ trợ),
  // nên không tạo bản ghi phiên bản đề/hồ sơ làm lệch lần gửi hợp lệ sau đó.
  if (evGrant === null) throw errors.conflict("evidence_legacy", "Lần thử này có trước khi hệ thống ghi nhận lần cấp quyền nên không được đưa vào hồ sơ");
  if (evGrant !== grant.id) throw revoked();
  const m = /^(.+):v(\d+)$/.exec(input.problemVersionId);
  // R12-01: khóa đề không khớp phiên của sự kiện (hoặc sai dạng) không chuẩn hóa được về khóa thật: 404 TRƯỚC mọi nhánh tạo bản ghi, kể cả dạng hỗ trợ.
  if (!m || m[1] !== ss.problem_key) throw errors.notFound("Không tìm thấy phiên bản đề");
  const version = Number(m[2]);
  const pv = get<{ source: string; status: string; content_json: string; expires_at: number; bank_item_id: string | null }>(db, "SELECT source, status, content_json, expires_at, bank_item_id FROM problem_versions WHERE problem_key = ? AND version = ? AND child_id = ? AND family_id = ?", ss.problem_key, version, childId ?? "", p.familyId);
  // R11-02: phiên bản đề của chính phiên này không tồn tại: 404 TRƯỚC mọi nhánh tạo bản ghi (kể cả dạng hỗ trợ).
  if (!pv) throw errors.notFound("Không tìm thấy phiên bản đề");
  // R10-02: đề đã bị sửa/thay (không còn hiện hành) thì bằng chứng đến muộn cũng bị từ chối, kể cả dạng hỗ trợ: không tạo bản ghi hợp lệ cho phiên bản đã vô hiệu.
  if (pv.status !== "current") throw errors.conflict("stale_problem_version", "Đề đã được sửa nên bằng chứng của phiên bản cũ không được ghi");
  const src: "photo" | "text" = pv.source === "photo" ? "photo" : "text";
  // Trình duyệt không biết phép tính đúng nên chỉ gửi chỉ báo chung; máy chủ điền chỉ báo/track theo bài nó nhận ra (kho hoặc đề mẫu ảnh).
  let pvText = "";
  try { pvText = (JSON.parse(pv.content_json) as { text?: string }).text ?? ""; } catch { /* rỗng */ }
  // FIX-00 mục 4: cùng bộ phân tích với lessonAction/appendEvent. Đề chấm được (kho, đề mẫu ảnh hoặc đề tự nhập một bước) mới có chỉ báo/track do máy chủ điền.
  const res = resolveProblemSpec(pvText, pv.bank_item_id);
  const spec = res.ok ? res.spec : undefined;
  const known: Item | undefined = spec?.item;
  const stepNow = input.stepKey === "plan" ? 0 : input.stepKey === "calc" ? 1 : undefined;
  const serverTrack: Partial<ObservationInput> = known && stepNow !== undefined ? trackFor(known, stepNow) : {};
  const base: Partial<ObservationInput> = { source: src, itemKey: `${src}-${ss.problem_key}`, problemExpiresAt: pv.expires_at, ...serverTrack };

  // Mức hỗ trợ: suy từ sự kiện thật; client chỉ có thể khai cao hơn, không thể khai thấp hơn.
  const att = input.eventSeq === undefined ? undefined : get<{ seq: number; type: string; problem_version: number; graded_step: string | null; graded_outcome: string | null; graded_hash: string | null }>(db, "SELECT seq, type, problem_version, graded_step, graded_outcome, graded_hash FROM study_events WHERE session_id = ? AND seq = ?", ss.id, input.eventSeq);
  // R8-04: sự kiện có thật nhưng không phải lần thử của đúng phiên bản đề: 409, không tạo bản ghi.
  if (att && (att.type !== "attempt" || att.problem_version !== version)) throw errors.conflict("event_mismatch", "Sự kiện không phải lần thử của phiên bản đề này");
  if (!att) return unverified(base);
  // N-05: một lần thử chỉ được chấm một lần cho mỗi bước (trừ gửi lại đúng clientActionId): không gắn đáp án mới vào lần thử đã có quan sát.
  // scope-exempt: chỉ kiểm sự tồn tại của khóa idempotency (recordObservation từ chối nếu thuộc grant khác).
  const replay = get(db, "SELECT 1 AS x FROM lrn_attempts WHERE family_id = ? AND child_id = ? AND client_action_id = ?", p.familyId, childId ?? "", input.clientActionId);
  if (!replay && get(db, `SELECT 1 AS x FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
    WHERE a.family_id = ? AND a.child_id = ? AND a.session_id = ? AND a.event_seq = ? AND o.step_key = ? AND lpv.problem_version_id NOT LIKE '%${SUPPORT_PV_MARK}%'`, p.familyId, childId ?? "", ss.id, att.seq, input.stepKey)) {
    throw errors.conflict("attempt_already_scored", "Lần thử này đã được ghi nhận");
  }
  // Mọi gợi ý/lời giải đã ghi cho đề này tới lúc gửi đều tính (kể cả sau sự kiện thử): đáp án gửi sau khi xem lời giải không phải lần đầu độc lập.
  const before = all<{ seq: number; type: string; detail: string | null }>(db, "SELECT seq, type, detail FROM study_events WHERE session_id = ? AND problem_version = ? AND grant_id IS ? AND generation = ? ORDER BY seq", ss.id, version, evGrant, gen); // R6-04: chỉ tính hỗ trợ của chính grant/thế hệ này
  const sup = supportFromEvents(before);
  const support = SUPPORT_LEVELS[Math.max(sup.level, supportRank(input.supportBefore))] as SupportLevel;
  const verifiedBase: Partial<ObservationInput> = { ...base, supportBefore: support, supportEventSeq: sup.seq };

  // Nguồn chuẩn do server cấp: mã bài trong kho đã gắn vào phiên bản đề lúc tạo (bank_item_id), không suy từ nội dung trùng.
  // Đề tự gõ/ảnh (kể cả gõ trùng chữ câu trong kho) luôn là bằng chứng hỗ trợ, nhưng kết quả đúng/sai vẫn do MÁY CHỦ chấm.
  const id = /^bank-(.+)$/.exec(input.itemKey)?.[1];
  const item: Item | undefined = spec && spec.scope === "bank" && id && pv.bank_item_id === id ? spec.item : undefined;
  const skill = input.stepKey === "plan" ? 0 : input.stepKey === "calc" ? 1 : undefined;
  // Bằng chứng hỗ trợ: outcome/closes LUÔN lấy từ bản chấm bất biến của máy chủ trên đúng lần thử (graded_outcome); thiếu bản chấm thì unscorable.
  const serverOutcome: "correct" | "incorrect" | null = att.graded_step === input.stepKey && (att.graded_outcome === "correct" || att.graded_outcome === "incorrect") ? att.graded_outcome : null;
  const supportOnly = (extra: Partial<ObservationInput> = {}): Verified =>
    ({ verifiedBank: false, input: asSupport({ ...input, ...verifiedBase, source: src, itemKey: base.itemKey!, variantGroup: undefined, outcome: serverOutcome ?? "unscorable", closes: serverOutcome === "correct", ...extra } as ObservationInput) });
  if (!spec || skill === undefined || answer === undefined || answer === "") return supportOnly();
  const step = skill === 0 ? "plan" : "calc";
  const correct = gradeAnswer(spec.item, step, answer) === "correct";
  // R3-04: kết quả chấm gắn bất biến vào sự kiện attempt lúc tạo. Quan sát phải khớp đúng đáp án đó; sự kiện không có bản chấm thì không vào mẫu chuẩn.
  if (att.graded_hash === null || att.graded_step === null || att.graded_outcome === null) return supportOnly();
  if (!isGradeStep(att.graded_step) || att.graded_step !== step || att.graded_hash !== answerHash(`${ss.id}#${att.seq}`, step, answer) || att.graded_outcome !== (correct ? "correct" : "incorrect")) {
    throw errors.conflict("attempt_answer_mismatch", "Đáp án không khớp lần thử đã ghi");
  }
  // Không phải bài kho: chỉ hỗ trợ, nhưng outcome/closes lấy từ kết quả máy chủ chấm, không tin giá trị client khai.
  if (!item) return supportOnly({ outcome: correct ? "correct" : "incorrect", closes: correct });
  const { indicator, stepD } = trackFor(item, skill);
  // R4-03: các lần thử đã chấm trước lần này (cùng phiên, đề, bước) mà hồ sơ chưa có. Ghi theo seq của máy chủ, không theo thứ tự client gửi.
  const missing = all<{ seq: number; graded_outcome: string }>(db, `SELECT e.seq, e.graded_outcome FROM study_events e
    WHERE e.session_id = ? AND e.type = 'attempt' AND e.problem_version = ? AND e.graded_step = ? AND e.graded_outcome IS NOT NULL AND e.seq < ? AND e.generation = ? AND e.profile_eligible = 1 AND e.grant_id = ?
      AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts a JOIN evidence_in_scope_opportunities o ON o.id = a.opportunity_id JOIN evidence_in_scope_problem_versions lpv ON lpv.id = o.pv_id
        WHERE a.family_id = ? AND a.child_id = ? AND a.session_id = ? AND a.event_seq = e.seq AND o.step_key = ? AND lpv.problem_version_id NOT LIKE '%${SUPPORT_PV_MARK}%')
    ORDER BY e.seq`, ss.id, version, step, att.seq, gen, grant.id, p.familyId, childId ?? "", ss.id, input.stepKey);
  const prior: ObservationInput[] = missing.map((m) => {
    const s0 = supportFromEvents(before.filter((e) => e.seq < m.seq));
    const ok = m.graded_outcome === "correct";
    return { ...input, clientActionId: `srv:${ss.id}:${m.seq}:${step}`, eventSeq: m.seq, outcome: ok ? "correct" : "incorrect", closes: ok, supportBefore: SUPPORT_LEVELS[Math.max(s0.level, 0)] as SupportLevel, supportEventSeq: s0.seq,
      source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, problemExpiresAt: pv.expires_at, exclusionReason: undefined } as ObservationInput;
  });
  return {
    verifiedBank: true,
    grantId: grant.id,
    prior,
    input: { ...input, ...verifiedBase, source: "bank", itemKey: `bank-${item.id}`, variantGroup: undefined, indicator, trackId: `${indicator}.${stepD}`, stepD, outcome: correct ? "correct" : "incorrect", closes: correct, problemExpiresAt: pv.expires_at } as ObservationInput,
  };
}
