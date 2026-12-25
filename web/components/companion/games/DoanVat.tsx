"use client";
// Đoán vật, hai chiều: "Con nghĩ, Lạc đoán" và "Lạc nghĩ, con đoán".
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { adapt, shuffle, tune, type Tune } from "@/lib/companion/games/common";
import {
  ANSWER_SAY, answerWith, askLac, candidates, newGuesser, nextStep, offerQuestions, pickSecret, questionShort, questionText, rejectGuess,
  THINGS, thingById, type Answer, type Attr, type Guesser, type GuessStep, type Hunt, type Thing,
} from "@/lib/companion/games/doanvat";
import type { Pose } from "@/lib/companion/types";
import { GameShell, Picture, RoundEnd, Say, Talk, type Api } from "./Shell";
import c from "./games.module.css";

export function DoanVat() {
  return <GameShell game="doan-vat" title="Đoán vật">{(api) => <Choose api={api} />}</GameShell>;
}

function Choose({ api }: { api: Api }) {
  const [way, setWay] = useState<"lac" | "con" | null>(null);
  const [no, setNo] = useState(0);
  const [tuner, setTuner] = useState(() => tune(api.memory().level));
  const again = () => { setNo(no + 1); setWay(null); };
  if (way === "lac") return <LacGuesses key={no} api={api} again={again} />;
  if (way === "con") return <ChildGuesses key={no} api={api} again={again} tuner={tuner} setTuner={setTuner} />;
  const ask = "Lần này ai đoán?";
  return (
    <div className={c.stack}>
      {api.head(`${ask} Con nghĩ, Lạc đoán. Hoặc Lạc nghĩ, con đoán.`)}
      <Talk pose="welcome">{ask}</Talk>
      <button type="button" className={c.way} onClick={() => setWay("lac")}>
        <img src="/lac/hint.webp" alt="" aria-hidden="true" /><span>Con nghĩ, Lạc đoán</span>
      </button>
      <button type="button" className={`${c.way} ${c.wayAlt}`} onClick={() => setWay("con")}>
        <img src="/companion/props/dau-hoi.svg" alt="" aria-hidden="true" /><span>Lạc nghĩ, con đoán</span>
      </button>
    </div>
  );
}

const ANSWERS: Answer[] = ["co", "khong", "luc"];

function LacGuesses({ api, again }: { api: Api; again(): void }) {
  const [history, setHistory] = useState<{ g: Guesser; step: GuessStep; line: string; pose: Pose }[]>([]);
  const [end, setEnd] = useState<{ say: string; thing: Thing | null; word?: string } | null>(null);
  const now = history[history.length - 1];
  const go = (g: Guesser, line: string, pose: Pose) => setHistory([...history, { g, step: nextStep(g, api.rand), line, pose }]);
  const finish = (e: NonNullable<typeof end>) => { api.save({ round: true }); setEnd(e); };

  if (end) {
    return (
      <RoundEnd api={api} say={end.say} again={again}>
        <div className={c.flip}>{end.thing ? <Picture art={end.thing.art} name={end.thing.name} big /> : <span className={c.wordBig}>{end.word}</span>}</div>
      </RoundEnd>
    );
  }
  if (!now) {
    const intro = "Con nghĩ một thứ: con vật, quả, đồ vật, cảnh trời đất hay một nơi. Giữ kín nhé.";
    return (
      <div className={c.stack}>
        {api.head(intro)}
        <Talk pose="welcome">{intro}</Talk>
        <button type="button" className={c.primary} onClick={() => go(newGuesser(), api.line("askThink"), "hint")}>Tớ nghĩ xong rồi</button>
      </div>
    );
  }
  const { g, step, line, pose } = now;
  const text = step.kind === "ask" ? questionText(step.attr) : step.kind === "guess" ? `Có phải ${step.thing.name} không?` : line;
  return (
    <div className={c.stack} data-step={step.kind}>
      {api.head(`${line} ${step.kind === "giveup" ? "" : text}`)}
      <Talk pose={step.kind === "guess" ? "success" : pose} id={history.length}>
        <span className={c.turn}>{line}</span>
        {step.kind !== "giveup" && <b className={c.ask}>{text}</b>}
      </Talk>
      {step.kind === "ask" && (
        <>
          <div className={c.answers}>
            {ANSWERS.map((a) => (
              <button key={a} type="button" className={c.answer} data-a={a} onClick={() => {
                const next = answerWith(g, step.attr, a);
                const s = nextStep(next, api.rand);
                setHistory([...history, { g: next, step: s, line: api.line(s.kind === "ask" ? "askThink" : s.kind === "guess" ? "lacGuess" : "lacGiveUp"), pose: "hint" }]);
              }}>{ANSWER_SAY[a]}</button>
            ))}
          </div>
          <div className={c.foot}>
            {history.length > 1 && <button type="button" className={c.quiet} onClick={() => setHistory(history.slice(0, -1))}><Icon name="undo" size={20} />Tớ bấm nhầm</button>}
            <span className={c.count}>Câu {g.asked.length + 1}</span>
          </div>
        </>
      )}
      {step.kind === "guess" && (
        <>
          <div className={c.flip} key={step.thing.id}><Picture art={step.thing.art} name={step.thing.name} big /></div>
          <div className={c.pair}>
            <button type="button" className={c.primary} onClick={() => finish({ say: api.line("lacHit"), thing: step.thing })}>Đúng rồi</button>
            <button type="button" className={c.second} onClick={() => {
              const next = rejectGuess(g, step.thing.id);
              const s = nextStep(next, api.rand);
              setHistory([...history, { g: next, step: s, line: api.line(s.kind === "giveup" ? "lacGiveUp" : s.kind === "guess" ? "lacGuess" : "lacMiss"), pose: "hint" }]);
            }}>Chưa phải</button>
          </div>
        </>
      )}
      {step.kind === "giveup" && (
        <Say placeholder="Tớ nghĩ tới…" ideas={[]} max={30} onDanger={api.danger}
          onSay={(t) => finish({ say: api.line("thanks"), thing: null, word: t })} />
      )}
    </div>
  );
}

