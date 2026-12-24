// B17b: ghi bằng chứng học tập theo từng bước. ĐỀ XUẤT, chờ chuyên gia Toán/đo lường duyệt.
// Quyền do server suy ra từ Principal; không nhận familyId/childId/purpose từ client.
import { createHash, randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import { now } from "../clock.ts";
import { assertSessionLive, checkAccess } from "../auth/guard.ts";
import { assertChildInFamily } from "../auth/service.ts";
import type { Principal } from "../auth/principal.ts";
import { openGrant, type Grant } from "./generation.ts";

export const SUPPORT_LEVELS = ["none", "orientation", "concrete_hint", "worked_example", "explained_solution"] as const;
export type SupportLevel = (typeof SUPPORT_LEVELS)[number];
export const OUTCOMES = ["correct", "incorrect", "unscorable"] as const;
export type Outcome = (typeof OUTCOMES)[number];
export const EXCLUSION_REASONS = ["ocr_error", "unconfirmed_problem", "out_of_scope", "unverifiable_answer"] as const;
export type ExclusionReason = (typeof EXCLUSION_REASONS)[number];
export const supportRank = (s: SupportLevel): number => SUPPORT_LEVELS.indexOf(s);
export const DEFAULT_TZ = "Asia/Ho_Chi_Minh";
export const DAY_MS = 86_400_000;
/** Trần lưu 90 ngày (docs/18 mục 4). */
export const MAX_RETENTION_MS = 90 * DAY_MS;
/** Hạn mặc định của phiên bản đề nếu module đề không cấp (đề xuất 30 ngày). */
export const DEFAULT_PROBLEM_TTL_MS = 30 * DAY_MS;

export interface ObservationInput {
  clientActionId: string;
  sessionId: string;
  problemVersionId: string;
  source: "bank" | "photo" | "text";
  itemKey: string;
  variantGroup?: string;
  stepKey: string;
  indicator: string;
  trackId: string;
  stepD?: string;
  outcome: Outcome;
  supportBefore: SupportLevel;
  eventSeq?: number;
  supportEventSeq?: number;
  /** Lần thử cuối của cơ hội này. */
  closes?: boolean;
  exclusionReason?: ExclusionReason;
  timezone?: string;
  problemExpiresAt?: number;
}

export interface RecordResult {
  attemptId: string;
  opportunityId: string;
  observationId: string | null;
  replayed: boolean;
  /** true nếu quan sát này được tính vào mẫu chuẩn (N). */
  countsTowardStandard: boolean;
}

const ID_RE = /^[\w.:-]{1,80}$/;
function idField(v: unknown, name: string): string {
  if (typeof v !== "string" || !ID_RE.test(v)) throw errors.badRequest("invalid_field", `Giá trị không hợp lệ: ${name}`);
  return v;
}
function oneOf<T extends string>(v: unknown, list: readonly T[], name: string): T {
  if (typeof v !== "string" || !(list as readonly string[]).includes(v)) throw errors.badRequest("invalid_field", `Giá trị không hợp lệ: ${name}`);
  return v as T;
}
function optInt(v: unknown, name: string, min: number, max: number): number | undefined {
  if (v === undefined) return undefined;
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max) throw errors.badRequest("invalid_field", `Giá trị không hợp lệ: ${name}`);
  return v;
}

/** R10-02: định danh phiên bản đề chuẩn là `<khóa>:v<số nguyên dương không có số 0 đứng trước>`; `:v01` được chuẩn hóa thành `:v1` tại máy chủ để khớp mọi đường vô hiệu hóa. */
export function canonicalProblemVersionId(id: string): string {
  const m = /^(.+):v0*(\d+)$/.exec(id);
  return m ? `${m[1]}:v${m[2]}` : id;
}

/** Kiểm và chuẩn hóa dữ liệu thô (từ route). Bỏ qua mọi khóa lạ, kể cả familyId/childId/purpose. */
export function parseInput(b: Record<string, unknown>): ObservationInput {
  const tz = b.timezone === undefined ? undefined : String(b.timezone);
  if (tz !== undefined) {
    try { new Intl.DateTimeFormat("en-CA", { timeZone: tz }); } catch { throw errors.badRequest("invalid_field", "Giá trị không hợp lệ: timezone"); }
  }
  return {
    clientActionId: idField(b.clientActionId, "clientActionId"),
    sessionId: idField(b.sessionId, "sessionId"),
    problemVersionId: canonicalProblemVersionId(idField(b.problemVersionId, "problemVersionId")),
    source: oneOf(b.source, ["bank", "photo", "text"] as const, "source"),
    itemKey: idField(b.itemKey, "itemKey"),
    variantGroup: b.variantGroup === undefined ? undefined : idField(b.variantGroup, "variantGroup"),
    stepKey: idField(b.stepKey, "stepKey"),
    indicator: idField(b.indicator, "indicator"),
    trackId: idField(b.trackId, "trackId"),
    stepD: b.stepD === undefined ? undefined : idField(b.stepD, "stepD"),
    outcome: oneOf(b.outcome, OUTCOMES, "outcome"),
    supportBefore: oneOf(b.supportBefore, SUPPORT_LEVELS, "supportBefore"),
    eventSeq: optInt(b.eventSeq, "eventSeq", 1, 10_000),
    supportEventSeq: optInt(b.supportEventSeq, "supportEventSeq", 1, 10_000),
    closes: b.closes === undefined ? undefined : b.closes === true,
    exclusionReason: b.exclusionReason === undefined ? undefined : oneOf(b.exclusionReason, EXCLUSION_REASONS, "exclusionReason"),
    timezone: tz,
    // problemExpiresAt từ client không được tin: bỏ qua ở route; chỉ module tin cậy truyền trực tiếp vào service.
  };
}

