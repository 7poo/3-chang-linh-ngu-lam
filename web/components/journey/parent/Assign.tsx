"use client";
// Trang phụ mở từ Hôm nay: xem và quản lý việc đang chờ; giao cho ngày khác.
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { artFor, TaskArt } from "@/components/scene";
import { today, useStore } from "@/lib/store";
import type { Task } from "@/lib/tasks";
import { addDays, dm } from "../words";
import { Give } from "./Give";
import { useTaskRun } from "./hooks";
import { KidBar } from "./KidBar";
import s from "./parent.module.css";

export function Assign() {
  const { tasks, ready } = useStore();
  const { run, busy, error } = useTaskRun();
  const now = today();
  const [day, setDay] = useState(now);
  const open = tasks.filter((t) => (t.status === "assigned" || t.status === "in_progress" || t.status === "child_reported_done") && (t.needsHelp || t.dueDate >= now || t.origin !== "child"))
    .sort((a, b) => Number(b.status === "child_reported_done") - Number(a.status === "child_reported_done") || a.dueDate.localeCompare(b.dueDate));
  const due = (t: Task) => (t.dueDate === now ? "Hôm nay" : dm(t.dueDate));

  return (
    <div className={s.page} data-testid="assign">
      <Link href="/phu-huynh" className={s.link}><Icon name="back" size={20} />Hôm nay</Link>
      <KidBar title="Việc" />
      <div className={s.cols}>
        <section className={s.card} aria-label="Việc đang chờ">
          <h2>Đang chờ</h2>
          {!ready ? <p className={s.muted} role="status">Đang tải…</p> : open.length === 0 ? <p className={s.muted}>Chưa có việc nào.</p> : (
            <ul className={s.asks} aria-label="Việc đang chờ con làm">
              {open.map((t) => (
                <li key={t.id}>
                  <div className={s.askHead}>
                    <TaskArt category={artFor(t)} task={t.title} size={48} />
                    <p><span data-user-text="">{t.title}</span><small>{t.status === "child_reported_done" ? "Con báo xong" : t.needsHelp ? "Con cần giúp" : due(t)}</small></p>
                  </div>
                  <div className={s.askActs}>
                    {t.status === "child_reported_done" ? (
                      <>
                        <button type="button" className={s.primary} disabled={busy} onClick={() => void run(t, { type: "confirm" })} aria-label={`Đồng ý: ${t.title}`}><Icon name="check" size={20} strokeWidth={3} />Đồng ý</button>
                        <button type="button" className={s.link} disabled={busy} onClick={() => void run(t, { type: "reopen" })} aria-label={`Chưa, làm lại: ${t.title}`}>Chưa</button>
                      </>
                    ) : t.needsHelp ? <button type="button" className={s.link} disabled={busy} onClick={() => void run(t, { type: "resolve_help" })}>Đã giúp</button>
                      : <button type="button" className={s.link} disabled={busy} onClick={() => void run(t, { type: "cancel" })} aria-label={`Bỏ việc: ${t.title}`}>Bỏ</button>}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {error && <p className="error" role="alert">{error}</p>}
        </section>
        <section className={s.card} aria-label="Giao việc">
          <div className={s.when} role="group" aria-label="Làm ngày nào">
            <button type="button" aria-pressed={day === now} onClick={() => setDay(now)}>Hôm nay</button>
            <button type="button" aria-pressed={day === addDays(now, 1)} onClick={() => setDay(addDays(now, 1))}>Ngày mai</button>
            <input type="date" aria-label="Chọn ngày khác" value={day} min={now} onChange={(e) => setDay(e.target.value || now)} />
          </div>
          <Give dueDate={day} big />
        </section>
      </div>
    </div>
  );
}
