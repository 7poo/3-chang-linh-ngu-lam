"use client";
// Nối từ: đoàn tàu chung của Lạc và bé. Không thua: bí thì mở toa mới.
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { adapt, tune } from "@/lib/companion/games/common";
import { HINT_CARDS, hintWord, judge, lacWord, last, MAX_TURNS, starter } from "@/lib/companion/games/noitu";
import type { Pose } from "@/lib/companion/types";
import { GameShell, RoundEnd, Say, Talk, type Api } from "./Shell";
import c from "./games.module.css";

export function NoiTu() {
  return <GameShell game="noi-tu" title="Nối từ">{(api) => <Start api={api} />}</GameShell>;
}

/** Ván mới thì dựng lại từ đầu bằng key. */
function Start({ api }: { api: Api }) {
  const [no, setNo] = useState(0);
  return <Train key={no} api={api} again={() => setNo(no + 1)} />;
}

type Car = { word: string; by: "lac" | "con"; fresh?: boolean };

function Train({ api, again }: { api: Api; again(): void }) {
  const [tuner, setTuner] = useState(() => tune(api.memory().level));
  const [train, setTrain] = useState<Car[]>(() => [{ word: starter([], api.memory().seen, api.rand), by: "lac" }]);
  const [cards, setCards] = useState(HINT_CARDS);
  const [hint, setHint] = useState<string | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [talk, setTalk] = useState<{ pose: Pose; text: string }>({ pose: "welcome", text: "Mình mở đầu tàu. Con nối toa tiếp nhé." });
  const [over, setOver] = useState(false);
  const used = train.map((x) => x.word);
  const need = last(used[used.length - 1]);

  function end(cars: Car[]) {
    api.save({ level: tuner.level, seen: [cars[0].word], round: true });
    setTrain(cars); setOver(true);
  }
  function newCar(cars: Car[]): Car {
    return { word: starter(cars.map((x) => x.word), api.memory().seen, api.rand), by: "lac", fresh: true };
  }
  /** Toa của bé vào tàu, rồi Lạc đáp ngay. */
  function add(word: string, smooth: boolean) {
    const level = adapt(tuner, smooth);
    setTuner(level); setHint(null); setAsking(null);
    const cars: Car[] = [...train, { word, by: "con" }];
    if (cars.length >= MAX_TURNS) return end(cars);
    const reply = lacWord(last(word), cars.map((x) => x.word), level.level, api.rand);
    const next: Car = reply ? { word: reply, by: "lac" } : newCar(cars);
    setTrain([...cars, next]);
    setTalk({ pose: reply ? "success" : "hint", text: api.line(reply ? "trainOk" : "trainStuck") });
    if (cars.length + 1 >= MAX_TURNS) end([...cars, next]);
  }
  function say(text: string) {
    const r = judge(text, need, used);
    setAsking(null);
    if (r.kind === "ok") return add(r.word, true);
    if (r.kind === "unknown") { setAsking(r.word); return setTalk({ pose: "hint", text: "Mình chưa biết từ này. Con giải nghĩa được không?" }); }
    const why = { rude: "Từ đó không lên tàu được. Con chọn từ khác nha.", shape: "Con gõ đúng hai tiếng nhé.", start: `Toa này phải bắt đầu bằng “${need}”.`, used: "Từ đó lên tàu rồi. Con tìm từ khác." }[r.kind];
    setTalk({ pose: "hint", text: why });
  }
  function askHint() {
    const w = hintWord(need, used, api.rand);
    if (w) { setCards(cards - 1); setHint(w); setAsking(null); return setTalk({ pose: "hint", text: "Mình chìa cho con một thẻ. Chạm vào là lên tàu." }); }
    openCar("Chỗ này mình cũng bí. Mình mở toa mới.");
  }
  function openCar(text: string) {
    const cars = [...train, newCar(train)];
    setHint(null); setAsking(null); setTalk({ pose: "welcome", text });
    if (cars.length >= MAX_TURNS) return end(cars);
    setTrain(cars);
  }

  if (over) {
    return (
      <RoundEnd api={api} say={`Hai đứa mình cùng nối được ${train.length} từ.`} again={again}>
        <Cars cars={train} />
      </RoundEnd>
    );
  }
  return (
    <div className={c.stack} data-need={need}>
      {api.head(`${talk.text} Từ mới bắt đầu bằng ${need}.`, () => (train.length > 1 ? end(train) : api.leave()))}
      <Talk pose={talk.pose} id={`${train.length}-${talk.text}`}>{talk.text}</Talk>
      <Cars cars={train.slice(-3)} hidden={train.length - 3} />
      {asking ? (
        <div className={c.stack}>
          <p className={c.quoted}>{asking}</p>
          <div className={c.pair}>
            <button type="button" className={c.primary} onClick={() => add(asking, true)}>Có, từ thật</button>
            <button type="button" className={c.second} onClick={() => { setAsking(null); setTalk({ pose: "welcome", text: "Ừ, con nghĩ lại đi." }); }}>Tớ nghĩ lại</button>
          </div>
        </div>
      ) : (
        <>
          <p className={c.need}>Nối tiếp chữ <b>{need}</b></p>
          {hint && <button type="button" className={c.gold} data-hint="" onClick={() => add(hint, false)}>{hint}</button>}
          <Say key={train.length} placeholder={`${need} …`} ideas={[]} max={24} onSay={say} onDanger={api.danger} />
          <div className={c.pair}>
            {cards > 0
              ? !hint && <button type="button" className={c.second} onClick={askHint}><Icon name="bulb" size={22} />Thẻ gợi ý ({cards})</button>
              : <button type="button" className={c.second} onClick={() => openCar("Được, mình đặt toa mới đây.")}>Toa mới</button>}
            {train.length > 1 && <button type="button" className={c.second} onClick={() => end(train)}>Dừng tàu</button>}
          </div>
        </>
      )}
    </div>
  );
}

function Cars({ cars, hidden = 0 }: { cars: Car[]; hidden?: number }) {
  return (
    <ol className={c.train} aria-label="Đoàn tàu từ">
      <li className={c.engine}><Lac pose="avatar" size={44} />{hidden > 0 && <span>+{hidden}</span>}<span className="sr-only">Đầu tàu</span></li>
      {cars.map((car) => (
        <li key={car.word} className={c.car} data-by={car.by} data-fresh={car.fresh || undefined}>
          <span>{car.word}</span>
          <small>{car.by === "lac" ? "Lạc" : "Con"}</small>
        </li>
      ))}
    </ol>
  );
}
