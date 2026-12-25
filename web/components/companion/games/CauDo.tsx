"use client";
// Câu đố: 5 câu một ván, ba gợi ý tăng dần, "Xem đáp án" luôn có; cuối ván đố lại người nhà.
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { ideasFor, isRight, ROUND, roundOf, type Riddle } from "@/lib/companion/games/caudo";
import { adapt, tune } from "@/lib/companion/games/common";
import { Dots, GameShell, Picture, RoundEnd, Say, Talk, type Api } from "./Shell";
import c from "./games.module.css";

export function CauDo() {
  return <GameShell game="cau-do" title="Câu đố">{(api) => <Round api={api} />}</GameShell>;
}

type Item = { riddle: Riddle; ideas: string[]; hints: number; answer: null | "right" | "shown"; line: string };

function Round({ api }: { api: Api }) {
  const [tuner, setTuner] = useState(() => tune(api.memory().level));
  const draw = (level: Item["riddle"]["level"], skip: string[]): Item => {
    const riddle = roundOf(api.memory().seen, level, api.rand, 1, skip)[0];
    return { riddle, ideas: ideasFor(riddle, api.rand), hints: 0, answer: null, line: "" };
  };
  const [past, setPast] = useState<Riddle[]>([]);
  const [item, setItem] = useState<Item>(() => draw(tuner.level, []));
  const [over, setOver] = useState(false);
  const { riddle, hints } = item;

  function finish(answer: "right" | "shown") {
    const next = adapt(tuner, answer === "right" && !hints ? true : answer === "shown" || hints >= 3 ? false : null);
    setTuner(next);
    api.save({ level: next.level, seen: [riddle.id] });
    setItem({ ...item, answer, line: api.line(answer === "right" ? "right" : "reveal") });
  }
  function onward() {
    const done = [...past, riddle];
    setPast(done);
    if (done.length >= ROUND) { api.save({ round: true }); return setOver(true); }
    setItem(draw(tuner.level, done.map((r) => r.id)));
  }
  function again() {
    setPast([]); setOver(false); setItem(draw(tuner.level, []));
  }
  if (over) return <RoundEnd api={api} say="Con đi hết năm câu đố rồi." again={again}><AskFamily riddles={past} api={api} /></RoundEnd>;

  // Nấc càng cao thì ba đáp án để chạm hiện càng muộn.
  const showIdeas = hints >= riddle.level - 1;
  return (
    <div className={c.stack} data-riddle={riddle.id}>
      {api.head(`${riddle.q} ${riddle.hints.slice(0, hints).join(" ")}`)}
      <Dots at={past.length} of={ROUND} label="Câu" />
      {item.answer ? (
        <>
          <Talk pose={item.answer === "right" ? "success" : "welcome"} id={riddle.id + item.answer}>{item.line}</Talk>
          <div className={c.flip} data-answer="">
            <Picture art={riddle.art} name={riddle.answer} big />
          </div>
          <button type="button" className={c.primary} onClick={onward} autoFocus>{past.length + 1 >= ROUND ? "Xong ván" : "Câu tiếp"}<Icon name="arrowRight" size={24} /></button>
        </>
      ) : (
        <>
          <p className={c.riddle}>{riddle.q}</p>
          {(hints > 0 || item.line) && (
            <Talk pose="hint" id={`${riddle.id}-${hints}-${item.line}`}>
              {item.line && <span className={c.turn}>{item.line} </span>}
              {hints > 0 && <ol className={c.hints}>{riddle.hints.slice(0, hints).map((h) => <li key={h}>{h}</li>)}</ol>}
            </Talk>
          )}
          <Say key={riddle.id} placeholder="Đáp án của con" ideas={showIdeas ? item.ideas : []} max={30}
            onSay={(t) => (isRight(riddle, t) ? finish("right") : setItem({ ...item, line: api.line("wrong") }))} onDanger={api.danger} />
          <div className={c.pair}>
            {hints < 3 && <button type="button" className={c.second} onClick={() => setItem({ ...item, hints: hints + 1, line: "" })}><Icon name="bulb" size={22} />Gợi ý</button>}
            <button type="button" className={c.second} onClick={() => finish("shown")}>Xem đáp án</button>
          </div>
        </>
      )}
    </div>
  );
}

/** "Đố lại người nhà": một câu chữ to để bé đọc cho cả nhà. */
function AskFamily({ riddles, api }: { riddles: Riddle[]; api: Api }) {
  const [r] = useState(() => riddles[Math.floor(api.rand() * riddles.length)]);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  if (!open) return <button type="button" className={c.gold} onClick={() => setOpen(true)}>Đố lại người nhà</button>;
  return (
    <section className={c.family} aria-label="Đố lại người nhà">
      <p>{r.q}</p>
      {shown ? <strong>{r.answer}</strong> : <button type="button" className={c.second} onClick={() => setShown(true)}>Xem đáp án</button>}
    </section>
  );
}
