// B17d: dựng hồ sơ từ lịch sử đủ quyền, tính lại từ dữ liệu gốc mỗi lần (docs/19 mục 2). ĐỀ XUẤT, chờ duyệt chuyên môn.
// Không có điểm tổng. Không gán nhãn khi luật kết luận chưa được duyệt và bật.
import { randomUUID } from "node:crypto";
import { all, run, tx, type Db } from "../db/index.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertProfileConsent, DAY_MS, DEFAULT_TZ, evidenceEpoch, localDay, resolveScope, supportRank, sweepExpired, type SupportLevel } from "./service.ts";

export interface ProfileRule {
  version: string;
  /** Mặc định false: luật kết luận chưa được chuyên gia duyệt. Chỉ test/replay mới bật. */
  enabled: boolean;
  windowDays: number;
  maxSample: number;
  spacedDays: readonly [number, number, number];
  minIndependent: number;
  minDays: number;
}
export const PROFILE_RULE: ProfileRule = { version: "profile-v0-proposed", enabled: false, windowDays: 28, maxSample: 6, spacedDays: [1, 3, 7], minIndependent: 4, minDays: 3 };

export type TrackStatus = "insufficient_evidence" | "demonstrated_recently" | "practicing";
export type ReasonCode = "not_validated" | "sparse" | "assisted_only" | "mixed" | "dispute_pending" | "rule_met";
export type DropReason = "repeat_item" | "repeat_variant" | "over_cap";

export interface HistoryEntry {
  observation_id: string;
  local_day: string;
  indicator: string;
  first_try: string;
  after_help: string;
  support_level: SupportLevel;
  source: "valid_bank" | "supporting";
  counted: boolean;
  drop_reason?: DropReason;
  item_key?: string;
  /** M-09: con bấm dừng chủ động ở phiên này (sự kiện stopped, detail child). Không có cờ này mà bước dở thì là bỏ dở. */
  stopped_by_child?: boolean;
  source_attempt_ids?: string[];
}
export interface TrackProfile {
  track_id: string;
  status: TrackStatus;
  reason_code: ReasonCode;
  counts: { n: number; c: number; r: number; a: number };
  distinct_items: number;
  distinct_days: number;
  streak: number;
  due_day: string | null;
  open_disputes: number;
  history: HistoryEntry[];
  excluded: { observation_id: string; reason_code: string | null }[];
}
export interface LearningProfile {
  child_id: string;
  domain: "math";
  as_of: number;
  snapshot_version: number;
  rule: { version: string; enabled: boolean; approved: false };
  tracks: TrackProfile[];
  /** Tương thích OpenAPI LearningProfile.skills. */
  skills: { skill_code: string; evidence_level: "none" | "low"; support_level: SupportLevel }[];
  limitations: string[];
}

interface Row {
  id: string; initial_attempt_id: string | null; post_attempt_id: string | null; source: "valid_bank" | "supporting"; validity_status: "valid" | "review" | "excluded"; reason_code: string | null;
  indicator: string; track_id: string; item_key: string; variant_group: string; initial_outcome: string; post_outcome: string; support_level: SupportLevel;
  observed_at: number; local_day: string; is_current: number; seq: number; stopped_by_child?: number;
}

const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

