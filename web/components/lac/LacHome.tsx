"use client";
// Trang Lạc (docs/38, 39): Lạc, một ô nói/gõ/chụp, lời chào nhớ việc thật, ba gợi ý. Xưởng và bài giảng mở chồng lên rồi đóng về đúng chỗ.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { HandBack } from "@/components/HandBack";
import { Icon } from "@/components/Icon";
import { Shelf, Workshop } from "@/components/xuong";
import { Lac, type LacActivity, type LacPose } from "@/components/Lac";
import { LessonScreen } from "@/components/tutor/LessonScreen";
import { TalkBar, TalkScreen } from "@/components/voice/TalkScreen";
import { useTalk, type Act } from "@/components/voice/useTalk";
import type { GameSpec, SavedGame } from "@/lib/lac/contract";
import { SAMPLES } from "@/lib/xuong/samples";
import { chat } from "@/lib/lac/client";
import { loadTalk, saveTalk } from "@/lib/lac/talk-store";
import { call, newKey, watchCalls } from "@/lib/api";
import { hasDangerWords, SAFETY_LINE } from "@/lib/growth-catalog";
import { useStore } from "@/lib/store";
import type { LessonView, TutorClient } from "@/lib/tutor/contract";
import { useSpeech } from "@/lib/tutor/useSpeech";
import { ActPic } from "@/components/journey/ActPic";
import { useGames, useNext } from "@/components/journey/data";
import { takeForLac } from "@/components/journey/session";
import type { Next } from "@/lib/lac/journey";
import { AdultHelp } from "./AdultHelp";
import { Dialog } from "./Dialog";
import { Drawing } from "./Drawing";
import { apply, bindSave, chipsFor, GAME_CHIP, history, pickHints, reply, topicOf, type GameCard, type GameWrite, type Hint, type Item, type Reply } from "./logic";
import { shrink } from "./photo";
import { TaskCard } from "./TaskCard";
import { TryCard } from "./TryCard";
import { useVoiceQueue } from "./useVoiceQueue";
import css from "./lac.module.css";

type Over =
  | { kind: "workshop"; idea: string; topic?: string; saved?: SavedGame; level?: number }
  | { kind: "shelf" } | { kind: "adult" }
  | { kind: "lesson"; view: LessonView; client: TutorClient; n: number };

const TONES = ["game", "ask", "fun"] as const;

