"use client";
// Ba mẹ: Hôm nay (docs/40). Con làm gì, ba mẹ cần làm gì, tối nay nói gì với con.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Dialog } from "@/components/lac/Dialog";
import { artFor, TaskArt } from "@/components/scene";
import { Workshop } from "@/components/xuong";
import { TaskPhoto } from "@/components/journey/TaskPhoto";
import { askOne, dayLine } from "@/lib/journey/status";
import type { SavedGame } from "@/lib/lac/contract";
import { useStore } from "@/lib/store";
import type { Task } from "@/lib/tasks";
import { effective, mustReconfirm, useConsentState } from "@/app/phu-huynh/_components/Switches";
import { demoData, useDay, useGames, useJourney } from "../data";
import type { DayView } from "../types";
import { addDays, clock, todayKey, weekday } from "../words";
import { Chevron, Moon } from "./art";
import { Example } from "./Example";
import { Give } from "./Give";
import { useKid, useTaskRun } from "./hooks";
import { KidBar, useKidName } from "./KidBar";
import { Share } from "./Shares";
import { Timeline } from "./Timeline";
import s from "./parent.module.css";

const WEEKDAY = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ nhật"];
const longDay = (day: string) => `${WEEKDAY[weekday(day)]}, ${Number(day.slice(8))} tháng ${Number(day.slice(5, 7))}`;
const doneAct = (a: { kind: string }) => a.kind !== "tam_trang" && a.kind !== "ke";

/** Lúc con báo xong (sự kiện thật của việc), không có thì bỏ trống. */
function reportedAt(t: Task): string {
  const e = [...t.events].reverse().find((x) => x.actor === "child" && x.type.startsWith("child_report"));
  const at = e ? Date.parse(e.at) : NaN;
  return Number.isFinite(at) ? `Con báo xong lúc ${clock(at)}` : "Con báo xong";
}

