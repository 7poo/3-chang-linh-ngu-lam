"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Skeleton } from "@/components/ui";
import { EmptyState } from "@/components/visual/EmptyState";
import { AdultSign } from "@/components/visual/AdultSign";
import { BigNumberTile } from "@/components/visual/BigNumberTile";
import { InfoSheet } from "@/components/visual/InfoSheet";
import { ListGroup } from "@/components/visual/ListGroup";
import { MascotSpeech } from "@/components/visual/MascotSpeech";
import { StatusChip } from "@/components/visual/StatusChip";
import { StepDots } from "@/components/visual/StepDots";
import { TaskVisualRow } from "@/components/visual/TaskVisualRow";
import { Lac } from "@/components/Lac";
import { friendly, isSessionError, type ApiSummary, type SummaryItem } from "@/lib/api";
import { BUCKET_LABEL, bucketOf, carriedOver, countDayLoaded, dayLabel, filterFromQuery, helpOnDay, listFor, needList, overviewHref, parseDay, sessionsOnDay, stepDay, type Bucket } from "@/lib/overview";
import { Latest } from "@/lib/stale";
import { today, useStore } from "@/lib/store";
import { eventLabel, inLog, type Task } from "@/lib/tasks";
import { PARENT_LABEL, chipOf, formatClock, formatDay } from "./_components/format";
import a from "./phA.module.css";

const dm = (day: string) => formatDay(day).slice(0, 5);

const doneSteps = (t: Task) => t.steps.filter((s) => s.done).length;

/** Tóm tắt từ /api/summary (dựng từ sự kiện, mẫu câu cố định) của ĐÚNG ngày đang xem. Đổi con hoặc ngày: bỏ ngay dữ liệu cũ và phản hồi muộn. */
function useSummary(day: string) {
  const { api, activeChildId, tasks, mode } = useStore();
  const [data, setData] = useState<ApiSummary | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(mode === "api");
  const stamp = tasks.map((t) => `${t.id}:${t.version}`).join(",");
  const latest = useRef(new Latest());
  const load = useCallback(() => {
    if (mode === "demo" || !activeChildId) return;
    const token = latest.current.next();
    setLoading(true);
    const mine = () => latest.current.isCurrent(token);
    api.summary(activeChildId, day).then((d) => { if (mine()) { setData(d); setError(""); } }, (e) => { if (mine() && !isSessionError(e)) setError(friendly(e)); }).finally(() => { if (mine()) setLoading(false); });
  }, [api, activeChildId, mode, day]);
  useEffect(() => { latest.current.bump(); setData(null); setError(""); }, [activeChildId, day]);
  useEffect(load, [load, stamp]);
  return { data, error, loading, retry: load };
}

/** PH16: "0/5 bước" thay cho năm vòng tròn trống; có bước xong thì thêm chấm. */
function Steps({ t }: { t: Task }) {
  const d = doneSteps(t);
  return d === 0
    ? <span className={a.stepsTxt}>{`0/${t.steps.length} bước`}</span>
    : <><StepDots size="md" total={t.steps.length} completed={d} label={`${d} trên ${t.steps.length} bước`} /><span aria-hidden="true">{d}/{t.steps.length}</span></>;
}

export default function ParentOverview() {
  return <Suspense fallback={<Skeleton label="Đang mở…" rows={4} />}><Today /></Suspense>;
}

type LogItem = { id: string; text: string; at: string; group: "parent_confirmed" | "child_reported" | "parent"; taskId: string; title: string };
/** Hoạt động gần nhất: "<tên> <việc> <giờ>", ví dụ "An báo xong 20:15". Xác nhận của ba mẹ không mang tên con. */
const VERB: Record<string, string> = {
  child_report_done: "báo xong", ask_help: "cần giúp", resolve_help: "không còn cần giúp", mark_step_done: "xong một bước", undo_step: "bỏ đánh dấu bước",
  ask_hint: "xem gợi ý", start: "bắt đầu", pause: "tạm dừng", resume: "làm tiếp",
};
/** Việc của ba mẹ: không mang tên con. */
const PARENT_VERB: Record<string, string> = {
  confirm: "Đã xác nhận", parent_confirm: "Đã xác nhận", assign: "Đã giao việc", reopen: "Đã mở lại", reopen_confirmed: "Đã mở lại", cancel: "Đã hủy việc", create: "Đã tạo việc", edit: "Đã sửa việc",
};
const CHILD_VERB: Record<string, string> = { create: "tự chọn việc", assign: "tự chọn việc", cancel: "bỏ việc tự chọn" };
/** Mọi loại sự kiện đều có nhãn hành động; loại lạ rơi về "có hoạt động", không bao giờ chỉ tên + giờ. */
const logLine = (type: string, at: string, name: string, byChild = false) =>
  // Việc con tự chọn/tự bỏ không được đọc thành "Đã giao việc"/"Đã hủy việc".
  byChild && CHILD_VERB[type] ? `${name} ${CHILD_VERB[type]} ${formatClock(at)}` : PARENT_VERB[type] ? `${PARENT_VERB[type]} ${formatClock(at)}` : `${name} ${VERB[type] ?? "có hoạt động"} ${formatClock(at)}`;

