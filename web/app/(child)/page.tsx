"use client";
import Link from "next/link";
import { useState } from "react";
import { KidHeader } from "@/components/child/KidHeader";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { HandBack } from "@/components/HandBack";
import { InviteBubble } from "./choi/InviteBubble";
import { useInvite } from "./choi/useInvite";
import { Skeleton } from "@/components/ui";
import { AdultSign } from "@/components/visual/AdultSign";
import { StatusChip } from "@/components/visual/StatusChip";
import { StepDots } from "@/components/visual/StepDots";
import { taskIllustration } from "@/components/visual/logic-b";
import { readerReady } from "@/lib/reader";
import { homeFocus, homeSummary } from "@/lib/child-home";
import { bagStatus, familyClock, nextDay } from "@/lib/bag";
import { useBag } from "@/lib/bag-client";
import { today, useStore } from "@/lib/store";
import css from "./nha.module.css";

const shortDate = (d: string) => d.split("-").reverse().slice(0, 2).join("/");

type Lane = { id: "ask" | "tell" | "pick" | "bag"; href: string; art: string; label: string; name?: string; tone: string };

function Way({ href, art, label, name, tone }: Lane) {
  return (
    <Link href={href} className={`${css.way} ${tone}`} aria-label={name}>
      <img src={`/illustrations/${art}.svg`} alt="" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}

export default function Home() {
  const { child, tasks, consent, mode, ready, loadError, reload, childJournal } = useStore();
  const [handError, setHandError] = useState("");
  const photoOk = (mode === "demo" || consent.photo) && readerReady(mode);
  const mail = consent.growthJournal === true && childJournal.hasNewMail;
  const now = today();
  const clock = familyClock(Date.now());
  const { companion, invite } = useInvite();
  const replying = invite?.kind === "follow-up"; // ba câu đáp đang hiện: tạm cất các lối nhỏ
  const bag = useBag(mode, ready);
  const tomorrow = nextDay(clock.date);
  const sum = ready ? homeSummary(tasks, now) : null;
  const focus = ready ? homeFocus({ hour: clock.hour, tasks, today: now, bag: bag.view ? bagStatus(bag.view, tomorrow) : null, journal: consent.growthJournal === true }) : null;
  // Buổi tối phải biết cặp đã đủ chưa rồi mới chọn, để khối nổi bật không đổi trước mắt bé.
  const waiting = !ready || (clock.hour >= 18 && !bag.view && !bag.failed);
  const top = focus?.kind === "task" ? focus.task : sum?.top;
  const done = top ? top.steps.filter((s) => s.done).length : 0;

  // Thứ tự các ô nhỏ (docs/32 6.1). Tự chọn việc chỉ hiện ở Nhà khi không còn việc nào đang mở.
  const lanes: Lane[] = [
    photoOk
      ? { id: "ask", href: "/hoi-bai?anh=chup", art: "camera", label: "Chụp bài", name: "Chụp bài hỏi Lạc", tone: css.ask }
      : { id: "ask", href: "/hoi-bai", art: "book", label: "Hỏi bài", name: "Hỏi bài cùng Lạc", tone: css.ask },
    ...(consent.growthJournal ? [{ id: "tell", href: "/tien-bo/ke", art: "story", label: "Kể chuyện", tone: css.tell } as const] : []),
    { id: "bag", href: "/chuan-bi-cap", art: "bag", label: "Soạn cặp", tone: css.bag },
    ...(ready && !top ? [{ id: "pick", href: "/viec-hom-nay/tu-chon", art: "cards", label: "Tự chọn việc", tone: css.pick } as const] : []),
  ];
  const big = !waiting && focus && focus.kind !== "task" ? lanes.find((l) => l.id === focus.kind) : undefined;
  const taskBig = !waiting && focus?.kind === "task";
  const row = !waiting && !taskBig && !!top; // việc đang chờ thu thành một dòng, tính là một lựa chọn nhỏ
  // Hỏi bài đã có tab ngay dưới nên không thành ô nhỏ. Cả màn tối đa 7 chỗ bấm (docs/32).
  const small = replying ? [] : lanes.filter((l) => l.id !== big?.id && l.id !== "ask").slice(0, row ? 1 : 2);
  const main = big?.label ?? (taskBig ? top?.title : undefined);

  return (
    <div className={css.page}>
      <KidHeader title={`Chào ${child.nickname}!`} userTitle say={`Chào ${child.nickname}! ${invite?.line ?? "Giờ mình làm gì?"}${main ? ` ${main}.` : ""}`} />

      <section className={css.hero} aria-label="Lạc">
        <Link className={css.lac} href="/gioi-thieu" aria-label="Lạc là AI, không phải người thật. Lạc là ai? Ba mẹ thấy gì?">
          <Lac pose="welcome" size={128} />
          <span className={css.aiChip}><Icon name="info" size={20} />Lạc là AI</span>
        </Link>
        <InviteBubble invite={invite} promise={companion.promise} instead={mail ? {
          // Lạc chìa phong bì ra: không số, không chấm đỏ. Một lúc một chuyện, nên thư đứng thay lời rủ.
          line: "Mình đang giữ thư cho con.",
          action: (
            <Link className={css.mail} href="/tien-bo/thu" data-testid="home-mail">
              <img src="/illustrations/envelope.svg" alt="" aria-hidden="true" />
              <span>Có thư mới</span>
            </Link>
          ),
        } : undefined} />
      </section>

      {waiting ? <Skeleton label="Đang mở việc của con…" rows={1} /> : (
        <>
          {loadError && tasks.length === 0 && (
            <div className={`card ${css.retry}`}>
              <span className="grow">Chưa xem được việc.</span>
              <button type="button" className="btn" onClick={() => void reload()}><Icon name="refresh" />Thử lại</button>
            </div>
          )}
          {big && (
            <Link className={css.task} data-testid="home-focus" data-kind={big.id} href={big.href} aria-label={big.name}>
              <img className={css.taskImg} src={`/illustrations/${big.art}.svg`} alt="" aria-hidden="true" />
              <span className={css.taskMain}>
                <span className={css.taskTitle}>{big.label}</span>
              </span>
              <span className={css.go}>Mở<Icon name="chevron" size={20} /></span>
            </Link>
          )}
          {top && !(replying && !taskBig) && (
            // Việc nổi bật là thẻ lớn; khi giờ này nên làm thứ khác thì việc đang chờ thu thành một dòng, không mất.
            <Link className={taskBig ? css.task : css.later} data-testid="home-task" href={`/viec-hom-nay/${top.id}`}>
              <img className={css.taskImg} src={`/illustrations/${taskIllustration(top)}.svg`} alt="" aria-hidden="true" />
              <span className={css.taskMain}>
                <span className={css.taskTitle} data-user-text="">{top.title}</span>
                <span className={css.taskMeta}>
                  {top.needsAdult && <AdultSign icon size={24} />}
                  {top.origin === "child" && <span className={css.dateTag}>Tớ tự chọn</span>}
                  {taskBig && top.steps.length > 0 && <span className={css.dotsBg}><StepDots total={top.steps.length} completed={done} size="sm" label={`${done} trên ${top.steps.length} bước`} /></span>}
                  {top.paused && <StatusChip status="paused" size="sm" />}
                  {top.needsHelp && <StatusChip status="help" size="sm" iconOnly />}
                  {top.dueDate < now && <span className={css.dateTag}><Icon name="calendar" size={14} />{shortDate(top.dueDate)}</span>}
                </span>
              </span>
              {taskBig ? <span className={css.go}>{top.status === "in_progress" ? "Làm tiếp" : "Bắt đầu"}<Icon name="chevron" size={20} /></span> : <Icon name="chevron" size={18} />}
            </Link>
          )}
        </>
      )}

      {small.length > 0 && (
        <section className={css.waysBox} aria-label="Lối đi">
          <div className={css.ways}>
            {small.map((l) => <Way key={l.id} {...l} />)}
          </div>
        </section>
      )}

      {/* Nút của ba mẹ nằm cuối trang. */}
      <footer className={css.foot}>
        <HandBack onError={setHandError} />
        {handError && <p className="error" role="alert">{handError}</p>}
      </footer>
    </div>
  );
}