const PAGE = 8;

function ChildGuesses({ api, again, tuner, setTuner }: { api: Api; again(): void; tuner: Tune; setTuner(t: Tune): void }) {
  const [order] = useState(() => shuffle(THINGS.map((t) => t.id), api.rand));
  const [hunt, setHunt] = useState<Hunt>(() => ({ secret: pickSecret(api.memory().seen, tuner.level, api.rand).id, asked: [], wrong: [] }));
  const [offer, setOffer] = useState<Attr[]>(() => offerQuestions(hunt, api.rand));
  const [talk, setTalk] = useState<{ pose: Pose; line: string; big?: string }>(() => ({ pose: "welcome", line: api.line("huntStart") }));
  const [grid, setGrid] = useState(0);
  const [end, setEnd] = useState<string | null>(null);
  const secret = thingById(hunt.secret);

  const finish = (told: boolean) => {
    const next = adapt(tuner, !told && !hunt.wrong.length && hunt.asked.length <= 5 ? true : told || hunt.wrong.length >= 3 ? false : null);
    setTuner(next);
    api.save({ level: next.level, seen: [secret.id], round: true });
    setEnd(told ? "Mình bật mí đây. Ván sau mình nghĩ thứ khác." : api.line("huntHit"));
  };
  if (end) {
    return (
      <RoundEnd api={api} say={end} again={again}>
        <div className={c.flip}><Picture art={secret.art} name={secret.name} big /></div>
      </RoundEnd>
    );
  }
  const left = candidates(hunt).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  function ask(attr: Attr) {
    const next = askLac(hunt, attr);
    setHunt(next); setOffer(offerQuestions(next, api.rand));
    const a = next.asked[next.asked.length - 1].answer;
    setTalk({ pose: a === "co" ? "success" : "hint", line: questionText(attr), big: `${ANSWER_SAY[a]}.` });
  }
  function guess(t: Thing) {
    if (t.id === secret.id) return finish(false);
    const next = { ...hunt, wrong: [...hunt.wrong, t.id] };
    setHunt(next); setOffer(offerQuestions(next, api.rand)); setGrid(0);
    setTalk({ pose: "hint", line: `${t.name[0].toUpperCase()}${t.name.slice(1)} à?`, big: api.line("huntMiss") });
  }

  const shown = left.slice(0, grid * PAGE);
  return (
    <div className={c.stack} data-secret-pool={left.length}>
      {api.head(`${talk.line} ${talk.big ?? ""}`)}
      <Talk pose={talk.pose} id={`${hunt.asked.length}-${hunt.wrong.length}`}>
        <span className={c.turn}>{talk.line}</span>
        {talk.big && <b className={c.ask}>{talk.big}</b>}
      </Talk>
      {grid ? (
        <>
          <div className={c.grid}>
            {shown.map((t) => <button key={t.id} type="button" className={c.tile} data-thing={t.id} onClick={() => guess(t)}><Picture art={t.art} name={t.name} /></button>)}
          </div>
          <div className={c.pair}>
            {shown.length < left.length && <button type="button" className={c.second} onClick={() => setGrid(grid + 1)}>Xem thêm</button>}
            {offer.length > 0 && <button type="button" className={c.second} onClick={() => setGrid(0)}>Hỏi tiếp</button>}
          </div>
        </>
      ) : (
        <>
          <div className={c.stack}>
            {offer.map((a) => <button key={a} type="button" className={c.question} data-q={a} onClick={() => ask(a)}>{questionText(a)}</button>)}
          </div>
          <button type="button" className={c.primary} onClick={() => setGrid(1)}>Tớ đoán!</button>
        </>
      )}
      {hunt.wrong.length >= 3 && <button type="button" className={c.quiet} onClick={() => finish(true)}>Lạc bật mí đi</button>}
      {hunt.asked.length > 0 && (
        <section className={c.notebook} aria-label="Sổ manh mối">
          <h2>Sổ manh mối</h2>
          <ul>
            {hunt.asked.map((q) => <li key={q.attr} data-a={q.answer}><span>{questionShort(q.attr)}</span><b>{ANSWER_SAY[q.answer]}</b></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
