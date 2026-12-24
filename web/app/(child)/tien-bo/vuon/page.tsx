"use client";
// Khu vườn: những điều bé đã làm (mỗi việc hoặc bài một hình), xem lại từng bài Toán, và ôn tùy chọn. Không số đếm, điểm, chuỗi ngày, xếp hạng.
// Tắt quyền hồ sơ học tập: vườn chỉ còn việc không thuộc học tập, không đọc hồ sơ.
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChildPage } from "@/components/growth/child/ChildPage";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Footprint, ProfileView } from "@/components/ProfileView";
import { gardenDays, OP_NAME, OP_SYMBOL } from "@/components/visual/progressLogic";
import { EmptyState } from "@/components/visual/EmptyState";
import { GrowthPath } from "@/components/visual/GrowthPath";
import s from "@/components/visual/progress.module.css";
import k from "../cua-to.module.css";
import { GARDEN_INVITE, gardenSentence } from "./praise";
import { opOf, OPERATIONS } from "@/lib/activity-series";
import { Empty } from "@/components/ui";
import { bank } from "@/lib/bank-public";
import { uniqueHistory } from "@/lib/lesson";
import { useStore } from "@/lib/store";
import type { ApiProfile } from "@/lib/api";

// Ôn tùy chọn: chỉ hiện khi bật cờ NEXT_PUBLIC_LAC_REVIEW=1. Chưa gắn với hồ sơ, chỉ là bài ôn chung trong kho bài.
const general = ["1", "5", "9"].flatMap((id) => bank.filter((q) => q.id === id));

export default function Page() {
  const { auth, mode } = useStore();
  const childId = mode === "demo" ? "demo" : auth.status === "child" ? auth.childId : null;
  return (
    <ChildPage title="Khu vườn" className={`${s.kid} ${k.root}`}>
      <ProfileView key={childId ?? "none"} role="child" childId={childId} childDecidesEmpty
        offState={<Garden profile={null} />} emptyState={<Garden profile={null} />}>
        {(profile, ctx) => <Garden profile={profile} onDispute={ctx.onDispute} />}
      </ProfileView>
      <Review />
      <div className={`${s.foot} ${k.foot}`}>
        <Link href="/gioi-thieu"><Icon name="shield" size={22} />Lạc là AI</Link>
        <Link href="/gioi-thieu/nguoi-lon"><Icon name="hand" size={22} />Tìm người lớn</Link>
      </div>
    </ChildPage>
  );
}

/** profile null: tắt quyền học tập hoặc chưa có hồ sơ. */
function Garden({ profile, onDispute }: { profile: ApiProfile | null; onDispute?: (id: string) => void }) {
  const { tasks, consent } = useStore();
  const learning = consent.learningProfile;
  const days = gardenDays(tasks, profile, { learning });
  const said = gardenSentence(days);
  return (
    <>
      {days.length === 0 ? (
        <div className={s.state}>
          <EmptyState illustration="seed" title={GARDEN_INVITE} />
          {learning ? <Link href="/hoi-bai" className="btn primary">Hỏi bài</Link> : <Link href="/viec-hom-nay" className="btn primary">Việc hôm nay</Link>}
        </div>
      ) : (
        <>
          <div className={k.hello}>
            <Lac pose="success" size={80} />
            <p data-praise="">{said}</p>
          </div>
          <GrowthPath days={days} />
        </>
      )}
      {learning && profile && onDispute && <Lessons profile={profile} onDispute={onDispute} />}
    </>
  );
}

/** Xem lại từng bài Toán đã thử (và báo sai). Gấp mặc định, nhóm theo phép tính. */
function Lessons({ profile, onDispute }: { profile: ApiProfile; onDispute: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const flat = uniqueHistory(profile.tracks);
  if (flat.length === 0) return null;
  const groups = [...OPERATIONS, null].map((op) => ({ op, items: flat.filter((h) => opOf(h.track_id) === op) })).filter((g) => g.items.length > 0);
  return (
    <>
      <button type="button" className={`btn ${s.wide}`} aria-expanded={open} aria-controls="lich-su-chi-tiet" onClick={() => setOpen(!open)}>Xem lại</button>
      {open && (
        <div className="stack" id="lich-su-chi-tiet" style={{ gap: 10 }}>
          {groups.map((g) => (
            <details key={g.op ?? "khac"} className={s.grp}>
              <summary><span>{g.op ? `${OP_SYMBOL[g.op]} ${OP_NAME[g.op]}` : "Khác"}</span></summary>
              <div className={s.grpBody}>{g.items.map((h) => <Footprint key={h.observation_id} h={h} role="child" onDispute={onDispute} />)}</div>
            </details>
          ))}
        </div>
      )}
    </>
  );
}

/** Ôn tùy chọn sau cờ tính năng. */
function Review() {
  const [later, setLater] = useState<string[]>([]);
  const on = process.env.NEXT_PUBLIC_LAC_REVIEW === "1";
  // Tới bằng lối #on-tap (Nhà): khu ôn hiện sau khi dựng nên phải tự cuộn tới.
  useEffect(() => { if (on && window.location.hash === "#on-tap") document.getElementById("on-tap")?.scrollIntoView(); }, [on]);
  if (!on) return null;
  const cards = general.filter((q) => !later.includes(q.id));
  return (
    <section id="on-tap" aria-labelledby="on-tap-title" className="stack">
      <h2 id="on-tap-title" className={s.sectionTitle}>Ôn cùng mình</h2>
      {cards.length === 0 ? <Empty>Nghỉ cũng được nhé.</Empty> : cards.map((q, i) => (
        <article key={q.id} className="card stack">
          <p>{q.question}</p>
          <div className="row">
            <Link href={`/hoi-bai?on=${q.id}&ky=0`} className={`btn ${i === 0 ? "primary" : ""}`}>Thử bài này</Link>
            <button type="button" className="btn ghost" onClick={() => setLater([...later, q.id])}>Để sau</button>
          </div>
        </article>
      ))}
    </section>
  );
}
