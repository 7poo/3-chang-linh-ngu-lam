"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Empty, PageHeader, StatusChip } from "@/components/ui";
import { useStore } from "@/lib/store";
import { actionLabel, type Task, type TaskAction } from "@/lib/tasks";
import { ConfirmButton } from "../../_components/ConfirmButton";
import { formatDay, formatTime, isOverdue, kindLabel } from "../../_components/format";
import styles from "../../parent.module.css";

export default function ParentTaskPage() {
  const { id } = useParams<{ id: string }>();
  const { tasks, ready } = useStore();
  const task = tasks.find((t) => t.id === id);
  if (!ready) return <p className="muted" role="status">Đang tải…</p>;
  if (!task) return <Empty>Không tìm thấy việc này. <Link href="/phu-huynh">Về tổng quan</Link></Empty>;
  return <Detail key={task.id} task={task} />;
}

function Detail({ task }: { task: Task }) {
  const { act, sendFeedback, child } = useStore();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [stepId, setStepId] = useState(task.steps[0]?.id ?? "");
  const [reopenReason, setReopenReason] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [message, setMessage] = useState("");
  const s = task.status;

  function run(action: TaskAction, success: string) {
    const failed = act(task.id, "parent", action);
    setError(failed ?? "");
    setStatus(failed ? "" : success);
    return !failed;
  }

  const stepSelect = task.steps.length > 0 && (
    <label className="field">
      Bước cần làm lại
      <select className="input" value={stepId} onChange={(e) => setStepId(e.target.value)}>
        {task.steps.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
      </select>
    </label>
  );

  return (
    <div className="stack narrow">
      <PageHeader title={task.title} back="/phu-huynh" sub={`${kindLabel[task.kind]} · ngày ${formatDay(task.dueDate)}`} />
      <div className="row">
        <StatusChip status={s} />
        {task.needsHelp && <span className="chip brand">Cần người lớn</span>}
        {task.paused && <span className="chip">Tạm dừng</span>}
        {isOverdue(task) && <span className="chip gold">Quá ngày dự kiến</span>}
      </div>
      {task.needsHelp && <p className="note">{child.nickname} đang cần người lớn. Ba mẹ hỏi con trực tiếp hoặc gửi lời nhắn bên dưới.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <p className="muted" role="status">{status}</p>

      <section className="card stack" aria-labelledby="buoc">
        <h2 id="buoc">Các bước</h2>
        {!task.steps.length && <p className="muted">Việc này không chia bước.</p>}
        <ol className="list">
          {task.steps.map((x) => (
            <li key={x.id} className={styles.item}>
              <span>{x.label}</span>
              <span>
                {x.done ? <span className="chip ok"><Icon name="check" size={14} />Con đã đánh dấu</span> : <span className="chip">Chưa đánh dấu</span>}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card stack" aria-labelledby="thao-tac">
        <h2 id="thao-tac">Ba mẹ có thể làm</h2>
        {s === "draft" && (
          <>
            <p>Bản nháp: con chưa thấy việc này.</p>
            <div><button type="button" className="btn primary" onClick={() => run({ type: "assign" }, "Đã giao việc.")}>Giao cho con</button></div>
          </>
        )}
        {s === "child_reported_done" && (
          <>
            <p>Con tự báo xong. Đây chưa phải xác nhận của ba mẹ.</p>
            <div><button type="button" className="btn primary" onClick={() => run({ type: "confirm" }, "Ba mẹ đã xác nhận.")}>Xác nhận đã xong</button></div>
            {stepSelect}
            <div>
              <button type="button" className="btn" onClick={() => run({ type: "reopen", stepId: stepId || undefined }, "Đã mở lại việc cho con.")}>
                {task.steps.length ? "Yêu cầu làm lại bước này" : "Yêu cầu con làm tiếp"}
              </button>
            </div>
          </>
        )}
        {s === "parent_confirmed" && (
          <form className="stack" onSubmit={(e) => {
            e.preventDefault();
            if (run({ type: "reopen_confirmed", reason: reopenReason, stepId: stepId || undefined }, "Đã mở lại việc. Lần xác nhận cũ vẫn còn trong lịch sử.")) setReopenReason("");
          }}>
            {stepSelect}
            <label className="field">
              Lý do mở lại (bắt buộc)
              <textarea className="input" required maxLength={200} value={reopenReason} onChange={(e) => setReopenReason(e.target.value)} />
            </label>
            <div><button type="submit" className="btn">Mở lại sau xác nhận</button></div>
          </form>
        )}
        {s === "cancelled" && <p>Việc đã hủy. <Link href="/phu-huynh/giao-viec">Giao việc mới</Link></p>}
        {s !== "cancelled" && s !== "parent_confirmed" && (
          <>
            <ConfirmButton label="Hủy việc" question="Hủy việc này? Việc đã hủy không mở lại được." confirmLabel="Xác nhận hủy"
              onConfirm={() => run({ type: "cancel", reason: cancelReason.trim() || undefined }, "Đã hủy việc.")}>
              <label className="field">
                Lý do hủy (không bắt buộc)
                <input className="input" maxLength={200} value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} />
              </label>
            </ConfirmButton>
          </>
        )}
      </section>

      {(s === "draft" || s === "assigned" || s === "in_progress") && (
        <EditForm key={task.version} task={task} onSave={(patch) => run({ type: "edit", ...patch }, "Đã lưu thay đổi.")} />
      )}

      <section className="card stack" aria-labelledby="loi-nhan">
        <h2 id="loi-nhan">Lời nhắn cho con</h2>
        {task.feedback.length > 0 && (
          <ul className="list">
            {task.feedback.map((f, i) => (
              <li key={i} className={styles.item}><span>{f.text}</span><span className="muted small">{formatTime(f.at)}</span></li>
            ))}
          </ul>
        )}
        {s === "draft" || s === "cancelled" ? (
          <p className="muted">{s === "draft" ? "Giao việc trước rồi mới gửi lời nhắn được." : "Việc đã hủy nên không gửi thêm lời nhắn."}</p>
        ) : (
          <form className="stack" onSubmit={(e) => {
            e.preventDefault();
            if (!message.trim()) { setStatus(""); return setError("Cần nhập nội dung lời nhắn."); }
            sendFeedback(task.id, message.trim());
            setMessage("");
            setError("");
            setStatus("Đã lưu lời nhắn. Con thấy khi mở ứng dụng.");
          }}>
            <label className="field">
              Lời nhắn ngắn
              <textarea className="input" maxLength={200} value={message} onChange={(e) => setMessage(e.target.value)} />
            </label>
            <div><button type="submit" className="btn">Gửi lời nhắn</button></div>
            <p className="muted small">Gửi lời nhắn không tự xác nhận việc.</p>
          </form>
        )}
      </section>

      <section className="card stack" aria-labelledby="lich-su">
        <h2 id="lich-su">Lịch sử</h2>
        <ol className="list">
          {task.events.map((e, i) => (
            <li key={i} className={styles.item}>
              <span><strong>{actionLabel[e.type] ?? e.type}</strong> · {e.actor === "parent" ? "Ba mẹ" : child.nickname}</span>
              {e.detail && <span>{e.type === "cancel" || e.type === "reopen_confirmed" ? "Lý do" : "Bước"}: {e.detail}</span>}
              <span className="muted small">{formatTime(e.at)}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function EditForm({ task, onSave }: { task: Task; onSave(patch: { title: string; dueDate: string; stepLabels: string[] }): void }) {
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.dueDate);
  const [steps, setSteps] = useState(task.steps.map((x) => x.label).join("\n"));
  const [agreed, setAgreed] = useState(false);
  const started = task.status === "in_progress";

  return (
    <details className="card">
      <summary><strong>Sửa việc</strong></summary>
      <form className="stack" style={{ marginTop: 12 }} onSubmit={(e) => {
        e.preventDefault();
        onSave({ title, dueDate, stepLabels: steps.split("\n") });
      }}>
        <label className="field">
          Tiêu đề
          <input className="input" required maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="field">
          Ngày dự kiến
          <input className="input" type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </label>
        <label className="field">
          Các bước (mỗi dòng một bước)
          <textarea className="input" value={steps} onChange={(e) => setSteps(e.target.value)} />
        </label>
        {started && (
          <label className="row">
            <input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span className="grow">Con đã bắt đầu việc này. Ba mẹ vẫn muốn sửa. Bước đổi nội dung sẽ cần đánh dấu lại.</span>
          </label>
        )}
        <div><button type="submit" className="btn">Lưu thay đổi</button></div>
      </form>
    </details>
  );
}