export function LacHome() {
  const store = useStore();
  const { child, consent, mode, api, kickIfSession } = store;
  const voice = useSpeech();
  const queue = useVoiceQueue(voice);
  // Tải lại trang thì cuộc nói chuyện còn (sessionStorage của thẻ, theo từng bé).
  const who = store.auth.status === "child" ? store.auth.childId : mode === "demo" ? "demo" : "";
  const [items, setItems] = useState<Item[]>(() => loadTalk<Item>(who).map(rest));
  useEffect(() => { if (who && items.length) saveTalk(who, items); }, [who, items]);
  const [hints] = useState(() => pickHints());
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState<Over | null>(null);
  const [note, setNote] = useState("");
  const [about, setAbout] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [joy, setJoy] = useState(0);
  const [happy, setHappy] = useState(false);
  const [twin, setTwin] = useState({ busy: false, error: "" });

  const seq = useRef(items.reduce((n, x) => Math.max(n, x.id), 0));
  const list = useRef(items);
  list.current = items;
  const running = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const file = useRef<HTMLInputElement>(null);
  const bench = useRef<number | null>(null); // thẻ của trò đang mở trong xưởng; lần cất cuối có thể về sau khi đã đóng
  const input = useRef<HTMLTextAreaElement>(null);
  const talking = useRef(false); // màn nói chuyện đang mở
  const chatting = items.length > 0;
  const nextId = () => ++seq.current;

  // Sang trang khác thì bỏ lượt đang đáp; hàng đọc tự dừng khi gỡ (useSpeech).
  useEffect(() => () => running.current?.abort(), []);

  // Lời chào nhớ một việc có thật; chạm là mở lại đúng việc đó.
  const router = useRouter();
  const follow = useNext(mode === "api" && !!consent.growthJournal).data;
  const hello = follow?.hello ?? null;
  const nexts = follow?.next.filter((n) => n.open) ?? [];
  const shelf = useGames(hello?.open?.kind === "game" || nexts.some((n) => n.open?.kind === "game") ? who : null).data;
  // Trang khác hay xưởng nhờ Lạc làm tiếp một việc. Hoãn một nhịp: StrictMode gỡ rồi gắn lại ngay, gửi liền thì bị lượt gỡ hủy mất.
  useEffect(() => {
    let t = 0;
    const run = () => {
      t = window.setTimeout(() => {
        const what = takeForLac();
        if (!what) return;
        if ("send" in what) void sendRef.current(what.send);
        else void lessonRef.current(what.problem);
      }, 0);
    };
    run();
    window.addEventListener("lac.next", run);
    return () => { window.clearTimeout(t); window.removeEventListener("lac.next", run); };
  }, []);
  /** Mở bài Lạc giảng đúng đề đó (việc tiếp nối). */
  async function openProblem(problem: string) {
    setNote("");
    try {
      const m = await import("@/lib/tutor/client");
      const client = mode === "demo" ? m.localClient : m.serverClient;
      const r = await client.open(problem);
      if (r.kind === "lesson") setOver({ kind: "lesson", view: r.lesson, client, n: nextId() });
      else void send(problem);
    } catch (e) {
      if (!kickIfSession(e)) setNote("Chưa mở được bài. Con thử lại nha.");
    }
  }
  const lessonRef = useRef(openProblem);
  lessonRef.current = openProblem;
  const findGame = (ref: string) => shelf?.find((g) => g.id === ref) ?? SAMPLES.find((g) => g.id === ref);
  /** Một chạm vào việc tiếp nối. */
  function openNext(n: Next) {
    const o = n.open;
    if (!o) return;
    voice.unlock();
    if (o.kind === "idea") return openWorkshop(o.ref);
    if (o.kind === "lesson") return void openProblem(o.ref);
    const saved = findGame(o.ref);
    if (saved) openWorkshop("", { from: saved, level: o.level });
    else router.push("/tro-cua-con");
  }
  function openHello() {
    if (!hello) return;
    voice.unlock();
    const { open, act } = hello;
    const saved = open?.kind === "game" ? findGame(open.ref) : undefined;
    if (saved) return openWorkshop("", { from: saved, level: open?.level });
    if (open?.kind === "task" || act.kind === "viec") return router.push("/hom-nay");
    if (open?.kind === "lesson") return void openProblem(open.ref);
    void send(act.kind === "hoi" ? `Kể thêm cho mình về ${act.label}` : `Mình muốn làm tiếp: ${act.label}`);
  }

  const cheer = () => setJoy((n) => n + 1);
  useEffect(() => {
    if (!joy) return;
    setHappy(true);
    const t = window.setTimeout(() => setHappy(false), 1600);
    return () => window.clearTimeout(t);
  }, [joy]);

  /** `card`: chơi lại đúng thẻ đó. `from`: đổi trò đang có theo lời mới, thành một thẻ mới ở cuối cuộc nói. */
  const openWorkshop = useCallback((idea: string, { card, from, level }: { card?: GameCard; from?: SavedGame; level?: number } = {}) => {
    let id = card?.id;
    if (id === undefined) {
      id = ++seq.current;
      const made: GameCard = { who: "game", id, idea, saved: from };
      setItems((all) => [...all, made]);
    }
    bench.current = id;
    setOver({ kind: "workshop", idea, topic: card?.saved ? undefined : topicOf(list.current)?.text, saved: card?.saved ?? from, level });
  }, []);

  // Thẻ trong cuộc nói đi theo đúng trò của nó: nghe chính lần xưởng dựng và cất, không đoán theo "trò mới nhất".
  useEffect(() => watchCalls(({ path, method, body, result }) => {
    if (method === "PUT" && path === "/api/lac/games") {
      const id = (result as { id?: string } | null)?.id;
      if (!id) return;
      const spare = ++seq.current;
      const next = bindSave(list.current, bench.current, body as GameWrite, id, spare);
      list.current = next.items;
      bench.current = next.bench;
      setItems(next.items);
    } else if (path === "/api/lac/game") {
      const title = (result as { spec?: GameSpec } | null)?.spec?.title, card = bench.current;
      if (title) setItems((all) => all.map((x) => (x.who === "game" && x.id === card ? { ...x, title } : x)));
    }
  }), []);
  const closeWorkshop = () => setOver(null);
  const openShelf = () => { bench.current = null; setOver({ kind: "shelf" }); };

  async function send(raw: string, photo?: { id: string; url: string }, heard?: boolean) {
    const text = raw.trim() || (photo ? "Giúp tớ bài trong ảnh này" : "");
    if (!text) return;
    running.current?.abort();
    queue.clear();
    const ctl = (running.current = new AbortController());
    const past = history(list.current);
    let lac = reply(nextId() + 1);
    const mine: Item = { who: "con", id: lac.id - 1, text, photo: photo?.url, heard };
    seq.current = lac.id;
    stick.current = true;
    setItems((all) => [...all.map((x) => (x.who === "lac" && !x.done ? { ...x, done: true } : x)), mine, lac]);
    setDraft(""); setNote(""); setBusy(true);
    const lost = () => kickIfSession({ status: 401 });
    let make = "";
    for await (const e of chat({ text, history: past, ...(photo ? { image: photo.id } : {}) }, ctl.signal, lost)) {
      if (ctl.signal.aborted) return;
      lac = apply(lac, e);
      const snapshot = lac;
      setItems((all) => all.map((x) => (x.id === snapshot.id ? snapshot : x)));
      if (e.t === "say") queue.push(e.text);
      else if (e.t === "off") { queue.push(e.text); if (talking.current) talkRef.current.rest(); }
      // Đang nói chuyện mà máy chủ báo cần người lớn: thôi nói, mở Tìm người lớn (chữ vẫn còn trong cuộc trò chuyện).
      else if (e.t === "adult" && talking.current) { queue.clear(); talkRef.current.close(); setOver({ kind: "adult" }); }
      else if (e.t === "draw") cheer();
      else if (e.t === "make") make = e.idea;
    }
    if (ctl.signal.aborted) return;
    setBusy(false);
    if (make) {
      cheer();
      if (talking.current) talkRef.current.close();
      // Bé nói tiếp về trò đang có thì xưởng đổi trò đó; "trò mới" thì dựng mới.
      const last = [...list.current].reverse().find((x): x is GameCard => x.who === "game" && !!x.saved);
      openWorkshop(make, { from: last && !/trò (chơi )?(mới|khác)|^(làm|tạo) (một |cho tớ )?trò/i.test(text) ? last.saved : undefined });
    }
  }

  const sendRef = useRef(send);
  sendRef.current = send;

  /** Máy nghe nhầm: bỏ lượt đó (cả câu đang đáp), đưa chữ về ô nhập cho bé sửa. */
  function fix(id: number) {
    const at = list.current.findIndex((x) => x.id === id), mine = list.current[at];
    if (mine?.who !== "con") return;
    running.current?.abort();
    queue.clear();
    setBusy(false);
    list.current = list.current.slice(0, at);
    setItems(list.current);
    if (!list.current.length) saveTalk(who, []);
    setDraft(mine.text);
    requestAnimationFrame(() => input.current?.focus());
  }
  function type(value: string) {
    setDraft(value);
    setNote("");
  }
  function submit(e?: FormEvent) {
    e?.preventDefault();
    if (!draft.trim()) return;
    voice.unlock();
    void send(draft);
  }
  function tapHint(h: Hint) {
    voice.unlock();
    if ("idea" in h) openWorkshop(h.idea);
    else void send(h.send);
  }

  // Mở lớp phủ thì ngừng đọc và ngừng nghe.
  const covered = !!over;
  useEffect(() => { if (covered) queue.clear(); }, [covered]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- ảnh bài ----
  async function onPhoto(f: File | undefined) {
    if (!f) return;
    setPhotoBusy(true); setNote("");
    try {
      const small = await shrink(f);
      const up = await api.createUpload(newKey(), small.type, small.size);
      await api.putUploadContent(up.id, small);
      await api.completeUpload(up.id);
      void send(draft, { id: up.id, url: URL.createObjectURL(small) });
    } catch (e) {
      if (!kickIfSession(e)) setNote("Ảnh chưa gửi được. Con chụp lại nhé.");
    } finally {
      setPhotoBusy(false);
      if (file.current) file.current.value = "";
    }
  }

  // ---- bài giảng từng bước ----
  async function openLesson(id: string, at: number) {
    setTwin({ busy: false, error: "" });
    try {
      const m = await import("@/lib/tutor/client");
      const client = mode === "demo" ? m.localClient : m.serverClient;
      const view = await call<LessonView>("GET", `/api/tutor/${encodeURIComponent(id)}`);
      setOver({ kind: "lesson", view, client, n: at });
    } catch (e) {
      if (!kickIfSession(e)) setNote("Bảng vẽ cũ mất rồi. Con hỏi lại mình nhé.");
    }
  }
  async function openTwin(text: string) {
    if (over?.kind !== "lesson") return;
    setTwin({ busy: true, error: "" });
    try {
      const r = await over.client.open(text);
      if (r.kind === "lesson") { setOver({ ...over, view: r.lesson, n: over.n + 1000 }); setTwin({ busy: false, error: "" }); }
      else setTwin({ busy: false, error: "Chưa có bài giống. Con hỏi câu khác nhé." });
    } catch { setTwin({ busy: false, error: "Chưa mở được. Con thử lại nhé." }); }
  }

  // ---- cuộn theo ----
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = scroller.current, inner = content.current;
    if (!box || !inner || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (!stick.current) return;
      // Lời dài thì không đẩy câu hỏi của bé khỏi đầu màn (đọc từ trên xuống); có hình thì xuống xem hình.
      const asked = [...inner.querySelectorAll<HTMLElement>("[data-mine]")].at(-1);
      const last = inner.lastElementChild;
      const top = asked && last?.getAttribute("data-testid") === "lac-turn" && !last.querySelector("figure") ? Math.min(box.scrollHeight, asked.offsetTop - 16) : box.scrollHeight;
      box.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    ro.observe(inner);
    ro.observe(box);
    return () => ro.disconnect();
  }, [chatting]);
  const userScroll = () => {
    const box = scroller.current;
    if (box) stick.current = box.scrollHeight - box.scrollTop - box.clientHeight < 90;
  };

  // ---- nói chuyện (docs/40): một lần bấm, nghe → nghĩ → nói → nghe lại ----
  /** Lạc im và bỏ phần đang đáp dở: bé muốn nói. */
  function hush() {
    running.current?.abort();
    queue.clear();
    voice.stop();
    setBusy(false);
    setItems((all) => all.map((x) => (x.who === "lac" && !x.done ? rest(x) : x)));
  }
  function said(text: string): Act {
    // Câu nguy hiểm nghe được: không gửi đi đâu, mở ngay lối tìm người lớn.
    if (hasDangerWords(text)) { conversation.close(); queue.clear(); setOver({ kind: "adult" }); return { do: "stop" }; }
    void send(text, undefined, true);
    return { do: "think" };
  }
  const lastLac = [...items].reverse().find((x): x is Reply => x.who === "lac");
  // Đã có đủ lời và gợi ý thì không đợi hình vẽ xong mới nghe tiếp.
  const conversation = useTalk(voice, { busy: busy && !(lastLac?.says.length && lastLac.chips), speaking: queue.talking || voice.speaking, onText: said, onYes: () => {} });
  const talkRef = useRef(conversation);
  talkRef.current = conversation;
  talking.current = !!conversation.state;
  const interrupt = () => { hush(); conversation.listen(); };

  // ---- Lạc ----
  const thinking = busy && !lastLac?.says.length && !lastLac?.off;
  const activity: LacActivity = voice.listening ? "listening" : voice.speaking ? "speaking" : thinking ? "thinking" : happy ? "celebrating" : "idle";
  const pose: LacPose = happy ? "success" : thinking || voice.listening ? "hint" : "welcome";
  // Lạc nghiêng nhìn theo ô nhập.
  const lean = draft ? Math.min(1, draft.length / 30) : null;
  const tapLac = () => { if (queue.talking || voice.speaking) queue.clear(); else cheer(); };
  const lacButton = (size: number, className: string) => (
    <button type="button" className={`${className} ${lean !== null ? css.peek : ""}`} onClick={tapLac}
      style={lean !== null ? { transform: `translateY(4px) rotate(${-7 + lean * 14}deg)` } : undefined}
      aria-label={queue.talking || voice.speaking ? "Lạc đang đọc. Chạm để dừng" : "Lạc"}>
      <Lac pose={pose} size={size} activity={activity} />
    </button>
  );

  const chips = chipsFor(items);
  const photoOk = mode === "api" && consent.photo;
  const lastIsGame = items.at(-1)?.who === "game";
  // Chỉ sửa được câu nói mic mới nhất.
  const lastMine = [...items].reverse().find((x) => x.who === "con");
  const fixable = lastMine?.who === "con" && lastMine.heard ? lastMine.id : 0;

  return (
    <div className={`${css.screen} ${chatting ? css.chatting : css.hello}`} data-testid="lac-home">
      <header className={`${css.top} ${chatting ? "" : css.topHello}`}>
        {chatting && lacButton(62, css.lacSmall)}
        <div className={css.aiWrap}>
          <button type="button" className={css.ai} aria-expanded={about} aria-controls="lac-la-ai" onClick={() => setAbout(!about)}>
            Lạc là AI<Icon name="info" size={18} />
          </button>
          {about && (
            <div id="lac-la-ai" className={css.about} onKeyDown={(e) => { if (e.key === "Escape") setAbout(false); }}>
              <p>Mình là máy, không phải người thật.</p>
              <p>Mình có thể nói sai. Chuyện quan trọng, hỏi người lớn.</p>
              <p>Đừng kể tên trường, địa chỉ, số điện thoại.</p>
            </div>
          )}
        </div>
        <span className={css.spacer} />
        {voice.canSpeak && (
          <button type="button" className={css.round} aria-label="Tiếng của Lạc" aria-pressed={voice.on} onClick={() => { if (voice.on) queue.clear(); voice.setOn(!voice.on); }}>
            <Icon name="speaker" size={22} />{!voice.on && <span className={css.slash} aria-hidden="true" />}
          </button>
        )}
        <TaskCard compact={chatting} />
        <HandBack onError={setNote} />
      </header>
      <h1 className="sr-only">Nói chuyện với Lạc</h1>

      <div ref={scroller} className={css.scroll} onScroll={userScroll} onWheel={() => { stick.current = false; }}>
        {!chatting ? (
          <div className={css.stage}>
            <p className={css.greet}>Chào <span data-user-text="">{child.nickname}</span>!</p>
            {lacButton(hello ? 168 : 208, css.lacBig)}
            {hello && (
              <button type="button" className={css.memory} data-testid="hello" onClick={openHello}>
                <ActPic act={hello.act} games={shelf} size={52} />
                <span data-user-text="">{hello.text}</span>
                <Icon name="chevron" size={22} />
              </button>
            )}
            <div className={css.hints} role="group" aria-label="Gợi ý">
              {nexts.slice(0, 3).map((n, i) => (
                <button key={n.text} type="button" className={`${css.hint} ${css[TONES[i]]}`} data-testid="next" onClick={() => openNext(n)}>
                  <img src={`/illustrations/${n.open.kind === "lesson" ? "pencil" : n.open.kind === "idea" ? "star" : "bulb"}.svg`} alt="" aria-hidden="true" />
                  <span data-user-text="">{n.text}</span>
                </button>
              ))}
              {hints.slice(0, 3 - Math.min(3, nexts.length)).map((h) => (
                <button key={h.label} type="button" className={`${css.hint} ${css[h.tone]}`} onClick={() => tapHint(h)}>
                  <img src={`/illustrations/${h.art}.svg`} alt="" aria-hidden="true" />
                  <span>{h.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div ref={content} className={css.talk} role="log" aria-label="Cuộc nói chuyện">
            {items.map((it) => {
              if (it.who === "con") {
                return (
                  <div key={it.id} className={css.mine} data-mine="">
                    <span className="sr-only">Con: </span>
                    {it.photo && <img src={it.photo} alt="Ảnh bài con chụp" />}
                    <p data-user-text="">{it.text}</p>
                    {it.id === fixable && !draft && <button type="button" className={css.fix} aria-label="Sửa câu vừa nói" onClick={() => fix(it.id)}><Icon name="pencil" size={18} />Sửa</button>}
                  </div>
                );
              }
              if (it.who === "game") {
                return (
                  <button key={it.id} type="button" className={css.gameCard} data-testid="game-card" onClick={() => openWorkshop(it.saved ? "" : it.idea, { card: it })}>
                    <span className={css.gameArt} aria-hidden="true" style={it.saved ? { background: `linear-gradient(${it.saved.spec.sky} 60%, ${it.saved.spec.ground} 60%)` } : undefined}>
                      {it.saved?.sprites.hero
                        ? <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(it.saved.sprites.hero)}`} alt="" />
                        : <Icon name="smileStar" size={40} />}
                    </span>
                    <span className={css.gameText}><b data-user-text="">{it.saved?.spec.title ?? it.title ?? it.idea}</b><span>{it.saved ? "Chơi tiếp" : "Dựng lại"}</span></span>
                    <span className={css.gamePlay} aria-hidden="true"><Icon name="play" size={24} /></span>
                  </button>
                );
              }
              const waiting = !it.done && !it.says.length && !it.off;
              return (
                <div key={it.id} className={css.lacTurn} data-testid="lac-turn">
                  <span className="sr-only">Lạc: </span>
                  {waiting && <p className={`${css.bubble} ${css.dots}`} role="status"><i /><i /><i /><span className="sr-only">Lạc đang nghĩ</span></p>}
                  {it.says.length > 0 && <div className={css.bubble}>{it.says.map((s, n) => <p key={n}>{s}</p>)}</div>}
                  {it.draw && <Drawing svg={it.draw.svg} alt={it.draw.alt} />}
                  {!it.done && it.chips && !it.draw && <p className={css.sketching} role="status"><Icon name="pencil" size={20} />Lạc đang vẽ thêm</p>}
                  {it.answer && <Flip text={it.answer} onOpen={cheer} />}
                  {it.lesson && (
                    <button type="button" className={css.action} onClick={() => void openLesson(it.lesson!.id, it.id)}>
                      <Icon name="pencil" size={24} />Xem Lạc vẽ từng bước
                    </button>
                  )}
                  {/* Chỉ lượt mới nhất có chỗ tự làm; bản dùng thử không có máy chủ chấm. */}
                  {it.lesson && it.done && mode === "api" && it.id === lastLac?.id && <TryCard key={it.lesson.id} lessonId={it.lesson.id} onRight={cheer} onLost={kickIfSession} />}
                  {it.off && (
                    <>
                      <p className={css.bubble}>{it.off.text}</p>
                      <button type="button" className={css.action} onClick={openShelf}><Icon name="smileStar" size={24} />Chơi trò mẫu</button>
                    </>
                  )}
                  {it.adult && (it.says.includes(SAFETY_LINE) ? (
                    <div className={css.adultCard} role="alert" data-testid="safety">
                      <button type="button" className={css.action} onClick={() => setOver({ kind: "adult" })}><Icon name="family" size={24} />Tìm người lớn</button>
                      <a className={css.call} href="tel:111">Gọi 111</a>
                    </div>
                  ) : (
                    // Chuyện buồn thường ngày: rủ nhẹ, không báo động. 111 nằm sau một chạm.
                    <button type="button" className={css.soft} data-testid="safety" onClick={() => setOver({ kind: "adult" })}><Icon name="family" size={22} />Kể với người lớn</button>
                  ))}
                </div>
              );
            })}
            {lastIsGame && !busy && <p className={css.after}>Con muốn đổi gì cứ nói nhé.</p>}
          </div>
        )}
      </div>

      <div className={css.dock}>
        {chips.length > 0 && (
          <div className={css.chips} role="group" aria-label="Con chạm cũng được">
            {chips.map((c) => <button key={c} type="button" onClick={() => { voice.unlock(); if (c === GAME_CHIP) openWorkshop(c); else void send(c); }}>{c}</button>)}
          </div>
        )}
        {note && <p className={css.note} role="status">{note}</p>}
        <TalkBar onTalk={() => { setNote(""); hush(); conversation.open(); }} onAdult={() => setOver({ kind: "adult" })} />
        <form className={css.composer} onSubmit={submit}>
          {photoOk && (
            <>
              <input ref={file} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void onPhoto(e.target.files?.[0])} />
              <button type="button" className={css.tool} aria-label="Chụp bài" disabled={photoBusy} onClick={() => { voice.unlock(); file.current?.click(); }}><Icon name="camera" size={26} /></button>
            </>
          )}
          <textarea ref={input} value={draft} rows={1} maxLength={500} aria-label="Nói với Lạc" placeholder={photoBusy ? "Đang gửi ảnh" : "Hỏi Lạc nè"} enterKeyHint="send"
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }} />
          <button type="submit" className={`${css.tool} ${css.send}`} aria-label="Gửi" disabled={!draft.trim()}><Icon name="send" size={26} /></button>
        </form>
      </div>

      {conversation.state && (
        <TalkScreen state={conversation.state} caption={lastLac ? (lastLac.off?.text ?? lastLac.says.join(" ")) : ""} partial={voice.partial}
          mute={!voice.canSpeak || !voice.on} meter={voice.meter}
          board={lastLac?.draw ? <Drawing svg={lastLac.draw.svg} alt={lastLac.draw.alt} /> : undefined}
          extra={lastLac?.lesson && conversation.state.phase !== "cant" ? (
            <button type="button" onClick={() => { const { id } = lastLac.lesson!; conversation.close(); queue.clear(); void openLesson(id, lastLac.id); }}><Icon name="pencil" />Mở bài Lạc vẽ từng bước</button>
          ) : undefined}
          onInterrupt={interrupt} onDone={conversation.done} onListen={conversation.listen} onRest={() => { queue.clear(); conversation.rest(); }}
          onReplay={() => { const x = lastLac; if (x) for (const t of x.off ? [x.off.text] : x.says) queue.push(t); }}
          onYes={conversation.yes} onNo={conversation.no}
          onType={() => { conversation.close(); queue.clear(); requestAnimationFrame(() => input.current?.focus()); }}
          onClose={() => { queue.clear(); conversation.close(); }} onAdult={() => { conversation.close(); queue.clear(); setOver({ kind: "adult" }); }} />
      )}

      {over?.kind === "workshop" && (
        <Dialog label="Xưởng trò chơi" className={css.full} onClose={closeWorkshop}>
          <Workshop idea={over.idea} topic={over.topic} saved={over.saved} startLevel={over.level} onClose={closeWorkshop} />
        </Dialog>
      )}
      {over?.kind === "shelf" && (
        <Dialog label="Trò chơi của con" className={css.full} onClose={() => setOver(null)}>
          <Shelf onClose={() => setOver(null)} />
        </Dialog>
      )}
      {over?.kind === "lesson" && (
        <Dialog label="Lạc vẽ từng bước" className={`${css.full} shell child-theme`} onClose={() => setOver(null)}>
          <div className={`main ${css.lessonScroll}`}>
            <div className="child-col">
              <LessonScreen key={over.n} direct first={over.view} client={over.client} voice={voice} backLabel="Về chỗ đang nói"
                onNew={() => setOver(null)} onEdit={(t) => { setOver(null); setDraft(t); }} onTwin={(t) => void openTwin(t)} twinBusy={twin.busy} twinError={twin.error} />
            </div>
          </div>
        </Dialog>
      )}
      {over?.kind === "adult" && <AdultHelp onClose={() => setOver(null)} />}
    </div>
  );
}

/** Lượt cũ đọc lại từ thẻ: coi như xong. Đang đáp dở lúc sang trang thì nói thật thay vì bong bóng trống. */
function rest(x: Item): Item {
  if (x.who !== "lac") return x;
  const empty = !x.done && !x.says.length && !x.off && !x.answer && !x.lesson && !x.draw && !x.make;
  return { ...x, done: true, ...(empty ? { says: ["Nãy mình đang nói dở. Con hỏi lại nhé."] } : {}) };
}

/** Đáp số che lại, chạm một cái là lật. */
function Flip({ text, onOpen }: { text: string; onOpen: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className={`${css.flip} ${open ? css.flipped : ""}`} aria-expanded={open} onClick={() => { if (!open) { setOpen(true); onOpen(); } }} data-testid="answer">
      <span className={css.flipInner}>
        <span className={css.flipFront} aria-hidden={open}><Icon name="eye" size={24} />Chạm xem đáp số</span>
        <span className={css.flipBack} aria-hidden={!open}>{open ? text : ""}</span>
      </span>
    </button>
  );
}
