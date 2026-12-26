"use client";
// Xưởng trò chơi (docs/38): dựng → hình hiện dần như đang được vẽ → chơi → hết ván → đổi trò → tự cất lên kệ.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { call, expectHeader } from "@/lib/api";
import { openingLevel, rememberRun } from "@/lib/xuong/level";
import { getNext, recordOwnPuzzle, recordPlay, startPlay, type Play } from "@/lib/lac/journey-client";
import type { Next } from "@/lib/lac/journey";
import { goalOf } from "@/lib/xuong/engine";
import { leaveForLac } from "@/components/journey/session";
import { useRouter } from "next/navigation";
import { AdultHelp } from "@/components/lac/AdultHelp";
import { noteSessionPlay } from "@/components/journey/session";
import type { GameSpec, SavedGame, Sprites } from "@/lib/lac/contract";
import { cleanSpec, spriteSlots } from "@/lib/xuong/spec";
import { SAMPLES } from "@/lib/xuong/samples";
import { svgUrl } from "./art";
import { Builder, type Puzzle } from "./Builder";
import { GamePlayer, type Result } from "./GamePlayer";
import { Scribble, Sketch } from "./Sketch";
import { unlockSound } from "./sound";
import css from "./xuong.module.css";

/** `play`: chỉ chơi, không đổi và không cất (ba mẹ chơi trò của con). */
/** `topic`: điều bé vừa hỏi Lạc, để mưu của trò bám đúng chuyện đó. */
/** `quiz`: mở thẳng chỗ ra đề cho một trò đã cất (kệ trò). `startLevel`: việc tiếp nối mở đúng mức đó. */
export type WorkshopProps = { idea: string; topic?: string; saved?: SavedGame; onClose: () => void; play?: boolean; quiz?: boolean; startLevel?: number };

/** Mức mở đầu nhớ riêng theo con và kiểu suy nghĩ (lib/xuong/level.ts). Không phải phiên của con thì không nhớ. */
const childNow = () => { const [role, , id] = expectHeader()?.split("|") ?? []; return role === "child" ? id : null; };
const store = () => { try { return window.localStorage; } catch { return null; } };
const levelNow = (spec: GameSpec) => openingLevel(store(), childNow() ?? "", spec.brain.t, spec.level);

/** Tính từ lúc gửi câu: quá mức này thì chơi trước bằng hình đứng tạm, hình thật vào sau. */
const ART_WAIT_MS = 7500;
const MIN_DRAW_MS = 1500;
const REVEAL_MS = 1000;

type Game = { id?: string; spec: GameSpec; sprites: Sprites; best: number; plays: number };
type Phase = "think" | "draw" | "play" | "off";
type Made = { spec?: GameSpec; fresh?: boolean; off?: string; text?: string };

const isSample = (id?: string) => !!id?.startsWith("mau-");

