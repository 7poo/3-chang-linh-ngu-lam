"use client";
// PH4: bốn biểu đồ của docs/27, nay lùi vào trong môn Toán và Kĩ năng của cuốn sổ (docs/28). Mỗi nhận xét mở được nguồn.
// Số và câu chữ do mã tính (lib/insights.ts). Không điểm tổng, phần trăm, xếp hạng, nhãn năng lực. Thiếu dữ liệu không phải số 0.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import type { ProfileCtx } from "@/components/ProfileView";
import { CategoryPictogram } from "@/components/visual/charts/CategoryPictogram";
import { RhythmCalendar } from "@/components/visual/charts/RhythmCalendar";
import { SkillStrips } from "@/components/visual/charts/SkillStrips";
import { StuckFlow } from "@/components/visual/charts/StuckFlow";
import { EmptyState } from "@/components/visual/EmptyState";
import { InfoSheet } from "@/components/visual/InfoSheet";
import s from "@/components/visual/progress.module.css";
import { shiftDay, toTask, type ApiProfile, type ApiTask } from "@/lib/api";
import {
  balance, balanceSentence, balanceTip, knowledgeSentence, knowledgeTip, rhythmCalendar, rhythmSentence, rhythmTip, skillStrips, stuckFlow, stuckSentence, STUCK_TIP, type TaskForInsight,
} from "@/lib/insights";
import { journeyEntries, livingRefs } from "@/lib/journey";
import { useStore } from "@/lib/store";
import type { TaskCategory } from "@/lib/task-catalog";
import { JourneyPanel, SourceSheet, type Source } from "./JourneyPanel";
import deck from "./journeyHome.module.css";

/** Đang mở: chữ và khung chờ nhìn thấy được (lớp .skel chung chưa có kiểu). */
export function ProgressWaiting() {
  return (
    <div className={deck.page} role="status" aria-busy="true">
      <p style={{ margin: 0, fontWeight: 700 }}>Đang mở…</p>
      {[64, 140, 140, 96].map((h, i) => <i key={i} className={deck.wait} style={{ height: h }} aria-hidden="true" />)}
    </div>
  );
}

/** Đang tắt lưu tiến bộ (PH19): nói rõ sẽ xem được gì, ba mẹ tắt lại được, một nút tới quyền. Không tự bật, không số liệu thật. */
export function ProgressOff() {
  return (
    <section className={`${s.state} ${s.stateOff}`} aria-labelledby="tien-bo-tat">
      <span className={s.lockWrap}>
        <Lac pose="hint" size={96} />
        <span className={s.lockBadge}><Icon name="lock" size={22} /></span>
      </span>
      <h2 id="tien-bo-tat">Đang tắt lưu</h2>
      <p style={{ margin: 0, fontWeight: 700 }}>Khi bật, ba mẹ xem được:</p>
      <ul style={{ margin: 0, paddingLeft: 20, textAlign: "left" }}>
        <li>Bài con tự làm được</li>
        <li>Bài còn cần gợi ý</li>
        <li>Hoạt động theo ngày</li>
      </ul>
      <div aria-hidden="true" style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 40 }} data-sample="">
        {[14, 24, 10, 32, 20, 28, 16].map((h, i) => <i key={i} style={{ width: 14, height: h, borderRadius: 4, background: "#b9cfcb" }} />)}
      </div>
      <p className="muted small" style={{ margin: 0 }}>Hình ví dụ, dữ liệu mẫu.</p>
      <p style={{ margin: 0 }}>Ba mẹ có thể tắt lại bất cứ lúc nào.</p>
      <Link className="btn primary" href="/phu-huynh/ho-so#quyen-rieng-tu">Xem và quản lý quyền</Link>
      <Link className="btn ghost" href="/phu-huynh">Để sau</Link>
    </section>
  );
}

/** Đã bật lưu nhưng chưa có hoạt động: mầm cây, không biểu đồ. */
export function ProgressEmpty() {
  return <EmptyState illustration="seed" title="Chưa có bài Toán" />;
}

const LIVING_BACK = 50, LIVING_AHEAD = 45;
type TaskRow = TaskForInsight;
/** Máy chủ gửi thêm `category` (docs/27 mục 4); việc cũ thì null và categoryOf suy từ kind. */
const toRow = (x: ApiTask): TaskRow => ({ ...toTask(x), category: (x as ApiTask & { category?: TaskCategory | null }).category ?? null });