/** Hàm thuần: cùng đầu vào, cùng kết quả. rows là mọi quan sát hiện hành của một track trong cửa sổ, kể cả review/excluded. */
export function computeTrack(trackId: string, rows: Row[], asOf: number, tz: string, rule: ProfileRule): TrackProfile {
  const sorted = [...rows].sort((x, y) => x.observed_at - y.observed_at || x.seq - y.seq);
  const excluded = sorted.filter((r) => r.validity_status === "excluded").map((r) => ({ observation_id: r.id, reason_code: r.reason_code }));
  const openDisputes = sorted.filter((r) => r.validity_status === "review").length;
  const entry = (r: Row, counted: boolean, drop?: DropReason): HistoryEntry => ({
    observation_id: r.id, local_day: r.local_day, indicator: r.indicator, first_try: r.initial_outcome, after_help: r.post_outcome, support_level: r.support_level,
    source: r.source, counted, ...(drop ? { drop_reason: drop } : {}), item_key: r.item_key, stopped_by_child: !!r.stopped_by_child,
    source_attempt_ids: [r.initial_attempt_id, r.post_attempt_id].filter((x): x is string => !!x),
  });
  const history: HistoryEntry[] = [];
  const candidates: Row[] = [];
  const seenItem = new Set<string>(), seenVariant = new Set<string>();
  for (const r of sorted) {
    if (r.validity_status !== "valid") continue;
    if (r.source === "supporting") { history.push(entry(r, false)); continue; }
    if (seenItem.has(r.item_key)) { history.push(entry(r, false, "repeat_item")); continue; }
    if (seenVariant.has(r.variant_group)) { history.push(entry(r, false, "repeat_variant")); continue; }
    seenItem.add(r.item_key); seenVariant.add(r.variant_group);
    candidates.push(r);
  }
  const kept = candidates.slice(-rule.maxSample);
  for (const r of candidates.slice(0, candidates.length - kept.length)) history.push(entry(r, false, "over_cap"));
  for (const r of kept) history.push(entry(r, true));
  history.sort((x, y) => (rowsById(sorted, x.observation_id) - rowsById(sorted, y.observation_id)));

  const independent = kept.filter((r) => r.initial_outcome === "correct" || r.initial_outcome === "incorrect");
  const n = independent.length;
  const c = independent.filter((r) => r.initial_outcome === "correct").length;
  const rr = independent.filter((r) => r.initial_outcome === "incorrect" && r.post_outcome === "correct" && (r.support_level === "orientation" || r.support_level === "concrete_hint")).length;
  const a = kept.filter((r) => r.initial_outcome === "unobserved" && r.post_outcome !== "unobserved").length;
  const days = new Set(independent.map((r) => r.local_day));

  let streak = 0;
  for (let i = independent.length - 1; i >= 0 && independent[i].initial_outcome === "correct"; i--) streak++;
  let due: string | null = null;
  if (n > 0) {
    const last = independent[independent.length - 1];
    due = last.initial_outcome === "correct" ? addDays(last.local_day, rule.spacedDays[Math.min(streak, 3) - 1]) : localDay(asOf, tz);
  }

  let status: TrackStatus = "insufficient_evidence";
  let reason: ReasonCode = n === 0 && a > 0 ? "assisted_only" : "not_validated";
  if (openDisputes > 0) reason = "dispute_pending";
  else if (rule.enabled) {
    if (n < rule.minIndependent || days.size < rule.minDays) reason = n === 0 && a > 0 ? "assisted_only" : "sparse";
    else {
      const last4 = independent.slice(-4).map((r) => r.initial_outcome === "correct");
      const ok = last4.filter(Boolean).length;
      if (ok >= 3 && last4[2] && last4[3]) { status = "demonstrated_recently"; reason = "rule_met"; }
      else if (4 - ok >= 3 && !last4[2] && !last4[3]) { status = "practicing"; reason = "rule_met"; }
      else reason = "mixed";
    }
  }
  return { track_id: trackId, status, reason_code: reason, counts: { n, c, r: rr, a }, distinct_items: new Set(kept.map((r) => r.item_key)).size, distinct_days: days.size, streak, due_day: due, open_disputes: openDisputes, history, excluded };
}
const rowsById = (rows: Row[], id: string): number => rows.findIndex((r) => r.id === id);

/**
 * Dựng hồ sơ cho một trẻ. Quyền: phụ huynh cùng nhà hoặc đúng phiên trẻ, và đồng ý learning_profile còn hiệu lực.
 * Dọn dữ liệu hết hạn, tính lại từ nguồn đủ quyền, lưu snapshot kèm nguồn (theo epoch + ngày).
 */
