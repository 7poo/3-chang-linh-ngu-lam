"use client";
// Lịch sử của màn Tiến bộ (docs/25, TB02–TB08; docs/27): dữ liệu gốc, gom vào các nhóm gập. Mở bằng "Xem lịch sử".
// Chỉ sự kiện đã quan sát; số do mã tính; câu nhận xét là câu mẫu (lib/journey.ts). Mọi nhận xét có nút "Xem nguồn".
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Footprint, type ProfileCtx } from "@/components/ProfileView";
import { InfoSheet } from "@/components/visual/InfoSheet";
import p from "@/components/visual/progress.module.css";
import { dateShort, OP_NAME, OP_SYMBOL } from "@/components/visual/progressLogic";
import { OPERATIONS, opOf } from "@/lib/activity-series";
import type { ApiProfile } from "@/lib/api";
import { CANNOT_SEE } from "@/lib/insights";
import { actionLabel } from "@/lib/tasks";
import { trackLabel, uniqueHistory } from "@/lib/lesson";
import { today, useStore } from "@/lib/store";
import {
  hintEffect, livingStats, notables, outcomeTally, retryTimeline, unitCounts,
  type JourneyEntry, type LivingRef, type Outcome,
} from "@/lib/journey";
import s from "./journey.module.css";
import d from "./JourneyDetail.module.css";

export const OUTCOME_TEXT: Record<Outcome, string> = { independent: "Tự làm", supported: "Có hỗ trợ", not_yet: "Chưa đúng", unknown: "Chưa rõ" };
const ATTEMPT_TEXT: Record<Outcome, string> = { independent: "đúng, tự làm", supported: "đúng, có hỗ trợ", not_yet: "chưa đúng", unknown: "chưa rõ" };
export const NO_INFO = "Chưa đủ thông tin";

export type Source = { title: string; obsIds: string[]; taskRefs: LivingRef[] };

/** Tờ nguồn: mở đúng các sự kiện đã sinh ra nhận xét. Lượt học có nút Báo sai như ở Lịch sử. */
export function SourceSheet({ source, entries, onClose, onDispute }: { source: Source | null; entries: JourneyEntry[]; onClose: () => void; onDispute: (id: string) => void }) {
  const byId = new Map(entries.map((e) => [e.observation_id, e]));
  const rows = (source?.obsIds ?? []).map((id) => byId.get(id)).filter((e): e is JourneyEntry => !!e);
  return (
    <InfoSheet title={source?.title ?? "Nguồn"} open={!!source} onClose={onClose}>
      {source && (
        <ul className={s.sheetList}>
          {rows.map((h) => <li key={h.observation_id} data-obs={h.observation_id}><Footprint h={h} role="parent" onDispute={onDispute} /></li>)}
          {source.taskRefs.map((r, i) => (
            <li key={`${r.taskId}-${r.type}-${i}`}>
              <b data-user-text="">{r.title}</b>
              <div className={s.sub}>{actionLabel[r.type] ?? r.type} · {dateShort(new Date(r.at).toLocaleDateString("en-CA"))}</div>
            </li>
          ))}
          {rows.length === 0 && source.taskRefs.length === 0 && <li>{NO_INFO}</li>}
        </ul>
      )}
    </InfoSheet>
  );
}

const ACT_MARK: Record<LivingRef["type"], string> = { assign: "□", child_report_done: "✓", confirm: "★", ask_help: "?" };
const ACT_TEXT: Record<LivingRef["type"], string> = { assign: "Ba mẹ giao việc", child_report_done: "Con báo xong", confirm: "Ba mẹ xác nhận", ask_help: "Con xin giúp" };
const dayOfIso = (iso: string) => new Date(iso).toLocaleDateString("en-CA");
const timeOfIso = (iso: string) => new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

