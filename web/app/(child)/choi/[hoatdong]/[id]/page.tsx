"use client";
// docs/33: trang chơi một kịch bản. Nạp gói nội dung, lấy phần mang sang từ tập trước, hỏi đi tiếp nếu đang dở.
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import { isPrivate, type Base } from "@/components/companion/play";
import { Player } from "@/components/companion/Player";
import { AI_STORY, Cooking } from "@/components/companion/Cooking";
import { Stage } from "@/components/companion/Stage";
import player from "@/components/companion/player.module.css";
import { Lac } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { useCompanion } from "@/lib/companion/client";
import { loadPack, type ScriptActivity } from "@/lib/companion/content";
import type { Companion } from "@/lib/companion/contract";
import { carryOf, restore } from "@/lib/companion/engine";
import type { RunState, Script } from "@/lib/companion/types";
import { useStore } from "@/lib/store";

const PACKED: readonly string[] = ["phieu-luu", "noi-voi-lac", "tap-noi", "vi-sao", "day-lac"] satisfies ScriptActivity[];

export default function Page() {
  const { hoatdong, id } = useParams<{ hoatdong: string; id: string }>();
  return <Play key={`${hoatdong}/${id}`} activity={hoatdong} id={id} />;
}

type Ready = { base: Base; saved: RunState | null };

/** Phần mang sang: cờ và ô của tập trước đã xong, biệt danh, tên nhân vật bé từng đặt. */
function baseOf(script: Script, pack: Script[], companion: Companion, nickname: string): Base {
  const s = script.series;
  const prev = s && pack.find((x) => x.series?.id === s.id && x.series.no === s.no - 1);
  const run = prev && companion.view?.runs.find((r) => r.script === prev.id && r.done);
  const old = prev && run ? restore(prev, run.state) : null;
  const carried = prev && old ? carryOf(prev, old) : { slots: {}, flags: [] };
  const slots: Base["slots"] = { ...carried.slots };
  if (nickname && nickname !== "con") slots.ten = nickname;
  const hero = companion.view?.memory.find((m) => m.key === "ten_nhan_vat")?.value;
  if (hero && !slots.ten_nhan_vat && !isPrivate(script.activity) && JSON.stringify(script).includes("ten_nhan_vat")) slots.ten_nhan_vat = hero;
  return { slots, flags: carried.flags };
}

function Play({ activity, id }: { activity: string; id: string }) {
  const router = useRouter();
  const { mode, auth, child } = useStore();
  const companion = useCompanion(mode, mode === "demo" || auth.status === "child");
  const [pack, setPack] = useState<Script[] | null>(null);
  const [ready, setReady] = useState<Ready | null>(null);
  const [pick, setPick] = useState<"ask" | "resume" | "fresh">("ask");
  const [cook, setCook] = useState<{ state: RunState; script: Script | null; asked: boolean } | null>(null);

  useEffect(() => {
    let live = true;
    if (!PACKED.includes(activity)) { setPack([]); return; }
    loadPack(activity as ScriptActivity).then((p) => { if (live) setPack(p); }, () => { if (live) setPack([]); });
    return () => { live = false; };
  }, [activity]);

  const script = pack?.find((s) => s.id === id);
  // Chốt một lần khi đã có trí nhớ: các lần lưu sau đó không được làm màn này hỏi lại.
  const loaded = !!script && (!!companion.view || companion.failed);
  useEffect(() => {
    if (!loaded || ready || !script || !pack) return;
    const run = isPrivate(script.activity) ? undefined : companion.view?.runs.find((r) => r.script === script.id && !r.done);
    const saved = run ? restore(script, run.state) : null;
    setReady({ base: baseOf(script, pack, companion, child.nickname), saved: saved && !saved.done && saved.path.length > 1 ? saved : null });
  }, [loaded, ready, script, pack, companion, child.nickname]);

  if (pack && !script) return (
    <div className={player.player}>
      <KidHeader title="Chơi với Lạc" back="/choi" />
      <div className="stack center"><Lac pose="hint" size={140} /><p>Mình không tìm thấy trang này.</p></div>
      <Link className={player.primary} href="/choi">Xem các trò khác</Link>
    </div>
  );
  if (!script || !ready) return <Loading>Đang lật trang…</Loading>;

  if (ready.saved && pick === "ask") return (
    <div className={player.player}>
      <FocusMode />
      <KidHeader title={script.title} back="/choi" say="Mình đang đọc dở. Đi tiếp hay chơi từ đầu?" />
      <Stage scene={null} art={script.cover} at="resume" />
      <div className={player.speech}><p className={player.line}>Mình đang đọc dở. Đi tiếp hay chơi từ đầu?</p></div>
      <button type="button" className={player.primary} onClick={() => setPick("resume")}>Đi tiếp</button>
      <button type="button" className={player.second} onClick={() => setPick("fresh")}>Chơi từ đầu</button>
    </div>
  );

  if (cook && !cook.asked) return (
    <Cooking state={cook.state} cover={script.cover} title={script.title} companion={companion} onExit={() => router.push("/choi")}
      onReady={(made) => setCook({ ...cook, script: made, asked: true })} />
  );
  // Truyện AI viết chỉ sống trong lượt này: máy chủ không lưu kịch bản lạ.
  if (cook?.script) return (
    <Player key={cook.script.id} script={cook.script} initial={null} base={{ slots: {}, flags: [] }} companion={companion} onExit={() => router.push("/choi")} onDone={() => {}} />
  );

  return (
    <Player key={cook ? "tiep" : "dau"} script={script} initial={cook ? cook.state : pick === "resume" ? ready.saved : null} base={ready.base} companion={companion}
      onExit={() => router.push("/choi")}
      onTake={(from, next) => {
        if (script.id !== AI_STORY || !companion.view?.ai || cook || from.node !== "rr" || next.node !== "mo") return false;
        setCook({ state: next, script: null, asked: false });
        return true;
      }}
      onDone={(st) => {
        const hero = st.slots.ten_nhan_vat;
        if (hero && !isPrivate(script.activity)) companion.remember("ten_nhan_vat", hero);
      }} />
  );
}