export function buildProfile(db: Db, p: Principal, childId: string | undefined, o: { asOf?: number; timezone?: string; rule?: ProfileRule; persist?: boolean } = {}): LearningProfile {
  const scope = resolveScope(db, p, childId);
  assertProfileConsent(db, p, scope);
  const asOf = o.asOf ?? now();
  const tz = o.timezone ?? DEFAULT_TZ;
  const rule = o.rule ?? PROFILE_RULE;
  return tx(db, () => {
    if (o.asOf === undefined) sweepExpired(db, asOf);
    const rows = all<Row>(db,
      `SELECT ob.id, ob.initial_attempt_id, ob.post_attempt_id, ob.source, ob.validity_status, ob.reason_code, ob.indicator, ob.track_id, ob.item_key, ob.variant_group, ob.initial_outcome, ob.post_outcome, ob.support_level, ob.observed_at, ob.local_day, ob.is_current, op.seq AS seq,
              EXISTS (SELECT 1 FROM evidence_in_scope_problem_versions pv JOIN study_events se ON se.session_id = pv.session_id WHERE pv.id = op.pv_id AND se.type = 'stopped' AND se.detail = 'child') AS stopped_by_child
       FROM evidence_in_scope ob JOIN evidence_in_scope_opportunities op ON op.id = ob.opportunity_id
       WHERE ob.family_id = ? AND ob.child_id = ? AND ob.is_current = 1 AND ob.observed_at > ? AND ob.observed_at <= ? AND ob.expires_at > ?
       ORDER BY ob.track_id, ob.observed_at, op.seq`, scope.familyId, scope.childId, asOf - rule.windowDays * DAY_MS, asOf, asOf);
    const byTrack = new Map<string, Row[]>();
    for (const r of rows) byTrack.set(r.track_id, [...(byTrack.get(r.track_id) ?? []), r]);
    const tracks = [...byTrack.entries()].sort(([x], [y]) => (x < y ? -1 : 1)).map(([id, rs]) => computeTrack(id, rs, asOf, tz, rule));
    const epoch = evidenceEpoch(db, scope.childId);

    if (o.persist !== false) {
      const asOfDay = Date.parse(`${localDay(asOf, tz)}T00:00:00Z`);
      for (const t of tracks) {
        const id = randomUUID();
        const ins = run(db, `INSERT OR IGNORE INTO lrn_snapshots (id, family_id, child_id, track_id, rule_version, evidence_epoch, as_of, window_start, n, c, r, a, distinct_items, distinct_days, status, reason_code, next_review_day, expires_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, id, scope.familyId, scope.childId, t.track_id, rule.version, epoch, asOfDay, asOf - rule.windowDays * DAY_MS,
          t.counts.n, t.counts.c, t.counts.r, t.counts.a, t.distinct_items, t.distinct_days, t.status, t.reason_code, t.due_day, asOf + 90 * DAY_MS);
        if (ins.changes === 1) {
          for (const h of t.history)
            run(db, "INSERT OR IGNORE INTO lrn_snapshot_sources (family_id, child_id, snapshot_id, observation_id, role) VALUES (?,?,?,?,?)", scope.familyId, scope.childId, id, h.observation_id, h.counted ? "counted" : "context");
        }
      }
    }

    const view = p.role === "child"
      ? tracks.map((t) => ({ ...t, history: t.history.map(({ item_key: _i, source_attempt_ids: _s, ...rest }) => rest) }))
      : tracks;
    return {
      child_id: scope.childId, domain: "math" as const, as_of: asOf, snapshot_version: epoch,
      rule: { version: rule.version, enabled: rule.enabled, approved: false as const },
      tracks: view,
      skills: view.map((t) => ({ skill_code: t.track_id, evidence_level: t.counts.n > 0 ? ("low" as const) : ("none" as const), support_level: t.history.reduce<SupportLevel>((m, h) => (supportRank(h.support_level) > supportRank(m) ? h.support_level : m), "none") })),
      limitations: [
        "Hồ sơ chỉ mô tả các bài đã quan sát trong ứng dụng, không phải đánh giá năng lực tổng thể.",
        ...(rule.enabled ? [] : ["Luật kết luận chưa được chuyên gia duyệt nên chưa gán nhãn năng lực."]),
        "Bài chụp/nhập chỉ là bằng chứng hỗ trợ, không tăng số lượt chuẩn.",
      ],
    };
  });
}
