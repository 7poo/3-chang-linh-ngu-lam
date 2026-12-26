"use client";
// Bài giảng (docs/36 mục 4.2–4.5): hình dính trên, cuốn vở cuộn bên dưới, ô hỏi ở đáy. Lạc vừa nói vừa viết; tới câu hỏi thì dừng hẳn.
// Đúng/sai, gợi ý, lời giảng lại đều do máy chủ trả (TutorClient). Màn chỉ chạy nhịp (lib/tutor/player.ts).
import { useCallback, useEffect, useRef, useState } from "react";
import { BoardFigure } from "@/components/board/Board";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import { hasDangerWords } from "@/lib/growth-catalog";
import { useReportVoiceActivity } from "@/lib/motion";
import { START, lineOf, runLine, sceneAt, step as advance, type Ev, type Player } from "@/lib/tutor/player";
import type { Aside, HelpMode, Id, LessonView, TutorClient } from "@/lib/tutor/contract";
import { Composer, type Voice } from "./Composer";
import { typeKey } from "./Keypad";
import { StepBlock, type AskProps, type Note } from "./StepBlock";
import { Safety } from "./Safety";
import { failLine } from "./words";
import { useStudyTime } from "./useStudyTime";
import { AdultHelp } from "@/components/lac/AdultHelp";
import { hearsChoice, hearsNumber } from "@/components/voice/machine";
import { TalkBar, TalkScreen } from "@/components/voice/TalkScreen";
import { useTalk, type Act } from "@/components/voice/useTalk";
import css from "./tutor.module.css";

const MODES: { mode: HelpMode; label: string; icon: "refresh" | "tasks" | "bulb" | "pencil" }[] = [
  { mode: "again", label: "Nói lại", icon: "refresh" }, { mode: "split", label: "Chia nhỏ", icon: "tasks" },
  { mode: "example", label: "Ví dụ khác", icon: "bulb" }, { mode: "draw", label: "Vẽ ra", icon: "pencil" },
];
type Turn = { q: string; a: Aside };
type Talking = { step: Id; turn: number; line: number } | null;
/** Tự chạy: tới câu hỏi thì chờ chừng này cho bé nghĩ, rồi Lạc làm tiếp. */
const THINK_MS = 3500;


