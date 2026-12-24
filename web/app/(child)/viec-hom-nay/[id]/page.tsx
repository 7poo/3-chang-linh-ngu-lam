"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Empty, Loading, PageHeader } from "@/components/ui";
import { AdultSign } from "@/components/visual/AdultSign";
import { IllustratedAction } from "@/components/visual/IllustratedAction";
import { MascotSpeech } from "@/components/visual/MascotSpeech";
import { StatusChip, type ChipStatus } from "@/components/visual/StatusChip";
import { illustrationSrc, taskIllustration } from "@/components/visual/logic-b";
import { Heart } from "@/components/growth/Heart";
import { useStore } from "@/lib/store";
import { CATEGORY_INFO, categoryOf } from "@/lib/task-catalog";
import type { PlanTime, Task, TaskAction } from "@/lib/tasks";
import { PlanChoices, PlanLine } from "../PlanPicker";
import { Progress, StepCard, StepList } from "../StepGuide";
import plan from "../plan.module.css";
import css from "../guide.module.css";

/** Một chip trạng thái chính: cần giúp > tạm nghỉ > trạng thái việc. Bé tự báo (đồng hồ, tím) khác ba mẹ xác nhận (khiên, xanh). */
function chipOf(t: Task): { status: ChipStatus; label?: string } {
  if (t.status === "in_progress" && t.needsHelp) return { status: "help", label: "Đang cần giúp" };
  if (t.status === "in_progress" && t.paused) return { status: "paused" };
  return { status: ({ assigned: "idle", in_progress: "working", child_reported_done: "reported", parent_confirmed: "confirmed", cancelled: "cancelled", draft: "draft" } as const)[t.status] };
}

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const { tasks, ready, act, busy, mode, fetchTask } = useStore();
  const demo = mode === "demo";
  const router = useRouter();
  const [quitting, setQuitting] = useState(false);
  const quitBtn = useRef<HTMLButtonElement>(null);
  const keepBtn = useRef<HTMLButtonElement>(null);
  const [tried, setTried] = useState(false);
  const [retry, setRetry] = useState<(() => void) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hintFor, setHintFor] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  // Chỉ đặt true bởi thao tác của người dùng (Xong bước, Làm tiếp), không đặt khi tải trang.
  const [guideFocus, setGuideFocus] = useState(false);
  const [justPaused, setJustPaused] = useState(false);
  const [lead, setLead] = useState("");
  const [mailOpen, setMailOpen] = useState(false);
  const mailBtn = useRef<HTMLButtonElement>(null);
  const reviewTitle = useRef<HTMLHeadingElement>(null);
  const [planning, setPlanning] = useState(false); // đang đổi kế hoạch đã có
  const changeBtn = useRef<HTMLButtonElement>(null);
  const planTitleRef = useRef<HTMLHeadingElement>(null);
  const planMoved = useRef(false); // chỉ dời tiêu điểm sau thao tác của con
  const task = tasks.find((t) => t.id === id && t.status !== "draft");
  const reviewing = !!task && task.status === "in_progress" && !task.paused && !task.steps.some((s) => !s.done);
  useEffect(() => { if (ready && !task && !tried) fetchTask(id).finally(() => setTried(true)); }, [ready, task, tried, fetchTask, id]);
  useEffect(() => {
    if (!planMoved.current) return;
    planMoved.current = false;
    if (task?.plan && !planning) changeBtn.current?.focus();
    else planTitleRef.current?.focus();
  }, [task?.plan, planning]);
  useEffect(() => {
    if (guideFocus && reviewing) reviewTitle.current?.focus();
  }, [guideFocus, reviewing]);

  if (!ready || !task) {
    const waiting = !ready || !tried;
    return (
      <div className="narrow stack">
        <PageHeader title="Việc của con" back="/viec-hom-nay" />
        {waiting ? <Loading>Đang mở việc của con…</Loading> : (
          <Empty>
            <p>Không thấy việc này.</p>
            <Link className="btn primary" href="/viec-hom-nay">Việc hôm nay</Link>
          </Empty>
        )}
      </div>
    );
  }

  const run = async (action: TaskAction) => {
    setLead(action.type === "ask_help" ? "Chưa báo được. " : "");
    const message = await act(task.id, "child", action);
    setError(message);
    setRetry(message ? () => () => void run(action) : null);
    if (!message) setChecked(false);
    if (!message && action.type === "cancel") router.push("/viec-hom-nay");
  };
  const setPlan = (next: PlanTime | null) => {
    planMoved.current = true;
    setPlanning(false);
    if (next !== (task.plan ?? null)) void run({ type: "set_plan", plan: next });
  };
  const current = task.steps.find((s) => !s.done);
  const reopened = [...task.events].reverse().find((e) => e.type === "reopen" || e.type === "reopen_confirmed");

  // Nhãn nói đúng tác dụng: việc đang làm mới gửi được yêu cầu; chưa bắt đầu chỉ là tìm người lớn ở gần.
  const helpButton = (
    <IllustratedAction illustration="raised-hand" variant="soft" disabled={busy} label={busy ? "Đang gửi" : task.needsHelp ? "Hết cần giúp" : "Báo ba mẹ"}
      aria-label={busy ? "Đang gửi" : task.needsHelp ? "Hết cần giúp, gỡ báo ba mẹ" : "Báo ba mẹ con cần giúp"}
      onClick={() => run({ type: task.needsHelp ? "resolve_help" : "ask_help" })} />
  );
  const latest = task.feedback[task.feedback.length - 1];
  const open = task.status === "assigned" || task.status === "in_progress";
  const risky = !!task.needsAdult && open;
  const own = task.origin === "child";

  return (
    <div className="narrow stack">
      <PageHeader title={task.title} back="/viec-hom-nay" />
      <div className={css.chips}><img className={css.kindArt} src={illustrationSrc(taskIllustration(task))} alt={CATEGORY_INFO[categoryOf(task)].label} /><StatusChip size="lg" {...chipOf(task)} />{own && <span className={css.ownTag}>Tớ tự chọn</span>}</div>
      {risky && <AdultSign />}

      {task.feedback.length > 0 && (
        <section className="stack" aria-label="Lời nhắn của ba mẹ">
          <div className={css.mailRow}>
            <img src="/illustrations/envelope.svg" alt="" aria-hidden="true" />
            <strong>Có lời nhắn</strong>
            <button ref={mailBtn} type="button" className="btn" aria-expanded={mailOpen} onClick={() => { if (mailOpen) mailBtn.current?.focus(); setMailOpen(!mailOpen); }}>{mailOpen ? "Đóng" : "Đọc lời nhắn"}</button>
          </div>
          {mailOpen && (
            <div className="card stack">
              <p className={`mail-body ${css.title}`}>{latest.text}</p>
              {task.feedback.length > 1 && (
                <details>
                  <summary>Lời nhắn cũ hơn</summary>
                  {[...task.feedback].slice(0, -1).reverse().map((f, i) => <p key={f.at + i} className={`mail-body ${css.title}`}>{f.text}</p>)}
                </details>
              )}
            </div>
          )}
        </section>
      )}
      {error && (
        <div className="error stack" role="alert">
          <p>{lead}{error}</p>
          {retry && <div><button type="button" className="btn" disabled={busy} onClick={retry}>Thử lại</button></div>}
        </div>
      )}

      {task.status === "assigned" && (
        <>
          <MascotSpeech mood="greet" size={112} text="Sẵn sàng chưa?" big />
          <div className={css.startRow}>
            {risky && <AdultSign icon size={44} />}
            <button type="button" className="btn primary" disabled={busy} onClick={() => run({ type: "start" })}><Icon name="play" />Bắt đầu</button>
          </div>
          <section className={plan.box} aria-labelledby="ke-hoach">
            <h2 id="ke-hoach" ref={planTitleRef} tabIndex={-1}>{task.plan && !planning ? "Tớ hẹn" : "Làm lúc nào?"}</h2>
            {task.plan && !planning ? (
              <>
                <PlanLine plan={task.plan} title={task.title} />
                <div className={plan.actions}>
                  <button ref={changeBtn} type="button" className="btn" disabled={busy} onClick={() => { planMoved.current = true; setPlanning(true); }}>Đổi lúc khác</button>
                  <button type="button" className="btn ghost" disabled={busy} onClick={() => setPlan(null)}>Bỏ kế hoạch</button>
                </div>
              </>
            ) : <PlanChoices value={task.plan} disabled={busy} onPick={setPlan} />}
          </section>
          <div className={css.helpRow}>
            <IllustratedAction illustration="raised-hand" variant="soft" label="Tìm người lớn" aria-label="Tìm người lớn" href="/gioi-thieu/nguoi-lon" />
          </div>
          <StepList steps={task.steps} />
        </>
      )}

      {task.status === "in_progress" && (
        <>
          {reopened?.actor === "parent" && (
            <p className="note">Ba mẹ nhờ xem lại.{reopened.detail ? ` ${reopened.detail}.` : ""}</p>
          )}
          {task.needsHelp && (
            <p className="note" role="status">Cần ngay thì hỏi người lớn gần con.</p>
          )}
          {task.plan && <PlanLine plan={task.plan} title={task.title} />}
          <Progress steps={task.steps} />

          {task.paused ? (
            <>
              <MascotSpeech mood="greet" size={112} text="Nghỉ chút nhé!" big />
              <button type="button" className="btn primary block" autoFocus={justPaused} onClick={() => { run({ type: "resume" }); setJustPaused(false); setGuideFocus(true); }}><Icon name="play" />Làm tiếp</button>
              <div className={css.helpRow}>{helpButton}</div>
            </>
          ) : (
            <>
              {current ? (
                <StepCard steps={task.steps} step={current} art={categoryOf(task) === "cap" && /^s\d$/.test(current.id) ? undefined : taskIllustration(task)} focusOnMount={guideFocus} hintOpen={hintFor === current.id}
                  onHint={() => {
                    if (hintFor !== current.id) run({ type: "ask_hint", stepId: current.id });
                    setHintFor(hintFor === current.id ? null : current.id);
                  }}
                  onDone={() => { setGuideFocus(true); run({ type: "mark_step_done", stepId: current.id }); }} />
              ) : (
                <section className="card stack">
                  <h2 ref={reviewTitle} tabIndex={-1}>{task.steps.length ? "Xem lại nhé" : "Làm xong chưa?"}</h2>
                  {task.steps.length > 0 && <ul>{task.steps.map((s) => <li key={s.id} className={css.title}>{s.label}</li>)}</ul>}
                  <label className={css.check}>
                    <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
                    Con đã làm xong
                  </label>
                  <button type="button" className="btn primary block" disabled={!checked || busy} onClick={() => run({ type: "child_report_done" })}>
                    <Icon name="check" />Con báo đã xong
                  </button>
                </section>
              )}
              <div className={css.helpRow}>
                {helpButton}
                <IllustratedAction illustration="clock" label="Tạm dừng" onClick={() => { setGuideFocus(false); setJustPaused(true); run({ type: "pause" }); }} />
              </div>
            </>
          )}
          <StepList steps={task.steps} currentId={current?.id}
            action={task.paused ? undefined : { label: "Bỏ đánh dấu", show: (s) => s.done, run: (s) => { setGuideFocus(false); run({ type: "undo_step", stepId: s.id }); } }} />
          {["hoc", "doc"].includes(categoryOf(task)) && <Link className="btn ghost" href="/hoi-bai"><Icon name="math" />Hỏi bài</Link>}
        </>
      )}

      {/* docs/30 3.5: chỉ việc con tự chọn mới bỏ được; việc ba mẹ giao không có nút này. */}
      {own && open && (quitting ? (
        <div className={css.quit} role="group" aria-label="Bỏ việc này?">
          <strong>Bỏ việc này?</strong>
          <button ref={keepBtn} type="button" className="btn primary" onClick={() => { setQuitting(false); setTimeout(() => quitBtn.current?.focus()); }}>Giữ lại</button>
          <button type="button" className="btn" disabled={busy} onClick={() => run({ type: "cancel" })}>Bỏ việc</button>
        </div>
      ) : (
        <button ref={quitBtn} type="button" className={`btn ghost ${css.quitLink}`} onClick={() => { setQuitting(true); setTimeout(() => keepBtn.current?.focus()); }}>Thôi, không làm nữa</button>
      ))}

      {task.status === "child_reported_done" && (
        <>
          <div className={css.stamp}><Lac pose="success" size={112} /><strong>Đã báo · Chờ ba mẹ xem.</strong></div>
          <Heart task={task} />
          <Link className="btn primary block" href="/viec-hom-nay">Việc hôm nay</Link>
          {demo ? (
            <>
              <StepList steps={task.steps} action={{ label: "Làm lại bước này", show: () => true, run: (s) => run({ type: "reopen", stepId: s.id }) }} />
              <button type="button" className="btn ghost" onClick={() => run({ type: "reopen" })}>Mở lại việc</button>
            </>
          ) : (
            <>
              <StepList steps={task.steps} />
              <p className="muted small">Muốn làm lại, nói với ba mẹ.</p>
            </>
          )}
        </>
      )}

      {task.status === "parent_confirmed" && (
        <>
          <div className={css.stamp}><img src="/illustrations/stamp.svg" alt="" aria-hidden="true" /><strong>Ba mẹ đã xác nhận.</strong></div>
          <Heart task={task} />
          <Link className="btn primary block" href="/viec-hom-nay">Việc hôm nay</Link>
          <StepList steps={task.steps} />
        </>
      )}

      {task.status === "cancelled" && (
        <>
          <MascotSpeech mood="greet" size={112} text="Việc này đã hủy." big />
          <Link className="btn primary block" href="/viec-hom-nay">Việc hôm nay</Link>
        </>
      )}
    </div>
  );
}
