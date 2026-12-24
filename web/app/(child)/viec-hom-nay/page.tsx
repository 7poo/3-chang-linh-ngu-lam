"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { ErrorBox, Loading, PageHeader } from "@/components/ui";
import { AdultSign } from "@/components/visual/AdultSign";
import { EmptyState } from "@/components/visual/EmptyState";
import { IllustratedAction } from "@/components/visual/IllustratedAction";
import { StatusChip } from "@/components/visual/StatusChip";
import { StepDots } from "@/components/visual/StepDots";
import { TaskVisualRow } from "@/components/visual/TaskVisualRow";
import { taskIllustration } from "@/components/visual/logic-b";
import { Heart } from "@/components/growth/Heart";
import { useStore, today } from "@/lib/store";
import { planInfo, type Task } from "@/lib/tasks";
import { dateLabels, groupTasks } from "./groups";
import { PlanLine, planArt } from "./PlanPicker";
import { TaskGroup } from "./TaskGroup";
import css from "./viec.module.css";

const doneOf = (t: Task) => t.steps.filter((s) => s.done).length;

/** Chip trạng thái chỉ-icon cho hàng gọn: cần giúp > tạm nghỉ. Trạng thái nhóm đã nói lên phần còn lại. */
const flag = (t: Task) => (t.needsHelp ? <StatusChip status="help" iconOnly size="sm" /> : t.paused ? <StatusChip status="paused" iconOnly size="sm" /> : null);
const adult = (t: Task) => (t.needsAdult && (t.status === "assigned" || t.status === "in_progress") ? <AdultSign icon size={24} /> : null);
const ownTag = (t: Task) => (t.origin === "child" ? <span className={css.tag}>Tớ tự chọn</span> : undefined);
/** Hàng gọn: hình và tên lúc con hẹn; câu đầy đủ chỉ hiện ở việc kế tiếp. */
const when = (t: Task) => (t.plan && (t.status === "assigned" || t.status === "in_progress")
  ? <span className={css.when}><img src={planArt(t.plan)} alt="" aria-hidden="true" />{planInfo(t.plan).chip}</span> : null);
const meta = (t: Task) => (t.origin === "child" || when(t) ? <span className={css.meta}>{when(t)}{ownTag(t)}</span> : undefined);
const pickEntry = (
  <Link className={css.pick} href="/viec-hom-nay/tu-chon">
    <img src="/illustrations/cards.svg" alt="" aria-hidden="true" />
    <span>Tự chọn việc</span>
    <Icon name="chevron" size={20} />
  </Link>
);