export function LessonScreen({ first, client, voice, onNew, onEdit, onTwin, twinBusy, twinError, backLabel = "Về chỗ hỏi", direct = false }: {
  first: LessonView; client: TutorClient; voice: Voice; onNew: () => void; onEdit: (text: string) => void; onTwin: (text: string) => void; twinBusy: boolean; twinError: string; backLabel?: string;
  /** Màn Lạc (docs/38): bé vừa hỏi xong nên không hỏi lại đề; bài tự chạy, bé chạm "Khoan" khi cần, làm tay là tùy chọn. */
  direct?: boolean;
}) {
  useStudyTime();
  const hasIntro = !direct && (first.given.length > 0 || !!first.wants);
  // Mở bài mà bé chưa chạm gì (tải lại trang): trình duyệt chưa cho phát tiếng, nên chờ một cú bấm.
  const [needsTap] = useState(() => !direct && !hasIntro && navigator.userActivation?.hasBeenActive === false);
  const [s, setS] = useState<{ lesson: LessonView; p: Player }>(() => ({ lesson: first, p: hasIntro || needsTap ? START : advance(START, { type: "start" }, first) }));
  const { lesson, p } = s;
  const send = useCallback((ev: Ev, next?: LessonView) => setS((cur) => {
    const l = next ?? cur.lesson;
    const np = advance(cur.p, ev, l);
    return np === cur.p && l === cur.lesson ? cur : { lesson: l, p: np };
  }), []);

  const v = useRef(voice);
  useEffect(() => { v.current = voice; });
  const muted = !voice.canSpeak || !voice.on;
  useReportVoiceActivity(voice.listening ? "listening" : voice.speaking ? "speaking" : "idle");

  const [notes, setNotes] = useState<Record<Id, Note>>({});
  const [turns, setTurns] = useState<Record<Id, Turn[]>>({});
  const [talking, setTalking] = useState<Talking>(null);
  const [value, setValue] = useState("");
  const [wrongShake, setWrongShake] = useState(0);
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const [picked, setPicked] = useState<string[]>([]);
  const [bad, setBad] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<{ say: string; retry?: () => void } | null>(null);
  const [danger, setDanger] = useState(false);
  const [hold, setHold] = useState(false); // chỉ dùng khi tự chạy: bé bảo "Khoan"
  const [adult, setAdult] = useState(false);
  const talkOpen = useRef(false);
  const lastSaid = useRef("");
  const [touch, setTouch] = useState(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; v.current.cancelListening(); v.current.stop(); }; }, []);
  useEffect(() => {
    const m = window.matchMedia("(pointer: coarse), (max-width: 720px)");
    const on = () => setTouch(m.matches);
    on(); m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  const current = lesson.steps[p.i];
  const openAsk = p.status !== "intro" && p.status !== "aside" && current?.ask && !current.done ? current.ask : undefined;

  // ---- nhịp: đọc câu đang tới lượt, đọc xong thì player đi tiếp ----
  const io = useRef({ speak: (t: string) => v.current.speak(t), setTimer: (fn: () => void, ms: number) => window.setTimeout(fn, ms), clearTimer: (t: unknown) => window.clearTimeout(t as number) });
  const line = lineOf(p);
  const quiet = useRef(false); // đang tắt tiếng: tiếng bị dừng không phải là bé ngắt lời
  useEffect(() => {
    if (line === null) return;
    const run = p.run;
    quiet.current = false;
    const cancel = runLine(line, muted, io.current, () => send({ type: "spoken", run }), () => { if (!quiet.current) send({ type: "cut", run }); });
    return () => { cancel(); v.current.stop(); };
  }, [p.run, line === null, muted]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lời trả lời thêm: đọc và hiện từng dòng.
  const talkLine = talking ? turns[talking.step]?.[talking.turn]?.a.lines[talking.line] : undefined;
  useEffect(() => {
    if (!talking || !talkLine) return;
    const total = turns[talking.step][talking.turn].a.lines.length;
    const cancel = runLine(talkLine.say, muted, io.current,
      () => setTalking((t) => (t && t.line + 1 < total ? { ...t, line: t.line + 1 } : null)),
      () => setTalking(null));
    return () => { cancel(); v.current.stop(); };
  }, [talking, muted]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lúc mở bài: đọc "đề cho, đề hỏi" để bé kiểm lại.
  const introLine = hasIntro ? [...lesson.given.length ? ["Đề cho: " + lesson.given.join(". ")] : [], ...(lesson.wants ? ["Đề hỏi: " + lesson.wants] : []), "Đúng chưa con?"].join(". ").replace(/([.?!])\./g, "$1") : "";
  useEffect(() => {
    if (p.status !== "intro" || muted || !introLine) return;
    void v.current.speak(introLine);
    return () => v.current.stop();
  }, [p.status === "intro", muted]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tải trước tiếng của vài bước tới.
  useEffect(() => { v.current.prefetch(lesson.steps.slice(p.i, p.i + 3).map((x) => x.say)); }, [lesson, p.i]);

  // Chạm hay gõ bất cứ đâu thì Lạc im ngay (trừ chính các nút điều khiển tiếng).
  useEffect(() => {
    if (direct) return; // tự chạy: chỉ nút "Khoan" mới dừng, chạm hay cuộn thì bài vẫn đi
    const cut = (e: Event) => {
      if (e instanceof KeyboardEvent && ["Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("[data-keep]")) return;
      if (v.current.speaking) v.current.stop();
    };
    document.addEventListener("pointerdown", cut, true);
    document.addEventListener("keydown", cut, true);
    return () => { document.removeEventListener("pointerdown", cut, true); document.removeEventListener("keydown", cut, true); };
  }, []);

  // ---- trả lời ----
  const resetAsk = () => { setValue(""); setWrongShake(0); setWrong(new Set()); setPicked([]); setBad([]); };
  useEffect(resetAsk, [current?.id]);

  async function answer(val: string | string[] | null) {
    if (busy || !openAsk || !current) return;
    v.current.stop();
    if (val !== null) setHold(true); // bé tự làm thì không làm hộ nữa
    setBusy(true); setFail(null);
    const id = current.id;
    try {
      const r = await client.answer(lesson.id, id, val);
      if (!alive.current) return;
      if (r.ok) {
        setNotes((m) => ({ ...m, [id]: { kind: "right", say: r.say ?? "Đúng rồi!" } }));
        send({ type: "answered", say: r.say ?? "Đúng rồi!" }, r.lesson);
      } else if ("shown" in r) {
        setNotes((m) => ({ ...m, [id]: { kind: "shown", say: r.say } }));
        send({ type: "answered", say: r.say }, r.lesson);
      } else {
        setNotes((m) => ({ ...m, [id]: { kind: "hint", say: r.say } }));
        if (!("unread" in r)) {
          setValue(""); // bé gõ số mới luôn, không phải xóa số cũ (xóa ngay 0ms)
          if (openAsk.kind === "number") setWrongShake((n) => n + 1);
          if (typeof val === "string" && openAsk.kind === "choice") setWrong((w) => new Set(w).add(val));
          if (Array.isArray(val)) { setBad(val); setPicked([]); }
        }
        send({ type: "hint", say: r.say });
      }
    } catch (e) {
      if (alive.current) { setFail({ say: failLine(e), retry: () => void answer(val) }); if (Array.isArray(val)) setPicked([]); }
    } finally {
      if (alive.current) setBusy(false);
    }
  }

  function tapFigure(id: string) {
    if (openAsk?.kind !== "tap" || busy) return;
    setBad([]);
    const next = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id];
    setPicked(next);
    if (next.length >= openAsk.need) void answer(next);
  }

  // Tự chạy: không bắt bấm mới đi tiếp. Bé đang gõ, đang chọn, đang hỏi hay đã bảo "Khoan" thì đứng chờ.
  const auto = direct && !hold && p.status === "waiting" && !!openAsk && !busy && !fail && !value && !picked.length && !text && !voice.listening && !voice.speaking;
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => void answer(null), THINK_MS);
    return () => window.clearTimeout(t);
  }, [auto, current?.id, p.run]); // eslint-disable-line react-hooks/exhaustive-deps
  const held = hold || p.status === "paused";
  function toggleHold() {
    if (held) { setHold(false); if (p.status === "paused") send({ type: "resume" }); }
    else { v.current.stop(); setHold(true); send({ type: "pause" }); }
  }

  // Gõ số bằng bàn phím máy dù tiêu điểm đang ở chỗ khác.
  useEffect(() => {
    if (openAsk?.kind !== "number" || talkOpen.current) return;
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || t.closest("input, textarea")) return;
      if (/^[\d,./]$/.test(e.key)) { e.preventDefault(); setValue((x) => typeKey(x, e.key === "." ? "," : e.key)); }
      else if (e.key === "Backspace") { e.preventDefault(); setValue((x) => x.slice(0, -1)); }
      else if (e.key === "Enter" && value && !t.closest("button, a")) { e.preventDefault(); void answer(value); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });

  // ---- hỏi lại ----
  const helped = p.help === null ? undefined : lesson.steps[p.help];
  function openHelp(i: number) {
    if (p.status === "intro") return;
    v.current.stop(); setTalking(null); setFail(null); setDanger(false);
    send({ type: "help", i });
  }
  function back() { v.current.stop(); setTalking(null); setFail(null); setDanger(false); send({ type: "back" }); }

  function addTurn(stepId: Id, q: string, a: Aside) {
    const n = turns[stepId]?.length ?? 0;
    setTurns((m) => ({ ...m, [stepId]: [...(m[stepId] ?? []), { q, a }] }));
    setTalking(a.lines.length ? { step: stepId, turn: n, line: 0 } : null);
  }
  async function askHelp(stepId: Id, q: string, call: () => Promise<Aside>) {
    if (busy) return;
    v.current.stop(); setTalking(null); setBusy(true); setFail(null);
    try {
      const a = await call();
      if (!alive.current) return;
      addTurn(stepId, q, a);
      // Câu trả lời báo nguy lúc đang nói chuyện: thôi nói, mở lối gọi người lớn.
      if (a.tone === "danger" && talkOpen.current) { talkRef.current.close(); setTalking(null); setAdult(true); }
    } catch (e) {
      if (alive.current) setFail({ say: failLine(e), retry: () => void askHelp(stepId, q, call) });
    } finally {
      if (alive.current) setBusy(false);
    }
  }

  function sendText() {
    const q = text.trim();
    if (!q || busy || !current) return;
    v.current.stop(); setDanger(false);
    if (hasDangerWords(q)) { setDanger(true); setText(""); return; }
    // Đang chờ một con số mà bé gõ số vào ô hỏi thì đó là câu trả lời.
    if (openAsk?.kind === "number" && /^[\d ]+([.,/]\s*\d+)?$/.test(q)) { setText(""); setValue(q); void answer(q); return; }
    const i = p.help ?? p.i;
    const sid = lesson.steps[i].id;
    setText("");
    if (p.help === null) send({ type: "help", i });
    void askHelp(sid, q, () => client.ask(lesson.id, sid, q));
  }

  // ---- nói chuyện (docs/40): một lần bấm, Lạc giảng và nghe qua lại ----
  /** Câu con vừa nói trong màn nói chuyện: đáp số thì hỏi lại, lệnh đi tiếp, không thì là câu hỏi về bước này. */
  function said(t: string): Act {
    if (hasDangerWords(t)) { conversation.close(); setDanger(true); setAdult(true); return { do: "stop" }; }
    setFail(null); setDanger(false);
    if (openAsk?.kind === "number") {
      const n = hearsNumber(t);
      if (n !== null) return { do: "confirm", value: n };
    }
    if (openAsk?.kind === "choice") {
      const o = hearsChoice(t, openAsk.options);
      if (o) return { do: "confirm", value: o.label };
    }
    if (/^(học |đi |làm )?tiếp( đi| nào| nhé| thôi)*[.!]?$/i.test(t.trim()) && p.status === "paused") { send({ type: "resume" }); return { do: "think" }; }
    const i = p.help ?? p.i, sid = lesson.steps[i].id;
    void askHelp(sid, t, () => client.ask(lesson.id, sid, t));
    return { do: "think" };
  }
  const answerHeard = (x: string) => {
    if (openAsk?.kind === "number") { setValue(x); void answer(x); }
    else if (openAsk?.kind === "choice") { const o = openAsk.options.find((y) => y.label === x); if (o) void answer(o.id); }
  };
  const speakingNow = p.status === "playing" || talking !== null || voice.speaking;
  const conversation = useTalk(voice, { busy, speaking: speakingNow, onText: said, onYes: answerHeard, onAway: () => hush() });
  const talkRef = useRef(conversation);
  talkRef.current = conversation;
  talkOpen.current = !!conversation.state;
  const nowSaying = talkLine?.say ?? line ?? "";
  if (nowSaying) lastSaid.current = nowSaying;

  /** Lạc im: thôi đọc bài, giữ nguyên chỗ đang học. */
  function hush() { quiet.current = false; v.current.stop(); setTalking(null); send({ type: "pause" }); }
  function openTalk() { hush(); setHold(true); setFail(null); setDanger(false); conversation.open(); }
  function interrupt() { hush(); conversation.listen(); }

  // ---- hình ----
  const at = p.help ?? p.i;
  const lastTurn = helped ? [...(turns[helped.id] ?? [])].reverse().find((t) => t.a.board || t.a.boards?.length) : undefined;
  const scene = p.status === "intro" ? null : sceneAt(lesson, at, lastTurn?.a);
  const tapStep = lesson.steps[at];
  const tapping = openAsk?.kind === "tap" && scene?.board?.id === openAsk.use;
  // Chạm xong (tự làm hay được chỉ) thì phần đúng ở lại trên hình.
  const rightIds = tapStep?.ask?.kind === "tap" && tapStep.done ? tapStep.got?.split(",") : undefined;
  const tap = tapping
    ? { targets: openAsk.targets, picked, onTap: tapFigure, wrong: bad }
    : rightIds && tapStep.ask?.kind === "tap" && scene?.board?.id === tapStep.ask.use
      ? { targets: rightIds, picked: [], onTap: () => {}, right: rightIds } : undefined;

  // Chưa có nét nào được vẽ thì không chiếm chỗ bằng một tờ giấy trắng.
  const figure = !!scene?.board && (scene.shown.length > 0 || !!tap);

  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  // Chữ to hay máy thấp mà phần dính chiếm quá nửa màn thì thôi dính, để còn chỗ học.
  const [loose, setLoose] = useState(false);
  useEffect(() => {
    const measure = () => setLoose((top.current?.offsetHeight ?? 0) + (bottom.current?.offsetHeight ?? 0) > window.innerHeight * 0.6);
    const ro = new ResizeObserver(measure);
    if (top.current) ro.observe(top.current);
    if (bottom.current) ro.observe(bottom.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  // ---- cuộn: khối đang học lên tầm mắt mà không che chỗ trả lời ----
  const blocks = useRef(new Map<number, HTMLLIElement>());
  const end = useRef<HTMLDivElement>(null);
  const turnCount = helped ? turns[helped.id]?.length ?? 0 : 0;
  useEffect(() => {
    const t = window.setTimeout(() => {
      const scroller = root.current?.closest(".main") as HTMLElement | null;
      // Hình không còn dính mà câu hỏi là chạm vào hình thì đưa hình lên trước mắt.
      const toFigure = loose && openAsk?.kind === "tap";
      const el = p.status === "done" ? end.current : toFigure ? top.current?.querySelector<HTMLElement>("[data-testid=figure]") : blocks.current.get(at);
      if (!scroller || !el) return;
      const box = scroller.getBoundingClientRect();
      const wide = window.matchMedia("(min-width: 1000px)").matches;
      const head = toFigure ? undefined : top.current?.getBoundingClientRect();
      const lo = (wide ? box.top : Math.max(box.top, head?.bottom ?? box.top)) + 8;
      const hi = (bottom.current?.getBoundingClientRect().top ?? box.bottom) - 8;
      // Trừ phần dịch chuyển tạm thời của hoạt ảnh rise để vị trí cuộn khớp đúng vị trí dừng cuối cùng.
      const tr = getComputedStyle(el).transform;
      const ty = tr && tr !== "none" ? new DOMMatrixReadOnly(tr).m42 : 0;
      const raw = el.getBoundingClientRect();
      const rTop = raw.top - ty;
      const rBottom = raw.bottom - ty;
      let d = 0;
      if (raw.height > hi - lo) d = helped || p.status === "done" ? (turnCount ? rBottom - hi : rTop - lo) : rBottom - hi;
      else if (rBottom > hi) d = rBottom - hi;
      else if (rTop < lo) d = rTop - lo;
      // Khi khối bước cao hơn khe trống nhưng phần trả lời [data-ask] lọt trọn bên trong, đảm bảo [data-ask] không bị hình trên che.
      const askEl = !helped && p.status !== "done" ? el.querySelector<HTMLElement>("[data-ask]") : null;
      if (askEl) {
        const ar = askEl.getBoundingClientRect();
        const aTop = ar.top - ty;
        const aBottom = ar.bottom - ty;
        const figBottom = !wide && !toFigure ? (top.current?.querySelector<HTMLElement>("[data-testid=figure]")?.getBoundingClientRect().bottom ?? 0) : 0;
        const askLo = (wide ? box.top : Math.max(box.top, head?.bottom ?? box.top, figBottom)) + 6;
        const compTop = bottom.current?.querySelector<HTMLElement>("form")?.getBoundingClientRect().top ?? (bottom.current?.getBoundingClientRect().top ?? box.bottom);
        const askHi = compTop - 6;
        if (ar.height <= askHi - askLo) {
          if (aTop - d < askLo) d = aTop - askLo;
          else if (aBottom - d > askHi) d = aBottom - askHi;
        }
      }
      if (Math.abs(d) > 2) scroller.scrollBy({ top: d, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }, 60);
    return () => window.clearTimeout(t);
    // Không cuộn khi chỉ đổi đang đọc/đang chờ: bé vừa chạm làm Lạc im, nút dưới ngón tay không được chạy đi.
  }, [at, p.status === "done", p.status === "intro", p.q, notes, turnCount, fail, danger, scene?.board?.id, helped, touch, loose]); // eslint-disable-line react-hooks/exhaustive-deps

  const announce = talkLine?.say ?? line ?? "";
  const comma = lesson.subject === "toan";
  const slash = /\d\s*\/\s*\d|phân số/i.test([lesson.problem, lesson.title, current?.say ?? "", current?.write ?? ""].join(" "));
  const askProps: AskProps | undefined = openAsk ? {
    value, onValue: setValue, onAnswer: (x) => void answer(x), onLost: () => openHelp(p.i), busy, touch, comma, slash, wrong, wrongShake,
    picked: picked.length,
  } : undefined;
  const shownSteps = p.status === "intro" ? [] : lesson.steps.slice(0, p.i + 1);
  const playable = p.status === "playing" || p.status === "paused";

  return (
    <div ref={root} className={`${css.lesson} ${figure ? css.withBoard : css.noBoard} ${loose ? css.loose : ""}`}>
      <FocusMode />
      <div ref={top} className={css.top}>
        <KidHeader title={lesson.title} onBack={onNew} backLabel={backLabel} adult={false} userTitle>
          {voice.canSpeak && (
            <button type="button" data-keep="" className={css.headBtn} aria-label="Tiếng của Lạc" aria-pressed={voice.on} onClick={() => { quiet.current = voice.on; voice.setOn(!voice.on); }}>
              <Icon name="speaker" size={24} />{!voice.on && <span className={css.slash} aria-hidden="true" />}
            </button>
          )}
          {!direct && <button type="button" className={css.headBtn} aria-label="Bài mới" title="Bài mới" onClick={onNew}><Icon name="plus" size={26} /></button>}
        </KidHeader>
        {figure && scene?.board && (
          <div className={css.figure} data-testid="figure">
            <BoardFigure board={scene.board} shown={scene.shown} fresh={scene.fresh} focus={scene.focus} zoom={scene.zoom} tap={tap} className={css.board} />
          </div>
        )}
      </div>

      <div className={css.book}>
        <p className={css.mine} data-user-text=""><span className="sr-only">Con hỏi: </span>{lesson.problem}</p>
        {lesson.vouch === "ai" && <p className={css.ai}><Icon name="info" size={18} />Mình là máy, có thể sai. Con kiểm lại trong sách nhé.</p>}

        {hasIntro && (
          <section className={css.intro} aria-label="Mình đọc đề">
            {lesson.given.length > 0 && (<><h2>Đề cho</h2><ul>{lesson.given.map((g) => <li key={g}>{g}</li>)}</ul></>)}
            {lesson.wants && (<><h2>Đề hỏi</h2><p>{lesson.wants}</p></>)}
            {p.status === "intro" && (
              <div className={css.introBtns}>
                <button type="button" className={css.primary} data-cta="" onClick={() => { v.current.stop(); send({ type: "start" }); }}><Icon name="check" />Đúng rồi</button>
                <button type="button" className={css.secondary} onClick={() => onEdit(lesson.problem)}><Icon name="edit" />Sửa đề</button>
              </div>
            )}
          </section>
        )}

        {!hasIntro && p.status === "intro" && (
          <button type="button" className={css.primary} data-cta="" onClick={() => send({ type: "start" })}><Icon name="speaker" />Nghe Lạc giảng</button>
        )}

        <ol className={css.steps}>
          {shownSteps.map((st, i) => (
            <StepBlock key={st.id} step={st} n={i + 1} current={i === p.i && p.status !== "done"} chosen={p.help === i} dim={p.help !== null && p.help !== i}
              speaking={i === p.i && p.help === null ? line : null} waiting={p.status === "waiting"} note={notes[st.id]}
              ask={i === p.i ? askProps : undefined} onPick={() => (p.help === i ? back() : openHelp(i))}
              blockRef={(el) => { if (el) blocks.current.set(i, el); else blocks.current.delete(i); }}>
              {(turns[st.id]?.length ?? 0) > 0 && (
                <div className={css.turns}>
                  {turns[st.id].map((t, k) => {
                    const upto = talking && talking.step === st.id && talking.turn === k ? talking.line + 1 : t.a.lines.length;
                    return (
                      <div key={k} className={css.turn}>
                        <p className={css.mineSmall} data-user-text=""><span className="sr-only">Con: </span>{t.q}</p>
                        {t.a.tone === "danger" ? <Safety say={t.a.lines.map((l) => l.say).join(" ")} /> : (
                          <div className={css.lacSays}>
                            <Lac pose={t.a.tone === "unsure" ? "hint" : "welcome"} size={36} activity={talking?.step === st.id && talking.turn === k && voice.speaking ? "speaking" : "idle"} />
                            <div>
                              {/* Đủ chỗ cho mọi dòng ngay từ đầu: dòng chưa đọc tới chỉ ẩn đi, để nút bên dưới không nhảy khỏi ngón tay. */}
                              {t.a.lines.map((l, n) => (
                                <div key={n} className={n < upto ? undefined : css.later}><p><span className={talking?.step === st.id && talking.turn === k && talking.line === n ? css.said : undefined}>{l.say}</span></p>{l.write && <p className={`${css.write} ${css.wipe}`}>{l.write}</p>}</div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {p.help === i && (
                <div className={css.helpBox}>
                  <div className={css.modes} role="group" aria-label="Giảng lại bước này">
                    {MODES.filter((m) => st.can.includes(m.mode)).map((m) => (
                      <button key={m.mode} type="button" className={css.mode} disabled={busy} onClick={() => void askHelp(st.id, m.label, () => client.help(lesson.id, st.id, m.mode))}><Icon name={m.icon} />{m.label}</button>
                    ))}
                  </div>
                  <button type="button" className={css.primary} onClick={back}><Icon name="play" />Học tiếp</button>
                </div>
              )}
            </StepBlock>
          ))}
        </ol>

        {p.status === "done" && lesson.end && (
          <div ref={end} className={css.end} data-testid="end">
            <Lac pose="success" size={96} activity="celebrating" />
            <h2>Xong rồi!</h2>
            <p className={css.recap}>{lesson.end.recap}</p>
            {lesson.end.asks > 0 && (!direct || lesson.end.alone > 0) && <p className={css.own}>Con tự làm {lesson.end.alone} trên {lesson.end.asks} chỗ.</p>}
            {twinError && <p className={css.fail} role="alert">{twinError}</p>}
            {lesson.end.twin && <button type="button" className={css.primary} data-cta="" disabled={twinBusy} onClick={() => onTwin(lesson.end!.twin!)}><Icon name="refresh" />{twinBusy ? "Đợi mình nhé…" : "Bài giống thế, số khác"}</button>}
            <button type="button" className={css.secondary} onClick={onNew}><Icon name={direct ? "back" : "plus"} />{direct ? backLabel : "Hỏi câu khác"}</button>
          </div>
        )}
      </div>

      <div ref={bottom} className={css.bottom}>
        {danger && <Safety />}
        {busy && <p className={css.thinking} role="status"><span className={css.dots} aria-hidden="true"><i /><i /><i /></span><span className="sr-only">Lạc đang nghĩ</span></p>}
        {fail && <div className={css.fail} role="alert"><span>{fail.say}</span>{fail.retry && <button type="button" className={css.secondary} onClick={() => { const f = fail.retry!; setFail(null); f(); }}><Icon name="refresh" />Thử lại</button>}</div>}
        <TalkBar onTalk={openTalk} onAdult={() => { hush(); setAdult(true); }} />
        <Composer value={text} onChange={setText} onSend={sendText} busy={busy} max={300}
          label="Hỏi Lạc về bước này" placeholder="Hỏi Lạc về bước này" onFocus={() => { if (direct) setHold(true); send({ type: "pause" }); }}
          left={p.status !== "done" && p.status !== "aside" && (direct || playable) ? (
            <button type="button" data-keep="" className={`${css.round} ${css.play}`} aria-label={direct ? (held ? "Xem tiếp" : "Khoan") : p.status === "paused" ? "Nghe tiếp" : "Dừng lại"}
              onClick={() => { if (direct) toggleHold(); else { v.current.stop(); send({ type: p.status === "paused" ? "resume" : "pause" }); } }}>
              <Icon name={(direct ? held : p.status === "paused") ? "play" : "pause"} size={24} strokeWidth={2.6} />
            </button>
          ) : undefined} />
      </div>
      {conversation.state && (
        <TalkScreen state={conversation.state} caption={lastSaid.current || fail?.say || ""} partial={voice.partial} mute={muted} meter={voice.meter}
          board={(
            <>
              {figure && scene?.board && <BoardFigure board={scene.board} shown={scene.shown} fresh={scene.fresh} focus={scene.focus} zoom={scene.zoom} tap={tap} className={css.board} />}
              {current && p.status !== "done" && (
                <p className={css.talkLine} data-testid="talk-board">{current.write ?? current.ask?.prompt ?? current.title}</p>
              )}
              {current?.ask && !current.done && current.write && current.ask.prompt !== current.write && <p className={css.talkAsk}>{current.ask.prompt}</p>}
              {openAsk?.kind === "choice" && conversation.state.phase !== "confirm" && (
                <div className={css.choices} role="group" aria-label={openAsk.prompt}>
                  {openAsk.options.map((o) => <button key={o.id} type="button" className={`${css.choice} ${wrong.has(o.id) ? css.choiceWrong : ""}`} disabled={busy} onClick={() => { conversation.listen(); void answer(o.id); }}>{o.label}</button>)}
                </div>
              )}
              {p.status === "done" && <p className={css.talkLine}>{lesson.end?.recap}</p>}
            </>
          )}
          extra={fail ? <button type="button" onClick={() => { const f = fail.retry; setFail(null); f?.(); }}><Icon name="refresh" />Thử lại</button>
            : p.status === "paused" && !openAsk && conversation.state.phase !== "cant" ? <button type="button" onClick={() => send({ type: "resume" })}><Icon name="play" />Học tiếp</button> : undefined}
          onInterrupt={interrupt} onDone={conversation.done} onListen={conversation.listen} onRest={() => { hush(); conversation.rest(); }}
          onReplay={() => { if (lastSaid.current) void v.current.speak(lastSaid.current); }} onYes={conversation.yes} onNo={conversation.no}
          onType={() => { conversation.close(); requestAnimationFrame(() => bottom.current?.querySelector("textarea")?.focus()); }}
          onClose={() => { hush(); conversation.close(); }} onAdult={() => { hush(); conversation.close(); setAdult(true); }} />
      )}
      {adult && <AdultHelp onClose={() => setAdult(false)} />}
      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
  );
}
