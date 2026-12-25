"use client";
// docs/34 mục 4: một việc làm trọn trên mặt bàn chung: chọn kiểu làm → làm từng bước → kết → đã báo.
// Máy trạng thái ở lib/tasks.ts và máy chủ không đổi. Hết giờ chỉ mời nghỉ, không bao giờ tự đánh dấu xong.
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import { Table } from "@/components/child/Table";
import { WorkScene, type WorkState } from "@/components/child/work/WorkScene";
import { Tool } from "@/components/companion/tools";
import { Heart } from "@/components/growth/Heart";
import { Icon, type IconName } from "@/components/Icon";
import { Empty, Loading } from "@/components/ui";
import { AdultSign, ADULT_TEXT } from "@/components/visual/AdultSign";
import { StatusChip } from "@/components/visual/StatusChip";
import { StepDots } from "@/components/visual/StepDots";
import { useStore } from "@/lib/store";
import { taskScene } from "@/lib/task-art";
import { GENERIC_HINT, PLAN_TIMES, planSentence, type PlanTime, type TaskAction } from "@/lib/tasks";
import { FACES, lineFor, type Face, type Voice } from "@/lib/work-lines";
import { choose, clearSession, countTo, left, loadSession, modesFor, run as runClock, saveSession, setRing, stop as stopClock, type Session } from "@/lib/work-session";
import { PlanChoices, PlanLine } from "../PlanPicker";
import { StepList } from "../StepGuide";
import { Counter, Faces, ModeChooser, modeQuestion, TimeDisc } from "../WorkParts";
import plan from "../plan.module.css";
import css from "../guide.module.css";

