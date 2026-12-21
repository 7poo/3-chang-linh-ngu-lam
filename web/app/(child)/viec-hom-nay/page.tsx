"use client";
import Link from "next/link";
import { Lac, LacSays } from "@/components/Lac";
import { Empty, PageHeader, StatusChip } from "@/components/ui";
import { useStore, today } from "@/lib/store";
import type { Task } from "@/lib/tasks";
import { Progress } from "./StepGuide";
import css from "./guide.module.css";

const shortDate = (d: string) => d.split("-").reverse().slice(0, 2).join("/");
const open = (t: Task) => t.status === "assigned" || t.status === "in_progress";

export default function TodayTasks() {
  const { tasks, ready } = useStore();
  const visible = tasks.filter((t) => t.status !== "draft" && t.status !== "cancelled");
  const now = today();
  // Quá ngày chỉ suy ra từ dueDate, không phải một trạng thái và không phải thất bại.
  const groups = [
    { title: "Hôm nay", items: visible.filter((t) => t.dueDate === now) },
    { title: "Từ những ngày trước", items: visible.filter((t) => t.dueDate < now && open(t)) },
    { title: "Đang chờ ba mẹ xem", items: visible.filter((t) => t.dueDate < now && t.status === "child_reported_done") },
  ].filter((g) => g.items.length);

  return (
    <div className="narrow stack">
      <PageHeader title="Việc hôm nay" back="/" />
      {!ready ? <p className="muted" role="status">Đang mở việc của con…</p> : groups.length === 0 ? (
        <Empty>
          <div className="stack" style={{ alignItems: "center" }}>
            <Lac pose="welcome" size={120} />
            <p>Hôm nay chưa có việc nào được giao. Con vẫn có thể hỏi bài hoặc xem checklist mẫu.</p>
            <div className="row" style={{ justifyContent: "center" }}>
              <Link className="btn primary" href="/hoi-bai">Hỏi bài</Link>
              <Link className="btn" href="/chuan-bi-cap">Mở checklist mẫu</Link>
            </div>
          </div>
        </Empty>
      ) : (
        <>
          <LacSays pose="welcome" size={80}>Con chọn một việc để xem nhé.</LacSays>
          {groups.map((g) => (
            <section key={g.title} className="stack">
              <h2>{g.title}</h2>
              <ul className="list">
                {g.items.map((t) => (
                  <li key={t.id}>
                    <Link href={`/viec-hom-nay/${t.id}`} className="card">
                      <h3 className={css.title}>{t.title}</h3>
                      <div className="row">
                        <StatusChip status={t.status} />
                        {t.needsHelp && <span className="chip gold">Cần người lớn</span>}
                        {t.paused && <span className="chip">Tạm dừng</span>}
                        {t.dueDate < now && <span className="chip">Ngày dự kiến {shortDate(t.dueDate)}</span>}
                      </div>
                      <Progress steps={t.steps} />
                      {t.feedback.length > 0 && <p className="note">Lời nhắn của ba mẹ: {t.feedback[t.feedback.length - 1].text}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <div className="row">
            <Link className="btn" href="/hoi-bai">Hỏi bài</Link>
            <Link className="btn" href="/chuan-bi-cap">Checklist mẫu</Link>
          </div>
        </>
      )}
    </div>
  );
}