export function ParentToday() {
  const { tasks, loadError, reload, busy, ready } = useStore();
  const { kid, on, demo } = useKid();
  const name = useKidName();
  const today = todayKey();
  const [day, setDay] = useState(today);
  const [play, setPlay] = useState<SavedGame | null>(null);
  const [giving, setGiving] = useState(false);
  useEffect(() => { setDay(todayKey()); setPlay(null); setGiving(false); }, [kid]);
  const view = useDay(on ? kid : null, day);
  const month = useJourney(on ? kid : null, addDays(today, -29), today);
  const games = useGames(demo ? null : kid, true);
  const ai = useConsentState(kid).state;
  const task = useTaskRun();

  const waiting = tasks.filter((t) => t.status === "child_reported_done").sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const help = tasks.filter((t) => (t.status === "assigned" || t.status === "in_progress") && (t.needsHelp || t.needsAdult));
  const open = tasks.filter((t) => (t.status === "assigned" || t.status === "in_progress") && t.origin !== "child").length;
  const data = view.data;
  const past = day !== today;
  const shared = data?.acts.filter((a) => a.by === "con" && (a.kind === "tam_trang" || a.kind === "ke")) ?? [];
  const path = data?.acts.filter(doneAct) ?? [];
  // Hôm nay chưa có gì để hỏi thì hỏi từ những ngày gần đây.
  const ask = data?.ask ?? (!past && data && month.data ? askOne(month.data, name) : null);

  // Ba mẹ vừa đồng ý hay trả lại thì dòng trong ngày và câu tóm tắt phải theo ngay.
  const decide = async (t: Task, type: "confirm" | "reopen") => { await task.run(t, { type }); view.reload(); month.reload(); };
  const needs = (waiting.length > 0 || help.length > 0 || !!task.error) && (
    <section className={s.block} aria-label="Chờ ba mẹ">
      <h2>Chờ ba mẹ</h2>
      {waiting.map((t) => (
        <div key={t.id} className={s.card}>
          <div className={s.row}>
            <TaskArt category={artFor(t)} task={t.title} size={52} />
            <p className={s.grow}><b data-user-text="">{t.title}</b><span className={s.muted}>{reportedAt(t)}</span></p>
          </div>
          {t.hasPhoto && <TaskPhoto taskId={t.id} />}
          <div className={s.acts}>
            <button type="button" className={s.primary} disabled={busy} onClick={() => void decide(t, "confirm")} aria-label={`Đồng ý: ${t.title}`}>Đồng ý</button>
            <button type="button" className={s.outline} disabled={busy} onClick={() => void decide(t, "reopen")} aria-label={`Chưa xong: ${t.title}`}>Chưa xong</button>
          </div>
        </div>
      ))}
      {help.map((t) => (
        <div key={t.id} className={`${s.card} ${s.row}`}>
          <TaskArt category={artFor(t)} task={t.title} size={44} />
          <p className={s.grow}><b data-user-text="">{t.title}</b><span className={s.muted}>{t.needsHelp ? "Con cần giúp" : "Cần người lớn làm cùng"}</span></p>
          {t.needsHelp && <button type="button" className={s.outline} disabled={busy} onClick={() => void task.run(t, { type: "resolve_help" })}>Đã giúp</button>}
        </div>
      ))}
      {task.error && <p className="error" role="alert">{task.error}</p>}
    </section>
  );
  const give = (
    <div className={s.oGive}>
      <button type="button" className={s.big} onClick={() => setGiving(true)}>+ Giao việc cho con</button>
      {ready && open > 0 && <Link className={s.link} href="/phu-huynh/giao-viec">{open} việc đang chờ con làm</Link>}
    </div>
  );

  return (
    <div className={s.page} data-testid="parent-today">
      <KidBar title="Hôm nay" sub={longDay(day)} side={on && (
        <div className={s.arrows} role="group" aria-label="Chọn ngày">
          <button type="button" aria-label="Ngày trước" onClick={() => setDay(addDays(day, -1))}><Chevron back /></button>
          <button type="button" aria-label="Ngày sau" disabled={!past} onClick={() => setDay(addDays(day, 1))}><Chevron /></button>
        </div>
      )} />

      {loadError && <div className={s.card} role="alert"><p>{loadError}</p><button type="button" className={s.link} disabled={busy} onClick={() => void reload()}>Thử lại</button></div>}
      {ai && mustReconfirm(ai) && <Link className={s.warn} href="/phu-huynh/cai-dat">Máy chủ đổi công ty AI. Ba mẹ xem lại để đồng ý.</Link>}
      {ai && !mustReconfirm(ai) && ai.ai_provider && !effective(ai, "companion_ai") && <Link className={s.warn} href="/phu-huynh/cai-dat">Con chưa nói chuyện với AI được. Bật trong Gia đình.</Link>}

      {!on ? (
        <>
          {needs}
          {give}
          <Example childId={kid}>
            <Summary day={demoData().day(today)} name="Bống" past={false} />
            <div className={`${s.card} ${s.tight}`}><Timeline acts={demoData().day(addDays(today, -1)).acts.filter(doneAct)} /></div>
          </Example>
        </>
      ) : !data ? (
        <>
          {view.failed
            ? <div className={s.card} role="alert"><p>Chưa tải được ngày này.</p><button type="button" className={s.link} onClick={view.reload}>Thử lại</button></div>
            : <p className={s.muted} role="status">Đang tải…</p>}
          {needs}
          {give}
        </>
      ) : (
        <div className={`${s.today} ${path.length ? "" : s.one}`}>
          <div className={s.oTop}><Summary day={data} name={name} past={past} /></div>
          <div className={s.oSide}>
            {needs}
            {shared.length > 0 && (
              <section className={s.block} aria-label="Con kể với ba mẹ" data-testid="shares">
                <h2>Con kể với ba mẹ</h2>
                <ul className={`${s.card} ${s.shares}`}>{[...shared].reverse().map((a) => <Share key={a.id} told={a} demo={demo} onSent={view.reload} />)}</ul>
              </section>
            )}
            {ask && (
              <section className={s.block} aria-label="Tối nay hỏi con" data-testid="tonight">
                <h2>{past ? "Hỏi con về ngày này" : "Tối nay hỏi con"}</h2>
                <div className={`${s.ask} ${s.row}`}><Moon /><p className={s.grow} data-user-text="">{ask}</p></div>
              </section>
            )}
          </div>
          {path.length > 0 && (
            <section className={`${s.block} ${s.oDay}`} aria-label="Cả ngày của con">
              <h2>Cả ngày</h2>
              <div className={`${s.card} ${s.tight}`}><Timeline acts={path} games={games.data} onPlay={setPlay} /></div>
            </section>
          )}
          {give}
        </div>
      )}

      {giving && (
        <Dialog label="Giao việc cho con" className={s.sheet} onClose={() => setGiving(false)}>
          {/* Ô gõ đứng trước mọi nút: mở bảng là gõ được ngay. */}
          <div className={s.sheetHead}><h2>Giao việc cho con</h2></div>
          <Give />
          <div className={s.sheetFoot}>
            <Link className={s.link} href="/phu-huynh/giao-viec">Ngày khác, việc đang chờ</Link>
            <button type="button" className={s.outline} onClick={() => setGiving(false)}>Đóng</button>
          </div>
        </Dialog>
      )}
      {play && (
        <Dialog label={`Chơi trò ${play.spec.title}`} className={s.full} onClose={() => setPlay(null)}>
          <Workshop idea="" saved={play} play onClose={() => setPlay(null)} />
        </Dialog>
      )}
    </div>
  );
}

/** Số phút học (nếu có) và một câu về cả ngày. Không có thì không ghi 0. */
function Summary({ day, name, past }: { day: DayView; name: string; past: boolean }) {
  const { minutes, line } = dayLine(day, name);
  if (!minutes && !line) {
    // Chưa có gì: một dải gọn, không để khối to trống.
    return (
      <section className={`${s.summary} ${s.slim}`} aria-label="Tổng quan trong ngày" data-testid="today-summary">
        <img src="/lac/hint.webp" alt="" width={52} height={56} />
        <div className={s.grow}>
          <p>{past ? "Ngày này app không ghi gì." : `Hôm nay ${name} chưa làm gì với Lạc.`}</p>
          {!past && <Link className={s.link} href="/phu-huynh/hanh-trinh">Xem hành trình của {name}</Link>}
        </div>
      </section>
    );
  }
  return (
    <section className={s.summary} aria-label="Tổng quan trong ngày" data-testid="today-summary">
      <div className={s.row}>
        <img src="/lac/success.webp" alt="" width={84} height={84} />
        {minutes ? <p className={s.grow}><strong>{minutes} phút</strong><span className={s.muted}>con ngồi học với Lạc</span></p>
          : <p className={s.grow} data-user-text="">{line}</p>}
      </div>
      {!!minutes && line && <p data-user-text="">{line}</p>}
    </section>
  );
}
