"use client";
// Hai thật một bịa: chọn câu bịa, Lạc nói vì sao. 5 bộ một ván.
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { adapt, tune, type Level } from "@/lib/companion/games/common";
import { nextFact, ROUND, statements } from "@/lib/companion/games/thathaybia";
import { Dots, GameShell, RoundEnd, Talk, type Api } from "./Shell";
import c from "./games.module.css";

export function ThatHayBia() {
  return <GameShell game="that-hay-bia" title="Hai thật một bịa">{(api) => <Round api={api} />}</GameShell>;
}

function Round({ api }: { api: Api }) {
  const [tuner, setTuner] = useState(() => tune(api.memory().level));
  const draw = (level: Level, skip: string[]) => {
    const fact = nextFact(api.memory().seen, level, api.rand, skip);
    return { fact, rows: statements(fact, api.rand) };
  };
  const [past, setPast] = useState<string[]>([]);
  const [item, setItem] = useState(() => draw(tuner.level, []));
  const [chosen, setChosen] = useState<number | null>(null);
  const [line, setLine] = useState("");
  const [over, setOver] = useState(false);
  const { fact, rows } = item;

  function choose(i: number) {
    if (chosen !== null) return;
    const hit = rows[i].lie;
    const next = adapt(tuner, hit);
    setTuner(next); setChosen(i); setLine(api.line(hit ? "spotted" : "fooled"));
    api.save({ level: next.level, seen: [fact.id] });
  }
  function onward() {
    const done = [...past, fact.id];
    setPast(done);
    if (done.length >= ROUND) { api.save({ round: true }); return setOver(true); }
    setItem(draw(tuner.level, done)); setChosen(null);
  }
  if (over) return <RoundEnd api={api} say="Năm bộ đã gỡ xong. Con kể cho nhà nghe một điều nhé." again={() => { setPast([]); setOver(false); setChosen(null); setItem(draw(tuner.level, [])); }} />;

  const answered = chosen !== null;
  const ask = "Trong ba câu này, câu nào bịa?";
  return (
    <div className={c.stack} data-fact={fact.id}>
      {api.head(answered ? `${line} ${fact.why}` : `${ask} ${rows.map((r) => r.text).join(" ")}`)}
      <Dots at={past.length} of={ROUND} label="Bộ" />
      <Talk pose={!answered ? "hint" : rows[chosen].lie ? "success" : "welcome"} id={`${fact.id}-${answered}`}>
        {answered ? <><b className={c.turn}>{line}</b><span className={c.why}>{fact.why}</span></> : <b className={c.turn}>{ask}</b>}
      </Talk>
      <div className={c.cards}>
        {rows.map((r, i) => (
          <button key={r.text} type="button" className={c.fact} data-lie={r.lie ? "1" : "0"} aria-disabled={answered}
            data-state={answered ? (r.lie ? "lie" : "true") : undefined} data-picked={chosen === i || undefined} onClick={() => choose(i)}>
            <span>{r.text}</span>
            {answered && <span className={c.badge}>{r.lie ? "Bịa" : "Thật"}</span>}
          </button>
        ))}
      </div>
      {answered && <button type="button" className={c.primary} onClick={onward} autoFocus>{past.length + 1 >= ROUND ? "Xong ván" : "Bộ tiếp"}<Icon name="arrowRight" size={24} /></button>}
    </div>
  );
}
