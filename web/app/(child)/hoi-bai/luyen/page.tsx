"use client";
// Hỏi bài (BE05, BE08–13; docs/31): một bảng trắng, Lạc đứng cạnh dẫn từng bước. Đọc hiểu đề, chọn phép tính, rồi tính.
// Mỗi bước một việc chính, Lạc + MỘT câu, hình/chấm thay chữ. docs/reports/ux-it-chu-dac-ta.md mục B7.
// Trình duyệt không giữ đáp án: đúng/sai, gợi ý, cách làm, câu nhỏ đều do máy chủ trả (useLesson).
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/Icon";
import type { LacPose } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { FocusMode } from "@/components/child/FocusMode";
import { handOver, usePhotoReady } from "@/components/tutor/photo";
import { KidHeader } from "@/components/child/KidHeader";
import { Table } from "@/components/child/Table";
import kid from "@/components/child/child.module.css";
import { ActBoard, StoryPicker } from "@/components/math/ActBoard";
import { InfoButton } from "@/components/visual/InfoSheet";
import { StepDots } from "@/components/visual/StepDots";
import { ApiError, friendly, newKey, type ApiExtraction, type ExtractedQuestion, type LessonFacts, type LessonPicture, type LessonReveal, type LessonTalk } from "@/lib/api";
import type { ProblemGradingView, TwoStepSplit } from "@/lib/grading-view";
import { hasDangerWords, SAFETY_LINE } from "@/lib/growth-catalog";
import { hasBlank } from "@/lib/lesson";
import { pictureFrom, storyOrder, type StoryKind } from "@/lib/math-act";
import { prefersReducedMotion, useReportVoiceActivity } from "@/lib/motion";
import { AutoGate } from "@/lib/stale";
import { findItem, makeObservation, photos, type PublicItem as Item, type Skill } from "@/lib/bank-public";
import { useStore } from "@/lib/store";
import { readerReady } from "@/lib/reader";
import { canFindAsk, countNumbers } from "@/lib/read-problem";
import { understand } from "@/lib/talk";
import { useVoice } from "@/lib/useVoice";
import { hasNumber, splitQuestions } from "@/lib/text";
import { PickAsk, PickNumbers, Scratch, type Stroke } from "./Board";
import { ChatHistory, ChildSaid, HeardCheck, HelpPanel, ThinkingBubble, type ChatTurn } from "./Talk";
import { bankIdOf, matchItem, ops, storyNumbers, typedReply } from "./flow";
import { useLesson, type Source } from "./useLesson";
import { Facts, HintSay, Keypad, SparkleBurst, typeDigit, useTouch } from "./parts";
import { BoardScene } from "./screens/art";
import { buildView, chooseView, inputView, multiView, sampleView } from "./screens/start";
import { photoCheckView, photoFailView, photoPickView, photoView, readingView } from "./screens/photo";
import { adultView, doneView, stoppedView } from "./screens/end";
import { Blank, HelpSheet, Paper, Question, TableArt, Tiles } from "./screens/learn";
import type { View } from "./view";
import css from "./hoi.module.css";

type Step = "choose" | "input" | "photo" | "reading" | "sample" | "blurry" | "confirm" | "unsure" | "missing" | "multi" | "read" | "solve" | "check" | "done" | "stopped" | "adult"
  | "prepare" | "photoPick" | "photoCheck" | "photoFail" | "build" | "split" | "story" | "act";
// Bé vừa làm gì khi diễn, để khen đúng việc đó (chỉ hiện trên màn).
const DID: Record<LessonPicture["kind"], string> = {
  join: "Con gộp hai đống rồi tính đúng.", rest: "Con cho bớt đi rồi tính đúng.", groups: "Con xếp từng nhóm rồi tính đúng.",
  share: "Con chia đều rồi tính đúng.", fit: "Con gói từng túi rồi tính đúng.", more: "Con ghép đôi rồi tính đúng.", less: "Con ghép đôi rồi tính đúng.",
};
const HINTED = "xin gợi ý"; // lần đầu không tự làm: trẻ đã xem gợi ý trước khi trả lời

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Loader />
    </Suspense>
  );
}

function Loader() {
  const params = useSearchParams();
  const { ready, consent } = useStore();
  // ve=giang: bé bấm chụp từ màn Hỏi bài mới; xác nhận đề xong thì quay về đó học tiếp (docs/36).
  const teach = params.get("ve") === "giang";
  const teachPhoto = usePhotoReady(teach);
  if (!ready || teachPhoto === null) return <div className={css.page}><Loading /></div>;
  if (!consent.guidance) {
    return (
      <Table className={css.table} head={<KidHeader title="Luyện Toán" back="/hoi-bai" say="Nhờ ba mẹ bật Hỏi bài nhé." />} scene={<BoardScene pose="hint" />}
        say={<span data-testid="lac-say">Nhờ ba mẹ bật Hỏi bài nhé.</span>}
        dock={<><Link className={css.cta} data-cta="" href="/viec-hom-nay"><Icon name="tasks" />Xem việc</Link><Link className={css.alt} href="/"><Icon name="home" />Về Nhà</Link></>} />
    );
  }
  return <Flow key={params.toString()} params={new URLSearchParams(params.toString())} teach={teach} teachPhoto={teachPhoto} />;
}

