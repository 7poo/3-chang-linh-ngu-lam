"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Empty, Skeleton } from "@/components/ui";
import { AdultSign } from "@/components/visual/AdultSign";
import { StatusChip } from "@/components/visual/StatusChip";
import { illustrationSrc, taskIllustration } from "@/components/visual/logic-b";
import { clampWords } from "@/components/visual/visualLogic";
import { dueDateProblem, lastAssignableDay, newKey, shiftDay } from "@/lib/api";
import { safeBack } from "@/lib/overview";
import { useStore } from "@/lib/store";
import { CATEGORY_INFO, categoryOf } from "@/lib/task-catalog";
import { eventLabel, inLog, planSentence, type Task, type TaskAction } from "@/lib/tasks";
import { ConfirmButton } from "../../_components/ConfirmButton";
import { PARENT_LABEL, chipOf, formatClock, isOverdue } from "../../_components/format";
import s from "../../giaoviec.module.css";
import t from "./detail.module.css";

const PRAISE = ["Giỏi lắm!", "Cố lên con!", "Ba mẹ tin con!"];
/** PH17: câu ba mẹ có thể hỏi con. Chỉ gửi khi ba mẹ chọn rồi bấm gửi. */
const ASK = ["Con đang vướng ở đâu?", "Con thử làm gì rồi?", "Con muốn ba mẹ giúp phần nào?"];
const LOG_SHOWN = 2;

export default function ParentTaskPage() {
  return <Suspense fallback={<Skeleton label="Đang tải…" rows={3} />}><TaskPage /></Suspense>;
}

function TaskPage() {
  const { id } = useParams<{ id: string }>();
  const { tasks, ready, fetchTask } = useStore();
  const task = tasks.find((t) => t.id === id);
  const [tried, setTried] = useState(false);
  // Việc ngoài cửa sổ ngày: hỏi thẳng máy chủ trước khi báo không tìm thấy.
  useEffect(() => { if (ready && !task && !tried) fetchTask(id).finally(() => setTried(true)); }, [ready, task, tried, fetchTask, id]);
  if (!ready || (!task && !tried)) return <Skeleton label="Đang tải…" rows={3} />;
  if (!task) return <Empty>Không thấy việc này. <Link href="/phu-huynh">Về Hôm nay</Link></Empty>;
  return <Detail key={task.id} task={task} />;
}