/** Dòng thời gian sinh hoạt theo ngày: chỉ liệt kê sự kiện việc đã xảy ra, kèm giờ và nguồn. Không suy "tự giác" hay "cần nhắc". */
function LivingTimeline({ refs, onSource }: { refs: LivingRef[]; onSource: (s: Source) => void }) {
  const by = new Map<string, LivingRef[]>();
  for (const r of refs) { const k = dayOfIso(r.at); by.set(k, [...(by.get(k) ?? []), r]); }
  const [expanded, setExpanded] = useState<string[]>([]);
  const days = [...by.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  return (
    <ol className={d.days} aria-label="Sinh hoạt theo ngày">
      {days.map(([day, list], index) => (
        <li key={day} className={d.day} data-day={day}>
          <div className={d.dayHead}>
            <h4>{dateShort(day)}</h4>
            <button type="button" className={s.src} onClick={() => onSource({ title: `Nguồn ngày ${dateShort(day)}`, obsIds: [], taskRefs: list })}>Xem nguồn</button>
          </div>
          <ul className={d.acts}>
            {list.slice(0, expanded.includes(day) ? list.length : index === 0 ? 3 : 1).map((r, i) => (
              <li key={`${r.taskId}-${r.type}-${i}`} className={d.act}>
                <span className={`${d.mark} ${d[`mark_${r.type}`]}`} aria-hidden="true">{ACT_MARK[r.type]}</span>
                <span className={d.actLine}>
                  <span className={d.actType}>{ACT_TEXT[r.type] ?? actionLabel[r.type] ?? r.type}</span>
                  <span className={d.actTime}>{timeOfIso(r.at)}</span>
                </span>
                <span className={d.actTitle} data-user-text="">{r.title}</span>
              </li>
            ))}
          </ul>
          {list.length > (index ? 1 : 3) &&
            <button type="button" className={s.src} aria-expanded={expanded.includes(day)} onClick={() => setExpanded(expanded.includes(day) ? expanded.filter((x) => x !== day) : [...expanded, day])}>{expanded.includes(day) ? "Thu gọn" : `Xem thêm ${list.length - (index ? 1 : 3)} hoạt động`}</button>}
        </li>
      ))}
    </ol>
  );
}

function Fold({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <details className={s.fold} data-fold={id}>
      <summary><h3>{title}</h3></summary>
      <div className={s.foldBody}>{children}</div>
    </details>
  );
}

const GROUPS = [...OPERATIONS, null].map((op) => ({ key: op ?? "other", op, head: op ? `${OP_SYMBOL[op]} ${OP_NAME[op]}` : "Khác" }));

export function JourneyPanel({ part, profile, ctx, entries, allEntries, refs, loading = false, livingFail = false, livingLimit = null, range = 7, onSource, onTalk }: {
  part: "toan" | "ki_nang"; profile: ApiProfile; ctx: ProfileCtx; entries: JourneyEntry[]; allEntries: JourneyEntry[]; refs: LivingRef[]; loading?: boolean; livingFail?: boolean;
  livingLimit?: string | null; range?: 7 | 28; onSource: (s: Source) => void; onTalk: () => void;
}) {
  const { api, activeChildId, mode } = useStore();
  const [sessions, setSessions] = useState<number | null | "loading">("loading");
  useEffect(() => {
    let alive = true;
    if (mode === "demo" || !activeChildId) { setSessions(null); return; }
    setSessions("loading");
    api.summary(activeChildId, today()).then((d) => { if (alive) setSessions(typeof d.practice?.sessions === "number" ? d.practice.sessions : null); }, () => { if (alive) setSessions(null); });
    return () => { alive = false; };
  }, [api, activeChildId, mode]);

  const math = part === "toan";
  const notes = notables(math ? entries : [], math || livingFail ? [] : refs);
  const u = unitCounts(entries);
  const h = hintEffect(entries);
  const tally = outcomeTally(entries);
  const tl = retryTimeline(allEntries);
  const living = livingStats(refs);
  const tracks = [...new Set(entries.map((e) => e.track_id))].sort();
  const flat = uniqueHistory(profile.tracks);
  const groups = GROUPS.map((o) => ({ o, items: flat.filter((x) => opOf(x.track_id) === o.op) })).filter((g) => g.items.length > 0);
  return (
    <div className={s.panel} id="lich-su-hanh-trinh">
      {notes.length > 0 && (
        <Fold id="notes" title="Điều Lạc thấy">
          {notes.map((n) => (
            <div key={n.id} className={s.noteRow}>
              <p>{n.text}</p>
              <button type="button" className={s.src} onClick={() => onSource({ title: "Nguồn của nhận xét", obsIds: n.obsIds, taskRefs: n.taskRefs })}>Xem nguồn</button>
            </div>
          ))}
        </Fold>
      )}

      {math && groups.length > 0 && (
        <div className={s.group} id="lich-su-chi-tiet">
          <h3>Từng bài</h3>
          {groups.map((g) => (
            <details key={g.o.key} className={p.grp}>
              <summary><span>{g.o.head}</span><span className={p.sub}>{g.items.length} lần làm</span></summary>
              <div className={p.grpBody}>{g.items.map((x) => <Footprint key={x.observation_id} h={x} role="parent" onDispute={ctx.onDispute} />)}</div>
            </details>
          ))}
          <p className={s.sub}>Danh sách theo 28 ngày, không đổi theo nút 7/28 ngày.</p>
        </div>
      )}

      {math && <>
      <Fold id="counts" title="Số lần và số bài">
        <dl className={s.cnt}>
          <dt>Lượt hỏi bài hôm nay</dt><dd>{sessions === "loading" ? "…" : sessions === null ? NO_INFO : sessions}</dd>
          <dt>Lần làm</dt><dd>{u.steps}</dd>
          <dt>Bài khác nhau</dt><dd>{u.items ?? NO_INFO}</dd>
          {u.repeatSteps ? <><dt>Lần làm lại</dt><dd>{u.repeatSteps}</dd></> : null}
        </dl>
        <p className={s.sub}>Chọn phép tính và tính được đếm riêng. Làm lại không thêm bài mới. Số liệu theo {range} ngày đang chọn; bài làm lại và lịch sử cũ theo 28 ngày.</p>
      </Fold>

      <Fold id="results" title="Kết quả theo dạng">
        <dl className={s.cnt}>
          {(["independent", "supported", "not_yet", "unknown"] as Outcome[]).filter((k) => k !== "unknown" || tally.unknown > 0).map((k) => <Fragment key={k}><dt>{OUTCOME_TEXT[k]}</dt><dd>{tally[k]}</dd></Fragment>)}
        </dl>
        {tracks.map((trackId) => {
          const list = entries.filter((e) => e.track_id === trackId);
          const t = outcomeTally(list);
          return (
            <div key={trackId} className={s.noteRow} data-track={trackId}>
              <p>{trackLabel(trackId)}: tự làm {t.independent}, có hỗ trợ {t.supported}, chưa đúng {t.not_yet}{t.unknown ? `, chưa rõ ${t.unknown}` : ""}</p>
              <button type="button" className={s.src} onClick={() => onSource({ title: `Nguồn: ${trackLabel(trackId)}`, obsIds: list.map((e) => e.observation_id), taskRefs: [] })}>Xem nguồn</button>
            </div>
          );
        })}
      </Fold>

      <Fold id="help" title="Trước và sau hỗ trợ">
        {h.beforeNotYet + h.hintFirst === 0 ? <p>{NO_INFO}</p> : (
          <dl className={s.cnt}>
            <dt>Lần đầu chưa đúng</dt><dd>{h.beforeNotYet}</dd>
            <dt>Sau hỗ trợ, đúng</dt><dd>{h.afterCorrect}</dd>
            <dt>Sau hỗ trợ, chưa đúng</dt><dd>{h.afterNotYet}</dd>
            <dt>Chưa lưu kết quả sau hỗ trợ</dt><dd>{h.notRetried}</dd>
            <dt>Lần đầu chưa đúng, chưa lưu hỗ trợ</dt><dd>{h.noSupport}</dd>
            <dt>Có hỗ trợ, chưa lưu lần đầu</dt><dd>{h.hintFirst}</dd>
          </dl>
        )}
        <p className={s.sub}>Đây chỉ là kết quả sau hỗ trợ, chưa nói con đã nắm được.</p>
      </Fold>

      <Fold id="retry" title="Bài làm lại">
        {tl.state === "insufficient" && <p>{NO_INFO}</p>}
        {tl.state === "none" && <p>Chưa thấy lần làm lặp lại.</p>}
        {tl.state === "ready" && (
          <ol className={s.tl}>
            {tl.groups.slice(0, 5).map((g) => (
              <li key={`${g.trackId}|${g.itemKey}`} className={s.tlItem}>
                <span className={s.sub}>{trackLabel(g.trackId)}</span>
                <span className={s.chips}>
                  {g.attempts.map((a) => <span key={a.observation_id} className={s.chip}>{dateShort(a.day)}: {ATTEMPT_TEXT[a.outcome]}</span>)}
                </span>
                <button type="button" className={s.src} onClick={() => onSource({ title: "Nguồn các lần làm lại", obsIds: g.attempts.map((a) => a.observation_id), taskRefs: [] })}>Xem nguồn</button>
              </li>
            ))}
          </ol>
        )}
        {tl.state === "ready" && <p className={s.sub}>Hồ sơ hiển thị dữ liệu 28 ngày gần nhất. Hiện {Math.min(5, tl.groups.length)} trong {tl.groups.length} nhóm gần nhất. Mỗi mốc có thể gộp nhiều lần thử.</p>}
      </Fold>
      </>}

      {!math && (
      <Fold id="living" title="Việc của con">
        {loading ? <p role="status">Đang tải việc…</p> : livingFail ? <p role="status">Chưa tải được.</p> : refs.length === 0 ? <p>{NO_INFO}</p> : (
          <>
            <p className={s.sub}>Trong {range} ngày. Một việc có thể vừa được con báo xong, vừa được ba mẹ xác nhận.</p>
            <dl className={s.cnt}>
              <dt>Việc đã giao</dt><dd>{living.assigned}</dd>
              <dt>Con báo xong</dt><dd>{living.childDone}</dd>
              <dt>Ba mẹ xác nhận</dt><dd>{living.confirmed}</dd>
              <dt>Con xin giúp</dt><dd>{living.askedHelp}</dd>
            </dl>
            <LivingTimeline key={range} refs={refs} onSource={onSource} />
            <button type="button" className={s.src} onClick={() => onSource({ title: "Nguồn của sinh hoạt", obsIds: [], taskRefs: refs })}>Xem nguồn</button>
          </>
        )}
        {livingLimit && !livingFail && <p className={s.sub}>{livingLimit}</p>}
      </Fold>
      )}

      <p className={s.sub}>{CANNOT_SEE}</p>
      <button type="button" className="btn" onClick={onTalk}>Hỏi chuyện con</button>
    </div>
  );
}