function Flow({ params, teach, teachPhoto }: { params: URLSearchParams; teach: boolean; teachPhoto: boolean }) {
  const router = useRouter();
  const store = useStore();
  const { consent } = store;
  const onId = params.get("on");
  const review = onId ? findItem(onId) : undefined;
  const de = params.get("de")?.trim() ?? "";
  const anh = params.get("anh");

  const live = store.mode === "api";
  const photoOn = consent.photo && (teach ? teachPhoto : readerReady(store.mode)); // Reader tắt thì không dẫn bé vào ảnh
  const toTeach = (question: string) => { handOver(question); router.push("/hoi-bai"); };
  const lesson = useLesson(store.api, live, consent.learningProfile);
  const touch = useTouch();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const source = useRef<Source>("text");
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [ex, setEx] = useState<ApiExtraction | null>(null);
  const [pick, setPick] = useState<ExtractedQuestion | null>(null);
  const [pickText, setPickText] = useState("");
  const [nums, setNums] = useState<Record<string, string>>({});
  const home: Step = "choose"; // màn vào bài luôn có vài lối (docs/34 mục 6.1)
  const [step, setStep] = useState<Step>(review ? (live ? "prepare" : "solve") : de ? "confirm" : params.get("mau") ? "sample" : params.get("go") ? "input" : anh && photoOn ? "photo" : anh ? "input" : home);
  const moved = useRef(false); // đã đổi bước ít nhất một lần: mới được tự bật bàn phím
  const [back, setBack] = useState<Step>("input"); // màn quay lại sau khi gọi người lớn
  const [text, setText] = useState(de);
  const [editing, setEditing] = useState(false); // màn xác nhận đang sửa chữ
  const [fromPhoto, setFromPhoto] = useState(false);
  const [capture, setCapture] = useState(anh !== "chon");
  const [item, setItem] = useState<Item | undefined>(review);
  const [skill, setSkill] = useState<Skill>(review && params.get("ky") === "1" ? 1 : 0);
  const [level, setLevel] = useState(0); // mức gợi ý của bước hiện tại
  const [say, setSay] = useState("");
  const [sayPose, setSayPose] = useState<LacPose>("hint");
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [why, setWhy] = useState("");
  const [parts, setParts] = useState<string[]>([]); // đề có nhiều câu: trẻ chọn một câu
  const [quiz, setQuiz] = useState(false); // đã mở câu nhỏ tùy chọn sau khi đúng
  const [how, setHow] = useState(""); // một điều quan sát được, chỉ ghi đúng điều đã xảy ra
  // Mọi nội dung "đáp án" đến từ máy chủ, đúng lúc được phép hiện: gợi ý theo mức, câu hỏi bước 2 sau khi chọn đúng phép tính, phép tính và kết quả sau khi tính đúng hoặc xem cách làm.
  const [lines, setLines] = useState<string[]>([]);
  const [reveal, setReveal] = useState<LessonReveal>({});
  const [facts, setFacts] = useState<LessonFacts>(null);
  const [checking, setChecking] = useState(false);
  const [picture, setPicture] = useState<LessonPicture | null>(null); // hình Lạc vẽ lên bảng
  const [askFound, setAskFound] = useState(false); // con đã chỉ ra câu hỏi của đề
  const [found, setFound] = useState<ReadonlySet<number>>(new Set()); // các số con đã khoanh
  const [strokes, setStrokes] = useState<Stroke[]>([]); // nét nháp, chỉ ở máy này
  const [pen, setPen] = useState(false);
  const [childSaid, setChildSaid] = useState("");
  const [childSaidKey, setChildSaidKey] = useState(0);
  const [talkKind, setTalkKind] = useState("");
  const [asking, setAsking] = useState(false);
  const [wrongOp, setWrongOp] = useState<{ op: string; n: number } | null>(null);
  const [shakingOp, setShakingOp] = useState<string | null>(null);
  const [numShaking, setNumShaking] = useState(false);
  const numInputRef = useRef<HTMLInputElement>(null);
  const readBeatTimer = useRef<number | null>(null);
  const wrongClearTimer = useRef<number | null>(null);
  const clearMotionTimers = () => {
    if (readBeatTimer.current !== null) { window.clearTimeout(readBeatTimer.current); readBeatTimer.current = null; }
    if (wrongClearTimer.current !== null) { window.clearTimeout(wrongClearTimer.current); wrongClearTimer.current = null; }
  };
  const [reply, setReply] = useState<{ text: string; safety?: boolean } | null>(null); // Lạc đáp ngay trên màn gõ đề
  const [help, setHelp] = useState(false); // ô Hỏi Lạc đang mở
  const helpBtn = useRef<HTMLButtonElement>(null);
  const [chatTurns, setChatTurns] = useState<ChatTurn[]>([]);
  const turnId = useRef(0);
  const nextTurnId = () => ++turnId.current;
  const [turn, setTurn] = useState(0); // mỗi lời mới của Lạc một số, để nói lại được cùng một câu
  const [talking, setTalking] = useState(false); // chế độ trò chuyện bằng tiếng
  const [heard, setHeard] = useState<{ value: string; show: string } | null>(null); // số/phép tính nghe được, chờ con xác nhận
  const voice = useVoice((t) => hear(t));
  useReportVoiceActivity(voice.state);
  // Kết luận của MÁY CHỦ về đề vừa xác nhận (chế độ máy chủ). Không chấm được thì hiện đúng lời giải thích của máy chủ.
  const [grade, setGrade] = useState<ProblemGradingView | null>(null);
  // Hai bước (docs/34 6.6): máy chủ tách đề; part 1 là bài thứ nhất, part 2 là bài sau khi điền số bé vừa tính đúng.
  const [split, setSplit] = useState<TwoStepSplit | null>(null);
  const [part, setPart] = useState<0 | 1 | 2>(0);
  const [wrongWay, setWrongWay] = useState(false);
  // Xem hình (docs/34 6.3–6.4) là trợ giúp TÙY CHỌN: mở từ "Giúp tớ" (hoặc lời mời), xong quay lại đúng bước đang làm. Kiểu chuyện bé chọn và hình bé dựng CHỈ ở máy này: không gửi máy chủ, không tính là gợi ý, không vào hồ sơ.
  const [built, setBuilt] = useState<LessonPicture | null>(null);
  const [draft, setDraft] = useState<LessonPicture | null>(null); // đang diễn; bé bấm "Đúng rồi" mới thành hình trên bàn
  const [storyFrom, setStoryFrom] = useState<"read" | "solve">("solve");
  const [askGroups, setAskGroups] = useState<[number, number] | null>(null); // đề không nói rõ số nào là số nhóm
  const [noFit, setNoFit] = useState(false);
  const [invite, setInvite] = useState(false); // sai lần thứ hai ở một bước: mời xem hình, một lần mỗi đề
  const wrongs = useRef([0, 0]);
  const invited = useRef(false);
  const [acted, setActed] = useState(false); // ActBoard đã báo làm xong
  const [actLine, setActLine] = useState("");
  const [tried, setTried] = useState<ReadonlySet<number>>(new Set()); // thẻ câu đã chạm mà chưa phải câu hỏi
  const [sheet, setSheet] = useState(false); // tấm "Giúp tớ"
  const [from, setFrom] = useState<string | undefined>(); // đề cũ khi "Đổi số chơi thử"
  const missed = useRef(false); // đã trả lời chưa đúng ít nhất một lần
  const [miss, setMiss] = useState(false); // vừa trả lời chưa đúng: câu của Lạc nói kèm gợi ý
  const stepName = (): "plan" | "calc" => (skill === 0 ? "plan" : "calc");
  const talk = (message: string, pose: LacPose = "hint") => { setTurn((n) => n + 1); setSay(message); setSayPose(pose); setTalkKind(""); setChildSaid(""); setHeard(null); setMiss(false); setInvite(false); };
  const clearBoard = () => { clearMotionTimers(); setNumShaking(false); setShakingOp(null); setHelp(false); setSheet(false); setBuilt(null); setDraft(null); setActed(false); setTried(new Set()); missed.current = false; setMiss(false); wrongs.current = [0, 0]; invited.current = false; setInvite(false); setPicture(null); setAskFound(false); setFound(new Set()); setStrokes([]); setPen(false); setChildSaid(""); setTalkKind(""); setHeard(null); setChatTurns([]); };

  // Ref để ghi đúng một lần, không phụ thuộc re-render hay StrictMode.
  const session = useRef<string | null>(null);
  const maxLevel = useRef(0);
  const tries = useRef<{ item: Item; skill: Skill; first: string; retry: string | null; firstOk: boolean; retryOk: boolean | null } | null>(null);

  function ensureSession(q: Item) {
    if (!session.current) {
      const title = q.question.length > 34 ? q.question.slice(0, 33) + "…" : q.question;
      session.current = store.startSession({ title, kind: "hoi-bai" });
    }
    return session.current;
  }
  function flushObservation() {
    const t = tries.current;
    if (!t) return;
    tries.current = null;
    if (!live) store.addObservation(makeObservation(t.item, t.skill, t.first, t.retry, { firstCorrect: t.firstOk, retryCorrect: t.retryOk })); // chế độ api: quan sát đã gửi lên máy chủ ngay mỗi lần thử
  }
  /** how: "child" chỉ khi con bấm Dừng (M-09). Rời trang hoặc đổi sang đề khác là "left" (bỏ dở), không gọi là dừng chủ động. */
  function finish(outcome: "completed" | "ended", how: "child" | "left" = "left") {
    flushObservation();
    if (session.current) lesson.stop(outcome === "completed" ? "done" : how);
    if (session.current) store.updateSession(session.current, { outcome, supportLevel: maxLevel.current });
    session.current = null;
    maxLevel.current = 0;
  }
  // Rời trang giữa chừng thì phiên được ghi là đã dừng.
  const leave = useRef(finish);
  useEffect(() => { leave.current = finish; });
  useEffect(() => () => { clearMotionTimers(); leave.current("ended"); }, []);

  useEffect(() => {
    if (!wrongOp) { setShakingOp(null); return; }
    setShakingOp(null);
    const raf = requestAnimationFrame(() => setShakingOp(wrongOp.op));
    const t = window.setTimeout(() => setShakingOp(null), 240);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(t); };
  }, [wrongOp]);

  useEffect(() => {
    if (!answer || numShaking || prefersReducedMotion()) return;
    const el = numInputRef.current;
    if (!el || typeof el.animate !== "function") return;
    try {
      el.animate(
        [{ transform: "scale(0.88)" }, { transform: "scale(1)" }],
        { duration: 170, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
      );
    } catch {
      // Bỏ qua nếu trình duyệt không hỗ trợ WAAPI.
    }
  }, [answer, numShaking]);

  function changeAnswer(next: string | ((cur: string) => string)) {
    if (wrongClearTimer.current !== null) {
      window.clearTimeout(wrongClearTimer.current);
      wrongClearTimer.current = null;
      setNumShaking(false);
      setAnswer(typeof next === "function" ? next("") : next);
      return;
    }
    setAnswer(next);
  }

  function go(next: Step) {
    clearMotionTimers();
    setNumShaking(false);
    setShakingOp(null);
    moved.current = true;
    setHelp(false);
    setSheet(false);
    setReply(null);
    setMiss(false);
    setInvite(false);
    setErr("");
    setSay("");
    setAnswer("");
    setPen(false); setChildSaid(""); setTalkKind(""); setHeard(null);
    setStep(next);
  }
  function restart() {
    finish("ended");
    lesson.reset();
    lesson.dismiss();
    setErr("");
    setPhoto(null); setEx(null); setPick(null);
    setItem(undefined);
    setText("");
    setEditing(false);
    setFromPhoto(false);
    setSkill(0);
    setLevel(0);
    setLines([]); setReveal({}); setFacts(null);
    setChecked(false); setWhy("");
    setGrade(null);
    setSplit(null); setPart(0); setFrom(undefined); setHow("");
    clearBoard();
    go(home);
  }
  /**
   * Lưu đề lên máy chủ (hoặc sửa đề, version tăng) rồi mở phiên. Chế độ máy chủ: MÁY CHỦ phân tích đề và trả `grading`;
   * trình duyệt không so khớp đề. Chưa chấm được thì ở lại màn "unsure" với lời của máy chủ. Demo: `found` là đề mẫu đã so khớp tại chỗ.
   */
  const opening = useRef(false);
  async function begin(found: Item | undefined, src: Source, from?: Parameters<typeof lesson.adopt>[0], typed?: string) {
    const question = found?.question ?? from?.text ?? typed ?? "";
    if (opening.current) return; // chạm hai lần không mở hai phiên
    opening.current = true;
    setBusy(true); setErr(""); setReply(null);
    source.current = src;
    const editingLesson = lesson.ready() || !!item;
    const e = from ? await lesson.adopt(from, src) : await lesson.submitProblem(question, src, undefined, found ? bankIdOf(found, src) : undefined);
    setBusy(false);
    opening.current = false;
    if (e) return setErr(e);
    const g = live ? lesson.grading() : null;
    setGrade(g);
    if (g && !g.gradable) {
      setText(question); setFromPhoto(src === "photo");
      if (g.split) { setSplit(g.split); setPart(0); setWrongWay(false); return go("split"); }
      return go("unsure");
    }
    if (editingLesson) { flushObservation(); setLevel(0); setSkill(0); maxLevel.current = 0; setChecked(false); setWhy(""); setLines([]); setReveal({}); }
    // Đề tự nhập không có bản trong kho công khai: dựng phần hiển thị từ nhãn chung máy chủ trả (không có phép tính hay kết quả).
    const shown: Item = found ?? { id: `P${lesson.version()}`, topic: g && g.gradable ? g.topic : "", knowledge: g && g.gradable ? g.knowledge : "", question, level: g && g.gradable ? g.level : 0 };
    setItem(shown);
    ensureSession(shown);
    clearBoard();
    // Đề có lời văn thì đọc hiểu trước. Phép tính trơn ("36 : 6") hoặc đề không tách được câu hỏi thì vào thẳng tính.
    go(canFindAsk(question) ? "read" : "solve");
  }
  // ---- đọc hiểu đề: con tự chỉ ra câu hỏi và các số. Không chấm, không gửi lên máy chủ, bỏ qua lúc nào cũng được. ----
  const afterRead = () => go("solve");
  function pickAsk(i: number, isAsk: boolean) {
    if (!isAsk) { setTried((cur) => new Set(cur).add(i)); return talk("Câu này kể chuyện. Câu nào đang hỏi?"); }
    setAskFound(true);
    talk("Đúng rồi! Giờ con chạm vào các số.", "success");
  }
  function pickNumber(n: number) {
    if (!item) return;
    const next = new Set(found).add(n);
    setFound(next);
    if (next.size >= countNumbers(item.question)) {
      if (prefersReducedMotion()) {
        afterRead();
      } else if (readBeatTimer.current === null) {
        readBeatTimer.current = window.setTimeout(() => {
          readBeatTimer.current = null;
          afterRead();
        }, 260);
      }
    }
  }
  // ---- xem hình: đổi màn bằng setStep để ô đã điền, mức gợi ý và câu đang làm còn nguyên ----
  function openStory() {
    setStoryFrom(step === "read" ? "read" : "solve");
    setSheet(false); setHelp(false); setPen(false); setInvite(false);
    setAskGroups(null); setNoFit(false); setDraft(null);
    moved.current = true;
    setStep("story");
  }
  const closeStory = () => setStep(storyFrom);
  function act(p: LessonPicture | null) {
    setAskGroups(null); setNoFit(!p);
    if (!p) return;
    setDraft(p); setActed(false); setActLine("");
    setStep("act");
  }
  function pickStory(kind: StoryKind) {
    const n = item && storyNumbers(item.question);
    if (!item || !n) return closeStory();
    const order = storyOrder(kind, item.question, n[0], n[1]);
    if (!order) { setNoFit(false); return setAskGroups(n); }
    act(pictureFrom(kind, ...order));
  }
  const demoMatch = (raw: string) => (live ? undefined : matchItem(raw));
  // ---- gõ đề: đề tự gõ, đề mẫu, một câu trong đề nhiều câu đều vào bài luôn (docs/32 6.5) ----
  /** Từ nguy hiểm được bắt trước mọi thứ khác; chữ đó không gửi lên máy chủ. */
  function caught(raw: string) {
    if (!hasDangerWords(raw)) return false;
    setErr("");
    setReply({ text: SAFETY_LINE, safety: true });
    return true;
  }
  function submitTyped() {
    const s = text.trim();
    if (busy || caught(s)) return;
    setErr("");
    const answer = typedReply(s);
    if (answer) return setReply({ text: answer });
    const many = splitQuestions(s);
    if (many.length > 1) { setParts(many); return go("multi"); }
    const found = demoMatch(s);
    if (!live && !found) return setReply({ text: "Bản thử chỉ nhận đề mẫu lớp 3. Con bấm Đề mẫu hoặc sửa lại đề nhé." });
    setFromPhoto(false); setEditing(false);
    setSplit(null); setPart(0);
    void begin(found, "text", undefined, s);
  }
  /** Đề máy ghép từ hình đi đúng đường của đề gõ tay (kể cả chặn từ nguy hiểm). */
  function submitBuilt(s: string) {
    if (busy || caught(s)) return;
    setSplit(null); setPart(0);
    void begin(demoMatch(s), "text", undefined, s);
  }
  function pickPart(p: string) {
    if (busy) return;
    const found = demoMatch(p);
    if (!found && (!hasNumber(p) || hasBlank(p) || !live)) {
      setText(p); setEditing(false);
      return go(!hasNumber(p) || hasBlank(p) ? "missing" : "unsure");
    }
    setFromPhoto(false);
    void begin(found, "text", undefined, p);
  }
  function pickSample(q: Item) {
    if (busy) return;
    setFromPhoto(false); setEditing(false);
    void begin(demoMatch(q.question), "text", undefined, q.question);
  }
  /** Số/phép tính đúng lúc thì là câu trả lời của con; còn lại là câu hỏi gửi Lạc. */
  function send(text: string) {
    if (!item) return;
    const h = understand(text);
    if (step === "solve" && level < 4) {
      if (h.type === "op" && skill === 0) return void attempt(item, h.value);
      if (h.type === "number" && skill === 1) return void attempt(item, h.value);
    }
    void askLac(item, text);
  }
  /** Nghe được: câu hỏi thì gửi luôn; số và phép tính thì hỏi lại vì máy hay nghe nhầm tiếng trẻ em. */
  function hear(text: string) {
    const h = understand(text);
    const isAnswer = step === "solve" && level < 4 && ((h.type === "op" && skill === 0) || (h.type === "number" && skill === 1));
    if (isAnswer) { setChildSaid(""); return setHeard({ value: h.value, show: h.type === "op" ? ops.find(([o]) => o === h.value)![1].toLocaleLowerCase("vi") : h.value }); }
    send(text);
  }
  async function askLac(q: Item, text: string) {
    if (asking) return;
    const prevChild = childSaid;
    const prevSay = say;
    const prevKind = talkKind;
    const prevSafety = talkKind === "safety";
    const prevTurns = chatTurns;
    if (prevChild && prevSay) {
      setChatTurns((cur) => [...cur.slice(-1), { id: nextTurnId(), child: prevChild, lac: prevSay, safety: prevSafety }]);
    }
    setChildSaid(text);
    setChildSaidKey((k) => k + 1);
    setTalkKind("");
    setAsking(true); setErr("");
    let r: LessonTalk;
    try { r = await lesson.ask(q, stepName(), text); } catch (e) {
      setAsking(false);
      setChatTurns(prevTurns);
      setChildSaid(prevChild);
      setTalkKind(prevKind);
      return setErr(friendly(e));
    }
    setAsking(false);
    talk(r.say);
    setChildSaid(text); setTalkKind(r.kind);
    if (r.picture) setPicture(r.picture);
    if (r.help && r.help > level) {
      setLevel(r.help); setLines([]);
      maxLevel.current = Math.max(maxLevel.current, r.help);
      store.updateSession(ensureSession(q), { supportLevel: maxLevel.current });
    }
  }
  function confirm() {
    if (caught(text)) return;
    if (!text.trim()) return setReply({ text: typedReply("")! });
    if (teach) return toTeach(text.trim());
    // Chế độ máy chủ: chỉ kiểm hình dạng đề ở máy (thiếu số, nhiều câu); còn chấm được hay không là việc của máy chủ.
    const found = demoMatch(text);
    if (!found) {
      if (!hasNumber(text) || hasBlank(text)) return go("missing");
      const many = splitQuestions(text);
      if (many.length > 1) { setParts(many); return go("multi"); }
      if (!live) return go("unsure");
    }
    if (!item || item.question !== text) { setSplit(null); setPart(0); } // sửa sang đề khác thì thôi chuỗi hai bước
    const same = review && review.question === text ? review : undefined; // bài ôn giữ nguyên chữ thì vẫn là bài trong kho
    void begin(found ?? same, review ? "bank" : "text", undefined, text);
  }
  // Tự mở bài ôn đúng một lần. Lỗi thì dừng và chờ con bấm "Thử lại" (không tự gọi lại mỗi lần render).
  const autoPrepare = useRef(new AutoGate(1));
  useEffect(() => {
    if (step === "prepare" && review && autoPrepare.current.take()) void prepare(review);
  });
  async function prepare(q: Item) {
    setBusy(true); setErr("");
    source.current = "bank";
    const e = await lesson.submitProblem(q.question, "bank", undefined, bankIdOf(q, "bank"));
    setBusy(false);
    if (e) return setErr(e);
    ensureSession(q);
    go("solve");
  }

  // ---- ảnh: uploads -> content -> complete ----
  const upKey = useRef(newKey());
  const upId = useRef<string | null>(null);
  async function readPhoto() {
    if (!photo) return;
    setBusy(true); setErr("");
    try {
      if (!upId.current) upId.current = (await store.api.createUpload(upKey.current, photo.blob.type, photo.blob.size)).id;
      try { await store.api.putUploadContent(upId.current, photo.blob); } catch (e) {
        if (!(e instanceof ApiError && e.status === 409 && e.code === "invalid_state")) throw e; // ảnh đã được nhận ở lần trước
      }
      const r = await store.api.completeUpload(upId.current);
      afterExtraction(r);
    } catch (e) {
      if (e instanceof ApiError && e.status !== 0 && e.code !== "timeout") { upId.current = null; upKey.current = newKey(); }
      setErr(friendly(e));
      setBusy(false);
      return;
    }
    setBusy(false);
  }
  function afterExtraction(r: ApiExtraction) {
    setEx(r);
    if (r.status === "failed" || r.error_code || r.questions.length === 0) return go("photoFail");
    if (r.questions.length > 1) return go("photoPick");
    choose(r.questions[0]);
  }
  /** Thiếu số: ô để trống, trẻ tự nhập. Số đã đọc được vẫn sửa được. */
  function choose(q: ExtractedQuestion) {
    setPick(q);
    setPickText(q.text);
    setNums(Object.fromEntries(q.quantities.map((x) => [x.role, x.value === null ? "" : String(x.value)])));
    go("photoCheck");
  }
  async function confirmPhoto() {
    if (!ex || !pick || !upId.current || caught(pickText)) return;
    const missing = pick.quantities.filter((x) => !/^\d+$/.test((nums[x.role] ?? "").trim()));
    if (missing.length) return setErr("Con nhập số còn thiếu nhé.");
    setBusy(true); setErr("");
    try {
      const corrections: { role?: string; value?: number; text?: string }[] = pick.quantities
        .filter((x) => String(x.value ?? "") !== nums[x.role].trim()).map((x) => ({ role: x.role, value: Number(nums[x.role].trim()) }));
      if (pickText.trim() !== pick.text) corrections.push({ text: pickText.trim() });
      const p = await store.api.confirmPhotoProblem(upId.current, { extraction_version: ex.extraction_version, selected_question_index: pick.index, ...(corrections.length ? { corrections } : {}) });
      setText(p.text);
      setBusy(false);
      if (teach) return toTeach(p.text);
      await begin(undefined, "photo", p);
    } catch (e) { setBusy(false); setErr(friendly(e)); }
  }

  /** Xin gợi ý (mức 1–3) hoặc cách làm (mức 4): máy chủ ghi sự kiện rồi mới trả nội dung. Lỗi thì không đổi mức. */
  async function raiseLevel(q: Item, n: number) {
    const id = ensureSession(q);
    if (n > level) {
      try {
        const r = await lesson.hint(q, stepName(), n);
        setLines(r.lines);
        if (r.picture) setPicture(r.picture);
        if (r.reveal) setReveal((cur) => ({ ...cur, ...r.reveal }));
      } catch (e) { return setErr(friendly(e)); }
    }
    setErr("");
    setSheet(false); setSay(""); setInvite(false);
    setLevel(n);
    maxLevel.current = Math.max(maxLevel.current, n);
    store.updateSession(id, { supportLevel: maxLevel.current });
  }
  function nextStep(message: string, observed = "") {
    clearMotionTimers();
    setNumShaking(false);
    setShakingOp(null);
    flushObservation();
    setHelp(false);
    setLevel(0);
    setLines([]);
    setAnswer("");
    setChatTurns([]);
    setSheet(false);
    talk(message, "success");
    if (skill === 0) setSkill(1);
    else { setHow(observed); setQuiz(false); setStep("check"); }
  }
  /** Trình duyệt không biết đáp án: gửi câu trả lời lên máy chủ, nhận "đúng/chưa đúng" và phần giải thích được phép hiện. */
  async function attempt(q: Item, value: string) {
    if (checking) return;
    ensureSession(q);
    setChecking(true); setErr(""); setInvite(false);
    let verdict;
    try { verdict = await lesson.check(q, stepName(), value); } catch (e) {
      setChecking(false);
      // Thử quá nhiều ở bước này: dừng đoán, mời xem cách làm.
      if (e instanceof ApiError && e.code === "check_limit") { talk("Mình cùng xem cách làm nhé."); return; }
      return setErr(friendly(e));
    }
    setChecking(false);
    const ok = verdict.verdict === "correct";
    // Sau khi đã xem cách làm thì câu trả lời không còn là bằng chứng.
    if (level < 4) {
      if (!tries.current) tries.current = { item: q, skill, first: level ? HINTED : value, retry: level ? value : null, firstOk: level ? false : ok, retryOk: level ? ok : null };
      else { tries.current.retry = value; tries.current.retryOk = ok; }
    }
    lesson.attempt(q, skill, ok, level, value);
    if (verdict.verdict === "correct") {
      setReveal((cur) => ({ ...cur, ...(verdict.prompt ? { prompt: verdict.prompt } : {}), ...(verdict.equation ? { equation: verdict.equation } : {}), ...(verdict.quiz ? { quiz: verdict.quiz } : {}) }));
      // Câu khen nói đúng điều bé làm. Dữ liệu ghi (quan sát, sự kiện) không đổi theo câu này.
      const observed = level === 4 ? SEEN : built ? DID[built.kind] : level > 0 || maxLevel.current > 0 ? "Con nghe gợi ý rồi tự tính ra." : missed.current ? "Con thử lại và đã tính đúng." : "Con tự tính đúng ngay lần đầu.";
      return nextStep(level === 4 ? "Mình cùng đi tiếp nhé." : skill === 0 ? "Đúng phép tính rồi!" : "Con tính đúng rồi!", observed);
    }
    if (skill === 0) {
      setAnswer("");
      setWrongOp((cur) => ({ op: value, n: (cur?.n ?? 0) + 1 }));
    } else if (prefersReducedMotion()) {
      setAnswer("");
    } else {
      setNumShaking(true);
      if (wrongClearTimer.current !== null) window.clearTimeout(wrongClearTimer.current);
      wrongClearTimer.current = window.setTimeout(() => {
        wrongClearTimer.current = null;
        setNumShaking(false);
        setAnswer("");
      }, 200);
    }
    missed.current = true;
    talk("Chưa đúng. Thử lại nhé.");
    setMiss(true);
    if (level === 0) { await raiseLevel(q, 1); setSay(""); }
    if (++wrongs.current[skill] >= 2 && !invited.current && level < 4 && storyNumbers(q.question)) { invited.current = true; setInvite(true); }
  }
  function toSplit(i: 0 | 1) {
    if (!split) return;
    if (i !== split.first) return setWrongWay(true);
    setWrongWay(false); setPart(1);
    void begin(undefined, "text", undefined, split.start);
  }
  /** Bài thứ hai: điền vào {x} đúng số bé vừa được máy chủ xác nhận (kết quả trong phép tính được phép hiện). */
  const foundValue = /=\s*(\d+)\s*$/.exec(reveal.equation ?? "")?.[1];
  function secondPart() {
    if (!split || !foundValue) return;
    setPart(2); setHow("");
    void begin(undefined, "text", undefined, split.then.replaceAll("{x}", foundValue));
  }
  // Không ghi askedAdult: Hỏi bài không có kênh gửi sang ba mẹ (chỉ lưu ở máy này), nên không hứa "ba mẹ sẽ thấy". Việc được giao thì có nút Báo ba mẹ, qua máy chủ.
  function askAdult() {
    setBack(step === "reading" ? "photo" : step);
    setErr("");
    setHelp(false);
    setStep("adult");
  }
  function stop() {
    finish("ended", "child");
    go("stopped");
  }
  function editQuestion() {
    if (!item) return;
    setSheet(false);
    setText(item.question); setFromPhoto(false); setEditing(true); go("confirm");
  }

  const parsedNote = grade && grade.gradable && grade.scope === "parsed" ? " Đề con tự nhập chỉ ghi là hoạt động hỗ trợ, không tính vào mẫu chuẩn." : "";
  const notice = (consent.learningProfile
    ? "Mình lưu bước con thử và gợi ý con xem. Con và ba mẹ xem lại được."
    : "Lần này mình không lưu bước con thử.") + parsedNote;
  const openPhoto = (cam: boolean) => { if (!photoOn) return go("input"); setCapture(cam); go("photo"); };
  const terminal = step === "done" || step === "stopped";
  const learning = step === "read" || step === "story" || step === "act" || step === "solve" || step === "check";
  const parentInfo = <InfoButton title="Ba mẹ thấy gì?"><p className={css.sheetP}>{notice}</p></InfoButton>;

  // Đổi bước thì nút vừa bấm biến mất: đưa focus có chủ đích về TIÊU ĐỀ (không phải cả vùng nội dung) để người dùng bàn phím/trình đọc màn hình
  // không bị mất vị trí. Khung focus chỉ hiện với bàn phím (:focus-visible), không vẽ khung bao cả màn khi chạm/bấm chuột. Ô nhập đang giữ focus thì để yên.
  const title = useRef<HTMLHeadingElement>(null);
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    const a = document.activeElement;
    if (a instanceof HTMLTextAreaElement || a instanceof HTMLInputElement) return;
    const h = title.current;
    if (!h) return;
    // Chạm/chuột vừa xong: focus bằng mã vẫn được tính là focus-visible khi nút vừa bấm đã biến mất, nên tắt khung cho đến khi có phím.
    if (pointerLast.current) h.dataset.pointer = "1"; else delete h.dataset.pointer;
    h.focus({ preventScroll: true });
  }, [step, skill, level >= 4, askFound]);
  // Máy tính: gõ số ở đâu cũng vào ô đáp số (không cần bấm vào ô trước). Enter trên nút vẫn là bấm nút.
  const typing = (step === "solve" && skill === 1 && level < 4) || (step === "check" && quiz && !checked);
  useEffect(() => {
    if (!typing || help || pen) return;
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || t.closest("input, textarea, dialog")) return;
      if (/^\d$/.test(e.key)) changeAnswer((v) => typeDigit(v, e.key));
      else if (e.key === "Backspace") changeAnswer((v) => v.slice(0, -1));
      else if (e.key === "Enter" && !t.closest("button, a, summary")) document.querySelector<HTMLFormElement>("#tinh")?.requestSubmit();
      else return;
      e.preventDefault();
    };
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
  }, [typing, help, pen]);
  const pointerLast = useRef(true); // chưa bấm phím nào (kể cả bài ôn tự mở) thì không vẽ khung focus
  useEffect(() => {
    const down = () => { pointerLast.current = true; };
    const key = () => { pointerLast.current = false; delete title.current?.dataset.pointer; };
    document.addEventListener("pointerdown", down, true); document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("pointerdown", down, true); document.removeEventListener("keydown", key, true); };
  }, []);

  // Dữ kiện minh họa do máy chủ trả cho đúng đề này (không chứa kết quả).
  useEffect(() => {
    if (!item || step !== "solve") return;
    let alive = true;
    // { facts: null } là kết quả hợp lệ (không vẽ chấm cho nhân/chia/số lớn); 422 not_gradable thì KHÔNG nuốt: báo đề chưa chấm được.
    lesson.facts(item).then((f) => { if (alive) setFacts(f); }).catch((e) => {
      if (!alive) return;
      setFacts(null);
      if (e instanceof ApiError && e.status === 422 && e.code === "not_gradable") {
        setGrade({ gradable: false, reason: (e.reason as Extract<ProblemGradingView, { gradable: false }>["reason"]) ?? "not_recognized", message: e.message });
        go("unsure");
      }
    });
    return () => { alive = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id, step === "solve"]);

  const at = step === "story" || step === "act" ? storyFrom : step;
  const doneDots = at === "read" ? 0 : step === "check" ? (quiz ? 4 : 3) : skill + 1;
  const prompt = reveal.prompt ?? "";
  // Lời đang ở trên màn. Khi bật trò chuyện, Lạc đọc đúng những chữ này, không có lời nào chỉ nghe mà không thấy.
  const line = step === "read" ? say || (askFound ? "Con chạm vào các số nhé." : "Câu nào đang hỏi?")
    : step === "story" ? (askGroups ? "Số nào là số nhóm?" : noFit ? "Số này chia không đều. Chọn hình khác." : "Chuyện này giống hình nào?")
    : step === "act" ? (acted ? "Đúng chuyện trong đề chưa?" : actLine || "Con làm theo chuyện trong đề nhé.")
    : step === "solve" ? (invite ? "Chưa đúng. Mình cùng xem hình nhé?" : say) || (skill === 0 ? "Chọn phép tính nhé." : "Tính kết quả nhé.")
    : step === "check" && !quiz ? (part === 1 && foundValue ? `Con tìm được ${foundValue}. Giờ dùng số đó.` : how || say || "Con tính đúng rồi!") : "";
  // Gợi ý thay vào ĐÚNG câu của Lạc; Lạc nói điều khác (đáp câu hỏi, khen) thì câu đó hiện thay.
  const hinting = step === "solve" && !invite && level > 0 && lines.length > 0 && (!say || miss);
  const aloud = hinting ? `${miss ? "Chưa đúng. " : ""}${level >= 4 ? lines.join(" ") : lines[lines.length - 1]}` : line;
  const { speak, stop: hush } = voice;
  useEffect(() => { if (talking && aloud) speak(aloud, step !== "check"); else hush(); }, [talking, aloud, turn, step, speak, hush]);
  function toggleTalk(on: boolean) {
    if (on && !voice.canSpeak && !voice.canListen) return talk("Máy này chưa có giọng tiếng Việt. Con gõ chữ nhé.");
    setTalking(on);
  }
  useEffect(() => { if (!learning) setTalking(false); }, [learning]);
  // Ô Hỏi Lạc: đang trò chuyện bằng tiếng thì không tự đóng, để còn nút tắt.
  const helpOpen = help || talking;
  function closeHelp() {
    setHelp(false); setTalking(false); setSheet(false);
    requestAnimationFrame(() => helpBtn.current?.focus());
  }

  // ---- đầu trang: một lối ra. Đang học là "Dừng"; bước trước bài là mũi tên về bước hợp lý; gốc tab thì không có. ----
  const backStep: Step | null = learning || terminal || step === "adult" || step === "prepare" ? null
    : step === "multi" ? (item ? "confirm" : "input")
    : step === "blurry" ? "sample"
    : step === "reading" ? "photo"
    : item && step !== "split" ? "solve"
    : step === home ? null
    : step === "unsure" || step === "missing" || step === "split" ? "input"
    : home;
  function goBack() {
    if (!backStep) return;
    if (backStep === "solve" && item) setText(item.question);
    setEditing(backStep === "confirm");
    go(backStep);
  }

  // Câu đang hiện trên màn, để nút Nghe đọc. Đang trò chuyện bằng tiếng thì Lạc tự đọc, không đưa nút để hai giọng khỏi cắt nhau.
  const inputLine = reply?.text ?? "Con gõ đề vào đây nhé.";
  const screenSay: Partial<Record<Step, string>> = {
    choose: `Con muốn hỏi kiểu nào? ${photoOn ? "Chụp bài, " : ""}Gõ đề${live ? ", Dựng đề bằng hình" : ""} hoặc Đề mẫu.`,
    build: "Mình cùng dựng một đề nhé.",
    split: split ? `Cần tìm gì trước? ${split.options.join(". Hay: ")}` : "",
    input: inputLine,
    photo: "Chỉ chụp bài toán, đừng chụp mặt hay tên.",
    reading: "Lạc đang đọc đề…",
    photoFail: "Mình chưa đọc được ảnh. Con gõ đề nhé.",
    photoPick: ["Có nhiều câu. Chọn một câu nhé.", ...(ex?.questions.map((q) => q.text) ?? [])].join(" "),
    photoCheck: `Con xem đề và số nhé. ${pickText}`,
    sample: "Chọn một đề nhé.",
    blurry: "Mình chưa đọc rõ số. Con chụp lại nhé.",
    confirm: `${reply?.text ?? (fromPhoto ? "Mình đọc đề thế này. Đúng chưa?" : "Đúng đề chưa?")} ${text}`,
    unsure: `${grade && !grade.gradable ? grade.message : "Mình chưa chắc đề này. Con sửa nhé."} ${text}`,
    missing: `Đề chưa có số. Con thêm số nhé. ${text}`,
    multi: ["Có nhiều câu. Chọn một câu nhé.", ...parts].join(" "),
    done: "Xong bài rồi, nghỉ nhé!",
    stopped: "Được, mình nghỉ ở đây.",
    adult: "Con tìm người lớn ở gần nhé.",
  };
  const said = talking ? undefined
    : step === "check" && quiz ? `${say || "Thử một câu nhỏ nhé."} ${reveal.quiz ?? ""}`
    : learning ? `${item?.question ?? ""} ${aloud}`
    : screenSay[step];
  const inPageAdult = !terminal && step !== "adult" && step !== "prepare"; // gọi người lớn ngay trong trang để không mất bài
  const safetyLink = <Link className={css.cta} data-cta="" href="/gioi-thieu/nguoi-lon"><Icon name="hand" />Tìm người lớn</Link>;
  const errRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (err) errRef.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [err]);

  // ---- mỗi màn là một mảnh đặt lên cùng một mặt bàn (components/child/Table.tsx) ----
  const q = item?.question ?? "";
  const safety = reply?.safety ? safetyLink : undefined;
  const two = q.match(/\d+/g)?.length === 2 ? q.match(/\d+/g)!.map(Number).sort((x, y) => y - x) : null; // số lớn đứng trước: đúng cho cả trừ và chia
  const eq = prompt.replace(/\s*bằng bao nhiêu\?\s*$/, "").trim().split(/\s+/);
  const canShow = !!storyNumbers(q);
  const helpItems = [
    ...(canShow ? [{ label: "Cho tớ xem hình", icon: "math" as const, onClick: openStory }] : []),
    { label: "Hỏi Lạc", icon: "help" as const, onClick: () => { setSheet(false); setHelp(true); } },
    ...(step === "solve" && level > 0 && level < 4 && item ? [{ label: "Xem cách làm", icon: "bulb" as const, onClick: () => void raiseLevel(item, 4) }] : []),
    ...(step === "solve" ? [{ label: "Nháp", icon: "pencil" as const, onClick: () => { setSheet(false); setPen(true); } }] : []),
    { label: "Sửa đề", icon: "edit" as const, onClick: editQuestion },
  ];
  /** Hai nút phụ của màn đọc và màn tính: Gợi ý và Giúp tớ. */
  const helpers = (onHint?: () => void, hintLabel = "Gợi ý", hintBusy = false) => (
    <div className={css.helpRow}>
      {onHint && <button type="button" className={`${css.alt} ${css.hintBtn}`} disabled={hintBusy} onClick={onHint}><Icon name="bulb" />{hintLabel}</button>}
      <button ref={helpBtn} type="button" className={css.alt} aria-expanded={sheet || helpOpen} onClick={() => (sheet || helpOpen ? closeHelp() : setSheet(true))}><Icon name="help" />Giúp tớ</button>
    </div>
  );
  const talkBody = item && (
    <>
      {helpOpen && <ChatHistory turns={chatTurns} onSpeak={voice.canSpeak ? (txt) => voice.speak(txt, true) : undefined} />}
      <ChildSaid key={childSaidKey} text={childSaid} />
      {asking && <ThinkingBubble />}
      {talkKind === "safety" && safetyLink}
      {heard && <HeardCheck value={heard.show} onYes={() => { const v = heard.value; setHeard(null); void attempt(item, v); }} onNo={() => { setHeard(null); voice.listen(); }} />}
      {sheet && <HelpSheet items={helpItems} onClose={closeHelp} />}
      {helpOpen && <HelpPanel onClose={closeHelp} onSend={send} busy={asking || checking} voice={voice} talking={talking} onTalk={toggleTalk} />}
    </>
  );
  const answering = sheet || helpOpen; // đang mở Giúp tớ thì cất phím để khỏi dài màn
  const lacSay = (node: ReactNode) => <span data-testid="lac-say">{node}</span>;
  const numInput = (label: string, readOnly?: boolean) => (
    <input ref={numInputRef} data-testid="num-input" form="tinh" className={`${css.tile} ${css.numShow} ${numShaking ? css.numWrong : ""}`} inputMode={touch ? "none" : "numeric"} autoComplete="off" aria-label={label} value={answer} readOnly={readOnly}
      onChange={(e) => changeAnswer(e.target.value.replace(/\D/g, "").slice(0, 6))} />
  );
  const rephrase = () => { setEditing(true); go("confirm"); };

  function view(): View {
    switch (step) {
      case "choose": return chooseView({ note: parentInfo, photoOn, build: live, review: store.mode === "demo" || process.env.NEXT_PUBLIC_LAC_REVIEW === "1", onPhoto: openPhoto, onType: () => go("input"), onBuild: () => { setFrom(undefined); go("build"); }, onSample: () => go("sample") });
      case "input": return inputView({
        say: inputLine, safety, text, autoFocus: moved.current, busy, photoNote: !!anh && !photoOn && consent.photo,
        onText: (v) => { setText(v); if (reply && !reply.safety) setReply(null); }, onSubmit: submitTyped, onSample: () => go("sample"),
      });
      case "build": return buildView({ from, busy, safety: reply?.safety ? reply.text : undefined, onBuild: submitBuilt });
      case "prepare": return {
        scene: <BoardScene pose="hint" />,
        body: busy ? <Loading>Đang mở bài…</Loading> : undefined,
        dock: !busy && err ? <button type="button" className={css.cta} data-cta="" onClick={() => review && void prepare(review)}><Icon name="refresh" />Thử lại</button> : undefined,
      };
      case "photo": return photoView({ live, capture, busy, onPick: (p) => { setPhoto(p); upId.current = null; upKey.current = newKey(); }, onUse: () => { if (live) void readPhoto(); else go("reading"); }, onType: () => go("input") });
      case "reading": return readingView(() => go("sample"));
      case "photoFail": return photoFailView({ busy, onType: () => go("input"), onRetake: () => openPhoto(true), onReread: () => { go("photo"); void readPhoto(); } });
      case "photoPick": return ex ? photoPickView({ questions: ex.questions, onPick: choose, onType: () => go("input") }) : {};
      case "photoCheck": return pick ? photoCheckView({
        pick, text: pickText, nums, busy, say: reply?.text ?? "Con xem đề và số nhé.", safety, note: parentInfo,
        onText: setPickText, onNums: setNums, onRetake: () => openPhoto(true), onSubmit: () => void confirmPhoto(),
      }) : {};
      case "sample": return sampleView({ items: photos, onPick: pickSample, blurry: live ? undefined : () => go("blurry") });
      case "blurry": return {
        scene: <BoardScene art="photo" pose="hint" />,
        say: "Mình chưa đọc rõ số. Con chụp lại nhé.",
        dock: (
          <>
            {photoOn && <button type="button" className={css.cta} data-cta="" onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
            <button type="button" className={photoOn ? css.alt : css.cta} onClick={() => go("input")}><Icon name="edit" />Gõ đề</button>
          </>
        ),
      };
      case "confirm": return {
        scene: <BoardScene pose="hint">{editing ? (
          <textarea form="sua-de" className={css.textArea} aria-label="Đề bài" rows={4} value={text} autoFocus onChange={(e) => setText(e.target.value)} maxLength={300} />
        ) : <p className={`question ${css.bigQ}`}>{text}</p>}</BoardScene>,
        sceneLabel: "Đề bài", grow: true,
        say: reply?.text ?? (fromPhoto ? "Mình đọc đề thế này. Đúng chưa?" : "Đúng đề chưa?"),
        body: <form id="sua-de" onSubmit={(e) => { e.preventDefault(); confirm(); }}>{safety}</form>,
        dock: (
          <>
            <div className={editing ? css.stack : css.pairBtns}>
              {!editing && <button type="button" className={css.alt} onClick={() => setEditing(true)}><Icon name="edit" />Sửa</button>}
              <button type="submit" form="sua-de" className={css.cta} {...(reply?.safety ? {} : { "data-cta": "" })} disabled={busy}><Icon name="check" />{busy ? "Đang lưu…" : "Đúng"}</button>
            </div>
            <div className={css.centerRow}>
              {lesson.ready() && item && <button type="button" className={css.quiet} onClick={() => { setText(item.question); setEditing(false); go("solve"); }}>Giữ đề cũ</button>}
              {fromPhoto && photoOn && <button type="button" className={css.quiet} onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
              {parentInfo}
            </div>
          </>
        ),
      };
      case "unsure":
      case "missing": {
        const told = step === "unsure" && grade && !grade.gradable ? grade.message : "";
        return {
          scene: <BoardScene pose="hint"><p className={`question ${css.bigQ}`}>{text}</p></BoardScene>,
          sceneLabel: "Đề bài", grow: true,
          say: step === "missing" ? "Đề chưa có số. Con thêm số nhé." : told || "Mình chưa chắc đề này. Con sửa nhé.",
          dock: told ? (
            <>
              <button type="button" className={css.cta} data-cta="" onClick={() => go("sample")}><Icon name="math" />Xem đề mẫu</button>
              <button type="button" className={css.alt} onClick={rephrase}><Icon name="edit" />Sửa đề</button>
            </>
          ) : (
            <>
              <button type="button" className={css.cta} data-cta="" onClick={rephrase}><Icon name="edit" />{step === "missing" ? "Thêm số" : "Sửa đề"}</button>
              {step === "unsure" ? <button type="button" className={css.alt} onClick={() => go("sample")}><Icon name="math" />Đề mẫu</button>
                : photoOn && <button type="button" className={css.alt} onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
            </>
          ),
        };
      }
      case "multi": return multiView(parts, pickPart);
      case "split": return split ? {
        scene: <BoardScene pose="hint"><p className={`question ${css.bigQ}`}>{text}</p></BoardScene>,
        sceneLabel: "Đề bài", grow: true,
        say: lacSay(wrongWay ? "Phải biết điều kia trước mới tính được." : "Cần tìm gì trước?"),
        dock: (
          <div className={css.ways} role="group" aria-label="Cần tìm gì trước?">
            {split.options.map((o, i) => <button key={o} type="button" className={`${css.splitCard} ${wrongWay && i !== split.first ? css.tried : ""}`} disabled={busy} onClick={() => toSplit(i as 0 | 1)}>{o}</button>)}
          </div>
        ),
      } : {};
      case "read": return item ? {
        grow: true, sceneLabel: "Đề trên bảng",
        scene: (
          <Paper>
            {askFound ? <PickNumbers text={q} found={found} onPick={pickNumber} /> : <PickAsk text={q} tried={tried} onPick={pickAsk} />}
            {(picture || built) && <TableArt server={picture} built={built} />}
          </Paper>
        ),
        say: lacSay(line),
        body: talkBody,
        dock: (
          <>
            <div className={css.centerRow}><button type="button" className={css.quiet} onClick={afterRead}>Bỏ qua</button></div>
            {helpers(() => void askLac(item, "con chưa hiểu đề"), "Gợi ý", asking)}
          </>
        ),
      } : {};
      case "story": return item ? {
        grow: true, sceneLabel: "Đề trên bảng",
        scene: <Paper><Question text={q} numbers="all" ask={askFound} /></Paper>,
        say: lacSay(line),
        body: askGroups ? (
          <div className={css.pairBtns} role="group" aria-label="Số nhóm">
            {askGroups.map((n, i) => <button key={i} type="button" className={css.splitCard} onClick={() => act(pictureFrom("groups", n, askGroups[1 - i]))}>{n} nhóm</button>)}
          </div>
        ) : <StoryPicker onPick={pickStory} />,
        dock: <div className={css.centerRow}><button type="button" className={css.quiet} onClick={closeStory}>Quay lại bài</button></div>,
      } : {};
      case "act": return item && draft ? {
        tall: true, sceneLabel: "Bàn diễn",
        scene: <div className={css.actFill}><ActBoard picture={draft} onDone={() => setActed(true)} onSay={setActLine} /></div>,
        say: lacSay(line),
        body: <p className={css.actQ} data-user-text="">{q}</p>,
        dock: acted ? (
          <>
            <button type="button" className={css.cta} data-cta="" onClick={() => { setBuilt(draft); closeStory(); }}><Icon name="check" />Đúng rồi</button>
            <button type="button" className={css.alt} onClick={() => { setDraft(null); setStep("story"); }}>Chọn hình khác</button>
          </>
        ) : <div className={css.centerRow}><button type="button" className={css.quiet} onClick={closeStory}>Quay lại bài</button></div>,
      } : {};
      case "solve": return item ? {
        grow: true, calc: skill === 1, sceneLabel: pen ? "Chỗ nháp" : "Đề trên bảng",
        scene: (
          <Paper>
            <Question text={q} numbers={found} ask={askFound} compact={q.length > 110 && (level > 0 || skill > 0)} />
            {pen ? <Scratch strokes={strokes} onChange={setStrokes} onDone={() => setPen(false)} />
              : picture || built ? <TableArt server={picture} built={built} /> : <Facts facts={facts} compact={skill === 1 || level > 0} />}
          </Paper>
        ),
        say: lacSay(hinting ? <HintSay level={level} lines={lines} miss={miss} /> : line),
        body: (
          <div className={`${css.stack} ${pen ? css.penHide : ""}`}>
            {level < 4 && (skill === 0
              ? <Tiles a={two?.[0] ?? <Blank />} op={<Blank />} b={two?.[1] ?? <Blank />} result={<span className={`${css.tile} ${css.emptyTile}`}><Blank /></span>} />
              : <form id="tinh" onSubmit={(e) => {
                e.preventDefault();
                const value = answer.trim();
                if (!/^\d+$/.test(value)) return talk("Con nhập một số nhé.");
                void attempt(item, String(Number(value)));
              }}>{eq.length === 3
                  ? <Tiles a={eq[0]} op={eq[1]} b={eq[2]} result={numInput(prompt)} />
                  : <div className={css.tiles}>{prompt && <span aria-hidden="true">{prompt}</span>}{numInput(prompt || "Con tính kết quả nhé.")}</div>}</form>)}
            {talkBody}
          </div>
        ),
        dock: (
          <div className={`${css.stack} ${pen ? css.penHide : ""}`}>
            {level >= 4 ? <button type="button" className={css.cta} data-cta="" onClick={() => nextStep("Mình cùng đi tiếp nhé.", SEEN)}>Đi tiếp<Icon name="chevron" /></button>
              : !answering && (skill === 0 ? (
                <div className={css.ops} role="group" aria-label="Chọn phép tính">
                  {ops.map(([op, name]) => <button key={op} type="button" className={`${css.op} ${shakingOp === op ? css.opWrong : ""}`} disabled={checking} onClick={() => void attempt(item, op)}><b aria-hidden="true">{op}</b>{name}</button>)}
                </div>
              ) : <Keypad value={answer} onChange={changeAnswer} disabled={checking} go={{ form: "tinh", disabled: !answer.trim() || checking, label: "Thử kết quả" }} />)}
            {invite && !answering ? (
              <div className={css.helpRow} role="group" aria-label="Lạc mời xem hình">
                <button type="button" className={`${css.alt} ${css.hintBtn}`} onClick={openStory}><Icon name="math" />Cho tớ xem hình</button>
                <button type="button" className={css.alt} onClick={() => setInvite(false)}>Để sau</button>
              </div>
            ) : helpers(level < 4 ? () => void raiseLevel(item, level + 1) : undefined, level ? "Gợi ý thêm" : "Gợi ý")}
          </div>
        ),
      } : {};
      case "check": return !item ? {} : quiz ? {
        grow: true, calc: true, sceneLabel: "Câu nhỏ",
        scene: <Paper pose={sayPose}><p className={`question ${css.bigQ}`}>{reveal.quiz ?? "Câu nhỏ"}</p></Paper>,
        say: lacSay(say || "Thử một câu nhỏ nhé."),
        body: (
          <form id="tinh" className={css.stack} onSubmit={(e) => {
            e.preventDefault();
            if (checked) return;
            if (!answer.trim()) return talk("Con nhập một số nhé.");
            void (async () => {
              try {
                const r = await lesson.quiz(item, answer.trim());
                setChecked(true);
                setWhy(r.why);
                talk(r.correct ? "Đúng rồi!" : "Mình cùng xem nhé.", r.correct ? "success" : "hint");
              } catch (e2) { setErr(friendly(e2)); }
            })();
          }}>
            <div className={css.tiles}>{numInput(reveal.quiz ?? "Câu nhỏ", checked)}</div>
            {checked && why && <details className={css.why}><summary><Icon name="bulb" size={20} />Vì sao?</summary><p>{why}</p></details>}
          </form>
        ),
        dock: checked
          ? <button type="button" className={css.cta} data-cta="" onClick={() => { finish("completed"); go("done"); }}>Kết thúc</button>
          : (
            <>
              <Keypad value={answer} onChange={changeAnswer} go={{ form: "tinh", label: "Trả lời" }} />
              <div className={css.centerRow}><button type="button" className={css.quiet} onClick={() => { finish("completed"); go("done"); }}>Bỏ qua</button></div>
            </>
          ),
      } : {
        grow: true, sceneLabel: "Đề trên bảng",
        scene: (
          <Paper pose="success">
            <Question text={q} numbers="all" ask={askFound} compact={q.length > 110} />
            <TableArt server={picture} built={built} />
            {reveal.equation && (
              <div className={css.winEqWrap}>
                <p className={css.winEq} data-testid="eq">{reveal.equation}</p>
                <SparkleBurst />
              </div>
            )}
          </Paper>
        ),
        say: lacSay(line),
        body: talkKind === "safety" ? safetyLink : undefined,
        dock: part === 1 && split ? (
          <button type="button" className={css.cta} data-cta="" disabled={busy || !foundValue} onClick={secondPart}>Làm tiếp<Icon name="chevron" /></button>
        ) : (
          <>
            <button type="button" className={css.cta} data-cta="" onClick={() => { finish("completed"); go("done"); }}><Icon name="check" />Xong rồi</button>
            <div className={live ? css.pairBtns : css.stack}>
              {live && <button type="button" className={css.alt} onClick={() => { finish("completed"); const old = q; restart(); setFrom(old); setStep("build"); }}>Đổi số</button>}
              <button type="button" className={css.alt} onClick={() => { setAnswer(""); setChecked(false); setWhy(""); setSay(""); setQuiz(true); }}>Thử thêm</button>
            </div>
          </>
        ),
      };
      case "done": return doneView(restart);
      case "stopped": return stoppedView(restart);
      case "adult": return adultView({ onBack: () => setStep(back), onStop: item ? stop : undefined });
    }
  }
  const v = view();

  return (
    <>
      {(learning || (!!item && !terminal)) && <FocusMode />}
      <Table
        className={`${css.table} ${v.grow ? css.grow : ""} ${v.calc ? css.calc : ""} ${step === "act" ? css.act : ""}`}
        tall={v.tall}
        head={(
          <div className={css.head}>
            <KidHeader title={review ? "Bài ôn" : "Luyện Toán"} titleRef={title} say={said}
              onExit={learning ? stop : undefined}
              onBack={backStep ? goBack : undefined}
              back={step === "prepare" ? "/tien-bo" : step === home && !review ? "/hoi-bai" : undefined}
              backLabel={step === "prepare" ? "Của tớ" : undefined}
              adult={terminal}>
              {inPageAdult && <button type="button" className={`icon-btn ${kid.round} ${css.hand}`} aria-label="Tìm người lớn" title="Tìm người lớn" onClick={askAdult}><Icon name="hand" size={26} /></button>}
            </KidHeader>
            {!live && <p className={css.demoRow}><span className={css.demo}>Bản thử</span></p>}
            {live && <SyncNotice lesson={lesson} onRestart={restart} />}
            {err && <p className={css.errorBox} role="alert" ref={errRef}>{err}</p>}
            {(step === "choose" || step === "input") && onId && !review && <p className={css.errorBox} role="alert">Không thấy bài ôn này.</p>}
            {busy && (step === "sample" || step === "multi" || step === "input") && <p className="sr-only" role="status">Đang mở bài…</p>}
            {learning && (
              <div className={css.dotsRow}>
                {part > 0 && <span className={css.partTag}>Bài {part}/2</span>}
                <StepDots total={4} completed={doneDots} size="lg" label={`Bước ${Math.min(doneDots + 1, 4)} trên 4: ${["hiểu đề", "chọn phép tính", "tính", "xem lại"][Math.min(doneDots, 3)]}`} />
              </div>
            )}
          </div>
        )}
        scene={v.scene} sceneLabel={v.sceneLabel} say={v.say} dock={v.dock}
        stepKey={`${step}-${skill}-${level >= 4 ? "worked" : "try"}-${quiz ? "quiz" : ""}`}
        sayKey={`${step}-${skill}-${turn}-${level}-${askFound ? "1" : "0"}`}
        speaking={voice.state === "speaking"}
      >
        {v.body}
      </Table>
    </>
  );
}

const SEEN = "Con đã xem cách làm tới cuối.";

/** Báo gọn khi một bước chưa lưu được lên máy chủ. Bước của con không mất, bấm Lưu lại là gửi tiếp đúng thứ tự. */
function SyncNotice({ lesson, onRestart }: { lesson: ReturnType<typeof useLesson>; onRestart: () => void }) {
  const { q, profileOff } = lesson;
  const fatal = q.fatal;
  return (
    <div aria-live="polite" className={css.stack}>
      {q.failed && (
        <div className={css.notice} role="alert">
          <Icon name="cloudOff" />
          <span className={css.flex1}>Chưa lưu được bước vừa rồi.</span>
          <button type="button" className={css.alt} onClick={lesson.retry}><Icon name="refresh" />Lưu lại</button>
        </div>
      )}
      {fatal && !profileOff && (
        <div className={css.errorBox} role="alert">
          <p>{fatal.code === "version_conflict" ? "Đề vừa đổi ở nơi khác. Con bắt đầu lại nhé." : friendly(fatal)}</p>
          <div className={css.pairBtns}>
            {fatal.code !== "attempt_already_scored" && <button type="button" className={css.cta} data-cta="" onClick={onRestart}>Bắt đầu lại</button>}
            <button type="button" className={css.alt} onClick={lesson.dismiss}>Đóng</button>
          </div>
        </div>
      )}
      {profileOff && <p className={css.notice} role="status"><Icon name="info" />Ba mẹ vừa tắt lưu tiến bộ.</p>}
    </div>
  );
}