function Detail({ task }: { task: Task }) {
  const { act, sendFeedback, child, mode, busy, api, activeChildId, tasks } = useStore();
  const demo = mode === "demo";
  const msgKey = useRef(newKey());
  const msgInput = useRef<HTMLInputElement>(null);
  const [history, setHistory] = useState<{ at: string; text: string; type: string }[]>([]);
  const stamp = tasks.find((t) => t.id === task.id)?.version;
  useEffect(() => {
    if (demo || !activeChildId) return;
    api.summary(activeChildId, new Date().toLocaleDateString("en-CA")).then((d) => setHistory(d.items.filter((i) => i.taskId === task.id).map((i) => ({ at: i.at, text: i.text, type: i.type }))), () => {});
  }, [demo, api, activeChildId, task.id, stamp]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [stepId, setStepId] = useState(task.status === "child_reported_done" ? "" : task.steps[0]?.id ?? "");
  const [panel, setPanel] = useState(false); // mở bảng "xem lại" (con báo xong) hoặc "mở lại" (đã xác nhận)
  const [reopenReason, setReopenReason] = useState("");
  const [askReason, setAskReason] = useState("");
  const [message, setMessage] = useState("");
  const [logAll, setLogAll] = useState(false);
  const [hints, setHints] = useState(false);
  const st = task.status;
  // "" chỉ hợp lệ khi con báo xong (lựa chọn "Cả việc"); còn lại phải là một bước có thật,
  // nên giá trị hiển thị luôn bằng giá trị gửi đi.
  const stepValue = task.steps.some((x) => x.id === stepId) || (stepId === "" && st === "child_reported_done")
    ? stepId : task.steps[0]?.id ?? "";

  const [retry, setRetry] = useState<(() => void) | null>(null);
  async function run(action: TaskAction, success: string) {
    setStatus("Đang gửi");
    const failed = await act(task.id, "parent", action);
    setError(failed ?? "");
    setStatus(failed ? "" : success);
    setRetry(failed ? () => () => void run(action, success) : null);
    return !failed;
  }

  /** Chọn bước cần làm lại: các chip có hình, một lựa chọn. */
  const stepPick = task.steps.length > 0 && (
    <div className={s.radios} role="radiogroup" aria-label="Bước cần làm lại">
      {st === "child_reported_done" && (
        <label className={s.opt}><input type="radio" name="buoc" checked={stepValue === ""} onChange={() => setStepId("")} /><Icon name="refresh" size={18} /><span>Cả việc</span></label>
      )}
      {task.steps.map((x, i) => (
        <label key={x.id} className={s.opt} title={x.label}>
          <input type="radio" name="buoc" aria-label={x.label} checked={stepValue === x.id} onChange={() => setStepId(x.id)} />
          <strong aria-hidden="true">{i + 1}</strong><span aria-hidden="true">{clampWords(x.label, 3)}</span>
        </label>
      ))}
    </div>
  );

  const back = safeBack(useSearchParams().get("ve"));
  const open = task.steps.find((x) => !x.done);
  const reportedAt = history.find((h) => h.type === "child_report_done")?.at ?? task.events.filter((e) => e.type === "child_report_done").at(-1)?.at;
  const confirmedAt = history.find((h) => h.type === "confirm" || h.type === "parent_confirm")?.at ?? task.events.filter((e) => e.type === "confirm").at(-1)?.at;
  const assignedAt = st === "draft" ? undefined : task.events.find((e) => e.type === "assign")?.at;
  const needHelp = task.needsHelp && st !== "parent_confirmed";
  const nextOpen = st === "assigned" || st === "in_progress";
  const tone = needHelp ? s.stateHelp : st === "child_reported_done" ? s.stateWait : st === "parent_confirmed" ? s.stateDone : "";

  // Lịch sử gọn: gộp nhật ký của máy chủ (hôm nay) và sự kiện của việc; hiện 2 dòng, "+N" mở thêm.
  // Một nguồn thôi (sự kiện của việc); nhật ký của máy chủ chỉ dùng khi việc chưa có sự kiện, để không lặp dòng.
  const events = task.events.filter(inLog).map((e) => ({
    text: `${eventLabel(e)} · ${e.actor === "parent" ? "Ba mẹ" : child.nickname}${e.detail ? ` · ${e.detail}` : ""}`, at: e.at,
  }));
  const log = events.length || demo ? events : history.map((h) => ({ text: h.text, at: h.at }));
  const logShown = logAll ? log : log.slice(0, LOG_SHOWN);

  async function sendMessage() {
    if (!message.trim()) { setStatus(""); return setError("Chọn hoặc gõ lời nhắn."); }
    setStatus("Đang gửi");
    // Cùng khóa khi gửi lại sau lỗi mạng: lời nhắn không bị lưu hai lần.
    const failed = await sendFeedback(task.id, message.trim(), msgKey.current);
    if (failed) { setStatus(""); return setError(failed); }
    msgKey.current = newKey();
    setMessage("");
    setError("");
    setStatus(`Đã gửi cho ${child.nickname}`);
    msgInput.current?.focus(); // giữ focus trong vùng gửi (nút vừa bị khóa lúc gửi nên không thể giữ focus ở nút)
  }

  // Một vùng gửi duy nhất dùng chung `message`: ở hộp "cần giúp" khi bé cần giúp, ở khối "Lời nhắn" còn lại.
  const compose = (
    <form className={s.sendRow} onSubmit={(e) => { e.preventDefault(); void sendMessage(); }}>
      <input ref={msgInput} className="input" aria-label="Lời nhắn ngắn" placeholder="Nhắn con" maxLength={200} value={message} onChange={(e) => setMessage(e.target.value)} />
      <button type="submit" className={`btn ${message.trim() ? "primary" : ""} ${s.sendBtn}`} aria-label="Gửi lời nhắn" disabled={busy}><Icon name="send" size={20} />Gửi</button>
    </form>
  );

  const StepList = () => (
    <ol className={s.stepList}>
      {task.steps.map((x) => (
        <li key={x.id}>
          <span className={`${s.mark} ${x.done ? s.markDone : nextOpen && x === open ? s.markNext : ""}`} role="img" aria-label={x.done ? "Con đã đánh dấu" : "Chưa đánh dấu"}>
            {x.done ? <Icon name="check" size={16} strokeWidth={3} /> : null}
          </span>
          <span className="grow">{x.label}{hints && x.hint && <small className={t.hint}>{x.hint}</small>}</span>
          {nextOpen && !needHelp && x === open && <span className={s.nextTag}>Bước tiếp theo</span>}
        </li>
      ))}
    </ol>
  );

  const hintButton = task.steps.some((x) => x.hint) && (
    <button type="button" className={t.hintBtn} aria-pressed={hints} onClick={() => setHints(!hints)}><Icon name="bulb" size={18} />Gợi ý cho con</button>
  );
  const category = CATEGORY_INFO[categoryOf(task)].label;

  return (
    <div className={s.page}>
      <header className={s.head}>
        <Link href={back} className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
        <h1 data-user-text="">{task.title}</h1>
        <img className={s.kindArt} src={illustrationSrc(taskIllustration(task))} alt={needHelp ? category : ""} />
      </header>

      <section className={`${s.state} ${tone}`} aria-label="Trạng thái">
        <div className={s.stateRow}>
          <StatusChip status={chipOf(task)} label={PARENT_LABEL[chipOf(task)]} size="lg" />
          {!needHelp && <span className={t.category}>{category}</span>}
          {isOverdue(task) && <span className={s.late}><Icon name="alert" size={16} />Quá hạn</span>}
        </div>
        {assignedAt && <p className={s.who}><Icon name="calendar" size={18} />{task.origin === "child" ? "Con tự chọn" : "Ba mẹ giao"} lúc {formatClock(assignedAt)}</p>}
        {task.plan && (st === "assigned" || st === "in_progress") && <p className={`${s.who} ${t.plan}`}><Icon name="clock" size={18} /><span data-user-text="">Kế hoạch của con: “{planSentence(task.plan, task.title)}”</span></p>}
        {task.needsAdult && (st === "assigned" || st === "in_progress") && <AdultSign />}
        {st === "child_reported_done" && <p className={s.who}><Icon name="clock" size={18} /><span data-user-text="">{child.nickname}</span> tự báo{reportedAt ? ` ${formatClock(reportedAt)}` : ""}</p>}
        {st === "parent_confirmed" && <p className={s.who}><Icon name="shield" size={18} />Ba mẹ{confirmedAt ? ` ${formatClock(confirmedAt)}` : ""}</p>}
      </section>
      {error && (
        <div className="error stack" role="alert">
          <p>{error}</p>
          {retry && <div><button type="button" className="btn" disabled={busy} onClick={retry}>Thử lại</button></div>}
        </div>
      )}
      <p className={s.status} role="status">{status}</p>

      {needHelp && (
        <section className={s.helpBox} aria-labelledby="can-giup">
          <h2 id="can-giup" className={s.sectionTitle}><Icon name="hand" size={22} /><span><span data-user-text="">{child.nickname}</span> đang cần ba mẹ giúp</span></h2>
          {open && <p className={s.nextLine}><strong>Bước tiếp theo:</strong> <span data-user-text="">{open.label}</span></p>}
          <details open={ASK.includes(message)}>
            <summary>Nên hỏi con</summary>
            <div className={s.praise} role="group" aria-label="Gợi ý câu hỏi cho con">
              {ASK.map((q) => <button key={q} type="button" className={s.pchip} aria-pressed={message === q} onClick={() => setMessage(q)}>{q}</button>)}
            </div>
          </details>
          {compose}
        </section>
      )}

      {task.steps.length > 0 && (
        <section className={s.steps} aria-label="Các bước">
          {/* Lúc con cần giúp các bước gập lại: nút gợi ý nằm cùng chỗ với bước, không đứng ngoài mà bấm không thấy gì đổi. */}
          {needHelp ? <details><summary>Xem các bước</summary><StepList />{hintButton}</details> : <><StepList />{hintButton}</>}
        </section>
      )}

      <section className={s.act} aria-label="Thao tác">
        {st === "draft" && (
          <button type="button" className="btn primary" disabled={busy} onClick={() => void run({ type: "assign" }, "Đã giao")}>Giao cho con</button>
        )}
        {st === "child_reported_done" && (
          <>
            <div className={s.btnRow}>
              <button type="button" className="btn primary" aria-label="Xác nhận đã xong" disabled={busy} onClick={() => void run({ type: "confirm" }, "Đã xác nhận")}><Icon name="shield" size={20} />Xác nhận đã xong</button>
              <button type="button" className="btn" aria-expanded={panel} disabled={busy} onClick={() => setPanel(!panel)}><Icon name="refresh" size={20} />Nhờ <span data-user-text="">{child.nickname}</span> làm lại</button>
            </div>
            {panel && (
              <div className={s.panel}>
                <p className={s.panelHead}>Nhờ <span data-user-text="">{child.nickname}</span> xem lại một bước</p>
                {stepPick}
                <input className="input" aria-label="Lời nhờ con xem lại (không bắt buộc)" placeholder="Nhắn con (tùy chọn)" maxLength={200} value={askReason} onChange={(e) => setAskReason(e.target.value)} />
                <button type="button" className="btn" disabled={busy} onClick={async () => {
                  if (await run({ type: "reopen", stepId: stepValue || undefined, reason: askReason.trim() || undefined }, "Đã nhờ con xem lại")) { setAskReason(""); setPanel(false); }
                }}>Gửi cho {child.nickname}</button>
              </div>
            )}
          </>
        )}
        {st === "parent_confirmed" && (panel ? (
          <form className={s.panel} onSubmit={async (e) => {
            e.preventDefault();
            if (await run({ type: "reopen_confirmed", reason: reopenReason, stepId: stepValue || undefined }, "Đã mở lại")) { setReopenReason(""); setPanel(false); }
          }}>
            <div className={s.panelHead}>Mở lại<button type="button" className="icon-btn" aria-label="Đóng" onClick={() => setPanel(false)}><Icon name="close" size={20} /></button></div>
            {stepPick}
            <textarea className="input" aria-label="Lý do mở lại (bắt buộc)" placeholder="Lý do (bắt buộc)" required maxLength={200} value={reopenReason} onChange={(e) => setReopenReason(e.target.value)} />
            <button type="submit" className="btn" disabled={busy}>Mở lại việc</button>
          </form>
        ) : (
          <button type="button" className="btn" disabled={busy} onClick={() => setPanel(true)}><Icon name="refresh" size={20} />Mở lại</button>
        ))}
        {st === "cancelled" && <Link className="btn primary" href="/phu-huynh/giao-viec">Giao việc mới</Link>}
      </section>

      {st !== "draft" && st !== "cancelled" && (!needHelp || task.feedback.length > 0) && (
        <section className="card stack" aria-label="Lời nhắn cho con">
          {!needHelp && (
            <div className={s.praise} role="group" aria-label="Lời động viên mẫu">
              {PRAISE.map((p) => <button key={p} type="button" className={s.pchip} aria-pressed={message === p} onClick={() => setMessage(p)}>{p}</button>)}
            </div>
          )}
          {!needHelp && compose}
          {task.feedback.length > 0 && (
            <ul className={s.sent}>
              {task.feedback.slice(-1).map((f, i) => <li key={i}><span>{f.text}</span><time className="muted small">{formatClock(f.at)}</time></li>)}
            </ul>
          )}
        </section>
      )}

      {(st === "draft" || st === "assigned" || st === "in_progress") && (
        <EditForm key={task.version} task={task} onSave={(patch) => void run({ type: "edit", ...patch }, "Đã lưu")} />
      )}

      {log.length > 0 && (
        <section className="card stack" aria-labelledby="lich-su">
          <h2 id="lich-su" className={s.sectionTitle}>Lịch sử</h2>
          <ol className={s.log}>
            {logShown.map((h, i) => <li key={i}><span>{h.text}</span><time>{formatClock(h.at)}</time></li>)}
          </ol>
          {log.length > LOG_SHOWN && (
            <button type="button" className={s.moreBtn} aria-expanded={logAll} aria-label={logAll ? "Thu gọn" : `Xem thêm ${log.length - LOG_SHOWN}`} onClick={() => setLogAll(!logAll)}>
              {logAll ? "−" : `+${log.length - LOG_SHOWN}`}
            </button>
          )}
        </section>
      )}
      {st !== "cancelled" && st !== "parent_confirmed" && (
        <details className={s.manage}>
          <summary>Quản lý việc</summary>
          <div className={s.cancelRow}>
            <ConfirmButton label="Hủy việc" question="Hủy việc này?" confirmLabel="Xác nhận hủy" onConfirm={() => void run({ type: "cancel" }, "Đã hủy")} />
          </div>
        </details>
      )}
    </div>
  );
}

function EditForm({ task, onSave }: { task: Task; onSave(patch: { title: string; dueDate: string; stepLabels: string[] }): void }) {
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.dueDate);
  const [steps, setSteps] = useState(task.steps.map((x) => x.label).join("\n"));
  const [agreed, setAgreed] = useState(false);
  const [problem, setProblem] = useState("");
  const started = task.status === "in_progress";

  return (
    <details className={`card ${s.edit}`}>
      <summary><Icon name="edit" size={20} />Sửa việc</summary>
      <form className={s.editForm} noValidate onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return setProblem("Cần nhập tên việc.");
        const bad = dueDateProblem(dueDate, new Date(), task.dueDate);
        if (bad) return setProblem(bad);
        if (started && !agreed) return setProblem("Đánh dấu ô xác nhận trước.");
        setProblem("");
        onSave({ title, dueDate, stepLabels: steps.split("\n") });
      }}>
        <label className="field">
          Tên việc
          <input className="input" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="field">
          Ngày dự kiến
          <input className="input" type="date" required min={task.dueDate < shiftDay(new Date(), 0) ? task.dueDate : shiftDay(new Date(), 0)} max={lastAssignableDay()}
            value={dueDate} onChange={(e) => { setDueDate(e.target.value); setProblem(""); }} />
        </label>
        <label className="field">
          Các bước
          <textarea className="input" placeholder="Mỗi dòng một bước" value={steps} onChange={(e) => setSteps(e.target.value)} />
        </label>
        {started && (
          <label className="check">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span className="grow">Con đã làm dở. Vẫn sửa.</span>
          </label>
        )}
        {problem && <p className="error" role="alert">{problem}</p>}
        <div><button type="submit" className="btn">Lưu thay đổi</button></div>
      </form>
    </details>
  );
}
