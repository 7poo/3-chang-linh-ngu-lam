"use client";
// Kệ của tớ (docs/34 mục 5): việc đã xong, bài Toán, truyện, tranh thành vật trên kệ; xem lại từng bài và ôn tùy chọn ở cuối.
// Tắt quyền hồ sơ học tập: kệ chỉ còn việc không thuộc học tập, không đọc hồ sơ. Không số đếm, điểm, chuỗi ngày.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChildPage } from "@/components/growth/child/ChildPage";
import { mineOf } from "@/components/growth/child/words";
import { Heart } from "@/components/growth/Heart";
import { ChildHistory } from "@/components/ChildHistory";
import { Lac } from "@/components/Lac";
import { Footprint, ProfileView } from "@/components/ProfileView";
import { gardenDays, OP_NAME, OP_SYMBOL, SHELF_FILTERS, shelfDays, type GardenItem, type ShelfFilter } from "@/components/visual/progressLogic";
import { GrowthPath } from "@/components/visual/GrowthPath";
import s from "@/components/visual/progress.module.css";
import k from "../cua-to.module.css";
import { GARDEN_INVITE, gardenSentence } from "./praise";
import { opOf, OPERATIONS } from "@/lib/activity-series";
import { Empty } from "@/components/ui";
import { bank } from "@/lib/bank-public";
import { propSrc } from "@/lib/companion/arts";
import { useCompanion } from "@/lib/companion/client";
import { loadPack } from "@/lib/companion/content";
import { fill, restore } from "@/lib/companion/engine";
import type { Stroke } from "@/lib/companion/room";
import { useRoom } from "@/lib/companion/room-client";
import type { Script } from "@/lib/companion/types";
import { uniqueHistory } from "@/lib/lesson";
import { selfPickCategory } from "@/lib/self-pick";
import { categoryOf } from "@/lib/task-catalog";
import { useStore } from "@/lib/store";
import type { ApiProfile } from "@/lib/api";

// Ôn tùy chọn: chỉ hiện khi bật cờ NEXT_PUBLIC_LAC_REVIEW=1. Chưa gắn với hồ sơ, chỉ là bài ôn chung trong kho bài.
const general = ["1", "5", "9"].flatMap((id) => bank.filter((q) => q.id === id));
const FILTERS: Record<ShelfFilter, [name: string, art: string]> = { "tat-ca": ["Tất cả", "star"], tranh: ["Tranh", "palette"], truyen: ["Truyện", "story"], thich: ["Tớ thích", "heart"] };

export default function Page() {
  const { auth, mode } = useStore();
  const childId = mode === "demo" ? "demo" : auth.status === "child" ? auth.childId : null;
  const [say, setSay] = useState("");
  return (
    <ChildPage title="Kệ của tớ" say={say} className={`${s.kid} ${k.root}`}>
      <ProfileView key={childId ?? "none"} role="child" childId={childId} childDecidesEmpty
        offState={<Shelf profile={null} onSay={setSay} />} emptyState={<Shelf profile={null} onSay={setSay} />}>
        {(profile, ctx) => <Shelf profile={profile} onDispute={ctx.onDispute} onSay={setSay} />}
      </ProfileView>
      <Review />
    </ChildPage>
  );
}

/** Truyện đã xong: tên có chữ của bé, bìa, ngày. */
function useStories(): GardenItem[] {
  const { mode, ready } = useStore();
  const runs = useCompanion(mode, ready).view?.runs;
  const [scripts, setScripts] = useState<Script[] | null>(null);
  const any = !!runs?.some((r) => r.done);
  useEffect(() => { if (any) loadPack("phieu-luu").then(setScripts).catch(() => setScripts([])); }, [any]);
  return (runs ?? []).flatMap((r) => {
    const script = scripts?.find((x) => x.id === r.script);
    const state = script && r.done ? restore(script, r.state) : null;
    if (!script || !state) return [];
    const title = fill(script.title, state.slots);
    return [{ id: `story-${script.id}`, day: new Date(r.updatedAt).toLocaleDateString("en-CA"), type: "story" as const, ref: `truyen:${script.id}`, art: script.cover, title, label: "Truyện", say: title, op: null, note: null }];
  });
}

