"use client";
// docs/34 mục 4: việc kế tiếp là một cảnh lớn, việc khác là thẻ có hình riêng; trống việc thì bày luôn bốn thẻ tự chọn.
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { KidHeader } from "@/components/child/KidHeader";
import { WorkScene } from "@/components/child/work/WorkScene";
import { ErrorBox, Loading } from "@/components/ui";
import { AdultSign } from "@/components/visual/AdultSign";
import { illustrationSrc, taskIllustration } from "@/components/visual/logic-b";
import { StatusChip } from "@/components/visual/StatusChip";
import { StepDots } from "@/components/visual/StepDots";
import { TaskVisualRow } from "@/components/visual/TaskVisualRow";
import { Heart } from "@/components/growth/Heart";
import { useStore, today } from "@/lib/store";
import { taskScene } from "@/lib/task-art";
import { planInfo, type Task } from "@/lib/tasks";
import { dateLabels, groupTasks } from "./groups";
import { PlanLine, planArt } from "./PlanPicker";
import { SelfPickHand, useSelfPick } from "./SelfPickHand";
import { TaskGroup } from "./TaskGroup";
import css from "./viec.module.css";

/** Chip trạng thái chỉ-icon cho hàng gọn: cần giúp > tạm nghỉ. Trạng thái nhóm đã nói lên phần còn lại. */
const flag = (t: Task) => (t.needsHelp ? <StatusChip status="help" iconOnly size="sm" /> : t.paused ? <StatusChip status="paused" iconOnly size="sm" /> : null);
const adult = (t: Task) => (t.needsAdult && (t.status === "assigned" || t.status === "in_progress") ? <AdultSign icon size={24} /> : null);
const ownTag = (t: Task) => (t.origin === "child" ? <span className={css.tag}>Tớ tự chọn</span> : undefined);
/** Hàng gọn: hình và tên lúc con hẹn; câu đầy đủ chỉ hiện ở việc kế tiếp. */
const when = (t: Task) => (t.plan && (t.status === "assigned" || t.status === "in_progress")
  ? <span className={css.when}><img src={planArt(t.plan)} alt="" aria-hidden="true" />{planInfo(t.plan).chip}</span> : null);
const meta = (t: Task) => (t.origin === "child" || when(t) ? <span className={css.meta}>{when(t)}{ownTag(t)}</span> : undefined);
const doneSteps = (t: Task) => t.steps.filter((s) => s.done).length;
/** Chấm bước chỉ hiện ở việc đang dở. */
const dots = (t: Task) => (t.status === "in_progress" && t.steps.length > 0 ? <StepDots total={t.steps.length} completed={doneSteps(t)} size="sm" label={`${doneSteps(t)} trên ${t.steps.length} bước`} /> : null);
const href = (t: Task) => `/viec-hom-nay/${t.id}`;

export default function TodayTasks() {
  const { tasks, ready, loadError, reload } = useStore();
  const now = today();
  const g = groupTasks(tasks, now);
  const pick = useSelfPick();
  const [limit, setLimit] = useState(3);
  const [othersOpen, setOthersOpen] = useState(false);
  const empty = Object.values(g).every((x) => x.length === 0);
  const [next, ...rest] = g.today.slice(0, limit);
  const moreToday = g.today.length - Math.min(g.today.length, limit);
  const others = g.earlier.length + g.reported.length + g.confirmed.length + g.upcoming.length > 0;
  const link = (t: Task, node: ReactNode) => <Link className={css.rowLink} href={href(t)}>{node}</Link>;

  const more = others && (
    <div className={css.others}>
      <button type="button" className={css.othersHead} aria-expanded={othersOpen} aria-controls="viec-khac" onClick={() => setOthersOpen(!othersOpen)}>
        Việc khác<span aria-hidden="true" className={`${css.chev} ${othersOpen ? css.chevOpen : ""}`}><Icon name="chevron" size={22} /></span>
      </button>
      <div id="viec-khac" className={css.groups} hidden={!othersOpen}>
        <Group title="Việc trước" illustration="notebook" items={g.earlier} link={link} />
        <Group title="Con đã báo" icon="clock" tone="reported" items={g.reported} link={link} chip={<StatusChip status="reported" iconOnly size="sm" />} />
        <Group title="Ba mẹ duyệt" quietCount icon="shield" tone="confirmed" items={g.confirmed} link={link} chip={<StatusChip status="confirmed" iconOnly size="sm" />} />
        <Group title="Sắp tới" illustration="sprout" items={g.upcoming} link={link} />
      </div>
    </div>
  );

  return (
    <div className={css.page}>
      <KidHeader title="Việc hôm nay" say={!ready ? undefined : next ? `${next.title}. ${next.status === "in_progress" ? "Làm tiếp" : "Bắt đầu"} nhé.` : `${empty ? "Chưa có việc hôm nay." : "Xong việc hôm nay."} ${pick.say}`} />
      {!ready ? <Loading>Đang mở việc của con…</Loading> : empty && loadError ? (
        <ErrorBox onRetry={() => void reload()}>Chưa xem được việc. Mình chưa tải được việc của con. {loadError}</ErrorBox>
      ) : !next ? (
        <div className={css.split}>
          <div className={css.ask}>
            <p className={css.say} role="status">Mình làm gì cùng nhau?</p>
            <Lac pose="welcome" size={220} className={css.askLac} />
          </div>
          <div className={css.column}>
            <SelfPickHand pick={pick} />
            {more}
          </div>
        </div>
      ) : (
        <div className={rest.length || others ? css.split : css.solo}>
          <ul className={css.list}>
            <li>
              <Link className={css.big} href={href(next)} data-testid="today-top">
                <span className={css.bigScene} aria-hidden="true">
                  <WorkScene kind={taskScene(next)} done={doneSteps(next)} total={next.steps.length} state={next.paused ? "paused" : next.status === "in_progress" ? "working" : "ready"} />
                </span>
                <span className={css.bigTitle} data-user-text="">{next.title}</span>
                <span className={css.bigMeta}>{dots(next)}{adult(next)}{flag(next)}{ownTag(next)}</span>
                {next.plan && <PlanLine plan={next.plan} title={next.title} />}
                <span className={css.go}>{next.status === "in_progress" ? "Làm tiếp" : "Bắt đầu"}<Icon name="chevron" size={20} /></span>
              </Link>
            </li>
          </ul>
          <div className={css.column}>
            {rest.length > 0 && (
              <ul className={css.cards}>
                {rest.map((t) => (
                  <li key={t.id}>
                    <Link className={css.card} href={href(t)}>
                      <img className={css.cardArt} src={illustrationSrc(taskIllustration(t))} alt="" aria-hidden="true" />
                      <span className={css.cardTitle} data-user-text="">{t.title}</span>
                      <span className={css.bigMeta}>{dots(t)}{adult(t)}{flag(t)}{meta(t)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {moreToday > 0 && <button type="button" className={css.more} onClick={() => setLimit(limit + 5)}>+{moreToday}</button>}
            <Link className={css.pick} href="/viec-hom-nay/tu-chon">
              <img src="/illustrations/cards.svg" alt="" aria-hidden="true" />
              <span>Tự chọn việc</span>
              <Icon name="chevron" size={20} />
            </Link>
            {more}
          </div>
        </div>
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
