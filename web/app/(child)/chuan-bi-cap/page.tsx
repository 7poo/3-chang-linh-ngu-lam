"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { LacSays } from "@/components/Lac";
import { PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";
import { bagSteps, type Step } from "@/lib/tasks";
import { Progress, StepCard, StepList } from "../viec-hom-nay/StepGuide";

// Hướng dẫn độc lập: không tạo task. Tiến độ giữ trong tab, gắn với đúng một phiên.
type Guide = { id: string; steps: Step[]; paused: boolean; needsHelp: boolean; hinted: string[] };
const KEY = "lac-cap-guide";
const TITLE = "Chuẩn bị cặp (hướng dẫn mẫu)";

export default function BagGuide() {
  const { tasks, sessions, ready, startSession, updateSession } = useStore();
  const [guide, setGuide] = useState<Guide | null>(null);
  const [ended, setEnded] = useState<"completed" | "ended" | null>(null);
  const [hintOpen, setHintOpen] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const task = tasks.find((t) => t.kind === "cap" && (t.status === "in_progress" || t.status === "assigned"));

  // Quay lại trang thì làm tiếp phiên đang mở, không tạo phiên trùng.
  useEffect(() => {
    if (!ready || loaded) return;
    try {
      const saved: Guide | null = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
      if (saved && sessions.some((s) => s.id === saved.id && s.outcome === "active")) setGuide(saved);
    } catch { /* dữ liệu hỏng thì bắt đầu mới */ }
    setLoaded(true);
  }, [ready, loaded, sessions]);
  useEffect(() => {
    if (!loaded) return;
    if (guide) sessionStorage.setItem(KEY, JSON.stringify(guide));
    else sessionStorage.removeItem(KEY);
  }, [guide, loaded]);

  const start = () => {
    const id = startSession({ title: TITLE, kind: "cap" });
    setEnded(null);
    setHintOpen(null);
    setGuide({ id, steps: bagSteps(), paused: false, needsHelp: false, hinted: [] });
  };
  const finish = (outcome: "completed" | "ended") => {
    if (!guide) return;
    updateSession(guide.id, { outcome });
    setGuide(null);
    setEnded(outcome);
  };
  const setDone = (stepId: string, done: boolean) =>
    guide && setGuide({ ...guide, steps: guide.steps.map((s) => (s.id === stepId ? { ...s, done } : s)) });
  const toggleHint = (stepId: string) => {
    if (!guide) return;
    const opening = hintOpen !== stepId;
    setHintOpen(opening ? stepId : null);
    if (opening && !guide.hinted.includes(stepId)) {
      const hinted = [...guide.hinted, stepId];
      setGuide({ ...guide, hinted });
      updateSession(guide.id, { supportLevel: hinted.length });
    }
  };
  const toggleHelp = () => {
    if (!guide) return;
    if (!guide.needsHelp) updateSession(guide.id, { askedAdult: true });
    setGuide({ ...guide, needsHelp: !guide.needsHelp });
  };

  const current = guide?.steps.find((s) => !s.done);
  const helpButton = guide && (
    <button type="button" className="btn" onClick={toggleHelp}>
      <Icon name={guide.needsHelp ? "check" : "help"} />{guide.needsHelp ? "Đã được giúp" : "Con cần người lớn"}
    </button>
  );
  const stopButton = <button type="button" className="btn ghost" onClick={() => finish("ended")}><Icon name="close" />Dừng hướng dẫn</button>;

  return (
    <div className="narrow stack">
      <PageHeader title="Chuẩn bị cặp" back="/" />
      <div className="row">
        <span className="chip gold">Checklist mẫu</span>
        <span className="small muted">Mình không biết thời khóa biểu của con. Bản thử, dữ liệu giả.</span>
      </div>

      {!loaded ? <p className="muted" role="status">Đang mở hướng dẫn…</p> : !guide ? (
        <>
          {ended ? (
            <>
              <LacSays pose={ended === "completed" ? "success" : "welcome"}>
                {ended === "completed" ? "Mình đã kết thúc phần hướng dẫn. Con có thể nghỉ ở đây." : "Được, con có thể dừng ở đây."}
              </LacSays>
              <Link className="btn primary block" href="/">Về trang chính</Link>
              <button type="button" className="btn block" onClick={start}>Xem hướng dẫn từ đầu</button>
              {task && <Link className="btn block" href={`/viec-hom-nay/${task.id}`}>Mở việc ba mẹ giao</Link>}
            </>
          ) : task ? (
            <>
              <LacSays pose="welcome">Ba mẹ đã giao việc “{task.title}”. Con mở việc đó để lưu tiến độ nhé.</LacSays>
              <Link className="btn primary block" href={`/viec-hom-nay/${task.id}`}><Icon name="bag" />Mở việc ba mẹ giao</Link>
              <button type="button" className="btn block" onClick={start}>Chỉ xem hướng dẫn mẫu</button>
              <p className="small muted">Hướng dẫn mẫu không đánh dấu việc được giao.</p>
            </>
          ) : (
            <>
              <LacSays pose="welcome">Mình cùng soạn cặp từng bước nhé. Đây chỉ là hướng dẫn, không phải việc được giao.</LacSays>
              <button type="button" className="btn primary block" onClick={start}><Icon name="play" />Bắt đầu hướng dẫn</button>
              <StepList steps={bagSteps()} />
            </>
          )}
        </>
      ) : (
        <>
          {guide.needsHelp && <p className="note" role="status">Con tìm người lớn an toàn ở gần để hỏi nhé. Mình không gọi ai thay con được.</p>}
          <Progress steps={guide.steps} />
          {guide.paused ? (
            <>
              <LacSays pose="welcome">Được, con có thể nghỉ ở đây.</LacSays>
              <button type="button" className="btn primary block" onClick={() => setGuide({ ...guide, paused: false })}><Icon name="play" />Làm tiếp</button>
              <div className="row">{helpButton}{stopButton}</div>
            </>
          ) : (
            <>
              {current ? (
                <StepCard steps={guide.steps} step={current} hintOpen={hintOpen === current.id}
                  onHint={() => toggleHint(current.id)} onDone={() => setDone(current.id, true)} />
              ) : (
                <section className="card stack">
                  <h2>Con đã đi qua các bước</h2>
                  <p>Nếu muốn, con đối chiếu cặp với danh sách của nhà mình một lần nữa.</p>
                  <button type="button" className="btn primary block" onClick={() => finish("completed")}><Icon name="check" />Kết thúc hướng dẫn</button>
                </section>
              )}
              <div className="row">
                {helpButton}
                <button type="button" className="btn" onClick={() => setGuide({ ...guide, paused: true })}><Icon name="pause" />Tạm dừng</button>
                {stopButton}
              </div>
            </>
          )}
          <StepList steps={guide.steps} currentId={current?.id}
            action={guide.paused ? undefined : { label: "Bỏ đánh dấu", show: (s) => s.done, run: (s) => setDone(s.id, false) }} />
        </>
      )}
    </div>
  );
}
