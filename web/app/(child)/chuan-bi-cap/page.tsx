"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac, LacSays } from "@/components/Lac";
import { Loading, PageHeader } from "@/components/ui";
import { IllustratedAction } from "@/components/visual/IllustratedAction";
import { ListGroup } from "@/components/visual/ListGroup";
import { ProgressBar } from "@/components/visual/ProgressBar";
import { StepDots } from "@/components/visual/StepDots";
import { TaskVisualRow } from "@/components/visual/TaskVisualRow";
import { illustrationSrc, shortText } from "@/components/visual/logic-b";
import { today, useStore } from "@/lib/store";
import { bagSteps, type Step, type Task } from "@/lib/tasks";
import { stepArt } from "../viec-hom-nay/StepGuide";
import { dateLabels, shortDate } from "../viec-hom-nay/groups";
import { BagBoard, bagDayLabel } from "./BagBoard";
import css from "./cap.module.css";

// Hướng dẫn độc lập: không tạo task. Tiến độ giữ trong tab, gắn với đúng một phiên.
type Guide = { id: string; steps: Step[]; paused: boolean; needsHelp: boolean; hinted: string[] };
const TITLE = "Chuẩn bị cặp (hướng dẫn mẫu)";
/** Nhãn ngắn cho ô đồ vật; bước riêng của ba mẹ cắt còn 3 từ. Tên đầy đủ nằm ở aria-label. */
const SHORT: Record<string, string> = { s1: "Xem danh sách", s2: "Sách vở", s3: "Đồ dùng", s4: "Cho vào cặp", s5: "Kiểm lại" };
const shortLabel = (s: Step) => SHORT[s.id] ?? shortText(s.label, 3);

/** Việc cặp còn mở: đúng hôm nay trước; việc cũ (ngày mới nhất trước) rồi tương lai (gần nhất trước). */
function capOrder(tasks: Task[], now: string): Task[] {
  const open = tasks.filter((t) => t.kind === "cap" && (t.status === "in_progress" || t.status === "assigned"));
  const rank = (t: Task) => (t.dueDate === now ? 0 : t.dueDate < now ? 1 : 2);
  return open.sort((a, b) => rank(a) - rank(b) || (rank(a) === 1 ? b.dueDate.localeCompare(a.dueDate) : a.dueDate.localeCompare(b.dueDate)));
}

