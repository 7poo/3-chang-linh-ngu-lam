"use client";
// docs/33: Nói với Lạc. Chọn mặt, chọn chuyện, rồi chơi kịch bản ngay trong trang. KHÔNG lưu gì, kể cả trong tab, không gọi AI.
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import { Player } from "@/components/companion/Player";
import { Art } from "@/components/companion/Stage";
import { Tool } from "@/components/companion/tools";
import { SafetyStop } from "@/components/companion/SafetyStop";
import player from "@/components/companion/player.module.css";
import { Lac } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { useCompanion } from "@/lib/companion/client";
import type { Script } from "@/lib/companion/types";
import { MOOD_LABEL, MOODS, moodArt, type Mood } from "@/lib/growth-catalog";
import { useStore } from "@/lib/store";
import css from "./noi.module.css";

type Situation = { id: string; label: string; art: string; moods: Mood[] };
type Pack = { scripts: Script[]; SITUATIONS?: Situation[] };
/** Lối "chưa muốn kể": không nằm trong lưới, là nút riêng ở dưới. */
const QUIET = "nvl-khong-ke";
const MACHINE = "Mình là máy, không phải người. Mình không lưu chuyện này.";

export default function Page() {
  const router = useRouter();
  const { mode, auth } = useStore();
  const companion = useCompanion(mode, mode === "demo" || auth.status === "child");
  const [pack, setPack] = useState<Pack | null>(null);
  const [mood, setMood] = useState<Mood | null>(null);
  const [script, setScript] = useState<Script | null>(null);
  const [quiet, setQuiet] = useState(false);
  const [danger, setDanger] = useState(false);

  useEffect(() => {
    let live = true;
    import("@/lib/companion/content/noi-voi-lac").then((m) => { if (live) setPack(m as Pack); }, () => { if (live) setPack({ scripts: [] }); });
    return () => { live = false; };
  }, []);

  if (script) return <Player key={script.id} script={script} initial={null} base={{ slots: {}, flags: [] }} companion={companion} onExit={() => router.push("/choi")} onDone={() => {}} />;
  if (danger) return <SafetyStop onBack={() => setDanger(false)} />;
  if (!pack) return <Loading>Đang mở…</Loading>;

  const situations = (pack.SITUATIONS ?? []).filter((s) => mood && s.id !== QUIET && s.moods.includes(mood) && pack.scripts.some((x) => x.id === s.id));
  const hush = pack.scripts.find((s) => s.id === QUIET);
  const ask = quiet ? "Không sao. Mình ngồi đây một chút nhé." : mood ? "Vì chuyện gì?" : "Con đang thấy thế nào?";
  const back = () => (quiet ? setQuiet(false) : setMood(null));

  return (
    <div className={player.player}>
      {mood && <FocusMode />}
      {mood ? <KidHeader title="Nói với Lạc" onBack={back} say={ask} /> : <KidHeader title="Nói với Lạc" back="/choi" say={`${ask} ${MACHINE}`} />}
      <div className={css.hello}>
        <Lac pose={quiet ? "welcome" : "hint"} size={96} />
        <h2 className={css.ask}>{ask}</h2>
      </div>

      {quiet ? (
        <>
          <Tool id="tho" onDone={() => router.push("/choi")} onDanger={() => setDanger(true)} />
        </>
      ) : !mood ? (
        <div className={css.moods}>
          {MOODS.map((m) => (
            <button key={m} type="button" className={css.card} onClick={() => setMood(m)}>
              <img src={moodArt(m)} alt="" />
              <span>{MOOD_LABEL[m]}</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className={css.things}>
            {situations.map((s) => (
              <button key={s.id} type="button" className={css.card} data-situation={s.id} onClick={() => setScript(pack.scripts.find((x) => x.id === s.id)!)}>
                <span className={css.pic}><Art name={s.art} /></span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
          <button type="button" className={player.second} onClick={() => (hush ? setScript(hush) : setQuiet(true))}>Con chưa muốn kể</button>
        </>
      )}

      <p className={css.note}>{MACHINE}</p>
    </div>
  );
}
