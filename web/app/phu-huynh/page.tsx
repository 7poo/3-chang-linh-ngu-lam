"use client";
import Link from "next/link";
import { Empty, PageHeader, StatusChip } from "@/components/ui";
import { today, useStore, type Session } from "@/lib/store";
import { actionLabel, statusLabel, type Task, type TaskStatus } from "@/lib/tasks";
import { formatDay, formatTime, isOverdue, kindLabel, summarize } from "./_components/format";
import styles from "./parent.module.css";

const order: TaskStatus[] = ["assigned", "in_progress", "child_reported_done", "parent_confirmed", "cancelled", "draft"];
const support = ["Chưa dùng gợi ý", "Định hướng", "Gợi ý cụ thể", "Ví dụ tương tự", "Xem cách làm"];
const outcome: Record<Session["outcome"], string> = { active: "Đang mở", completed: "Đã kết thúc", ended: "Đã dừng" };
const sessionKind: Record<Session["kind"], string> = { "hoi-bai": "Hỏi bài", cap: "Hướng dẫn chuẩn bị cặp" };

/** Hỏi bài lưu mức gợi ý cao nhất; hướng dẫn chuẩn bị cặp lưu số bước đã xem gợi ý. */
const supportText = (s: Session) =>
  s.kind === "cap"
    ? s.supportLevel ? `Đã xem gợi ý ở ${s.supportLevel} bước` : "Chưa dùng gợi ý"
    : `Mức hỗ trợ: ${support[Math.min(s.supportLevel, support.length - 1)]}`;

function TaskLink({ task, note }: { task: Task; note?: string }) {
  return (
    <Link href={`/phu-huynh/viec/${task.id}`} className={styles.item}>
      <strong>{task.title}</strong>
      {note && <span>{note}</span>}
      <span className="row">
        <StatusChip status={task.status} />
        {task.needsHelp && <span className="chip brand">Cần người lớn</span>}
        {task.paused && <span className="chip">Tạm dừng</span>}
        {isOverdue(task) && <span className="chip gold">Quá ngày dự kiến</span>}
        <span className="muted small">{kindLabel[task.kind]} · ngày {formatDay(task.dueDate)}</span>
      </span>
    </Link>
  );
}

export default function ParentOverview() {
  const { child, tasks, sessions } = useStore();
  const help = tasks.filter((t) => t.needsHelp);
  const waiting = tasks.filter((t) => t.status === "child_reported_done");
  const isToday = (iso: string) => new Date(iso).toLocaleDateString("en-CA") === today();
  const helpSessions = sessions.filter((s) => s.askedAdult && (s.outcome === "active" || isToday(s.startedAt)));
  const summaries = tasks.flatMap((task) => {
    const text = summarize(task, child.nickname);
    return text ? [{ task, text }] : [];
  });
  const asked = sessions.filter((s) => s.kind === "hoi-bai").length;

  return (
    <div className="stack">
      <PageHeader title={`Tổng quan của ${child.nickname}`} sub="Bản thử, dữ liệu giả."
        actions={<Link href="/phu-huynh/giao-viec" className="btn primary">Giao việc</Link>} />

      <section className="card stack" aria-labelledby="chu-y">
        <h2 id="chu-y">Việc cần chú ý</h2>
        {!help.length && !waiting.length && !helpSessions.length && <p className="muted">Hiện không có việc cần giúp hay chờ xác nhận.</p>}
        {help.map((t) => <TaskLink key={t.id} task={t} note="Con đang cần người lớn giúp." />)}
        {helpSessions.map((s) => (
          <p key={s.id} className="note">
            Con đã bấm cần người lớn trong một phiên ({sessionKind[s.kind]}, {formatTime(s.startedAt)}). Ba mẹ hỏi con trực tiếp nhé.
          </p>
        ))}
        {waiting.map((t) => <TaskLink key={t.id} task={t} note="Con tự báo xong, đang chờ ba mẹ xác nhận." />)}
      </section>

      <section className="card stack" aria-labelledby="tom-tat">
        <h2 id="tom-tat">Tóm tắt có nguồn</h2>
        {!summaries.length && <p className="muted">Chưa có cập nhật nào từ con để tóm tắt.</p>}
        {summaries.map(({ task, text }) => (
          <div key={task.id} className={styles.item}>
            <p>{text}</p>
            <details>
              <summary>Nguồn: sự kiện của việc “{task.title}”</summary>
              <ul className="small">
                {task.events.filter((e) => e.actor === "child" || e.type === "confirm").map((e, i) => (
                  <li key={i}>{formatTime(e.at)}: {actionLabel[e.type]}{e.detail ? ` (${e.detail})` : ""}</li>
                ))}
              </ul>
              <Link href={`/phu-huynh/viec/${task.id}`}>Mở chi tiết việc</Link>
            </details>
          </div>
        ))}
      </section>

      <section className="card stack" aria-labelledby="viec">
        <h2 id="viec">Việc đã tạo</h2>
        <div className="row">
          {order.map((s) => <span key={s} className="chip">{statusLabel[s]}: {tasks.filter((t) => t.status === s).length}</span>)}
        </div>
        {!tasks.length && <Empty>Chưa có việc nào. <Link href="/phu-huynh/giao-viec">Giao một việc</Link></Empty>}
        {order.map((s) => {
          const list = tasks.filter((t) => t.status === s);
          if (!list.length) return null;
          return (
            <div key={s} className={styles.group}>
              <h3>{statusLabel[s]}{s === "child_reported_done" ? " (chưa được ba mẹ xác nhận)" : ""}</h3>
              {list.map((t) => <TaskLink key={t.id} task={t} />)}
            </div>
          );
        })}
      </section>

      <section className="card stack" aria-labelledby="phien">
        <h2 id="phien">Phiên hướng dẫn</h2>
        <p className="muted small">
          Tách riêng với việc được giao. Kết thúc một phiên không có nghĩa là con đã làm xong việc hay đã thành thạo.
          Nội dung bài và trò chuyện không hiển thị ở đây.
        </p>
        {!sessions.length ? <Empty>Chưa có phiên hướng dẫn nào.</Empty> : (
          <>
            <p><strong>Số lần hỏi bài: {asked}</strong> · Phiên chuẩn bị cặp: {sessions.length - asked}</p>
            <ul className="list">
              {sessions.map((s) => (
                <li key={s.id} className={styles.item}>
                  <span><strong>{sessionKind[s.kind]}</strong> <span className="muted small">{formatTime(s.startedAt)}</span></span>
                  <span className="row">
                    <span className="chip">{outcome[s.outcome]}</span>
                    <span className="chip">{supportText(s)}</span>
                    {s.askedAdult && <span className="chip brand">Đã cần người lớn</span>}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