export default function BagGuide() {
  const { tasks, sessions, localReady: ready, startSession, updateSession, client } = useStore();
  const router = useRouter();
  const [guide, setGuide] = useState<Guide | null>(null);
  const [ended, setEnded] = useState<"completed" | "ended" | null>(null);
  const [hintOpen, setHintOpen] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const now = today();
  const capTasks = capOrder(tasks, now);
  const todayTask = capTasks.find((t) => t.dueDate === now);
  const others = capTasks.filter((t) => t !== todayTask);
  const labels = dateLabels(others);

  // Quay lại trang thì làm tiếp phiên đang mở, không tạo phiên trùng.
  useEffect(() => {
    if (!ready || loaded) return;
    client.loadGuide().then((raw) => {
      const saved = raw as Guide | null;
      if (saved && sessions.some((s) => s.id === saved.id && s.outcome === "active")) setGuide(saved);
    }, () => { /* dữ liệu hỏng thì bắt đầu mới */ }).finally(() => setLoaded(true));
  }, [ready, loaded, sessions, client]);
  useEffect(() => {
    if (loaded) client.saveGuide(guide).catch(() => { /* lỗi lưu đã có banner ở trạng thái chung */ });
  }, [guide, loaded, client]);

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
  const toggle = (stepId: string) =>
    guide && setGuide({ ...guide, steps: guide.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)) });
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
  // Cùng nhãn, cùng hành vi với màn Việc: mở màn "Tìm người lớn", không gửi gì cho ba mẹ.
  const findAdult = () => {
    if (!guide) return;
    updateSession(guide.id, { askedAdult: true });
    router.push("/gioi-thieu/nguoi-lon");
  };

  const current = guide?.steps.find((s) => !s.done);
  const doneN = guide ? guide.steps.filter((s) => s.done).length : 0;
  const tag = <span className={css.tag}><Icon name="play" size={16} />Chỉ tập thử</span>;

  return (
    <div className={css.page}>
      <PageHeader title="Soạn cặp" back="/viec-hom-nay" />
      {loaded && !guide && !ended && <p className={css.when}>Cho ngày mai, {bagDayLabel()}</p>}

      {!loaded ? <Loading>Đang mở…</Loading> : !guide ? (
        ended ? (
          <>
            {tag}
            <div className={css.win}>
              {ended === "completed" ? <img className={css.stamp} src={illustrationSrc("stamp")} alt="" aria-hidden="true" /> : <Lac pose="welcome" size={112} />}
              <span>{ended === "completed" ? "Xong lượt tập!" : "Đã dừng"}</span>
            </div>
            <Link className="btn primary block" href="/">Về Nhà</Link>
            <button type="button" className="btn block" onClick={start}><Icon name="refresh" />Tập lại</button>
            {todayTask && <Link className="btn block" href={`/viec-hom-nay/${todayTask.id}`} aria-label="Soạn cặp, việc ba mẹ giao">Soạn cặp</Link>}
          </>
        ) : (
          <>
            <BagBoard practice={<button type="button" className={`btn ghost ${css.practice}`} onClick={start}>{capTasks.length ? "Chỉ tập thử" : "Tập thử"}</button>} />
            {todayTask && (
              <Link className={css.today} href={`/viec-hom-nay/${todayTask.id}`} aria-label="Soạn cặp, việc ba mẹ giao" data-testid="cap-today">
                <span className={css.todayMain}>
                  Ba mẹ giao
                  {todayTask.steps.length > 0 && (
                    <span className={css.todayMeta}>
                      <StepDots total={todayTask.steps.length} completed={todayTask.steps.filter((s) => s.done).length} size="sm" />
                    </span>
                  )}
                </span>
                <span className={css.go}>Soạn cặp<Icon name="chevron" size={18} /></span>
              </Link>
            )}
            {others.length > 0 && (
              <ListGroup title="Việc khác" illustration="notebook" items={others} defaultOpen={false} initialLimit={5} keyOf={(t) => t.id}
                renderItem={(t) => (
                  <Link className={css.rowLink} href={`/viec-hom-nay/${t.id}`}>
                    <TaskVisualRow kind="cap" title={t.title} date={labels[others.indexOf(t)]} chip={<span className={css.side}><Icon name="chevron" size={18} /></span>} />
                  </Link>
                )} />
            )}
          </>
        )
      ) : (
        <>
          {tag}
          <div className={css.bar}>
            <StepDots total={guide.steps.length} completed={doneN} size="lg" label={`Đã xong ${doneN} trên ${guide.steps.length}`} />
            <span className={css.count} aria-hidden="true">{doneN}/{guide.steps.length}</span>
          </div>
          {current ? (
            <p className="sr-only">Bước {guide.steps.indexOf(current) + 1}/{guide.steps.length}</p>
          ) : (
            <div className={css.win}>
              <img className={css.stamp} src={illustrationSrc("stamp")} alt="" aria-hidden="true" />
              <Lac pose="success" size={96} />
            </div>
          )}
          <ul className={css.grid}>
            {guide.steps.map((s) => (
              <li key={s.id}>
                <button type="button" aria-pressed={s.done} aria-label={`${s.label}${s.done ? ", đã xong" : ""}`} onClick={() => toggle(s.id)}
                  className={`${css.tile} ${s.done ? css.tileDone : s === current ? css.tileNow : ""}`}>
                  <img src={illustrationSrc(stepArt(s.id))} alt="" aria-hidden="true" />
                  <span>{shortLabel(s)}</span>
                  <span className={css.badge} aria-hidden="true"><Icon name="check" size={20} strokeWidth={3} /></span>
                </button>
              </li>
            ))}
          </ul>
          {hintOpen && current && hintOpen === current.id && <LacSays pose="hint" size={72}>{current.hint}</LacSays>}
          <div className={css.tools}>
            {current
              ? <IllustratedAction illustration="bulb" label={hintOpen === current.id ? "Ẩn" : "Gợi ý"} aria-label={hintOpen === current.id ? "Ẩn gợi ý" : "Gợi ý thêm"} aria-expanded={hintOpen === current.id} onClick={() => toggleHint(current.id)} />
              : <IllustratedAction illustration="star" variant="primary" label="Xong lượt tập" onClick={() => finish("completed")} />}
            <IllustratedAction illustration="raised-hand" variant="soft" label="Tìm người lớn"
              aria-label="Tìm người lớn" onClick={findAdult} />
            <IllustratedAction illustration="stop" label="Dừng" aria-label="Dừng hướng dẫn" onClick={() => finish("ended")} />
          </div>
        </>
      )}
    </div>
  );
}