/** profile null: tắt quyền học tập hoặc chưa có hồ sơ. */
function Shelf({ profile, onDispute, onSay }: { profile: ApiProfile | null; onDispute?: (id: string) => void; onSay: (say: string) => void }) {
  const { tasks, consent, childJournal, mode, ready } = useStore();
  const learning = consent.learningProfile;
  const room = useRoom(mode, ready);
  const stories = useStories();
  const [filter, setFilter] = useState<ShelfFilter>("tat-ca");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("loc") as ShelfFilter;
    if (SHELF_FILTERS.includes(q)) setFilter(q);
  }, []);

  const drawings = room.data?.drawings;
  const strokes = useMemo(() => new Map<string, Stroke[]>((drawings ?? []).map((d) => [`drawing-${d.id}`, d.strokes])), [drawings]);
  const extra: GardenItem[] = [
    ...(drawings ?? []).map((d): GardenItem => ({ id: `drawing-${d.id}`, day: d.day, type: "drawing", ref: `tranh:${d.id}`, art: "palette", title: "Tranh tớ vẽ", label: "Tranh", say: "Tớ đã vẽ một bức.", op: null, note: null })),
    ...stories,
    ...(consent.growthJournal ? mineOf(childJournal.entries).filter((e) => e.aspect === "so_thich" && e.kind === "moment") : [])
      .map((e): GardenItem => ({ id: `note-${e.id}`, day: e.happenedOn, type: "note", art: "heart", title: e.text, label: "Món tớ thích", say: e.text, op: null, note: null })),
  ];
  const liked = new Set(tasks.filter((t) => t.liked).map((t) => `task-${t.id}`));
  const garden = gardenDays(tasks, profile, { learning });
  const days = shelfDays(garden, extra, filter, liked);
  const said = gardenSentence(garden) ?? (shelfDays(garden, extra, "tat-ca", liked).length ? "Đồ của con ở đây." : GARDEN_INVITE);
  useEffect(() => { onSay(said); }, [said, onSay]);

  return (
    <div className={k.layout}>
      <div className={k.hello}>
        <Lac pose={days.length ? "success" : "welcome"} size={72} />
        <p data-praise="">{said}</p>
      </div>
      <div className={k.filters} role="group" aria-label="Lọc kệ">
        {SHELF_FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} data-filter={f} onClick={() => setFilter(f)}>
            <img src={propSrc(FILTERS[f][1])} alt="" aria-hidden="true" />{FILTERS[f][0]}
          </button>
        ))}
      </div>
      <GrowthPath days={days} liked={liked} strokes={strokes}
        detail={(item, close) => <Actions item={item} close={close} drop={room.dropDrawing} />}
        empty={
          <div className={k.ways}>
            <Link href="/tien-bo/ve"><img src={propSrc("palette")} alt="" aria-hidden="true" />Vẽ một bức</Link>
            <Link href="/choi"><img src="/lac/welcome.webp" alt="" aria-hidden="true" />Chơi với Lạc</Link>
          </div>
        } />
      <History profile={learning ? profile : null} onDispute={onDispute} />
    </div>
  );
}

/** Các lối trong thẻ phóng to. */
function Actions({ item, close, drop }: { item: GardenItem; close: () => void; drop: (id: string) => Promise<boolean> }) {
  const { tasks } = useStore();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const task = item.type === "task" ? tasks.find((t) => `task-${t.id}` === item.id) : undefined;
  const kind = task?.liked ? selfPickCategory(categoryOf(task)) : null;
  return (
    <>
      {item.ref && <Link href={`/tien-bo?dat=${item.ref}`} className="btn primary">Đặt vào phòng</Link>}
      {task && <Heart task={task} />}
      {task?.liked && <Link href={`/viec-hom-nay/tu-chon${kind ? `?loai=${kind}` : ""}`} className="btn" data-again="">Thử tiếp</Link>}
      {item.type === "story" && <Link href={`/choi/ke?truyen=${item.ref!.slice(7)}`} className="btn">Đọc lại</Link>}
      {item.type === "drawing" && (asking ? (
        <div role="group" aria-label="Xóa tranh" className="stack">
          <p>Xóa bức này nhé?</p>
          <button type="button" className="btn primary" autoFocus onClick={() => setAsking(false)}>Giữ lại</button>
          <button type="button" className="btn" onClick={async () => { if (await drop(item.id.slice(8))) close(); else setError("Chưa xóa được. Con thử lại nhé."); }}>Xóa đi</button>
        </div>
      ) : <button type="button" className="btn" onClick={() => setAsking(true)}>Xóa tranh</button>)}
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}

/** "Xem lại": từng bài Toán đã thử (nhóm theo phép tính, có Báo sai) và lịch sử các lượt. Gấp mặc định. */
function History({ profile, onDispute }: { profile: ApiProfile | null; onDispute?: (id: string) => void }) {
  const { sessions } = useStore();
  const [open, setOpen] = useState(false);
  const flat = profile && onDispute ? uniqueHistory(profile.tracks) : [];
  if (flat.length === 0 && sessions.length === 0) return null;
  const groups = [...OPERATIONS, null].map((op) => ({ op, items: flat.filter((h) => opOf(h.track_id) === op) })).filter((g) => g.items.length > 0);
  return (
    <div className={k.review}>
      <button type="button" className={`btn ${s.wide}`} aria-expanded={open} aria-controls="lich-su-chi-tiet" onClick={() => setOpen(!open)}>Xem lại</button>
      {open && (
        <div className="stack" id="lich-su-chi-tiet" style={{ gap: 10 }}>
          {groups.map((g) => (
            <details key={g.op ?? "khac"} className={s.grp}>
              <summary><span>{g.op ? `${OP_SYMBOL[g.op]} ${OP_NAME[g.op]}` : "Khác"}</span></summary>
              <div className={s.grpBody}>{g.items.map((h) => <Footprint key={h.observation_id} h={h} role="child" onDispute={onDispute!} />)}</div>
            </details>
          ))}
          {sessions.length > 0 && <ChildHistory />}
        </div>
      )}
    </div>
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
            <Link href={`/hoi-bai/luyen?on=${q.id}&ky=0`} className={`btn ${i === 0 ? "primary" : ""}`}>Thử bài này</Link>
            <button type="button" className="btn ghost" onClick={() => setLater([...later, q.id])}>Để sau</button>
          </div>
        </article>
      ))}
    </section>
  );
}
