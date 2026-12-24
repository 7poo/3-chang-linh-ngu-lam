"use client";
// Hồ sơ tiến bộ từ /api/learning (chế độ api) hoặc dữ liệu giả dựng thành cùng dạng (demo). Dùng chung cho trẻ và phụ huynh.
// Component này lo tải, đổi trẻ, thu hồi quyền và báo sai; phần hiển thị do màn gọi truyền vào (children). Không điểm tổng,
// không nhãn năng lực. Máy chủ quyết định ai thấy gì; trẻ không nhận mã bài hay nội dung chat.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ConfirmButton } from "@/app/phu-huynh/_components/ConfirmButton";
import { ApiError, friendly, newKey, type ApiProfile } from "@/lib/api";
import { OPERATIONS, opOf, supportOf, type Operation } from "@/lib/activity-series";
import { demoProfile } from "@/lib/demo-profile";
import { footprint, uniqueHistory } from "@/lib/lesson";
import { guarded, Latest } from "@/lib/stale";
import { useStore } from "@/lib/store";
import { SUPPORT_TEXT, SupportSwatch } from "./visual/ActivityChart";
import { dateShort, OP_NAME, OP_SYMBOL } from "./visual/progressLogic";
import s from "./visual/progress.module.css";
import { ErrorBox, Loading } from "./ui";

type Hist = ReturnType<typeof uniqueHistory>[number];
export type ProfileCtx = { onDispute: (observationId: string) => void; status: string };

/** Giữ lại các bước của một phép tính (null = tất cả). Dùng cho biểu đồ, tổng và lịch sử cùng một bộ lọc. */
export const profileOfOp = (p: ApiProfile, op: Operation | null): ApiProfile => (op ? { ...p, tracks: p.tracks.filter((t) => opOf(t.track_id) === op) } : p);

export function ProfileView({ role, childId, offState, emptyState, childDecidesEmpty, children }: {
  role: "child" | "parent"; childId: string | null; offState: ReactNode; emptyState?: ReactNode;
  /** true: hồ sơ không có bước nào vẫn gọi children (nơi con quyết định "trống", ví dụ còn sự kiện sinh hoạt). */
  childDecidesEmpty?: boolean;
  children: (profile: ApiProfile, ctx: ProfileCtx) => ReactNode;
}) {
  const { api, ready, mode, consent, observations, disputed, disputeObservation } = useStore();
  const demo = mode === "demo";
  const [profile, setProfile] = useState<ApiProfile | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const keys = useRef(new Map<string, string>());
  const latest = useRef(new Latest());
  const owner = useRef(new Latest()); // chỉ đổi khi đổi con; thao tác ghi dùng mốc này, không bị lượt tải lại làm lỗi thời

  const load = useCallback(async () => {
    if (!childId || demo) return;
    const token = latest.current.next();
    setLoading(true);
    try {
      const p = await api.profile(childId);
      if (!latest.current.isCurrent(token)) return; // đã đổi con trong lúc chờ: bỏ phản hồi cũ
      setProfile(p); setError(null);
    } catch (e) {
      if (!latest.current.isCurrent(token)) return;
      setError(e instanceof ApiError ? e : new ApiError(0, "network", ""));
    }
    setLoading(false);
  }, [api, childId, demo]);
  // Đổi con: bỏ ngay hồ sơ của con trước, không để lẫn trong lúc tải.
  useEffect(() => {
    latest.current.bump();
    owner.current.bump();
    keys.current.clear();
    setProfile(null); setError(null); setStatus(""); setLoading(true);
  }, [childId]);
  useEffect(() => { if (ready) void load(); }, [ready, load]);

  async function dispute(observationId: string) {
    if (demo) { // bản demo: id có dạng demo-<chỉ số quan sát>
      disputeObservation(Number(observationId.slice(5)));
      setStatus("Đã ghi nhận. Bài này không còn được tính.");
      return;
    }
    // Cùng một quan sát dùng cùng khóa: bấm lại sau lỗi mạng không tạo báo sai thứ hai.
    const key = keys.current.get(observationId) ?? newKey();
    keys.current.set(observationId, key);
    // N-07: nếu đã đổi con trong lúc chờ, bỏ phản hồi muộn (không báo trạng thái, không tải lại hồ sơ bằng closure của con cũ).
    let reload = false;
    await guarded(owner.current, () => api.dispute(observationId, key, role === "child" ? "reported_by_child" : "reported_by_parent"), () => {
      keys.current.delete(observationId);
      setStatus("Đã ghi nhận. Bài này không còn được tính trong hồ sơ trong lúc chờ xem lại.");
      reload = true;
    }, (e) => setStatus(friendly(e)));
    if (reload) await load();
  }

  if (!ready) return <Loading>Đang mở…</Loading>;
  if (demo) {
    if (!consent.learningProfile) return <>{offState}</>;
    const p = demoProfile(observations, disputed);
    return <Body profile={p} ctx={{ onDispute: (id) => void dispute(id), status }} emptyState={emptyState} childDecidesEmpty={childDecidesEmpty}>{children}</Body>;
  }
  if (loading && !profile) return <Loading>Đang mở…</Loading>;
  if (error?.code === "consent_revoked" || error?.code === "purpose_denied") return <>{offState}</>;
  if (error) return <ErrorBox onRetry={() => void load()} home={role === "child" ? "/" : "/phu-huynh"}>{friendly(error)}</ErrorBox>;
  if (!profile) return <>{emptyState ?? offState}</>;
  return <Body profile={profile} ctx={{ onDispute: (id) => void dispute(id), status }} emptyState={emptyState} childDecidesEmpty={childDecidesEmpty}>{children}</Body>;
}