function Today() {
  const { child, tasks, sessions, ready, mode, loadError, reload, busy, consent } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const demo = mode === "demo";
  const day = parseDay(params.get("ngay"));
  const filter = filterFromQuery(params.get("loc"));
  const summary = useSummary(day);
  const [logOpen, setLogOpen] = useState(false);
  const [later, setLater] = useState(false);
  const name = child.nickname;
  const go = (d: string, f: Bucket | null) => router.replace(overviewHref(d, f), { scroll: false });
  const back = overviewHref(day, filter);
  const hrefOf = (id: string) => `/phu-huynh/viec/${id}?ve=${encodeURIComponent(back)}`;
  const isToday = day === today();

  const dayBar = (
    <div className={a.dayBar} role="group" aria-label={`Ngày đang xem của ${name}`}>
      <button type="button" className={a.dayBtn} aria-label="Ngày trước" onClick={() => go(stepDay(day, -1), filter)}><Icon name="back" size={22} /></button>
      <p className={a.dayLabel} role="status">{dayLabel(day)}</p>
      <button type="button" className={a.dayBtn} aria-label="Ngày sau" onClick={() => go(stepDay(day, 1), filter)}><Icon name="chevron" size={22} /></button>
    </div>
  );

  if (loadError) {
    return (
      <div className={a.page}>
        <EmptyState illustration="clock" title="Chưa tải được" action={<>
          <p role="alert" className="muted">{loadError}</p>
          <button type="button" className="btn primary" disabled={busy} onClick={() => void reload()}><Icon name="refresh" size={18} />Thử lại</button>
        </>} />
      </div>
    );
  }
  // Chưa tải: khung chờ đúng chỗ, không hiện số 0.
  const counts = countDayLoaded(ready ? tasks : null, day);
  if (!counts) {
    return (
      <div className={a.page}>
        {dayBar}
        <div className={a.tilesWait} role="status" aria-busy="true"><span className="sr-only">Đang tải</span></div>
        <Skeleton label="Đang tải…" rows={3} />
      </div>
    );
  }

  const need = needList(tasks, day);
  const first = need[0];
  const prio = (t: Task) => ({ help: 0, wait: 1, other: 2, done: 3 } as const)[bucketOf(t) ?? "other"];
  // Cần giúp trước, rồi con báo, việc còn lại (đang làm trước), đã xác nhận cuối; cùng nhóm giữ thứ tự cũ.
  const dayList = listFor(tasks, day, filter).map((t, i) => ({ t, i })).sort((x, y) => prio(x.t) - prio(y.t) || (x.t.status === "in_progress" ? 0 : 1) - (y.t.status === "in_progress" ? 0 : 1) || x.i - y.i).map((x) => x.t);
  const carried = filter ? [] : carriedOver(tasks, day).filter((t) => t.id !== first?.id);
  const helpSessions = helpOnDay(sessions, day, today());
  // Luyện tập: API mode lấy số phiên do máy chủ đếm; chưa có nguồn (máy chủ cũ) thì ẩn. Demo: đếm trong tab.
  const practice = demo ? sessionsOnDay(sessions, day).filter((s) => s.kind === "hoi-bai").length : summary.data?.practice?.sessions;

  // Nhật ký: chỉ từ sự kiện, có nguồn. API: /api/summary; demo: sự kiện của con và xác nhận của ba mẹ.
  const log: LogItem[] = demo
    ? tasks.flatMap((t) => t.events.filter((e) => inLog(e) && (e.actor === "child" || e.type === "confirm")).map((e, i) => ({
      id: `${t.id}-${i}`, text: `${eventLabel(e)}: ${t.title}`, at: e.at, taskId: t.id, title: t.title,
      group: (e.type === "confirm" ? "parent_confirmed" : "child_reported") as LogItem["group"],
    }))).sort((x, y) => y.at.localeCompare(x.at))
    : (summary.data?.items ?? []).map((i: SummaryItem) => ({
      id: i.sourceEventId, text: i.text, at: i.at, taskId: i.taskId, title: i.taskTitle,
      group: (i.group === "parent_confirmed" ? "parent_confirmed" : i.group === "child_reported" ? "child_reported" : "parent") as LogItem["group"],
    })).sort((x, y) => y.at.localeCompare(x.at));
  const latest = demo ? tasks.flatMap((t) => t.events.filter((e) => inLog(e) && (e.actor === "child" || e.type === "confirm"))).sort((x, y) => y.at.localeCompare(x.at))[0]
    : [...(summary.data?.items ?? [])].sort((x, y) => y.at.localeCompare(x.at))[0];
  const latestByChild = !!latest && ("actor" in latest ? latest.actor === "child" : "group" in latest && latest.group === "child_reported");
  const latestText = latest ? logLine(latest.type, latest.at, name, latestByChild) : "";

  const row = (t: Task, showDate: boolean) => (
    <TaskVisualRow kind={t.kind} category={t.category} title={t.title} date={showDate ? dm(t.dueDate) : undefined}
      chip={<span className={a.rowTail}>{t.needsAdult && <AdultSign icon size={22} />}<StatusChip status={chipOf(t)} label={PARENT_LABEL[chipOf(t)]} iconOnly size="md" /><span className={a.rowChev} aria-hidden="true"><Icon name="chevron" size={18} /></span></span>}
      progress={t.origin === "child" || (t.steps.length && t.status !== "parent_confirmed")
        ? <span className="row">{t.origin === "child" && <span className="chip gold">Con tự chọn</span>}{t.steps.length && t.status !== "parent_confirmed" ? <Steps t={t} /> : null}</span> : undefined}
      onOpen={() => router.push(hrefOf(t.id))} />
  );

  const kindOfHero = first ? bucketOf(first) : null;
  // Việc ưu tiên chỉ hiện một lần: ở thẻ nổi bật, không lặp lại trong danh sách. Đang lọc đúng nhóm của nó thì danh sách là nơi hiện (ẩn thẻ).
  const heroShown = !!first && !(filter && kindOfHero === filter);
  const listItems = heroShown && !filter ? dayList.filter((t) => t.id !== first!.id) : dayList;
  const hero = first && heroShown ? (
    <section className={`${a.hero} ${kindOfHero === "help" ? a.heroHelp : a.heroWait}`} aria-label={kindOfHero === "help" ? "Cần ba mẹ" : "Chờ xác nhận"}>
      <div className={a.heroRow}>
        <span className={a.heroIcon}><Icon name={kindOfHero === "help" ? "hand" : "clock"} size={28} /></span>
        <div className={a.heroText}>
          <h2 className={a.heroTitle} data-user-text="">{first.title}</h2>
          <div className={a.heroMeta}>
            {first.needsAdult && <AdultSign icon size={22} />}
            {first.origin === "child" && <span className="chip gold">Con tự chọn</span>}
            {first.steps.length > 0 && <Steps t={first} />}
            {first.dueDate !== day && <span className={a.date}>{dm(first.dueDate)}</span>}
          </div>
        </div>
      </div>
      <Link className={`btn primary ${a.heroBtn}`} href={hrefOf(first.id)}>{kindOfHero === "help" ? "Giúp con" : "Xem việc"}</Link>
    </section>
  ) : !first && helpSessions.length > 0 ? (
    <section className={`${a.hero} ${a.heroHelp}`} aria-label="Cần ba mẹ">
      <div className={a.heroRow}>
        <span className={a.heroIcon}><Icon name="hand" size={28} /></span>
        <h2 className={a.heroTitle}>{name} cần người lớn</h2>
      </div>
      <p className="muted small" style={{ margin: 0 }}>{helpSessions.map((s) => formatClock(s.startedAt)).join(", ")}</p>
    </section>
  ) : null;

  const tile = (b: "help" | "wait" | "done", label: string, icon: "hand" | "clock" | "shield", tone: "help" | "reported" | "confirmed") => (
    <BigNumberTile key={b} value={counts[b]} label={label} icon={icon} tone={tone} selected={filter === b} onClick={() => go(day, filter === b ? null : b)} />
  );
  const heading = filter ? BUCKET_LABEL[filter] : heroShown ? "Việc khác" : isToday ? "Việc hôm nay" : `Việc ngày ${dm(day)}`;

  return (
    <div className={a.page}>
      {dayBar}
      {!isToday && <button type="button" className="btn" style={{ alignSelf: "center" }} onClick={() => go(today(), filter)}>Về hôm nay</button>}

      {tasks.length === 0 && !later ? (
        <div className={a.invite}>
          <h2 style={{ margin: 0 }}>Bắt đầu với <span data-user-text="">{name}</span></h2>
          <div className={a.threeChoices}>
            {consent.guidance
              ? <Link className="btn ghost" href="/phu-huynh/giao-may"><Icon name="bulb" size={22} />Để <span data-user-text="">{name}</span> thử hỏi bài</Link>
              : <Link className="btn ghost" href="/phu-huynh/ho-so#quyen-rieng-tu"><Icon name="bulb" size={22} /><span>Để <span data-user-text="">{name}</span> thử hỏi bài<span className="small block muted">Cần bật “Hướng dẫn” trước. Ba mẹ tự bật.</span></span></Link>}
            <Link className="btn primary" href="/phu-huynh/giao-viec"><Icon name="plus" size={22} />Giao việc đầu tiên</Link>
            <Link className="btn ghost" href="/phu-huynh/xem-truoc"><Icon name="eye" size={22} />Xem trước trải nghiệm của con</Link>
          </div>
          <button type="button" className="btn ghost" onClick={() => setLater(true)}>Tôi muốn khám phá sau</button>
        </div>
      ) : (
        <>
          <div className={a.tiles} role="group" aria-label={`Việc ngày ${dm(day)} của ${name}`}>
            {tile("help", "Cần ba mẹ", "hand", "help")}
            {tile("wait", "Chờ xác nhận", "clock", "reported")}
            {tile("done", "Đã xác nhận", "shield", "confirmed")}
          </div>
          <button type="button" className={a.restLine} aria-pressed={filter === "other"} aria-label={`Chưa xong: ${counts.other}`} onClick={() => go(day, filter === "other" ? null : "other")}>
            <Icon name="ring" size={20} /><span aria-hidden="true">Chưa xong</span><span className={a.restNum} aria-hidden="true">{counts.other}</span>
          </button>

          {hero}

          <section aria-label="Danh sách việc" className={a.page} style={{ gap: 6 }}>
            {filter && <button type="button" className={a.chipClear} style={{ alignSelf: "flex-start" }} onClick={() => go(day, null)}><Icon name="close" size={16} />Bỏ lọc</button>}
            {listItems.length === 0 && heroShown ? null : listItems.length === 0 ? (
              <EmptyState illustration="star" title={filter ? "Không có việc ở nhóm này" : "Chưa có việc hôm nay"}
                action={filter ? undefined : <Link className="btn primary" href="/phu-huynh/giao-viec">Giao việc</Link>} />
            ) : (
              <ListGroup key={`${day}-${filter ?? "all"}`} title={heading} items={listItems} keyOf={(t) => t.id} initialLimit={3} step={5} moreLabel={(n) => `Xem thêm ${n}`} renderItem={(t) => row(t, false)} />
            )}
            {carried.length > 0 && (
              <ListGroup key={`carried-${day}`} title="Ngày khác" items={carried} keyOf={(t) => t.id} initialLimit={3} step={5} defaultOpen={false} moreLabel={(n) => `Xem thêm ${n}`} renderItem={(t) => row(t, true)} />
            )}
          </section>

          {practice === 0 && <p className={`${a.practice} muted`} data-testid="ph-practice"><Icon name="book" size={20} /><span>Chưa có lượt luyện tập</span></p>}
          {practice !== undefined && practice > 0 && (
            <p className={a.practice} data-testid="ph-practice"><Icon name="book" size={24} /><span>Luyện tập</span><span className={a.num}>{practice}</span></p>
          )}

          <button type="button" className={a.activity} data-testid="ph-activity" aria-haspopup="dialog" onClick={() => setLogOpen(true)}>
            <Lac pose="avatar" size={40} />
            <span className="grow">{latestText || "Hoạt động"}</span>
            <Icon name="chevron" size={18} />
          </button>
        </>
      )}

      <InfoSheet title="Hoạt động" open={logOpen} onClose={() => setLogOpen(false)}>
        {!demo && !summary.data && (summary.error
          ? <><p role="alert" className="error">{summary.error}</p><button type="button" className="btn primary" onClick={summary.retry}><Icon name="refresh" size={18} />Thử lại</button></>
          : <Skeleton label="Đang tải…" rows={2} />)}
        {(demo || summary.data) && (log.length === 0
          ? <EmptyState illustration="clock" title="Chưa có hoạt động" />
          : <ul className="list" style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {log.map((i) => (
              <li key={i.id} className={a.logItem}>
                <span>{i.text}</span>
                <span className="row">
                  <StatusChip status={i.group === "parent_confirmed" ? "confirmed" : i.group === "child_reported" ? "reported" : "idle"} size="sm" label={i.group === "parent_confirmed" ? "Ba mẹ xác nhận" : i.group === "child_reported" ? (/tự chọn/.test(i.text) ? "Con tự chọn" : "Con tự báo") : "Ba mẹ làm"} />
                  <Link className={a.logBtn} href={hrefOf(i.taskId)} onClick={() => setLogOpen(false)}>{formatClock(i.at)} · Mở việc</Link>
                </span>
              </li>
            ))}
          </ul>)}
      </InfoSheet>
    </div>
  );
}