export default function TodayTasks() {
  const { tasks, ready, loadError, reload } = useStore();
  const now = today();
  const g = groupTasks(tasks, now);
  const [limit, setLimit] = useState(3);
  const empty = Object.values(g).every((x) => x.length === 0);
  const todayShown = g.today.slice(0, limit);
  const moreToday = g.today.length - todayShown.length;
  const link = (t: Task, node: ReactNode) => <Link className={css.rowLink} href={`/viec-hom-nay/${t.id}`}>{node}</Link>;

  return (
    <div className={css.page}>
      <PageHeader title="Việc hôm nay" back="/" />
      {!ready ? <Loading>Đang mở việc của con…</Loading> : empty && loadError ? (
        <ErrorBox onRetry={() => void reload()}>Chưa xem được việc. Mình chưa tải được việc của con. {loadError}</ErrorBox>
      ) : empty ? (
        <EmptyState illustration="star" title="Chưa có việc hôm nay" action={
          <div className={css.actions}>
            <IllustratedAction href="/viec-hom-nay/tu-chon" illustration="cards" label="Tự chọn việc" variant="primary" />
            <IllustratedAction href="/hoi-bai" illustration="math-blocks" label="Hỏi bài" variant="soft" />
            <IllustratedAction href="/chuan-bi-cap" illustration="bag" label="Soạn cặp" variant="soft" />
          </div>} />
      ) : (
        <>
          {g.today.length === 0 ? (
            <EmptyState illustration="star" title="Xong việc hôm nay" action={pickEntry} />
          ) : (
            <ul className={css.list}>
              {todayShown.map((t, i) => (
                <li key={t.id}>
                  {i === 0 ? (
                    <Link className={css.big} href={`/viec-hom-nay/${t.id}`} data-testid="today-top">
                      <span className={css.bigTop}>
                        <img className={css.bigImg} src={`/illustrations/${taskIllustration(t)}.svg`} alt="" aria-hidden="true" />
                        <span className={css.bigTitle} data-user-text="">{t.title}</span>
                        {adult(t)}
                        {flag(t)}
                      </span>
                      {t.plan && <PlanLine plan={t.plan} title={t.title} />}
                      {ownTag(t)}
                      {t.steps.length > 0 && <span className={css.steps}><StepDots total={t.steps.length} completed={doneOf(t)} size="lg" count label={`${doneOf(t)} trên ${t.steps.length} bước`} /></span>}
                      <span className={css.go}>{t.status === "in_progress" ? "Làm tiếp" : "Mở việc"}<Icon name="chevron" size={20} /></span>
                    </Link>
                  ) : link(t, <TaskVisualRow kind={t.kind} category={t.category} title={t.title} progress={meta(t)}
                    chip={<span className={css.side}>{adult(t)}{flag(t)}{t.steps.length > 0 && <span>{doneOf(t)}/{t.steps.length} bước</span>}<Icon name="chevron" size={18} /></span>} />)}
                </li>
              ))}
            </ul>
          )}
          {moreToday > 0 && <button type="button" className={css.more} onClick={() => setLimit(limit + 5)}>+{moreToday}</button>}
          {g.today.length > 0 && pickEntry}

          <div className={css.groups}>
            <Group title="Việc trước" illustration="notebook" items={g.earlier} link={link} />
            <Group title="Con đã báo" icon="clock" tone="reported" items={g.reported} link={link} chip={<StatusChip status="reported" iconOnly size="sm" />} />
            <Group title="Ba mẹ duyệt" quietCount icon="shield" tone="confirmed" items={g.confirmed} link={link} chip={<StatusChip status="confirmed" iconOnly size="sm" />} />
            <Group title="Sắp tới" illustration="sprout" items={g.upcoming} link={link} />
          </div>
        </>
      )}
    </div>
  );
}

/** Nhóm gấp mặc định: tiêu đề + số đếm (riêng "Ba mẹ duyệt" không đếm); mở ra năm việc, "+N" cho năm việc nữa. Luôn hiện ngày. Con báo = đồng hồ, ba mẹ xác nhận = khiên. */
function Group({ title, quietCount, illustration, icon, tone, items, link, chip }: {
  title: string; quietCount?: boolean; illustration?: "notebook" | "sprout"; icon?: "clock" | "shield"; tone?: "reported" | "confirmed"; items: Task[];
  link: (t: Task, n: ReactNode) => ReactNode; chip?: ReactNode;
}) {
  const labels = dateLabels(items);
  return (
    <TaskGroup title={title} quietCount={quietCount} illustration={illustration} icon={icon} tone={tone} items={items} keyOf={(t) => t.id}
      renderItem={(t) => (
        // Trái tim nằm cạnh (không nằm trong) liên kết; chỉ hiện với việc đã xong khi đang bật sổ lớn lên.
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ flex: 1, minWidth: 0 }}>{link(t, <TaskVisualRow kind={t.kind} category={t.category} title={t.title} date={labels[items.indexOf(t)]} progress={meta(t)}
            chip={<span className={css.side}>{adult(t)}{chip ?? flag(t)}<Icon name="chevron" size={18} /></span>} />)}</div>
          <Heart task={t} compact />
        </div>
      )} />
  );
}
