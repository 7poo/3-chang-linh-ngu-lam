"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { LacSays } from "@/components/Lac";
import { Empty, PageHeader, StatusChip } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { TaskAction } from "@/lib/tasks";
import { Progress, StepCard, StepList } from "../StepGuide";
import css from "../guide.module.css";

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const { tasks, ready, act } = useStore();
  const [error, setError] = useState<string | null>(null);
  const [hintFor, setHintFor] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [adultNote, setAdultNote] = useState(false);
  const task = tasks.find((t) => t.id === id && t.status !== "draft");

  if (!ready || !task) {
    return (
      <div className="narrow stack">
        <PageHeader title="Việc của con" back="/viec-hom-nay" />
        {!ready ? <p className="muted" role="status">Đang mở việc của con…</p> : (
          <Empty>
            <p>Mình không tìm thấy việc này.</p>
            <Link className="btn primary" href="/viec-hom-nay">Về việc hôm nay</Link>
          </Empty>
        )}
      </div>
    );
  }

  const run = (action: TaskAction) => {
    const message = act(task.id, "child", action);
    setError(message);
    if (!message) setChecked(false);
  };
  const current = task.steps.find((s) => !s.done);
  const reopened = [...task.events].reverse().find((e) => e.type === "reopen" || e.type === "reopen_confirmed");

  const helpButton = (
    <button type="button" className="btn" onClick={() => run({ type: task.needsHelp ? "resolve_help" : "ask_help" })}>
      <Icon name={task.needsHelp ? "check" : "help"} />{task.needsHelp ? "Đã được giúp" : "Con cần người lớn"}
    </button>
  );

  return (
    <div className="narrow stack">
      <PageHeader title={task.title} back="/viec-hom-nay" />
      <div className="row">
        <StatusChip status={task.status} />
        {task.needsHelp && <span className="chip gold">Cần người lớn</span>}
        {task.paused && <span className="chip">Tạm dừng</span>}
      </div>

      {task.feedback.length > 0 && (
        <section className="note">
          <h2>Lời nhắn của ba mẹ</h2>
          {[...task.feedback].reverse().map((f, i) => <p key={f.at + i} className={css.title}>{f.text}</p>)}
        </section>
      )}
      {error && <p className="error" role="alert">{error}</p>}

      {task.status === "assigned" && (
        <>
          <LacSays pose="welcome">Khi con sẵn sàng, mình cùng làm từng bước nhé.</LacSays>
          <button type="button" className="btn primary block" onClick={() => run({ type: "start" })}><Icon name="play" />Bắt đầu</button>
          <button type="button" className="btn block" aria-expanded={adultNote} onClick={() => setAdultNote(!adultNote)}>
            <Icon name="help" />Con cần người lớn
          </button>
          {adultNote && <p className="note" role="status">Con hỏi người lớn an toàn ở gần nhé. Việc này chưa bắt đầu nên app chưa báo cho ba mẹ.</p>}
          <StepList steps={task.steps} />
        </>
      )}

      {task.status === "in_progress" && (
        <>
          {reopened?.actor === "parent" && (
            <p className="note">Ba mẹ nhờ con xem lại việc này.{reopened.detail ? ` Lý do: ${reopened.detail}` : ""}</p>
          )}
          {task.needsHelp && (
            <p className="note" role="status">Ba mẹ sẽ thấy con cần giúp khi mở app. Nếu cần ngay, con tìm người lớn an toàn ở gần nhé.</p>
          )}
          <Progress steps={task.steps} />

          {task.paused ? (
            <>
              <LacSays pose="welcome">Được, con có thể nghỉ ở đây.</LacSays>
              <button type="button" className="btn primary block" onClick={() => run({ type: "resume" })}><Icon name="play" />Làm tiếp</button>
              <div className="row">{helpButton}</div>
            </>
          ) : (
            <>
              {current ? (
                <StepCard steps={task.steps} step={current} hintOpen={hintFor === current.id}
                  onHint={() => {
                    if (hintFor !== current.id) run({ type: "ask_hint", stepId: current.id });
                    setHintFor(hintFor === current.id ? null : current.id);
                  }}
                  onDone={() => run({ type: "mark_step_done", stepId: current.id })} />
              ) : (
                <section className="card stack">
                  <h2>{task.steps.length ? "Con xem lại danh sách nhé" : "Khi làm xong, con báo nhé"}</h2>
                  {task.steps.length > 0 && <ul>{task.steps.map((s) => <li key={s.id} className={css.title}>{s.label}</li>)}</ul>}
                  <label className={css.check}>
                    <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
                    {task.steps.length ? "Con đã xem lại và làm các bước trên" : "Con đã làm việc này"}
                  </label>
                  <button type="button" className="btn primary block" disabled={!checked} onClick={() => run({ type: "child_report_done" })}>
                    <Icon name="check" />Con báo đã xong
                  </button>
                </section>
              )}
              <div className="row">
                {helpButton}
                <button type="button" className="btn" onClick={() => run({ type: "pause" })}><Icon name="pause" />Tạm dừng</button>
              </div>
            </>
          )}
          <StepList steps={task.steps} currentId={current?.id}
            action={task.paused ? undefined : { label: "Bỏ đánh dấu", show: (s) => s.done, run: (s) => run({ type: "undo_step", stepId: s.id }) }} />
          {task.kind === "hoc" && <Link className="btn ghost" href="/hoi-bai">Hỏi bài</Link>}
        </>
      )}

      {task.status === "child_reported_done" && (
        <>
          <LacSays pose="success">Mình đã ghi nhận con báo xong. Ba mẹ có thể xem tiến độ.</LacSays>
          <Link className="btn primary block" href="/viec-hom-nay">Về việc hôm nay</Link>
          <StepList steps={task.steps} action={{ label: "Làm lại bước này", show: () => true, run: (s) => run({ type: "reopen", stepId: s.id }) }} />
          <button type="button" className="btn ghost" onClick={() => run({ type: "reopen" })}>Con muốn mở lại việc này</button>
        </>
      )}

      {task.status === "parent_confirmed" && (
        <>
          <LacSays pose="success">Ba mẹ đã xác nhận việc này. Con có thể nghỉ ở đây.</LacSays>
          <Link className="btn primary block" href="/viec-hom-nay">Về việc hôm nay</Link>
          <StepList steps={task.steps} />
        </>
      )}

      {task.status === "cancelled" && (
        <>
          <LacSays pose="welcome">Việc này đã được hủy. Con không cần làm nữa.</LacSays>
          <Link className="btn primary block" href="/viec-hom-nay">Về việc hôm nay</Link>
        </>
      )}
    </div>
  );
}