const NUMBERS = ["một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"];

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
  const [lead, setLead] = useState("");
  const [hintFor, setHintFor] = useState<string | null>(null);
  const [stuck, setStuck] = useState(false);
  const stuckBtn = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [helpSending, setHelpSending] = useState(false);
  const [finished, setFinished] = useState(false); // việc không có bước: con đã bấm Xong, đang ở màn kết
  const [face, setFace] = useState<Face | null>(null);
  const [shaking, setShaking] = useState(false);
  const [justPaused, setJustPaused] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const mailBtn = useRef<HTMLButtonElement>(null);
  // Chỉ dời tiêu điểm sau thao tác của con, không dời khi tải trang.
  const acted = useRef(false);
  const stepTitle = useRef<HTMLHeadingElement>(null);
  const say = useRef<HTMLParagraphElement>(null);
  const resumeBtn = useRef<HTMLButtonElement>(null);
  const [planning, setPlanning] = useState(false); // đang ở màn "Con làm lúc nào?"
  const changeBtn = useRef<HTMLButtonElement>(null);
  const laterBtn = useRef<HTMLButtonElement>(null);
  const planTitleRef = useRef<HTMLHeadingElement>(null);
  const [planFocus, setPlanFocus] = useState(0);
  const [session, setSession] = useState<{ id: string; s: Session } | null>(null);
  const [now, setNow] = useState(0);
  const [stepDir, setStepDir] = useState<"init" | "next" | "prev">("init");

  const task = tasks.find((t) => t.id === id && t.status !== "draft");
  const count = task?.steps.length ?? 0;
  const current = task?.steps.find((s) => !s.done);
  const inProgress = task?.status === "in_progress";
  const paused = inProgress && !!task.paused;
  const working = inProgress && !paused;
  const reviewing = working && (count ? !current : finished);
  const ses = session?.id === id ? session.s : null;
  const keep = (s: Session) => { setSession({ id, s }); saveSession(id, s); };
  const rest = working && !reviewing && !!ses && left(ses, now) === 0;

  useEffect(() => { if (ready && !task && !tried) fetchTask(id).finally(() => setTried(true)); }, [ready, task, tried, fetchTask, id]);
  useEffect(() => { setNow(Date.now()); setSession({ id, s: loadSession(id) }); }, [id]);
  // Vòng thời gian theo mốc giờ: chỉ chạy khi đang làm; nghỉ hoặc đã tới màn kết thì dừng.
  const running = working && !reviewing;
  const status = task?.status;
  useEffect(() => {
    if (!ses || !status) return;
    if (status !== "assigned" && status !== "in_progress") {
      clearSession(id);
      if (ses.mode !== null || ses.ring) setSession({ id, s: choose(null) });
      return;
    }
    const next = running ? runClock(ses, Date.now()) : stopClock(ses, Date.now());
    if (next !== ses) { setSession({ id, s: next }); saveSession(id, next); setNow(Date.now()); }
  }, [ses, status, running, id]);
  const ticking = running && !!ses?.ring && !rest;
  useEffect(() => {
    if (!ticking) return;
    const tick = () => setNow(Date.now());
    const t = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", tick); };
  }, [ticking]);

  const stage = `${status}|${paused}|${current?.id}|${reviewing}|${rest}|${shaking}`;
  useEffect(() => {
    if (!acted.current || planning) return;
    (resumeBtn.current ?? stepTitle.current ?? say.current)?.focus();
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (planFocus) (planTitleRef.current ?? changeBtn.current ?? laterBtn.current)?.focus();
  }, [planFocus]);
  useEffect(() => {
    if (!stuck) return;
    sheet.current?.querySelector<HTMLElement>("button, a")?.focus({ preventScroll: true });
    sheet.current?.scrollIntoView({ block: "nearest" }); // scroll-margin chừa chỗ cho dock dính đáy
  }, [stuck]);
  useEffect(() => { setStuck(false); setHintFor(null); }, [current?.id, paused]);

  if (!ready || !task) {
    const waiting = !ready || !tried;
    return (
      <div className="narrow stack">
        <KidHeader title="Việc của con" back="/viec-hom-nay" />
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
    acted.current = true;
    setLead(action.type === "ask_help" ? "Chưa báo được. " : "");
    const message = await act(task.id, "child", action);
    setError(message);
    setRetry(message ? () => () => void run(action) : null);
    if (!message && action.type === "cancel") router.push("/viec-hom-nay");
  };
  const openPlan = () => { setPlanning(true); setPlanFocus((n) => n + 1); };
  const closePlan = () => { setPlanning(false); setPlanFocus((n) => n + 1); };
  const setPlan = async (next: PlanTime | null) => {
    setPlanning(false);
    if (next !== (task.plan ?? null)) await run({ type: "set_plan", plan: next });
    setPlanFocus((n) => n + 1);
  };

  if (planning && task.status === "assigned") {
    return (
      <Table className={css.work} say="Con làm lúc nào cũng được." head={
        <KidHeader title="Con làm lúc nào?" titleRef={planTitleRef} onBack={closePlan} say={`Con làm lúc nào? ${PLAN_TIMES.map((x) => x.chip).join(". ")}.`} />
      }>
        <PlanChoices value={task.plan} disabled={busy} onPick={(p) => void setPlan(p)} />
      </Table>
    );
  }

  const kind = taskScene(task);
  const modes = modesFor(kind);
  const picked = ses?.mode && modes.includes(ses.mode) ? ses.mode : null;
  const done = task.steps.filter((s) => s.done).length;
  const lastDone = [...task.steps].reverse().find((s) => s.done);
  const reopened = [...task.events].reverse().find((e) => e.type === "reopen" || e.type === "reopen_confirmed");
  const latest = task.feedback[task.feedback.length - 1];
  const open = task.status === "assigned" || inProgress;
  const risky = !!task.needsAdult && open;
  const own = task.origin === "child";
  const study = kind === "hoc" || kind === "doc";
  const hintOpen = !!current && hintFor === current.id;
  const ownHint = current?.hint && current.hint !== GENERIC_HINT ? current.hint : null;
  const voice: Voice = picked === "tham_tu" || picked === "thuyen_truong" ? picked : kind;
  const stepIds = count ? task.steps.map((s) => s.id) : [task.id];
  const part = ses ? left(ses, now) : null;

  const lacSays = task.status === "assigned" ? modeQuestion(modes)
    : paused ? "Nghỉ chút nhé!"
      : shaking ? "Mình lắc người một chút nhé."
        : rest ? "Nghỉ một chút không?"
          : reviewing ? (face ? FACES.find((f) => f.id === face)!.reply : "Việc này thế nào?")
            : working ? (hintOpen && ownHint ? ownHint : lineFor(voice, stepIds, current?.id ?? task.id))
              : task.status === "child_reported_done" ? "Ba mẹ sẽ xem nhé." : task.status === "parent_confirmed" ? "Ba mẹ đã xác nhận." : "Việc này đã hủy.";
  const spoken = [
    task.title + ".",
    task.status === "assigned" && count ? `${count} bước nhỏ.` : "",
    task.status === "assigned" && task.plan ? planSentence(task.plan, task.title) : "",
    working && !reviewing && !rest && current ? `${current.label}.` : "",
    reviewing && count ? `Con làm hết ${NUMBERS[count - 1] ?? count} bước rồi!` : "",
    lacSays,
    risky ? `${ADULT_TEXT}.` : "",
  ].filter(Boolean).join(" ");

  const help = () => {
    setHelpSending(true);
    void run({ type: task.needsHelp ? "resolve_help" : "ask_help" }).finally(() => { setHelpSending(false); setStuck(false); });
  };
  const unhelp = task.needsHelp && inProgress && (
    <div className={css.helpNote} role="status">
      <StatusChip status="help" label="Đang cần giúp" />
      <span className={css.note_line}>Cần ngay thì hỏi người lớn gần con.</span>
      <button type="button" className="btn" disabled={busy} onClick={help}>{helpSending ? "Đang gửi" : "Hết cần giúp"}</button>
    </div>
  );
  const tile = (icon: IconName, label: string, onClick: () => void, extra: React.ButtonHTMLAttributes<HTMLButtonElement> = {}) => (
    <button type="button" className={css.tile} onClick={onClick} {...extra}><Icon name={icon} size={24} />{label}</button>
  );
  const stuckTile = (
    <button ref={stuckBtn} type="button" className={css.tile} aria-expanded={stuck} onClick={() => setStuck(!stuck)}>
      <Icon name="bulb" size={24} />Tớ bí rồi
    </button>
  );
  const pauseTile = tile("pause", "Nghỉ", () => { setJustPaused(true); void run({ type: "pause" }); });
  const undoTile = (label: string, name?: string) => lastDone && tile("back", label, () => { setStepDir("prev"); void run({ type: "undo_step", stepId: lastDone.id }); }, { disabled: busy, "aria-label": name });
  const stuckSheet = stuck && (
    <div ref={sheet} className={css.sheet} role="group" aria-label="Tớ bí rồi" onKeyDown={(e) => { if (e.key === "Escape") { setStuck(false); stuckBtn.current?.focus(); } }}>
      {ownHint && current && tile("bulb", "Gợi ý", () => {
        acted.current = true;
        setStuck(false);
        if (!hintOpen) void run({ type: "ask_hint", stepId: current.id });
        setHintFor(current.id);
        requestAnimationFrame(() => say.current?.focus());
      })}
      {ses && tile("play", "Chỉ làm 2 phút thôi", () => { keep(setRing(ses, 2, Date.now())); setNow(Date.now()); setStuck(false); stuckBtn.current?.focus(); })}
      {study && <Link className={css.tile} href="/hoi-bai"><Icon name="book" size={24} />Hỏi bài</Link>}
      {!task.needsHelp && tile("family", helpSending ? "Đang gửi" : "Nhờ ba mẹ", help, { disabled: busy, "aria-label": helpSending ? "Đang gửi" : "Nhờ ba mẹ, báo cho ba mẹ" })}
    </div>
  );

  const main = (label: string, icon: IconName, onClick: () => void, extra: React.ButtonHTMLAttributes<HTMLButtonElement> & { ref?: React.Ref<HTMLButtonElement> } = {}) => (
    <button type="button" className={`btn primary block ${css.main}`} onClick={onClick} {...extra}><Icon name={icon} />{label}</button>
  );
  const mainLink = (href: string, label: string) => <Link className={`btn primary block ${css.main}`} href={href}>{label}</Link>;
  const toRoom = <Link className={css.tile} href={`/tien-bo?dat=viec:${task.id}`}><Icon name="home" size={24} />Đặt vào phòng tớ</Link>;
  const row = (...items: ReactNode[]) => (items.some(Boolean) ? <div className={css.row}>{items.map((x, i) => <Fragment key={i}>{x}</Fragment>)}</div> : null);
  const failed = error && (
    <div className="error stack" role="alert">
      <p>{lead}{error}</p>
      {retry && <div><button type="button" className="btn" disabled={busy} onClick={retry}>Thử lại</button></div>}
    </div>
  );

  let dock: ReactNode;
  let body: ReactNode = null;
  if (task.status === "assigned") {
    body = (
      <>
        <ModeChooser modes={modes} value={picked} onPick={(m) => keep(choose(m))} />
        {task.plan && (
          <section className={plan.box} aria-label="Tớ hẹn">
            <PlanLine plan={task.plan} title={task.title} />
            <div className={plan.actions}>
              <button ref={changeBtn} type="button" className="btn" aria-label="Đổi lúc khác" disabled={busy} onClick={openPlan}>Đổi</button>
              <button type="button" className="btn ghost" aria-label="Bỏ kế hoạch" disabled={busy} onClick={() => void setPlan(null)}>Bỏ</button>
            </div>
          </section>
        )}
        {!task.plan && <button ref={laterBtn} type="button" className={`${css.tile} ${css.later}`} disabled={busy} onClick={openPlan}><Icon name="clock" size={24} />Hẹn lúc khác</button>}
      </>
    );
    dock = (
      <>
        <div className={css.startRow}>
          {risky && <AdultSign icon size={44} />}
          {main("Bắt đầu", "play", () => { setStepDir("init"); void run({ type: "start" }); }, { disabled: busy })}
        </div>
      </>
    );
  } else if (paused) {
    body = count > 0 && <div className={css.center}><StepDots total={count} completed={done} size="lg" label={`${done} trên ${count} bước`} /></div>;
    dock = (
      <>
        {!task.needsHelp && row(tile("family", helpSending ? "Đang gửi" : "Nhờ ba mẹ", help, { disabled: busy }))}
        {main("Làm tiếp", "play", () => { setJustPaused(false); void run({ type: "resume" }); }, { ref: justPaused ? resumeBtn : undefined })}
      </>
    );
  } else if (shaking) {
    body = <Tool id="lac-nguoi" onDone={() => { acted.current = true; setShaking(false); }} onDanger={() => {}} />;
  } else if (rest && ses) {
    const carryOn = () => { acted.current = true; keep(setRing(ses, 0, Date.now())); };
    dock = (
      <>
        {row(tile("smileStar", "Lắc người", () => { carryOn(); setShaking(true); }))}
        {main("Làm tiếp", "play", carryOn)}
      </>
    );
  } else if (reviewing) {
    body = <div key="review" className={css.stageEnter}><Faces value={face} onPick={setFace} /></div>;
    dock = (
      <>
        {row(count ? undoTile("Chưa xong") : tile("back", "Chưa xong", () => { acted.current = true; setStepDir("prev"); setFinished(false); }))}
        {main("Báo ba mẹ", "check", () => void run({ type: "child_report_done" }), { disabled: busy })}
      </>
    );
  } else if (working) {
    const stepAnim = stepDir === "next" ? css.stepNext : stepDir === "prev" ? css.stepPrev : css.stepInit;
    body = (
      <>
        {current && (
          <section className={css.step_now} aria-labelledby={`step-${current.id}`}>
            <p className="sr-only">Bước {done + 1}/{count}<span> (Bước {done + 1} trên {count})</span></p>
            <StepDots total={count} completed={task.steps.indexOf(current)} size="lg" label={`Bước ${task.steps.indexOf(current) + 1} trên ${count}`} />
            <h2 key={current.id} id={`step-${current.id}`} ref={stepTitle} tabIndex={-1} className={`${css.stepTitle} ${stepAnim}`}>{current.label}</h2>
          </section>
        )}
        {countTo(picked) > 0 && <Counter key={current?.id ?? "all"} to={countTo(picked)} />}
        {stuckSheet}
      </>
    );
    dock = (
      <>
        {row(stuckTile, undoTile("Quay lại", "Quay lại bước trước"), pauseTile)}
        {main("Xong", "check", () => { setStepDir("next"); if (current) void run({ type: "mark_step_done", stepId: current.id }); else { acted.current = true; setFinished(true); setStuck(false); } })}
      </>
    );
  } else if (task.status === "child_reported_done") {
    body = (
      <div className={css.center}>
        <Heart task={task} />
        {demo ? (
          <>
            <StepList steps={task.steps} action={{ label: "Làm lại bước này", show: () => true, run: (s) => run({ type: "reopen", stepId: s.id }) }} />
            <button type="button" className="btn ghost" onClick={() => run({ type: "reopen" })}>Mở lại việc</button>
          </>
        ) : <p className="muted small">Muốn làm lại, nói với ba mẹ.</p>}
      </div>
    );
    dock = <>{row(toRoom)}{mainLink("/viec-hom-nay", "Việc khác")}</>;
  } else if (task.status === "parent_confirmed") {
    body = (
      <div className={css.center}>
        <img className={css.stamp} src="/illustrations/stamp.svg" alt="" aria-hidden="true" />
        <Heart task={task} />
        <StepList steps={task.steps} />
      </div>
    );
    dock = <>{row(toRoom)}{mainLink("/viec-hom-nay", "Việc khác")}</>;
  } else {
    dock = mainLink("/viec-hom-nay", "Việc hôm nay");
  }

  const state: WorkState = task.status === "assigned" || task.status === "cancelled" ? "ready" : paused || rest ? "paused" : working && !reviewing ? "working" : "finished";
  const timed = working && !reviewing && !rest && part !== null;

  return (
    <>
      {working && <FocusMode />}
      <Table
        className={css.work}
        head={
          <div className={css.head}>
            <KidHeader title={task.title} userTitle back="/viec-hom-nay" say={spoken} />
            {own && <span className={css.ownTag}>Tớ tự chọn</span>}
            {risky && <AdultSign />}
          </div>
        }
        scene={shaking ? undefined : (
          <div className={css.stage}>
            <WorkScene kind={kind} done={done} total={count} state={state} />
            {timed && <TimeDisc part={part} />}
          </div>
        )}
        sceneLabel={ses?.ring ? "Việc đang làm" : undefined}
        say={lacSays}
        sayRef={say}
        dock={shaking ? undefined : <>{failed}{dock}</>}
      >
        {task.feedback.length > 0 && (
          <section className="stack" aria-label="Lời nhắn của ba mẹ">
            <div className={css.mailRow}>
              <img src="/illustrations/envelope.svg" alt="" aria-hidden="true" />
              <strong>Có lời nhắn</strong>
              <button ref={mailBtn} type="button" className="btn" aria-expanded={mailOpen} onClick={() => { if (mailOpen) mailBtn.current?.focus(); setMailOpen(!mailOpen); }}>{mailOpen ? "Đóng" : "Đọc lời nhắn"}</button>
            </div>
            {mailOpen && (
              <div className="card stack">
                <p className={`mail-body ${css.userText}`}>{latest.text}</p>
                {task.feedback.length > 1 && (
                  <details>
                    <summary>Lời nhắn cũ hơn</summary>
                    {[...task.feedback].slice(0, -1).reverse().map((f, i) => <p key={f.at + i} className={`mail-body ${css.userText}`}>{f.text}</p>)}
                  </details>
                )}
              </div>
            )}
          </section>
        )}
        {inProgress && reopened?.actor === "parent" && <p className="note">Ba mẹ nhờ xem lại.{reopened.detail ? ` ${reopened.detail}.` : ""}</p>}
        {unhelp}
        {body}
        {/* docs/30 3.5: chỉ việc con tự chọn mới bỏ được, và chỉ khi chưa làm hoặc đang nghỉ. */}
        {own && open && !working && (quitting ? (
          <div className={css.quit} role="group" aria-label="Bỏ việc này?">
            <strong>Bỏ việc này?</strong>
            <button ref={keepBtn} type="button" className="btn primary" onClick={() => { setQuitting(false); setTimeout(() => quitBtn.current?.focus()); }}>Giữ lại</button>
            <button type="button" className="btn" disabled={busy} onClick={() => run({ type: "cancel" })}>Bỏ việc</button>
          </div>
        ) : (
          <button ref={quitBtn} type="button" className={`btn ghost ${css.quitLink}`} onClick={() => { setQuitting(true); setTimeout(() => keepBtn.current?.focus()); }}>Thôi, không làm nữa</button>
        ))}
      </Table>
    </>
  );
}