function Body({ profile, ctx, emptyState, childDecidesEmpty, children }: { profile: ApiProfile; ctx: ProfileCtx; emptyState?: ReactNode; childDecidesEmpty?: boolean; children: (p: ApiProfile, c: ProfileCtx) => ReactNode }) {
  return (
    <>
      <div role="status" aria-live="polite">{ctx.status && <p className="note">{ctx.status}</p>}</div>
      {profile.tracks.length === 0 && emptyState && !childDecidesEmpty ? emptyState : children(profile, ctx)}
    </>
  );
}

/** Một lượt đã làm: phép tính, mức giúp bằng hình + chữ, ngày, một câu mô tả, nút Báo sai. */
export function Footprint({ h, role, onDispute }: { h: Hist; role: "child" | "parent"; onDispute(id: string): void }) {
  const support = supportOf(h);
  const op = opOf(h.track_id);
  return (
    <article className={s.fp}>
      <div className={s.fpTop}>
        {op && <span className={s.fpSym} aria-label={OP_NAME[op]}>{OP_SYMBOL[op]}</span>}
        <span className={s.badge}><SupportSwatch kind={support} />{SUPPORT_TEXT[support]}</span>
        <span className="muted small">{dateShort(h.local_day)}</span>
      </div>
      <p>{footprint(h)}</p>
      <ConfirmButton label="Báo sai" confirmLabel="Đúng, báo sai"
        question={role === "child" ? "Bài này sẽ tạm không được tính để ba mẹ xem lại. Con chắc chứ?" : "Bài này sẽ tạm không được tính trong hồ sơ cho đến khi xem lại. Ba mẹ chắc chứ?"}
        onConfirm={() => onDispute(h.observation_id)} />
    </article>
  );
}

/** Lịch sử các lượt, nhóm theo phép tính, gấp mặc định. Mở nhóm mới thấy từng lượt. */
export function HistoryList({ profile, role, op, onDispute }: { profile: ApiProfile; role: "child" | "parent"; op: Operation | null; onDispute(id: string): void }) {
  const flat = uniqueHistory(profileOfOp(profile, op).tracks);
  const order: (Operation | null)[] = [...OPERATIONS, null];
  const groups = order.map((o) => ({ o, items: flat.filter((h) => opOf(h.track_id) === o) })).filter((g) => g.items.length > 0);
  if (groups.length === 0) return null;
  return (
    <div className="stack" id="lich-su-chi-tiet" style={{ gap: 10 }}>
      {groups.map((g) => (
        <details key={g.o ?? "khac"} className={s.grp}>
          <summary><span>{g.o ? `${OP_SYMBOL[g.o]} ${OP_NAME[g.o]}` : "Khác"}</span><span className={s.sub}>{g.items.length} lần làm</span></summary>
          <div className={s.grpBody}>{g.items.map((h) => <Footprint key={h.observation_id} h={h} role={role} onDispute={onDispute} />)}</div>
        </details>
      ))}
    </div>
  );
}