export function ProgressView({ profile, ctx, part }: { profile: ApiProfile; ctx: ProfileCtx; part: "toan" | "ki_nang" }) {
  const [range, setRange] = useState<7 | 28>(7);
  const [history, setHistory] = useState(false);
  const [second, setSecond] = useState(false);
  const [talk, setTalk] = useState(false);
  const [source, setSource] = useState<Source | null>(null);
  const detail = useRef<HTMLHeadingElement | null>(null);
  const opened = useRef(false);
  useEffect(() => {
    if (history) { opened.current = true; detail.current?.focus(); detail.current?.scrollIntoView({ block: "start" }); return; }
    if (opened.current) document.getElementById("open-history")?.focus();
  }, [history]);
  const { tasks: storeTasks, api, activeChildId, mode } = useStore();
  // Việc cho Nếp tự lập và Cân bằng: kho chung chỉ tải việc có hạn từ 14 ngày trước nên không dùng ở chế độ máy chủ. Tải riêng bằng đường sẵn có
  // GET /api/tasks?from&to (tối đa 62 ngày một lần) qua HAI lần gọi: hạn từ 50 ngày trước đến 11 ngày tới, rồi 12 đến 45 ngày tới (trần giao việc là 45 ngày).
  // Giới hạn còn lại nói rõ trong Lịch sử: việc có hạn trước 50 ngày trước không được tính. Tải lỗi thì báo "Chưa tải được", KHÔNG dùng số của kho chung.
  const [wideTasks, setWideTasks] = useState<TaskRow[] | null>(null);
  const [retry, setRetry] = useState(0);
  const [livingFail, setLivingFail] = useState(false);
  useEffect(() => {
    let alive = true;
    setLivingFail(false);
    if (mode === "demo" || !activeChildId) { setWideTasks(null); return; }
    const t = new Date();
    Promise.all([api.listTasksRange(shiftDay(t, -LIVING_BACK), shiftDay(t, 11), activeChildId), api.listTasksRange(shiftDay(t, 12), shiftDay(t, LIVING_AHEAD), activeChildId)]).then(
      ([a, b]) => { if (alive) setWideTasks([...new Map([...a, ...b].map((x) => [x.id, toRow(x)])).values()]); },
      () => { if (alive) { setWideTasks(null); setLivingFail(true); } });
    return () => { alive = false; };
  }, [api, activeChildId, mode, retry]);
  const tasks: TaskRow[] = mode === "demo" ? storeTasks : wideTasks ?? [];

  const now = new Date();
  const rangeDays = new Set(Array.from({ length: range }, (_, i) => shiftDay(now, i - (range - 1))));
  const dayOf = (iso: string) => new Date(iso).toLocaleDateString("en-CA");
  const all = journeyEntries(profile);
  const inRange = all.filter((e) => rangeDays.has(e.local_day));
  const refs = livingRefs(tasks, rangeDays, dayOf);
  const loading = mode !== "demo" && !wideTasks && !livingFail;
  const living = !loading && !livingFail;
  const hasMath = inRange.length > 0;

  const strips = skillStrips(inRange);
  const flow = stuckFlow(inRange);
  const calendar = rhythmCalendar(tasks, range, now, dayOf);
  const bal = balance(tasks, rangeDays, dayOf);
  const openIds = (title: string, obsIds: string[]) => setSource({ title, obsIds, taskRefs: [] });
  const openRefs = (title: string, taskRefs: Source["taskRefs"]) => setSource({ title, obsIds: [], taskRefs });
  const retryLiving = livingFail && <div role="status">Chưa tải được việc của bé. <button type="button" className="btn" onClick={() => setRetry((n) => n + 1)}>Thử lại</button></div>;
  const tip = (text: string, href?: string | null) => (
    <aside className={deck.tip} aria-label="Gợi ý">
      <Icon name="bulb" size={22} />
      <p>{text}</p>
      {href && <Link className="btn" href={href}>Giao việc</Link>}
    </aside>
  );

  // Chưa từng có bài Toán nào trong hồ sơ: mầm cây, không biểu đồ rỗng.
  if (part === "toan" && profile.tracks.every((t) => !t.history.length)) return <ProgressEmpty />;

  return (
    <div className={deck.page} data-detail={part}>
      <div className={s.seg} role="group" aria-label="Khoảng ngày">
        <button type="button" className={s.segBtn} aria-pressed={range === 7} onClick={() => setRange(7)}>7 ngày</button>
        <button type="button" className={s.segBtn} aria-pressed={range === 28} onClick={() => setRange(28)}>28 ngày</button>
      </div>

      {!history && (
        <div className={s.seg} role="group" aria-label="Góc nhìn">
          {(part === "toan" ? ["Kiến thức", "Khi gặp khó"] : ["Nếp tự lập", "Cân bằng"]).map((name, i) => (
            <button key={name} type="button" className={s.segBtn} aria-pressed={second === !!i} onClick={() => setSecond(!!i)}>{name}</button>
          ))}
        </div>
      )}

      {history && <div className={deck.back}>
        <button className="btn" type="button" onClick={() => setHistory(false)}>← Biểu đồ</button>
        <h2 ref={detail} tabIndex={-1}>Lịch sử</h2>
      </div>}
      {part === "ki_nang" && retryLiving}

      {!history && part === "toan" && (
        <>
          {!hasMath && <p>Chưa có bài Toán nào trong {range} ngày này.</p>}
          {!second && <section className={`${deck.lens} ${deck.study}`} aria-label="Đường dấu chân">
            <p className={deck.say}>{knowledgeSentence(strips)}</p>
            {strips.length > 0 && <SkillStrips strips={strips} onSelect={openIds} />}
            {tip(knowledgeTip(strips).text, knowledgeTip(strips).href)}
          </section>}
          {second && <section className={`${deck.lens} ${deck.effort}`} aria-label="Sơ đồ nhánh">
            <p className={deck.say}>{stuckSentence(flow, hasMath)}</p>
            <StuckFlow flow={flow} onSelect={openIds} />
            {tip(STUCK_TIP)}
          </section>}
        </>
      )}
      {!history && part === "ki_nang" && loading && <p role="status">Đang tải việc…</p>}
      {!history && part === "ki_nang" && living && (
        <>
          {!second && <section className={`${deck.lens} ${deck.living}`} aria-label="Lịch việc">
            <p className={deck.say}>{rhythmSentence(calendar)}</p>
            <RhythmCalendar calendar={calendar} onSelect={(title, d) => openRefs(title, d.refs)} />
            {tip(rhythmTip(tasks))}
          </section>}
          {second && <section className={`${deck.lens} ${deck.balance}`} aria-label="Bảng hình đếm">
            <p className={deck.say}>{balanceSentence(bal)}</p>
            <CategoryPictogram balance={bal} onSelect={openRefs} />
            {tip(balanceTip(bal).text, balanceTip(bal).href)}
          </section>}
        </>
      )}
      {!history && <button type="button" className={deck.history} id="open-history" onClick={() => setHistory(true)}>Xem lịch sử</button>}
      {history && (
        <JourneyPanel part={part} profile={profile} ctx={ctx} entries={inRange} allEntries={all} refs={refs} range={range} loading={loading} livingFail={livingFail}
          livingLimit={mode === "demo" ? null : `Chỉ tính việc hạn từ ${LIVING_BACK} ngày trước đến ${LIVING_AHEAD} ngày tới.`} onSource={setSource} onTalk={() => setTalk(true)} />
      )}

      <InfoSheet open={talk} onClose={() => setTalk(false)} title="Một phút cùng con">
        <p>Ba mẹ thử hỏi con, rồi để con tự kể theo cách của mình.</p>
        <blockquote className={deck.ask}>{part === "ki_nang" ? "Việc nào con muốn tự làm? Việc nào con muốn ba mẹ làm cùng?" : "Hôm nay có gì vui? Có gì làm con thấy khó?"}</blockquote>
        <p>Con có thể bỏ qua. Lạc không thu âm hay lưu câu trả lời.</p>
      </InfoSheet>
      <SourceSheet source={source} entries={all} onClose={() => setSource(null)} onDispute={ctx.onDispute} />
    </div>
  );
}