export function Workshop({ idea, topic, saved, onClose, play, quiz, startLevel }: WorkshopProps) {
  const [game, setGame] = useState<Game | null>(saved ? { ...saved, id: saved.id } : null);
  const [phase, setPhase] = useState<Phase>(saved && !idea ? "play" : "think");
  const [asked, setAsked] = useState(idea);
  const [off, setOff] = useState("");
  const [adult, setAdult] = useState(false); // máy chủ báo chuyện cần người lớn: mở bảng, không chỉ hiện chữ
  const [note, setNote] = useState("");
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<(Result & { record: boolean }) | null>(null);
  const [paused, setPaused] = useState(!!quiz && !!saved);
  const [readyMs, setReadyMs] = useState(0);
  const [level, setLevel] = useState(() => startLevel ?? (saved ? levelNow(saved.spec) : 2));
  const [nexts, setNexts] = useState<Next[]>([]);
  const router = useRouter();
  const [quizzing, setQuizzing] = useState(!!quiz && !!saved);

  const live = useRef<Game | null>(game);
  const token = useRef(0);
  const alive = useRef(true);
  const saving = useRef(Promise.resolve());
  const startedAt = useRef(0);
  /** Ván đang chơi theo sổ của máy chủ (mã ván cấp lúc bắt đầu). */
  const playing = useRef<Promise<Play> | null>(null);

  const put = useCallback((g: Game) => { live.current = g; setGame(g); }, []);

  /** Cất nối đuôi nhau để lần sau dùng đúng mã của lần trước, không đẻ ra hai trò. */
  const save = useCallback((played = false) => {
    if (play) return;
    saving.current = saving.current.then(async () => {
      const g = live.current;
      if (!g || isSample(g.id)) return;
      try {
        const { id, title } = await call<{ id: string; title?: string }>("PUT", "/api/lac/games", { id: g.id, spec: g.spec, sprites: g.sprites, best: g.best, played });
        // Tên máy chủ đặt cho đề của bé; đổi tại chỗ để ván đang chơi không bị dựng lại.
        if (live.current?.spec === g.spec) { if (title) g.spec.title = title; live.current = { ...live.current, id }; }
      } catch { /* ba mẹ không cho cất, hoặc mất mạng: vẫn chơi được */ }
    });
  }, [play]);

  const make = useCallback(async (words: string) => {
    const my = ++token.current;
    const stale = () => my !== token.current || !alive.current;
    const from = live.current;
    startedAt.current = performance.now();
    setAsked(words); setPhase("think"); setResult(null); setPaused(false); setNote(""); setQuizzing(false);
    let made: Made;
    try {
      made = await call<Made>("POST", "/api/lac/game", { idea: words.slice(0, 300), ...(from ? { from: from.spec } : {}), ...(topic ? { topic: topic.slice(0, 120) } : {}) });
    } catch {
      made = { text: "Mạng đang chập chờn. Con bấm thử lại nha." };
    }
    if (stale()) return;
    if (!made.spec) {
      if (made.off === "adult") setAdult(true);
      const text = made.text ?? "Lạc dựng hụt mất rồi. Con bấm thử lại nha.";
      // Đang có trò thì quay lại trò đó, chỉ nhắn một câu.
      if (from) { setNote(text); setPhase("play"); setRound((n) => n + 1); }
      else { setOff(text); setPhase("off"); }
      return;
    }
    const spec = made.spec;
    // Câu chuyện mới: thành một trò mới hẳn, trò cũ vẫn nằm trên kệ.
    const old = made.fresh ? null : from;
    // Thứ nào lời tả không đổi thì dùng lại hình cũ; chỉ vẽ hình mới.
    const known = new Map(old ? spriteSlots(old.spec).map((s) => [s.look, old.sprites[s.key]]) : []);
    const slots = spriteSlots(spec);
    const sprites: Sprites = {};
    for (const s of slots) { const old = known.get(s.look); if (old) sprites[s.key] = old; }
    const next: Game = {
      id: old && !isSample(old.id) ? old.id : undefined,
      spec, sprites,
      best: old && old.spec.kind === spec.kind ? old.best : 0,
      plays: old?.plays ?? 0,
    };
    put(next);
    setPhase("draw");
    let started = false;
    const start = () => {
      if (started || stale()) return;
      started = true;
      setReadyMs(Math.round(performance.now() - startedAt.current));
      setLevel(levelNow(spec));
      setPhase("play");
      setRound((n) => n + 1);
      save();
    };
    const timer = window.setTimeout(start, Math.max(MIN_DRAW_MS, ART_WAIT_MS - (performance.now() - startedAt.current)));
    await Promise.all(slots.filter((s) => !sprites[s.key]).map(async (s) => {
      try {
        const r = await call<{ svg?: string }>("POST", "/api/lac/sprite", { look: s.look });
        const g = live.current;
        if (r.svg && g && !stale()) put({ ...g, sprites: { ...g.sprites, [s.key]: r.svg } });
      } catch { /* giữ hình đứng tạm */ }
    }));
    window.clearTimeout(timer);
    if (stale()) return;
    if (started) save();
    else window.setTimeout(start, REVEAL_MS);
  }, [put, save, topic]);

  // Mở xưởng với một ý thì dựng (hoặc đổi trò đang cất) ngay. StrictMode gọi hai lần: chỉ gửi một lần.
  const first = useRef(false);
  useEffect(() => {
    if (first.current) return;
    first.current = true;
    unlockSound();
    if (idea && !play) void make(idea);
    else if (!saved) { setOff("Con kể Lạc nghe con muốn chơi gì nhé."); setPhase("off"); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Gỡ xưởng thì bỏ mọi kết quả đang chờ (StrictMode gỡ rồi gắn lại ngay nên phải bật lại được).
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  /**
   * Bé bấm "Chơi!": xin mã ván, chỉ cho ván của con. Trò vừa dựng phải cất xong (có mã trò) rồi mới xin,
   * không thì máy chủ không tính là tự làm. Con vẫn chơi ngay; mạng chậm quá thì xin mã không kèm trò.
   */
  function begin() {
    const g = live.current;
    if (!g || play) return;
    const spec = g.spec, at = level;
    playing.current = Promise.race([saving.current, new Promise<void>((done) => window.setTimeout(done, 8000))]).then(() => {
      const id = live.current?.spec === spec ? live.current.id : g.id;
      return startPlay({ brain: spec.brain.t, level: at, ...(id ? { gameId: id } : {}) });
    });
  }
  function over(r: Result) {
    const g = live.current;
    if (!g) return;
    const record = r.score > g.best && g.best > 0;
    put({ ...g, best: Math.max(g.best, r.score), plays: g.plays + 1 });
    const child = childNow();
    // Đề con tự ra chỉ một bàn, không nói lên con đang ở mức nào.
    if (child && !g.spec.custom) rememberRun(store(), child, g.spec.brain.t, r.level, r.win);
    setResult({ ...r, record });
    setNexts([]);
    save(true);
    // Hành trình (docs/39). Trò mẫu gửi cả mã "mau-..." để máy chủ tự tính số câu đố.
    const ticket = playing.current;
    playing.current = null;
    if (play || !ticket) return;
    noteSessionPlay({ brain: g.spec.brain.t, level: r.level, won: r.win, errors: r.errors, seed: r.seed, puzzles: goalOf(g.spec, r.level), ...(g.id && !isSample(g.id) ? { gameId: g.id } : {}), label: g.spec.title });
    // Ghi xong rồi mới hỏi việc tiếp nối, để máy chủ tính cả ván vừa chơi.
    void ticket
      .then((t) => recordPlay(t, { won: r.win, errors: r.errors, seed: r.seed, ...(live.current?.spec === g.spec && live.current.id ? { gameId: live.current.id } : {}) }))
      .then(() => getNext())
      .then((n) => { if (alive.current) setNexts(n.next.filter((x) => !(x.open?.kind === "game" && x.open.ref === g.id && x.open.level === r.level))); }, () => {});
  }
  const reset = (to: number) => { setNexts([]); unlockSound(); setLevel(to); setResult(null); setPaused(false); setQuizzing(false); setRound((n) => n + 1); };
  // Chơi lại ở đúng mức đang chơi, chỉ lên xuống khi thắng hay thua hai ván liền ở mức đó.
  const again = () => reset(openingLevel(store(), childNow() ?? "", live.current!.spec.brain.t, level));
  /** Việc tiếp nối (docs/39): một chạm là vào việc luôn. */
  async function follow(n: Next) {
    const o = n.open;
    if (!o) return;
    unlockSound();
    if (o.kind === "idea") return void make(o.ref);
    if (o.kind === "lesson") { leaveForLac({ problem: o.ref }); onClose(); return router.push("/"); }
    const found = live.current?.id === o.ref ? live.current
      : SAMPLES.find((x) => x.id === o.ref) ?? (await call<{ games: SavedGame[] }>("GET", "/api/lac/games").catch(() => null))?.games.find((x) => x.id === o.ref);
    if (!found || !alive.current) return setNote("Trò đó không còn trên kệ.");
    token.current++;
    put({ ...found });
    reset(o.level ?? levelNow(found.spec));
  }
  /**
   * Việc đứng trên thẻ hết ván. Thắng: chính trò này ở mức kế; qua mức 5 rồi mới mời việc tiếp nối của máy chủ.
   * Thua, hay ván đề con ra: việc của máy chủ nếu có, thua thì không có mới mời tập mức dưới.
   */
  function nextStep(won: boolean): { text: string; go: () => void } | null {
    const level = result!.level, own = !!game!.spec.custom;
    if (won && !own && level < 5) return { text: `Thử mức ${level + 1}, khó hơn`, go: () => reset(level + 1) };
    const server = nexts.find((n) => n.open);
    if (server) return { text: server.text, go: () => void follow(server) };
    if (won || own || level <= 1) return null;
    return { text: `Tập ở mức ${level - 1} trước`, go: () => reset(level - 1) };
  }
  /** "Đố người nhà": cùng nhân vật, đề do bé tự ra, cất thành một trò mới. Đề không có lời giải thì cleanSpec bỏ. */
  const challenge = async ({ brain, custom }: Puzzle) => {
    const g = live.current!;
    const spec = cleanSpec({ ...g.spec, brain, custom, title: "Đề của con", hello: "Con ra đề rồi, ba mẹ thử đi!" })!;
    put({ spec, sprites: g.sprites, best: 0, plays: 0 });
    save();
    await saving.current;
    const id = live.current?.id;
    void recordOwnPuzzle({ brain: spec.brain.t, ...(id ? { gameId: id } : {}) });
    setQuizzing(false); setResult(null); setRound((n) => n + 1);
  };
  const sample = (s: SavedGame) => { token.current++; put({ ...s }); setOff(""); setPhase("play"); setRound((n) => n + 1); };

  return (
    <div className={css.shop} data-testid="workshop" data-phase={phase} data-ready-ms={readyMs || undefined}>
      {phase !== "play" && <button type="button" className={css.close} aria-label="Đóng" onClick={onClose}>✕</button>}

      {phase === "think" && (
        <div className={css.board}>
          <p className={css.quote} data-user-text="">“{asked}”</p>
          <Scribble big />
          <p className={css.small} role="status">Lạc đang phác trò của con…</p>
        </div>
      )}

      {phase === "draw" && game && (
        <div className={css.board} style={{ background: `linear-gradient(${game.spec.sky} 0 62%, ${game.spec.ground} 62%)` }}>
          <h2 className={css.title}>{game.spec.title}</h2>
          <p className={css.hello} role="status">{game.spec.hello}</p>
          <ul className={css.cast}>
            {spriteSlots(game.spec).map((s) => (
              <li key={`${s.key}:${s.look}`} className={s.key === "hero" ? css.star : s.good === false || s.key === "boss" ? css.foe : ""}>
                {game.sprites[s.key] ? <Sketch svg={game.sprites[s.key]} /> : <Scribble />}
                <span>{s.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {phase === "play" && game && (
        <GamePlayer key={round} spec={game.spec} sprites={game.sprites} level={level} paused={paused || !!result || adult}
          onPause={() => setPaused(true)} onStart={begin} onOver={over} onClose={onClose} />
      )}

      {phase === "off" && (
        <div className={css.board}>
          <p className={css.hello} role="status">{off}</p>
          {asked && !play && <button type="button" className={css.big} onClick={() => void make(asked)}>Thử lại</button>}
          <div className={css.samples}>
            {SAMPLES.map((s) => (
              <button key={s.id} type="button" className={css.sample} onClick={() => sample(s)} style={{ background: `linear-gradient(${s.spec.sky} 0 64%, ${s.spec.ground} 64%)` }}>
                {s.sprites.hero && <img src={svgUrl(s.sprites.hero)} alt="" />}
                <span>{s.spec.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === "play" && note && <p className={css.toast} role="status" onClick={() => setNote("")}>{note}</p>}

      {phase === "play" && game && (result || paused) && (
        <div className={css.veil}>
          {quizzing ? <Builder spec={game.spec} sprites={game.sprites} onPick={(pick) => void challenge(pick)} onBack={() => setQuizzing(false)} /> : (
          <EndCard key={round} game={game} result={result} mine={!play} next={result && !play ? nextStep(result.win) : null}
            onResume={() => setPaused(false)} onAgain={again} onQuiz={() => setQuizzing(true)} onChange={(w) => { unlockSound(); void make(w); }} />
          )}
        </div>
      )}
      {adult && <AdultHelp onClose={() => setAdult(false)} />}
    </div>
  );
}

type EndProps = {
  game: Game; result: (Result & { record: boolean }) | null; mine: boolean; next: { text: string; go: () => void } | null;
  onResume: () => void; onAgain: () => void; onQuiz: () => void; onChange: (words: string) => void;
};
/** Hết ván (hay tạm dừng): nhiều nhất bốn lựa chọn. Thắng thì thử thách tiếp nối đứng đầu, thua thì Chơi lại đứng đầu. */
function EndCard({ game, result, mine, next, onResume, onAgain, onQuiz, onChange }: EndProps) {
  const [changing, setChanging] = useState(false);
  const follow = next && { key: "next", id: "next", label: next.text, go: next.go };
  const replay = { key: "again", label: "↻ Chơi lại", go: onAgain };
  const choices = [
    ...(result ? (result.win ? [follow, replay] : [replay, follow]) : [{ key: "resume", label: "▶ Chơi tiếp", go: onResume }, replay]),
    mine ? { key: "quiz", label: "🧩 Đố người nhà", go: onQuiz } : null,
  ].filter((c) => !!c);
  return (
    <div className={css.card} role="dialog" aria-label={result ? "Hết ván" : "Tạm dừng"} data-testid="over">
      {game.sprites.hero && !changing && <img className={`${css.face} ${result && !result.win ? css.fallen : ""}`} src={svgUrl(game.sprites.hero)} alt="" />}
      <h2>{result ? (result.win ? game.spec.win : game.spec.lose) : "Nghỉ xíu"}</h2>
      {result?.lesson && <p className={css.lesson}>{result.lesson}</p>}
      {result && <p className={css.score}>★ {result.score}{result.record ? <b> Kỷ lục mới!</b> : game.best > result.score ? <span> · kỷ lục {game.best}</span> : null}</p>}
      <div className={css.choices}>
        {choices.map((c, i) => <button key={c.key} type="button" className={i ? css.second : css.big} data-testid={c.key} onClick={c.go}>{c.label}</button>)}
        {mine && <button type="button" className={css.second} aria-expanded={changing} onClick={() => setChanging(!changing)}>✨ Đổi trò</button>}
      </div>
      {changing && <Change more={game.spec.more} onChange={onChange} />}
    </div>
  );
}

function Change({ more, onChange }: { more: string[]; onChange: (words: string) => void }) {
  const [words, setWords] = useState("");
  const send = (e: FormEvent) => { e.preventDefault(); if (words.trim()) onChange(words.trim()); };
  return (
    <>
      <div className={css.more} role="group" aria-label="Ý đổi trò">
        {more.map((m) => <button key={m} type="button" onClick={() => onChange(m)}>✨ {m}</button>)}
      </div>
      <form className={css.ask} onSubmit={send}>
        <input value={words} maxLength={200} placeholder="Đổi gì nữa?" aria-label="Đổi gì nữa?" enterKeyHint="send" onChange={(e) => setWords(e.target.value)} />
        <button type="submit" aria-label="Gửi" disabled={!words.trim()}>➤</button>
      </form>
    </>
  );
}