export function localDay(ms: number, timezone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
}

export function bumpEpoch(db: Db, familyId: string, childId: string): number {
  run(db, "INSERT INTO lrn_state (family_id, child_id, evidence_epoch, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(child_id) DO UPDATE SET evidence_epoch = evidence_epoch + 1, updated_at = excluded.updated_at", familyId, childId, now());
  return evidenceEpoch(db, childId);
}
export const evidenceEpoch = (db: Db, childId: string): number => get<{ evidence_epoch: number }>(db, "SELECT evidence_epoch FROM lrn_state WHERE child_id = ?", childId)?.evidence_epoch ?? 0;

interface PvRow { id: string; source: string; item_key: string; variant_group: string; status: string; expires_at: number; grant_id: string | null }
interface OppRow { id: string; indicator: string; track_id: string; status: string }
interface AttRow { id: string; attempt_no: number; outcome: Outcome; support_before: SupportLevel; client_action_id: string; payload_hash: string; event_seq: number | null; session_id: string | null; event_at: number | null }

/**
 * R15-01: thứ tự TOÀN PHẦN, tất định, không phụ thuộc thứ tự gửi giữa các phiên: thời điểm sự kiện (study_events.created_at, do máy chủ gán lúc xảy ra),
 * rồi event_seq, rồi mã phiên, cuối cùng attempt_no (chỉ phân biệt các lần thử cũ không có sự kiện trong CÙNG phiên). Thiếu thời điểm/seq thì xếp sau.
 */
function compareAttempts(a: AttRow, b: AttRow): number {
  const nullLast = (x: number | null, y: number | null): number => (x === y ? 0 : x === null ? 1 : y === null ? -1 : x - y);
  const sid = (x: AttRow): string => x.session_id ?? "\uffff";
  // Hòa thời điểm và seq giữa hai phiên: ít hỗ trợ trước, rồi sai trước đúng (bảo thủ), rồi mới đến mã phiên; không dùng thứ tự gửi.
  const oc = (x: AttRow): number => (x.outcome === "incorrect" ? 0 : 1);
  return nullLast(a.event_at, b.event_at) || nullLast(a.event_seq, b.event_seq) || supportRank(a.support_before) - supportRank(b.support_before) || oc(a) - oc(b) || (sid(a) < sid(b) ? -1 : sid(a) > sid(b) ? 1 : 0) || a.attempt_no - b.attempt_no;
}
/**
 * R15-01: lần thử được tính vào quan sát = với MỖI phiên, các lần thử (theo thứ tự xảy ra) đến hết lần ĐÚNG đầu tiên của phiên đó; sau đó là lần ôn (R6-05).
 * Việc "đã đóng" vì thế do chính phiên quyết định, không do phiên nào gửi trước. Hai phiên cùng đề luôn gộp ra cùng kết quả bất kể thứ tự gửi.
 */
function eligibleAttempts(list: AttRow[]): AttRow[] {
  const closedBy = new Set<string>();
  const out: AttRow[] = [];
  for (const a of [...list].sort(compareAttempts)) {
    const k = a.session_id ?? "";
    if (closedBy.has(k)) continue;
    out.push(a);
    if (a.outcome === "correct") closedBy.add(k);
  }
  return out;
}
/** Cột chung để đọc lần thử kèm thời điểm sự kiện nguồn. */
const ATT_COLS = `a.id, a.attempt_no, a.outcome, a.support_before, a.client_action_id, a.payload_hash, a.event_seq, COALESCE(a.session_id, a.source_session_hint) AS session_id,
  (SELECT se.created_at FROM study_events se WHERE se.session_id = COALESCE(a.session_id, a.source_session_hint) AND se.seq = a.event_seq) AS event_at`;

/**
 * R14-01: kết quả của một tập lần thử suy theo THỨ TỰ XẢY RA (event_seq của sự kiện học), không theo thứ tự gửi (attempt_no):
 * hai phiên cùng đề gửi lệch nhau không đổi kết quả. Thiếu event_seq thì dùng attempt_no. Mức hỗ trợ của từng lần thử là của CHÍNH phiên nó.
 */
function deriveOutcome(list: AttRow[]) {
  const scorable = list.filter((a) => a.outcome !== "unscorable").sort(compareAttempts);
  if (scorable.length === 0) return null;
  const first = scorable[0];
  const hasInitial = first.support_before === "none";
  let postIdx = -1;
  for (let i = scorable.length - 1; i >= 0; i--) if (scorable[i].support_before !== "none" && (!hasInitial || i > 0)) { postIdx = i; break; }
  const post = postIdx >= 0 ? scorable[postIdx] : undefined;
  const upto = post ? postIdx : 0;
  const support = SUPPORT_LEVELS[scorable.slice(0, upto + 1).reduce((m, a) => Math.max(m, supportRank(a.support_before)), 0)];
  return { first, hasInitial, post, initialOutcome: hasInitial ? first.outcome : "unobserved", postOutcome: post ? post.outcome : "unobserved", support };
}
interface ObsRow {
  id: string; opportunity_id: string; revision: number; is_current: number; source: string; validity_status: string; reason_code: string | null;
  indicator: string; track_id: string; item_key: string; variant_group: string; initial_attempt_id: string | null; post_attempt_id: string | null;
  initial_outcome: string; post_outcome: string; support_level: SupportLevel; observed_at: number; local_day: string; timezone: string; expires_at: number;
}

export function hashInput(i: ObservationInput): string {
  const { problemExpiresAt: _ignored, ...rest } = i;
  return createHash("sha256").update(JSON.stringify(Object.keys(rest).sort().map((k) => [k, (rest as Record<string, unknown>)[k]]))).digest("hex");
}

/**
 * Ghi một lần thử và dựng/cập nhật quan sát của cơ hội. Chỉ phiên trẻ có đồng ý learning_profile còn hiệu lực.
 * Thiếu quyền: ném lỗi, KHÔNG có bản ghi nào. Gọi lặp cùng clientActionId và cùng nội dung: không thêm lượt.
 */
/**
 * `opts.payloadHash`: băm của payload bất biến do client gửi (R3-06). Không dùng giá trị suy từ trạng thái phiên (mức hỗ trợ, kết quả chấm) vì chúng đổi theo thời gian
 * và làm gửi lại cùng yêu cầu bị 409. Mặc định băm chính `input` (đường gọi tin cậy trong server).
 */
export function recordObservation(db: Db, principal: Principal, input: ObservationInput, opts: { payloadHash?: string; allowAfterClose?: boolean; grantId?: string } = {}): RecordResult {
  if (principal.role !== "child" || !principal.childId) throw errors.forbidden("forbidden_role", "Chỉ phiên trẻ ghi bằng chứng");
  const { familyId, childId } = { familyId: principal.familyId, childId: principal.childId };
  return tx(db, () => {
    checkAccess(db, principal, { purpose: "learning_profile" }, "before_write");
    const t = now();
    // R6-01: mỗi lần thử/quan sát ghi grant_id và thế hệ lúc tạo. Nếu bên gọi đã xác minh bằng chứng theo một grant thì grant đó phải còn là grant đang mở.
    const grant = openGrant(db, childId);
    if (!grant) throw errors.conflict("evidence_revoked", "Không có lần cấp quyền đang mở nên không ghi bằng chứng");
    if (opts.grantId !== undefined && opts.grantId !== grant.id) throw errors.conflict("evidence_revoked", "Bằng chứng thuộc lần cấp quyền đã đóng nên không được ghi lại");
    const hash = opts.payloadHash ?? hashInput(input);
    // scope-exempt: tra khóa idempotency trên MỌI grant để không ghi trùng; bằng chứng của grant khác không được trả lại.
    const prior = get<{ id: string; opportunity_id: string; payload_hash: string; grant_id: string | null }>(db, "SELECT id, opportunity_id, payload_hash, grant_id FROM lrn_attempts WHERE family_id = ? AND child_id = ? AND client_action_id = ?", familyId, childId, input.clientActionId);
    if (prior) {
      if (prior.payload_hash !== hash) throw errors.conflict("idempotency_conflict", "Cùng mã lệnh nhưng nội dung khác");
      if (prior.grant_id !== grant.id) throw errors.conflict("evidence_revoked", "Bằng chứng thuộc lần cấp quyền đã đóng nên không được ghi lại");
      const o = get<{ id: string; source: string; validity_status: string }>(db, "SELECT id, source, validity_status FROM evidence_in_scope WHERE family_id = ? AND child_id = ? AND opportunity_id = ? AND is_current = 1", familyId, childId, prior.opportunity_id);
      return { attemptId: prior.id, opportunityId: prior.opportunity_id, observationId: o?.id ?? null, replayed: true, countsTowardStandard: o?.source === "valid_bank" && o.validity_status === "valid" };
    }
    const tz = input.timezone ?? DEFAULT_TZ;

    // scope-exempt: phiên bản đề của grant khác (hoặc lịch sử) được "nghỉ hưu" (đổi khóa) để grant hiện hành tạo bản ghi riêng; không đọc nội dung của nó.
    let pv = get<PvRow>(db, "SELECT id, source, item_key, variant_group, status, expires_at, grant_id FROM lrn_problem_versions WHERE family_id = ? AND child_id = ? AND problem_version_id = ?", familyId, childId, input.problemVersionId);
    // R8-03: phiên bản đề của grant hiện hành nhưng còn cơ hội/quan sát/lần thử NGOÀI phạm vi (grant NULL/đã đóng, dữ liệu lệch) cũng bị "nghỉ hưu":
    // bản ghi ngoài phạm vi vẫn chiếm khóa duy nhất (cơ hội, quan sát hiện hành, attempt_no) nên không thể ghi chồng lên; bằng chứng mới nằm ở phiên bản đề mới.
    if (pv && (pv.grant_id !== grant.id || hasOutOfScopeRows(db, pv.id))) {
      run(db, "UPDATE lrn_problem_versions SET problem_version_id = problem_version_id || '#retired:' || id WHERE id = ?", pv.id);
      pv = undefined;
    }
    if (!pv) {
      const id = randomUUID();
      const expires = Math.min(input.problemExpiresAt ?? t + DEFAULT_PROBLEM_TTL_MS, t + MAX_RETENTION_MS);
      run(db, "INSERT INTO lrn_problem_versions (id, family_id, child_id, problem_version_id, session_id, source, item_key, variant_group, created_at, expires_at, grant_id) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
        id, familyId, childId, input.problemVersionId, input.sessionId, input.source, input.itemKey, input.variantGroup ?? input.itemKey, t, expires, grant.id);
      pv = { id, source: input.source, item_key: input.itemKey, variant_group: input.variantGroup ?? input.itemKey, status: "active", expires_at: expires, grant_id: grant.id };
    }
    if (pv.status !== "active") throw errors.conflict("stale_problem_version", "Đề đã đổi hoặc bị loại");
    if (pv.expires_at <= t) throw errors.conflict("problem_expired", "Đề đã hết hạn");
    if (pv.source !== input.source || pv.item_key !== input.itemKey) throw errors.conflict("problem_mismatch", "Nguồn hoặc mã bài không khớp phiên bản đề đã ghi");

    let opp = get<OppRow>(db, "SELECT id, indicator, track_id, status FROM evidence_in_scope_opportunities WHERE family_id = ? AND child_id = ? AND pv_id = ? AND step_key = ?", familyId, childId, pv.id, input.stepKey);
    if (!opp) {
      const id = randomUUID();
      run(db, "INSERT INTO lrn_opportunities (id, family_id, child_id, pv_id, step_key, indicator, track_id, step_d, presented_at, grant_id) VALUES (?,?,?,?,?,?,?,?,?,?)",
        id, familyId, childId, pv.id, input.stepKey, input.indicator, input.trackId, input.stepD ?? null, t, grant.id);
      opp = { id, indicator: input.indicator, track_id: input.trackId, status: "open" };
    }
    // R5-05: lần thử đã được máy chủ chấm nhưng đến sau khi cơ hội đã đóng bởi lần đúng đứng trước (gửi bù) được ghi như lần ôn: không đổi quan sát đã có, không gây 409.
    if (opp.status === "closed" && !(opts.allowAfterClose && get(db, "SELECT 1 AS x FROM evidence_in_scope WHERE opportunity_id = ? AND is_current = 1 AND validity_status = 'valid'", opp.id))) throw errors.conflict("opportunity_closed", "Cơ hội này đã đóng");

    const prev = all<AttRow>(db, `SELECT ${ATT_COLS} FROM evidence_in_scope_attempts a WHERE a.family_id = ? AND a.child_id = ? AND a.opportunity_id = ? ORDER BY a.attempt_no`, familyId, childId, opp.id);
    // Mức hỗ trợ không bao giờ giảm trong một cơ hội CỦA CHÍNH PHIÊN (R14-01: gợi ý của phiên khác không nâng mức của phiên này).
    const floor = prev.filter((a) => a.session_id === input.sessionId).reduce((m, a) => Math.max(m, supportRank(a.support_before)), 0);
    const support = SUPPORT_LEVELS[Math.max(floor, supportRank(input.supportBefore))];
    const attemptId = randomUUID();
    try {
      run(db, "INSERT INTO lrn_attempts (id, family_id, child_id, opportunity_id, attempt_no, client_action_id, payload_hash, event_seq, support_event_seq, outcome, support_before, scored_at, grant_id, generation, session_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        attemptId, familyId, childId, opp.id, prev.length + 1, input.clientActionId, hash, input.eventSeq ?? null, input.supportEventSeq ?? null, input.outcome, support, t, grant.id, grant.generation, input.sessionId);
    } catch (e) {
      if (e instanceof Error && /UNIQUE/i.test(e.message)) throw errors.conflict("duplicate_event", "Sự kiện bị trùng");
      throw e;
    }
    const attempts = all<AttRow>(db, `SELECT ${ATT_COLS} FROM lrn_attempts a /* scope-exempt */ WHERE a.id IN (${[...prev.map((a) => a.id), attemptId].map(() => "?").join(",")})`, ...prev.map((a) => a.id), attemptId);
    // R6-05: lần thử sau lần đúng đầu tiên CỦA CHÍNH PHIÊN đó là lần ôn (eligibleAttempts), không đổi initial/post. R15-01: quan sát luôn được suy lại từ tập lần thử
    // theo thứ tự xảy ra, nên lần gửi bù của phiên khác không bị bỏ qua chỉ vì phiên kia đã gửi trước.
    const reviewOnly = opp.status === "closed";
    const obsId = upsertObservation(db, familyId, childId, opp, pv, eligibleAttempts(attempts), t, tz, grant, reviewOnly ? undefined : input.exclusionReason);
    if (obsId) assertObservationConsistent(db, obsId);
    if (!reviewOnly && (input.closes || input.exclusionReason)) run(db, "UPDATE lrn_opportunities SET status = 'closed', closed_at = ? WHERE id = ?", t, opp.id);
    bumpEpoch(db, familyId, childId);
    const o = obsId ? get<{ source: string; validity_status: string }>(db, "SELECT source, validity_status FROM evidence_in_scope WHERE id = ?", obsId) : undefined;
    return { attemptId, opportunityId: opp.id, observationId: obsId, replayed: false, countsTowardStandard: o?.source === "valid_bank" && o.validity_status === "valid" };
  });
}

/** R10-01: kết quả lưu trên quan sát phải bằng đúng outcome của lần thử nguồn (hoặc 'unobserved' khi không có nguồn); sai thì giao dịch bị hủy. */
function assertObservationConsistent(db: Db, obsId: string): void {
  const r = get<{ io: string; po: string; ia: string | null; pa: string | null; ioa: string | null; poa: string | null }>(db,
    `SELECT ob.initial_outcome AS io, ob.post_outcome AS po, ob.initial_attempt_id AS ia, ob.post_attempt_id AS pa,
            (SELECT outcome FROM lrn_attempts /* scope-exempt */ WHERE id = ob.initial_attempt_id) AS ioa, (SELECT outcome FROM lrn_attempts /* scope-exempt */ WHERE id = ob.post_attempt_id) AS poa
     FROM lrn_observations ob /* scope-exempt */ WHERE ob.id = ?`, obsId);
  if (!r || r.io !== (r.ia ? r.ioa : "unobserved") || r.po !== (r.pa ? r.poa : "unobserved")) throw errors.conflict("observation_inconsistent", "Kết quả quan sát không khớp lần thử nguồn");
}

/** scope-exempt: có dòng con của phiên bản đề nằm ngoài phạm vi bằng chứng hiện hành (so với các view evidence_in_scope*) hay không. */
function hasOutOfScopeRows(db: Db, pvId: string): boolean {
  return get(db, `SELECT 1 AS x FROM lrn_opportunities o /* scope-exempt */ WHERE o.pv_id = ? AND (
      NOT EXISTS (SELECT 1 FROM evidence_in_scope_opportunities v WHERE v.id = o.id)
      OR EXISTS (SELECT 1 FROM lrn_observations ob /* scope-exempt */ WHERE ob.opportunity_id = o.id AND NOT EXISTS (SELECT 1 FROM evidence_in_scope v WHERE v.id = ob.id))
      OR EXISTS (SELECT 1 FROM lrn_attempts a /* scope-exempt */ WHERE a.opportunity_id = o.id AND NOT EXISTS (SELECT 1 FROM evidence_in_scope_attempts v WHERE v.id = a.id))) LIMIT 1`, pvId) !== undefined;
}

/** Suy quan sát từ các lần thử: initial = lần chấm được đầu tiên NẾU chưa có hỗ trợ; post = lần chấm được cuối sau hỗ trợ. */
function upsertObservation(db: Db, familyId: string, childId: string, opp: OppRow, pv: PvRow, attempts: AttRow[], t: number, tz: string, grant: Grant, exclusion?: ExclusionReason): string | null {
  const d = deriveOutcome(attempts);
  if (!d) return null;
  const { first, hasInitial, post, initialOutcome, postOutcome, support } = d;
  const source = pv.source === "bank" ? "valid_bank" : "supporting";
  const expires = Math.min(t + MAX_RETENTION_MS, pv.expires_at);
  const cur = get<ObsRow>(db, "SELECT * FROM evidence_in_scope WHERE family_id = ? AND child_id = ? AND opportunity_id = ? AND is_current = 1", familyId, childId, opp.id);
  if (cur) {
    if (cur.validity_status !== "valid") return cur.id; // đang tranh chấp hoặc bị loại: không ghi đè
    run(db, "UPDATE lrn_observations SET initial_attempt_id = ?, post_attempt_id = ?, initial_outcome = ?, post_outcome = ?, support_level = ?, validity_status = ?, reason_code = ?, expires_at = ? WHERE id = ?",
      hasInitial ? first.id : null, post?.id ?? null, initialOutcome, postOutcome, support, exclusion ? "excluded" : "valid", exclusion ?? null, expires, cur.id);
    return cur.id;
  }
  const id = randomUUID();
  run(db, `INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, source, validity_status, reason_code, indicator, track_id, item_key, variant_group,
    initial_attempt_id, post_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation) VALUES (?,?,?,?,1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    id, familyId, childId, opp.id, source, exclusion ? "excluded" : "valid", exclusion ?? null, opp.indicator, opp.track_id, pv.item_key, pv.variant_group,
    hasInitial ? first.id : null, post?.id ?? null, initialOutcome, postOutcome, support, t, localDay(t, tz), tz, expires, grant.id, grant.generation);
  return id;
}

/** Phạm vi đọc: phụ huynh cùng nhà (childId bắt buộc) hoặc phiên trẻ đúng trẻ. Sai phạm vi: 404. */
export function resolveScope(db: Db, p: Principal, childId?: string): { familyId: string; childId: string } {
  if (p.role === "child") {
    if (!p.childId || (childId !== undefined && childId !== p.childId)) throw errors.notFound("Không tìm thấy hồ sơ trẻ");
    return { familyId: p.familyId, childId: p.childId };
  }
  if (!childId) throw errors.badRequest("invalid_field", "Thiếu childId");
  assertChildInFamily(db, p.familyId, childId);
  return { familyId: p.familyId, childId };
}

/** Đọc cần đồng ý learning_profile còn hiệu lực (đọc lại DB). Bị thu hồi: 403 consent_revoked, không trả dữ liệu cũ. */
export function assertProfileConsent(db: Db, p: Principal, scope: { familyId: string; childId: string }): void {
  if (p.role === "child") {
    try { checkAccess(db, p, { purpose: "learning_profile" }, "before_return"); } catch (e) {
      if (e instanceof Error && (e as { code?: string }).code === "purpose_denied") throw errors.forbidden("consent_revoked", "Đồng ý hồ sơ đã bị thu hồi");
      throw e;
    }
    return;
  }
  const c = get<{ granted: number }>(db, "SELECT granted FROM consents WHERE child_id = ? AND purpose = 'learning_profile'", scope.childId);
  if (c?.granted !== 1) throw errors.forbidden("consent_revoked", "Đồng ý hồ sơ đã bị thu hồi");
}

// scope-exempt (ghi): supersede chỉ nhân bản bản ghi do bên gọi đã lấy từ phạm vi.
function supersede(db: Db, cur: ObsRow, validity: "valid" | "review" | "excluded", reason: string): string {
  run(db, "UPDATE lrn_observations SET is_current = 0 WHERE id = ?", cur.id);
  const id = randomUUID();
  run(db, `INSERT INTO lrn_observations (id, family_id, child_id, opportunity_id, revision, supersedes_id, is_current, source, validity_status, reason_code, indicator, track_id, item_key, variant_group,
    initial_attempt_id, post_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation)
    SELECT ?, family_id, child_id, opportunity_id, revision + 1, id, 1, source, ?, ?, indicator, track_id, item_key, variant_group,
    initial_attempt_id, post_attempt_id, initial_outcome, post_outcome, support_level, observed_at, local_day, timezone, expires_at, grant_id, generation FROM lrn_observations /* scope-exempt */ WHERE id = ?`,
    id, validity, reason, cur.id);
  return id;
}

/** Báo sai: quan sát hiện hành chuyển sang 'review' ngay (không còn được đếm), tăng epoch để tính lại. Phụ huynh cùng nhà hoặc trẻ sở hữu. */
export function disputeObservation(db: Db, p: Principal, observationId: string, o: { reasonCode: string; clientActionId: string }): { observationId: string; disputeId: string; status: "received"; replayed: boolean } {
  const reason = idField(o.reasonCode, "reason_code");
  const action = idField(o.clientActionId, "client_action_id");
  return tx(db, () => {
    assertSessionLive(db, p); // N-02
    const scope = resolveScopeForObservation(db, p, observationId);
    const existing = get<{ id: string; observation_id: string }>(db, "SELECT id, observation_id FROM evidence_in_scope_disputes WHERE family_id = ? AND child_id = ? AND action_request_id = ?", scope.familyId, scope.childId, action);
    if (existing) return { observationId, disputeId: existing.id, status: "received" as const, replayed: true };
    const cur = get<ObsRow>(db, "SELECT * FROM evidence_in_scope WHERE id = ? AND family_id = ? AND child_id = ?", observationId, scope.familyId, scope.childId)!;
    if (!cur.is_current) throw errors.conflict("observation_superseded", "Quan sát đã có bản mới hơn");
    const disputeId = randomUUID();
    const newId = supersede(db, cur, "review", "disputed");
    run(db, "INSERT INTO lrn_disputes (id, family_id, child_id, observation_id, action_request_id, reason_code, opened_at) VALUES (?,?,?,?,?,?,?)", disputeId, scope.familyId, scope.childId, newId, action, reason, now());
    bumpEpoch(db, scope.familyId, scope.childId);
    return { observationId: newId, disputeId, status: "received" as const, replayed: false };
  });
}

function resolveScopeForObservation(db: Db, p: Principal, observationId: string): { familyId: string; childId: string } {
  const row = get<{ family_id: string; child_id: string }>(db, "SELECT family_id, child_id FROM evidence_in_scope WHERE id = ? AND family_id = ?", observationId, p.familyId);
  if (!row || (p.role === "child" && row.child_id !== p.childId)) throw errors.notFound("Không tìm thấy quan sát");
  assertChildInFamily(db, row.family_id, row.child_id); // N-03: trẻ đang/đã xóa coi như không tồn tại
  return { familyId: row.family_id, childId: row.child_id };
}

/** Phụ huynh xử lý tranh chấp: giữ lại (reinstate) hoặc loại (exclude). Luôn tạo revision mới, không sửa lịch sử. */
export function resolveDispute(db: Db, p: Principal, disputeId: string, decision: "reinstate" | "exclude"): { status: string } {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh xử lý tranh chấp");
  return tx(db, () => {
    const d = get<{ id: string; family_id: string; child_id: string; observation_id: string; status: string }>(db, "SELECT id, family_id, child_id, observation_id, status FROM evidence_in_scope_disputes WHERE id = ? AND family_id = ?", disputeId, p.familyId);
    if (!d) throw errors.notFound("Không tìm thấy tranh chấp");
    assertChildInFamily(db, d.family_id, d.child_id); // N-03
    assertSessionLive(db, p); // N-02
    if (d.status !== "review_pending") throw errors.conflict("dispute_resolved", "Tranh chấp đã xử lý");
    const cur = get<ObsRow>(db, "SELECT * FROM evidence_in_scope WHERE id = ?", d.observation_id);
    if (!cur) throw errors.conflict("evidence_out_of_scope", "Bằng chứng của tranh chấp không còn thuộc lần cấp quyền hiện hành");
    if (cur.is_current) supersede(db, cur, decision === "reinstate" ? "valid" : "excluded", decision === "reinstate" ? "dispute_rejected" : "dispute_upheld");
    const status = decision === "reinstate" ? "reinstated" : "excluded";
    run(db, "UPDATE lrn_disputes SET status = ?, resolved_at = ? WHERE id = ?", status, now(), d.id);
    bumpEpoch(db, d.family_id, d.child_id);
    return { status };
  });
}

/** Module đề/media gọi khi phát hiện đề lỗi hoặc đổi phiên bản: loại mọi quan sát của đề, chặn lượt thử mới, tính lại hồ sơ. */
export function excludeProblemVersion(db: Db, o: { familyId: string; childId: string; problemVersionId: string; reason: string; status?: "excluded" | "superseded" }): { excluded: number } {
  const reason = idField(o.reason, "reason");
  return tx(db, () => {
    // scope-exempt: loại bỏ chỉ thu hẹp (an toàn), áp dụng cả bản ghi ngoài phạm vi.
    // R10-02: định danh chuẩn hóa; loại cả bản ghi gốc, bản hỗ trợ (`#support:`) và bản "nghỉ hưu" (`#retired:`) của CÙNG phiên bản đề, trong một giao dịch.
    const base = canonicalProblemVersionId(o.problemVersionId);
    // R11-01: dữ liệu lịch sử có thể còn dạng `:v01`. Lấy ứng viên theo khóa đề rồi so khớp bằng định danh đã chuẩn hóa (bỏ hậu tố #support:/#retired:).
    const key = /^(.+):v\d+$/.exec(base)?.[1] ?? base;
    const keyLike = `${key.replace(/[\\%_]/g, (c) => `\\${c}`)}:v%`;
    const stripped = (id: string) => canonicalProblemVersionId(id.replace(/#(support|retired):.*$/s, ""));
    const pvs = all<{ id: string; problem_version_id: string }>(db, "SELECT id, problem_version_id FROM lrn_problem_versions /* scope-exempt */ WHERE family_id = ? AND child_id = ? AND (problem_version_id = ? OR problem_version_id LIKE ? ESCAPE '\\')", o.familyId, o.childId, base, keyLike)
      .filter((r) => stripped(r.problem_version_id) === base);
    if (pvs.length === 0) return { excluded: 0 };
    const cur: ObsRow[] = [];
    for (const pv of pvs) {
      run(db, "UPDATE lrn_problem_versions SET status = ?, reason_code = ? WHERE id = ?", o.status ?? "excluded", reason, pv.id);
      run(db, "UPDATE lrn_opportunities SET status = 'closed', closed_at = COALESCE(closed_at, ?) WHERE pv_id = ?", now(), pv.id);
      // scope-exempt: như trên.
      cur.push(...all<ObsRow>(db, "SELECT ob.* FROM lrn_observations ob JOIN lrn_opportunities op ON op.id = ob.opportunity_id WHERE op.pv_id = ? AND ob.is_current = 1 AND ob.validity_status != 'excluded'", pv.id));
    }
    for (const c of cur) supersede(db, c, "excluded", reason);
    bumpEpoch(db, o.familyId, o.childId);
    return { excluded: cur.length };
  });
}

/** Dọn dữ liệu hết hạn. Gọi định kỳ hoặc trước khi dựng hồ sơ; tăng epoch cho trẻ bị ảnh hưởng. */
export function sweepExpired(db: Db, at: number = now()): { deleted: number } {
  return tx(db, () => {
    const kids = new Map<string, string>();
    // scope-exempt: dọn hết hạn là bảo trì, không phải đường đọc.
    for (const r of all<{ family_id: string; child_id: string }>(db, "SELECT DISTINCT family_id, child_id FROM lrn_observations WHERE expires_at <= ? UNION SELECT DISTINCT family_id, child_id FROM lrn_problem_versions WHERE expires_at <= ?", at, at)) kids.set(r.child_id, r.family_id);
    let deleted = 0;
    deleted += run(db, "DELETE FROM lrn_snapshots WHERE expires_at <= ?", at).changes;
    deleted += run(db, "DELETE FROM lrn_observations WHERE expires_at <= ?", at).changes;
    deleted += run(db, "DELETE FROM lrn_problem_versions WHERE expires_at <= ?", at).changes;
    for (const [c, f] of kids) bumpEpoch(db, f, c);
    return { deleted };
  });
}

export interface Trace {
  observation: ObsRow;
  chain: { id: string; revision: number; validity_status: string; reason_code: string | null }[];
  step: { step_key: string; indicator: string; track_id: string; step_d: string | null };
  problemVersion: { problem_version_id: string; session_id: string; source: string; status: string };
  attempts: { id: string; attempt_no: number; outcome: string; support_before: string; event_seq: number | null; support_event_seq: number | null; role: "initial" | "post" | "other" }[];
}

/** Truy từ quan sát về cơ hội, bước, phiên bản đề và các lần thử (dùng cho phụ huynh/kiểm toán; không đưa cho trẻ). */
export function traceObservation(db: Db, p: Principal, observationId: string): Trace {
  if (p.role !== "parent") throw errors.forbidden("forbidden_role", "Chỉ phụ huynh xem nguồn chi tiết");
  const scope = resolveScopeForObservation(db, p, observationId);
  assertProfileConsent(db, p, scope);
  const ob = get<ObsRow>(db, "SELECT * FROM evidence_in_scope WHERE id = ?", observationId)!;
  const step = get<{ step_key: string; indicator: string; track_id: string; step_d: string | null; pv_id: string }>(db, "SELECT step_key, indicator, track_id, step_d, pv_id FROM evidence_in_scope_opportunities WHERE id = ?", ob.opportunity_id)!;
  const pv = get<Trace["problemVersion"]>(db, "SELECT problem_version_id, session_id, source, status FROM evidence_in_scope_problem_versions WHERE id = ?", step.pv_id)!;
  const attempts = all<Omit<Trace["attempts"][number], "role"> & { id: string }>(db, "SELECT id, attempt_no, outcome, support_before, event_seq, support_event_seq FROM evidence_in_scope_attempts WHERE opportunity_id = ? ORDER BY attempt_no", ob.opportunity_id)
    .map((a) => ({ ...a, role: a.id === ob.initial_attempt_id ? "initial" as const : a.id === ob.post_attempt_id ? "post" as const : "other" as const }));
  const chain = all<Trace["chain"][number]>(db, "SELECT id, revision, validity_status, reason_code FROM evidence_in_scope WHERE opportunity_id = ? ORDER BY revision", ob.opportunity_id);
  return { observation: ob, chain, step: { step_key: step.step_key, indicator: step.indicator, track_id: step.track_id, step_d: step.step_d }, problemVersion: pv, attempts };
}

/**
 * Phép chiếu cho X3 "Dấu chân" của một phiên. R13-02: kết quả suy từ CHÍNH các lần thử của phiên này (cùng quy tắc upsertObservation),
 * không dùng quan sát gộp chung theo cơ hội: hai phiên cùng đề có thể một sai một đúng. Nguồn/hiệu lực lấy từ quan sát hiện hành còn valid.
 */
export function projectFootprint(db: Db, p: Principal, sessionId: string, childId?: string) {
  const scope = resolveScope(db, p, childId);
  assertProfileConsent(db, p, scope);
  const rows = all<ObsRow & { step_key: string }>(db,
    `SELECT ob.*, op.step_key FROM evidence_in_scope ob
     JOIN evidence_in_scope_opportunities op ON op.id = ob.opportunity_id
     WHERE ob.family_id = ? AND ob.child_id = ? AND ob.opportunity_id IN (SELECT a.opportunity_id FROM evidence_in_scope_attempts a WHERE a.family_id = ob.family_id AND a.child_id = ob.child_id AND COALESCE(a.session_id, a.source_session_hint) = ?) AND ob.is_current = 1 AND ob.validity_status = 'valid' AND ob.expires_at > ?
     ORDER BY ob.seq`, scope.familyId, scope.childId, sessionId, now());
  const out = [];
  for (const r of rows) {
    const mine = all<AttRow>(db, `SELECT ${ATT_COLS} FROM evidence_in_scope_attempts a
      WHERE a.family_id = ? AND a.child_id = ? AND a.opportunity_id = ? AND COALESCE(a.session_id, a.source_session_hint) = ? ORDER BY a.attempt_no`, scope.familyId, scope.childId, r.opportunity_id, sessionId);
    const d = deriveOutcome(mine);
    if (!d) continue;
    const { first, hasInitial, post } = d;
    out.push({
      observation_id: r.id, step_key: r.step_key, indicator: r.indicator, track_id: r.track_id,
      first_try: d.initialOutcome, after_help: d.postOutcome, support_level: d.support,
      counts_toward_standard: r.source === "valid_bank",
      ...(p.role === "parent" ? { initial_attempt_id: hasInitial ? first.id : null, post_attempt_id: post?.id ?? null } : {}),
    });
  }
  return out;
}
