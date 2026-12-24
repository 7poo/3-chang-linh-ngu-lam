"use client";
// Hỏi bài (BE05, BE08–13; docs/31): một bảng trắng, Lạc đứng cạnh dẫn từng bước. Đọc hiểu đề, chọn phép tính, rồi tính.
// Mỗi bước một việc chính, Lạc + MỘT câu, hình/chấm thay chữ. docs/reports/ux-it-chu-dac-ta.md mục B7.
// Trình duyệt không giữ đáp án: đúng/sai, gợi ý, cách làm, câu nhỏ đều do máy chủ trả (useLesson).
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac, type LacPose } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { InfoButton } from "@/components/visual/InfoSheet";
import { StepDots } from "@/components/visual/StepDots";
import { ApiError, friendly, newKey, type ApiExtraction, type ExtractedQuestion, type LessonFacts, type LessonPicture, type LessonReveal, type LessonTalk } from "@/lib/api";
import type { ProblemGradingView } from "@/lib/grading-view";
import { hasBlank, imageProblem } from "@/lib/lesson";
import { AutoGate } from "@/lib/stale";
import { findItem, makeObservation, photos, type PublicItem as Item, type Skill } from "@/lib/bank-public";
import { useStore } from "@/lib/store";
import { readerReady } from "@/lib/reader";
import { canFindAsk, countNumbers } from "@/lib/read-problem";
import { understand } from "@/lib/talk";
import { useVoice } from "@/lib/useVoice";
import { hasNumber, splitQuestions } from "@/lib/text";
import { Board, MarkedText, PickAsk, PickNumbers, PictureView, Scratch, type Stroke } from "./Board";
import { ChildSaid, Composer, HeardCheck } from "./Talk";
import { bankIdOf, matchItem, ops } from "./flow";
import { useLesson, type Source } from "./useLesson";
import { Facts, Hint, Keypad, Says, usePad } from "./parts";
import css from "./hoi.module.css";
import b from "./board.module.css";

type Step = "choose" | "input" | "photo" | "reading" | "sample" | "blurry" | "confirm" | "unsure" | "missing" | "multi" | "read" | "solve" | "check" | "done" | "stopped" | "adult"
  | "prepare" | "photoPick" | "photoCheck" | "photoFail";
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
  if (!ready) return <div className={css.page}><Loading /></div>;
  if (!consent.guidance) {
    return (
      <div className={css.page}>
        <Head title="Hỏi bài" />
        <Says>Nhờ ba mẹ bật Hỏi bài nhé.</Says>
        <Link className={css.cta} data-cta="" href="/viec-hom-nay"><Icon name="tasks" />Xem việc</Link>
        <Link className={css.alt} href="/"><Icon name="home" />Về Nhà</Link>
      </div>
    );
  }
  return <Flow key={params.toString()} params={new URLSearchParams(params.toString())} />;
}

/** Đầu trang: quay lại, tên, các nút nhỏ. Nút Dừng chỉ có khi đã có việc đang làm. */
function Head({ title, demo, onHelp, onStop, h1 }: { title: string; demo?: boolean; onHelp?: () => void; onStop?: () => void; h1?: React.Ref<HTMLHeadingElement> }) {
  return (
    <>
      <header className={css.head}>
        <Link href="/" className={css.back} aria-label="Quay lại"><Icon name="back" /></Link>
        <h1 className={css.grow} ref={h1} tabIndex={-1}>{title}</h1>
        {onHelp && <button type="button" className={css.iconBtn} aria-label="Gọi người lớn" onClick={onHelp}><Icon name="help" /></button>}
        {onStop && <button type="button" className={css.stop} aria-label="Dừng" onClick={onStop}><Icon name="pause" /><span className={css.stopTxt}>Dừng</span></button>}
      </header>
      {demo && <p className={css.demoRow}><span className={css.demo}>Bản thử</span></p>}
    </>
  );
}

function Flow({ params }: { params: URLSearchParams }) {
  const store = useStore();
  const { consent } = store;
  const onId = params.get("on");
  const review = onId ? findItem(onId) : undefined;
  const de = params.get("de")?.trim() ?? "";
  const anh = params.get("anh");

  const live = store.mode === "api";
  const photoOn = consent.photo && readerReady(store.mode); // Reader tắt thì không dẫn bé vào ảnh
  const lesson = useLesson(store.api, live, consent.learningProfile);
  const pad = usePad();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const source = useRef<Source>("text");
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [ex, setEx] = useState<ApiExtraction | null>(null);
  const [pick, setPick] = useState<ExtractedQuestion | null>(null);
  const [pickText, setPickText] = useState("");
  const [nums, setNums] = useState<Record<string, string>>({});
  const [step, setStep] = useState<Step>(review ? (live ? "prepare" : "solve") : de ? "confirm" : params.get("mau") ? "sample" : params.get("go") ? "input" : anh && photoOn ? "photo" : anh ? "input" : "choose");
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
  const [talkKind, setTalkKind] = useState("");
  const [asking, setAsking] = useState(false);
  const [turn, setTurn] = useState(0); // mỗi lời mới của Lạc một số, để nói lại được cùng một câu
  const [talking, setTalking] = useState(false); // chế độ trò chuyện bằng tiếng
  const [heard, setHeard] = useState<{ value: string; show: string } | null>(null); // số/phép tính nghe được, chờ con xác nhận
  const voice = useVoice((t) => hear(t));
  // Kết luận của MÁY CHỦ về đề vừa xác nhận (chế độ máy chủ). Không chấm được thì hiện đúng lời giải thích của máy chủ.
  const [grade, setGrade] = useState<ProblemGradingView | null>(null);
  const stepName = (): "plan" | "calc" => (skill === 0 ? "plan" : "calc");
  const talk = (message: string, pose: LacPose = "hint") => { setTurn((n) => n + 1); setSay(message); setSayPose(pose); setTalkKind(""); setChildSaid(""); setHeard(null); };
  const clearBoard = () => { setPicture(null); setAskFound(false); setFound(new Set()); setStrokes([]); setPen(false); setChildSaid(""); setTalkKind(""); setHeard(null); };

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
  useEffect(() => () => leave.current("ended"), []);

  function go(next: Step) {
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
    clearBoard();
    go("choose");
  }
  /**
   * Lưu đề lên máy chủ (hoặc sửa đề, version tăng) rồi mở phiên. Chế độ máy chủ: MÁY CHỦ phân tích đề và trả `grading`;
   * trình duyệt không so khớp đề. Chưa chấm được thì ở lại màn "unsure" với lời của máy chủ. Demo: `found` là đề mẫu đã so khớp tại chỗ.
   */
  async function begin(found: Item | undefined, src: Source, from?: Parameters<typeof lesson.adopt>[0], typed?: string) {
    const question = found?.question ?? from?.text ?? typed ?? "";
    setBusy(true); setErr("");
    source.current = src;
    const editingLesson = lesson.ready();
    const e = from ? await lesson.adopt(from, src) : await lesson.submitProblem(question, src, undefined, found ? bankIdOf(found, src) : undefined);
    setBusy(false);
    if (e) return setErr(e);
    const g = live ? lesson.grading() : null;
    setGrade(g);
    if (g && !g.gradable) { setText(question); setFromPhoto(src === "photo"); return go("unsure"); }
    if (editingLesson) { flushObservation(); setLevel(0); setSkill(0); maxLevel.current = 0; setChecked(false); setWhy(""); setLines([]); setReveal({}); }
    // Đề tự nhập không có bản trong kho công khai: dựng phần hiển thị từ nhãn chung máy chủ trả (không có phép tính hay kết quả).
    const shown: Item = found ?? { id: `P${lesson.version()}`, topic: g && g.gradable ? g.topic : "", knowledge: g && g.gradable ? g.knowledge : "", question, level: g && g.gradable ? g.level : 0 };
    setItem(shown);
    ensureSession(shown);
    clearBoard();
    // Đề có lời văn thì đọc hiểu trước. Phép tính trơn ("36 : 6") hoặc đề không tách được câu hỏi thì vào thẳng.
    go(canFindAsk(question) ? "read" : "solve");
  }
  // ---- đọc hiểu đề: con tự chỉ ra câu hỏi và các số. Không chấm, không gửi lên máy chủ, bỏ qua lúc nào cũng được. ----
  function pickAsk(isAsk: boolean) {
    if (!isAsk) return talk("Câu này kể chuyện. Câu nào đang hỏi con?");
    setAskFound(true);
    talk("Đúng câu hỏi rồi! Giờ con chạm vào các số.", "success");
  }
  function pickNumber(n: number) {
    if (!item) return;
    const next = new Set(found).add(n);
    setFound(next);
    if (next.size >= countNumbers(item.question)) { go("solve"); talk("Chọn phép tính nhé.", "success"); }
  }
  // ---- trò chuyện: con gõ hoặc nói ----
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
    setAsking(true); setErr("");
    let r: LessonTalk;
    try { r = await lesson.ask(q, stepName(), text); } catch (e) { setAsking(false); return setErr(friendly(e)); }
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
    // Chế độ máy chủ: chỉ kiểm hình dạng đề ở máy (thiếu số, nhiều câu); còn chấm được hay không là việc của máy chủ.
    const found = live ? undefined : matchItem(text);
    if (!found) {
      if (!hasNumber(text) || hasBlank(text)) return go("missing");
      const many = splitQuestions(text);
      if (many.length > 1) { setParts(many); return go("multi"); }
      if (!live) return go("unsure");
    }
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
    if (!ex || !pick || !upId.current) return;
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
    setLevel(n);
    maxLevel.current = Math.max(maxLevel.current, n);
    store.updateSession(id, { supportLevel: maxLevel.current });
  }
  function nextStep(message: string, observed = "") {
    flushObservation();
    setLevel(0);
    setLines([]);
    setAnswer("");
    talk(message, "success");
    if (skill === 0) setSkill(1);
    else { setHow(observed); setQuiz(false); setStep("check"); }
  }
  /** Trình duyệt không biết đáp án: gửi câu trả lời lên máy chủ, nhận "đúng/chưa đúng" và phần giải thích được phép hiện. */
  async function attempt(q: Item, value: string) {
    if (checking) return;
    ensureSession(q);
    setChecking(true); setErr("");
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
      const observed = level === 4 ? "Con đã xem cách làm rồi mới đi tiếp." : level > 0 || maxLevel.current > 0 ? "Con tính đúng sau khi xem gợi ý." : "Con làm đúng ngay lần đầu.";
      return nextStep(level === 4 ? "Mình cùng đi tiếp nhé." : skill === 0 ? "Đúng phép tính rồi!" : "Con tính đúng rồi!", observed);
    }
    setAnswer("");
    talk("Chưa đúng. Thử lại nhé.");
    if (level === 0) void raiseLevel(q, 1);
  }
  // Không ghi askedAdult: Hỏi bài không có kênh gửi sang ba mẹ (chỉ lưu ở máy này), nên không hứa "ba mẹ sẽ thấy". Việc được giao thì có nút Báo ba mẹ, qua máy chủ.
  function askAdult() {
    setBack(step === "reading" ? "photo" : step);
    setErr("");
    setStep("adult");
  }
  function stop() {
    finish("ended", "child");
    go("stopped");
  }
  function editQuestion() {
    if (!item) return;
    setText(item.question); setFromPhoto(false); setEditing(true); go("confirm");
  }

  const parsedNote = grade && grade.gradable && grade.scope === "parsed" ? " Đề con tự nhập chỉ ghi là hoạt động hỗ trợ, không tính vào mẫu chuẩn." : "";
  const notice = (consent.learningProfile
    ? "Mình lưu bước con thử và gợi ý con xem. Con và ba mẹ xem lại được."
    : "Lần này mình không lưu bước con thử.") + parsedNote;
  const openPhoto = (cam: boolean) => { if (!photoOn) return go("input"); setCapture(cam); go("photo"); };
  const terminal = step === "done" || step === "stopped" || step === "adult";
  const learning = step === "read" || step === "solve" || step === "check";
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
  const pointerLast = useRef(false);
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

  const doneDots = step === "read" ? 0 : step === "check" ? (quiz ? 4 : 3) : skill + 1;
  const prompt = reveal.prompt ?? "";
  // Lời đang ở trên màn. Khi bật trò chuyện, Lạc đọc đúng những chữ này, không có lời nào chỉ nghe mà không thấy.
  const line = step === "read" ? say || (askFound ? "Con chạm vào các số nhé." : "Con đọc đề nhé. Câu nào đang hỏi con?")
    : step === "solve" ? say || (skill === 0 ? "Chọn phép tính nhé." : "Tính kết quả nhé.") : step === "check" && !quiz ? how || say || "Con tính đúng rồi!" : "";
  const aloud = [line, step === "solve" && level > 0 ? lines[lines.length - 1] ?? "" : ""].filter(Boolean).join(" ");
  const { speak, stop: hush } = voice;
  useEffect(() => { if (talking && aloud) speak(aloud, step !== "check"); else hush(); }, [talking, aloud, turn, step, speak, hush]);
  function toggleTalk(on: boolean) {
    if (on && !voice.canSpeak && !voice.canListen) return talk("Máy này chưa có giọng tiếng Việt. Con gõ chữ nhé.");
    setTalking(on);
  }
  const eqText = prompt.replace(/\s*bằng bao nhiêu\?\s*$/, " =");

  return (
    <div className={css.page}>
      <Head title={review ? "Bài ôn" : "Hỏi bài"} demo={!live} h1={title}
        onHelp={!terminal && !["choose", "prepare"].includes(step) ? askAdult : undefined}
        onStop={item && !terminal ? stop : undefined} />
      {live && <SyncNotice lesson={lesson} onRestart={restart} />}
      {err && <p className={css.errorBox} role="alert">{err}</p>}

      {step === "prepare" && (
        <div className={css.stack}>
          {busy && <Loading>Đang mở bài…</Loading>}
          {!busy && err && <button type="button" className={css.cta} data-cta="" onClick={() => review && void prepare(review)}><Icon name="refresh" />Thử lại</button>}
          {!busy && <Link className={css.quiet} href="/tien-bo">Của tớ</Link>}
        </div>
      )}

      {step === "choose" && (
        <div className={css.stack}>
          <div className={css.hero}><Lac pose="welcome" size={132} /></div>

          {onId && !review && <p className={css.errorBox} role="alert">Không thấy bài ôn này.</p>}
          <Board empty>
            {photoOn ? (
              <>
                <button type="button" className={css.srcMain} data-cta="" onClick={() => openPhoto(true)}><Icon name="camera" size={56} strokeWidth={1.7} />Chụp bài</button>
                <div className={css.srcPair}>
                  <button type="button" className={css.src} onClick={() => openPhoto(false)}><Icon name="image" size={36} />Chọn ảnh</button>
                  <button type="button" className={css.src} onClick={() => go("input")}><Icon name="edit" size={36} />Gõ đề</button>
                </div>
              </>
            ) : (
              <button type="button" className={css.write} data-cta="" onClick={() => go("input")}><Icon name="edit" size={56} strokeWidth={1.7} />Gõ đề</button>
            )}
          </Board>
          {!photoOn && consent.photo && <p className={css.heroNote} role="status">Đọc ảnh chưa sẵn sàng.</p>}
          <div className={css.centerRow}>
            <button type="button" className={css.quiet} onClick={() => go("sample")}><Icon name="math" />Đề mẫu</button>
            {(store.mode === "demo" || process.env.NEXT_PUBLIC_LAC_REVIEW === "1") && <Link className={css.quiet} href="/hoi-bai?on=1&ky=0"><Icon name="refresh" />Ôn Toán</Link>}
          </div>
        </div>
      )}

      {step === "input" && (
        <form className={css.stack} onSubmit={(e) => { e.preventDefault(); setFromPhoto(false); setEditing(false); setText(text.trim()); go("confirm"); }}>
          <Says>Gõ đề nhé.</Says>
          <Board>
            <label className={css.field}>
              <span className={css.label}>Bài toán của con</span>
              <textarea className={`${css.textArea} ${css.onBoard}`} rows={4} value={text} autoFocus onChange={(e) => setText(e.target.value)} maxLength={300} required />
            </label>
            <p className={css.counter} aria-hidden="true">{text.length}/300</p>
          </Board>
          <button type="submit" className={css.cta} data-cta="" disabled={!text.trim()}>Xem lại đề<Icon name="chevron" /></button>
          <div className={css.centerRow}><button type="button" className={css.quiet} onClick={() => go("choose")}>Đổi cách hỏi</button></div>
        </form>
      )}

      {step === "photo" && photoOn && (
        <PhotoStep live={live} capture={capture} busy={busy} onPick={(p) => { setPhoto(p); upId.current = null; upKey.current = newKey(); }}
          onUse={() => { if (live) void readPhoto(); else go("reading"); }} onType={() => go("input")} />
      )}

      {step === "reading" && <Reading onDone={() => go("sample")} onCancel={() => go("photo")} />}

      {step === "photoFail" && (
        <div className={css.stack}>
          <Says>Mình chưa đọc được ảnh. Con gõ đề nhé.</Says>
          <button type="button" className={css.cta} data-cta="" onClick={() => go("input")}><Icon name="edit" />Gõ đề</button>
          <div className={css.pairBtns}>
            <button type="button" className={css.alt} onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>
            <button type="button" className={css.alt} disabled={busy} onClick={() => { go("photo"); void readPhoto(); }}><Icon name="refresh" />Đọc lại</button>
          </div>
        </div>
      )}

      {step === "photoPick" && ex && (
        <div className={css.stack}>
          <Says>Có nhiều câu. Chọn một câu nhé.</Says>
          <ul className={css.picks}>
            {ex.questions.map((q) => (
              <li key={q.index}><button type="button" className={css.pick} onClick={() => choose(q)}>{q.text}</button></li>
            ))}
          </ul>
          <div className={css.centerRow}><button type="button" className={css.quiet} onClick={() => go("input")}><Icon name="edit" />Gõ đề</button></div>
        </div>
      )}

      {step === "photoCheck" && pick && (
        <form className={css.stack} onSubmit={(e) => { e.preventDefault(); void confirmPhoto(); }}>
          <Says after={parentInfo}>Con xem đề và số nhé.</Says>
          <label className={css.field}>
            <span className={css.label}>Đề bài</span>
            <textarea className={css.textArea} value={pickText} onChange={(e) => setPickText(e.target.value)} maxLength={300} required />
          </label>
          <div className={css.stack} role="group" aria-label="Các số trong đề">
            {pick.quantities.map((x) => (
              <label key={x.role} className={css.field}>
                <span className={css.label}>{x.unit ? `Số ${x.unit}` : `Số (${x.role})`}{x.value === null && <span className={css.tag}> · còn thiếu</span>}</span>
                <input className={`${css.numField} ${x.value === null && !nums[x.role] ? css.missing : ""}`} inputMode="numeric" autoComplete="off" value={nums[x.role] ?? ""} aria-invalid={x.value === null && !nums[x.role]}
                  onChange={(e) => setNums({ ...nums, [x.role]: e.target.value })} />
              </label>
            ))}
          </div>
          <div className={css.pairBtns}>
            <button type="button" className={css.alt} onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>
            <button type="submit" className={css.cta} data-cta="" disabled={busy}><Icon name="check" />{busy ? "Đang lưu…" : "Đúng"}</button>
          </div>
        </form>
      )}

      {step === "sample" && (
        <div className={css.stack}>
          <Says>Chọn một đề nhé.</Says>
          <ul className={css.picks}>
            {photos.map((q) => (
              <li key={q.id}>
                <button type="button" className={css.pick} onClick={() => { setText(q.question); setFromPhoto(true); setEditing(false); go("confirm"); }}>{q.question}</button>
              </li>
            ))}
            {!live && <li><button type="button" className={css.pick} onClick={() => go("blurry")}><Icon name="image" />Ảnh mờ</button></li>}
          </ul>
          <div className={css.centerRow}><button type="button" className={css.quiet} onClick={() => go("input")}><Icon name="edit" />Gõ đề</button></div>
        </div>
      )}

      {step === "blurry" && (
        <div className={css.stack}>
          <Says>Mình chưa đọc rõ số. Con chụp lại nhé.</Says>
          <div className={css.paper} aria-hidden="true"><img src="/illustrations/photo.svg" alt="" /></div>
          {photoOn && <button type="button" className={css.cta} data-cta="" onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
          <button type="button" className={photoOn ? css.alt : css.cta} onClick={() => go("input")}><Icon name="edit" />Gõ đề</button>
        </div>
      )}

      {step === "confirm" && (
        <form className={css.stack} onSubmit={(e) => { e.preventDefault(); confirm(); }}>
          <Says after={parentInfo}>{fromPhoto ? "Mình đọc đề thế này. Đúng chưa?" : "Đúng đề chưa?"}</Says>
          <Board>{editing ? (
            <label className={css.field}>
              <span className="sr-only">Đề bài</span>
              <textarea className={`${css.textArea} ${css.onBoard}`} rows={3} value={text} autoFocus onChange={(e) => setText(e.target.value)} maxLength={300} required />
            </label>
          ) : (
            <p className={`question ${css.bigQ}`}>{text}</p>
          )}</Board>
          <div className={editing ? undefined : css.pairBtns}>
            {!editing && <button type="button" className={css.alt} onClick={() => setEditing(true)}><Icon name="edit" />Sửa</button>}
            <button type="submit" className={`${css.cta} ${editing ? css.full : ""}`} data-cta="" disabled={!text.trim() || busy}><Icon name="check" />{busy ? "Đang lưu…" : "Đúng"}</button>
          </div>
          <div className={css.centerRow}>
            {lesson.ready() && <button type="button" className={css.quiet} onClick={() => { setText(item?.question ?? text); setEditing(false); go("solve"); }}>Giữ đề cũ</button>}
            {fromPhoto && photoOn && <button type="button" className={css.quiet} onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
          </div>
        </form>
      )}

      {step === "unsure" && grade && !grade.gradable && (
        <div className={css.stack}>
          <Says>{grade.message}</Says>
          <p className={`question ${css.bigQ}`}>{text}</p>
          <button type="button" className={css.cta} data-cta="" onClick={() => go("sample")}><Icon name="math" />Xem đề mẫu</button>
          <div className={css.pairBtns}>
            <button type="button" className={css.alt} onClick={askAdult}><Icon name="help" />Gọi người lớn</button>
            <button type="button" className={css.alt} onClick={() => { setEditing(true); go("confirm"); }}><Icon name="edit" />Sửa đề</button>
          </div>
        </div>
      )}

      {step === "unsure" && !(grade && !grade.gradable) && (
        <div className={css.stack}>
          <Says>Mình chưa chắc đề này. Con sửa nhé.</Says>
          <p className={`question ${css.bigQ}`}>{text}</p>
          <button type="button" className={css.cta} data-cta="" onClick={() => { setEditing(true); go("confirm"); }}><Icon name="edit" />Sửa đề</button>
          <button type="button" className={css.alt} onClick={() => go("sample")}><Icon name="math" />Đề mẫu</button>
        </div>
      )}

      {step === "missing" && (
        <div className={css.stack}>
          <Says>Đề chưa có số. Con thêm số nhé.</Says>
          <p className={`question ${css.bigQ}`}>{text}</p>
          <button type="button" className={css.cta} data-cta="" onClick={() => { setEditing(true); go("confirm"); }}><Icon name="edit" />Thêm số</button>
          {photoOn && <button type="button" className={css.alt} onClick={() => openPhoto(true)}><Icon name="camera" />Chụp lại</button>}
        </div>
      )}

      {step === "multi" && (
        <div className={css.stack}>
          <Says>Có nhiều câu. Chọn một câu nhé.</Says>
          <ul className={css.picks}>
            {parts.map((p) => (
              <li key={p}><button type="button" className={css.pick} onClick={() => { setText(p); setEditing(false); go("confirm"); }}>{p}</button></li>
            ))}
          </ul>
          <div className={css.centerRow}><button type="button" className={css.quiet} onClick={() => { setEditing(true); go("confirm"); }}><Icon name="edit" />Sửa đề</button></div>
        </div>
      )}

      {learning && (
        <div className={css.dotsRow}><StepDots total={4} completed={doneDots} size="lg" label={`Bước ${Math.min(doneDots + 1, 4)} trên 4: ${["hiểu đề", "chọn phép tính", "tính", "xem lại"][Math.min(doneDots, 3)]}`} /></div>
      )}

      {item && learning && !(step === "check" && quiz) && (
        <div className={css.lesson}>
          <Board tray={(step === "read" || (step === "solve" && (skill === 0 || level >= 4))) && !pen && <button type="button" className={b.trayBtn} onClick={() => setPen(true)}><Icon name="pencil" size={20} />Nháp</button>}>
            <div className={`${css.qRow} ${step === "solve" && skill === 1 ? css.qCalc : ""}`}>
              {step === "read" && !askFound ? <PickAsk text={item.question} onPick={pickAsk} />
                : step === "read" ? <PickNumbers text={item.question} found={found} onPick={pickNumber} />
                : <QuestionCard text={item.question} numbers={found} ask={askFound} compact={item.question.length > 110 && (level > 0 || skill > 0 || step === "check")} />}
              {step !== "read" && <button type="button" className={`${css.iconBtn} ${css.sideEdit}`} aria-label="Sửa đề" onClick={editQuestion}><Icon name="edit" /></button>}
            </div>
            {picture ? <PictureView p={picture} /> : step === "solve" && <Facts facts={facts} compact={skill === 1 || level > 0} />}
            {step === "solve" && skill === 1 && level < 4 && (
              <div className={b.eqRow}>
                <NumInput value={answer} onChange={setAnswer} label={prompt || "Con tính kết quả nhé."} eqText={prompt ? eqText : ""} pad={pad} form="tinh" />
                {!pen && <button type="button" className={b.penBtn} onClick={() => setPen(true)}>Nháp</button>}
              </div>
            )}
            {step === "check" && <div className={css.win} aria-label="Kết quả">{reveal.equation && <p className={css.winEq} data-testid="eq">{reveal.equation}</p>}<img src="/illustrations/star.svg" alt="" aria-hidden="true" /></div>}
            {pen && <Scratch strokes={strokes} onChange={setStrokes} onDone={() => setPen(false)} />}
          </Board>

          <div className={`${css.stack} ${pen ? css.penHide : ""}`}>
            <ChildSaid text={childSaid} />
            <Says pose={step === "check" ? "success" : sayPose} size={step === "check" ? 88 : 60} after={step === "solve" && level === 0 && !say ? parentInfo : undefined}>{line}</Says>
            {talkKind === "safety" && <Link className={css.cta} data-cta="" href="/gioi-thieu/nguoi-lon"><Icon name="family" />Tìm người lớn</Link>}
            {step === "solve" && <Hint level={level} lines={lines} />}
            {heard && <HeardCheck value={heard.show} onYes={() => { const v = heard.value; setHeard(null); void attempt(item, v); }} onNo={() => { setHeard(null); voice.listen(); }} />}

            {step === "read" && (
              <div className={css.pairBtns}>
                <button type="button" className={css.alt} disabled={asking} onClick={() => void askLac(item, "con chưa hiểu đề")}>Con chưa hiểu</button>
                <button type="button" className={css.alt} onClick={() => go("solve")}>Con hiểu rồi</button>
              </div>
            )}

            {step === "solve" && (level >= 4 ? (
              <button type="button" className={css.cta} data-cta="" onClick={() => nextStep("Mình cùng đi tiếp nhé.", "Con đã xem cách làm rồi mới đi tiếp.")}>Đi tiếp<Icon name="chevron" /></button>
            ) : (
              <>
                {skill === 0 ? (
                  <div className={css.ops} role="group" aria-label="Chọn phép tính">
                    {ops.map(([op, name]) => (
                      <button key={op} type="button" className={css.op} disabled={checking} onClick={() => void attempt(item, op)}><b aria-hidden="true">{op}</b>{name}</button>
                    ))}
                  </div>
                ) : (
                  <form id="tinh" className={css.stack} onSubmit={(e) => {
                    e.preventDefault();
                    const value = answer.trim();
                    if (!/^\d+$/.test(value)) return talk("Con nhập một số nhé.");
                    void attempt(item, String(Number(value)));
                  }}>
                    {pad ? <Keypad value={answer} onChange={setAnswer} disabled={checking} go={{ disabled: !answer.trim() || checking, label: "Thử kết quả" }} />
                      : <button type="submit" className={css.cta} data-cta="" disabled={!answer.trim() || checking}><Icon name="check" />Thử kết quả</button>}
                  </form>
                )}
                <div className={css.helpRow}>
                  <button type="button" className={css.alt} disabled={asking} onClick={() => void askLac(item, "con chưa hiểu đề")}>Con chưa hiểu</button>
                  <button type="button" className={`${css.alt} ${css.hintBtn}`} onClick={() => void raiseLevel(item, level + 1)}><Icon name="bulb" />{level ? "Gợi ý thêm" : "Gợi ý"}</button>
                  {level > 0 && <button type="button" className={css.alt} onClick={() => void raiseLevel(item, 4)}>Xem cách làm</button>}
                </div>
              </>
            ))}
            {step !== "check" && <Composer onSend={send} busy={asking || checking} voice={voice} talking={talking} onTalk={toggleTalk} />}

            {step === "check" && (
              <>
                <button type="button" className={css.cta} data-cta="" onClick={() => { finish("completed"); go("done"); }}><Icon name="check" />Xong rồi</button>
                <button type="button" className={css.alt} onClick={() => { setAnswer(""); setChecked(false); setWhy(""); setSay(""); setQuiz(true); }}>Thử một câu nhỏ</button>
              </>
            )}
          </div>
        </div>
      )}

      {item && step === "check" && quiz && (
        <form className={css.stack} onSubmit={(e) => {
          e.preventDefault();
          void (async () => {
            try {
              const r = await lesson.quiz(item, answer.trim());
              setChecked(true);
              setWhy(r.why);
              talk(r.correct ? "Đúng rồi!" : "Mình cùng xem nhé.", r.correct ? "success" : "hint");
            } catch (e2) { setErr(friendly(e2)); }
          })();
        }}>
          <Says pose={sayPose}>{say || "Thử một câu nhỏ nhé."}</Says>
          <p className={`question ${css.bigQ}`}>{reveal.quiz ?? "Câu nhỏ"}</p>
          <NumInput value={answer} onChange={setAnswer} label={reveal.quiz ?? "Câu nhỏ"} eqText="" pad={pad} readOnly={checked} />
          {pad && !checked && <Keypad value={answer} onChange={setAnswer} />}
          {checked && why && <details className={css.why}><summary><Icon name="bulb" size={20} />Vì sao?</summary><p>{why}</p></details>}
          {!checked && <button type="submit" className={css.cta} data-cta="" disabled={!answer.trim()}>Trả lời</button>}
          <button type="button" className={checked ? css.cta : css.quiet} {...(checked ? { "data-cta": "" } : {})} onClick={() => { finish("completed"); go("done"); }}>
            {checked ? "Kết thúc" : "Bỏ qua"}
          </button>
        </form>
      )}

      {step === "done" && (
        <div className={css.stack}>
          <Says pose="success" size={96}>Xong bài rồi, nghỉ nhé!</Says>
          <div className={css.win}><img src="/illustrations/star.svg" alt="" aria-hidden="true" /></div>
          <button type="button" className={css.cta} data-cta="" onClick={restart}><Icon name="plus" />Hỏi bài khác</button>
          <div className={css.pairBtns}>
            <Link className={css.alt} href="/viec-hom-nay"><Icon name="tasks" />Xem việc</Link>
            <Link className={css.alt} href="/"><Icon name="home" />Về Nhà</Link>
          </div>
        </div>
      )}

      {step === "stopped" && (
        <div className={css.stack}>
          <Says pose="welcome" size={96}>Được, mình nghỉ ở đây.</Says>
          <Link className={css.cta} data-cta="" href="/"><Icon name="home" />Về Nhà</Link>
          <div className={css.pairBtns}>
            <button type="button" className={css.alt} onClick={restart}>Hỏi bài khác</button>
            <Link className={css.alt} href="/viec-hom-nay">Xem việc</Link>
          </div>
        </div>
      )}

      {step === "adult" && (
        <div className={css.stack}>
          <Says size={96} after={<InfoButton title="Gọi người lớn"><p className={css.sheetP}>Lạc không tự nhắn cho ai. Con nói với người lớn ở gần nhé.</p></InfoButton>}>Con gọi người lớn ở gần nhé.</Says>
          <div className={css.win}><img src="/illustrations/raised-hand.svg" alt="" aria-hidden="true" /></div>
          <button type="button" className={css.cta} data-cta="" onClick={() => setStep(back)}><Icon name="play" />Làm tiếp</button>
          <button type="button" className={css.alt} onClick={stop}><Icon name="pause" />Dừng</button>
        </div>
      )}
    </div>
  );
}

/** Ô số lớn: phép tính (nếu có) + chỗ điền. Có bàn phím số thì không bật bàn phím của máy (inputMode none). */
function NumInput({ value, onChange, label, eqText, pad, readOnly, form }: { value: string; onChange: (v: string) => void; label: string; eqText: string; pad: boolean; readOnly?: boolean; form?: string }) {
  return (
    <div className={css.eqBar}>
      {eqText && <span className={css.eqText} aria-hidden="true">{eqText}</span>}
      <input data-testid="num-input" form={form} className={css.numShow} inputMode={pad ? "none" : "numeric"} autoComplete="off" aria-label={label} value={value} readOnly={readOnly}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))} />
    </div>
  );
}

/** Báo gọn khi một bước chưa lưu được lên máy chủ. Bước của con không mất, bấm Lưu lại là gửi tiếp đúng thứ tự. */
function SyncNotice({ lesson, onRestart }: { lesson: ReturnType<typeof useLesson>; onRestart: () => void }) {
  const { q, profileOff } = lesson;
  const fatal = q.fatal;
  return (
    <div aria-live="polite" className={css.stack}>
      {q.failed && (
        <div className={css.notice} role="alert">
          <Icon name="cloudOff" />
          <span className={css.grow}>Chưa lưu được bước vừa rồi.</span>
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

/** Chọn ảnh, kiểm ở máy (loại, cỡ), thu nhỏ nếu nặng. Chế độ api thì ảnh được gửi lên máy chủ khi con bấm “Dùng ảnh này”. */
function PhotoStep({ live, capture, busy, onPick, onUse, onType }: { live: boolean; capture: boolean; busy: boolean; onPick: (p: { blob: Blob; url: string } | null) => void; onUse: () => void; onType: () => void }) {
  const [url, setUrl] = useState("");
  const [problem, setProblem] = useState("");
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  async function choose(file: File | undefined) {
    setUrl(""); onPick(null);
    if (!file) return setProblem("");
    let blob: Blob = file;
    // Ảnh điện thoại thường nặng hơn giới hạn: thu nhỏ về jpeg trước khi kiểm cỡ.
    if (live && file.type.startsWith("image/") && file.size > 3.5 * 1024 * 1024) blob = (await shrink(file)) ?? file;
    const bad = imageProblem(blob.type, blob.size);
    if (bad) return setProblem(bad);
    setProblem("");
    const u = URL.createObjectURL(blob);
    setUrl(u);
    onPick({ blob, url: u });
  }
  return (
    <div className={css.stack}>
      <Says>Chỉ chụp bài toán, đừng chụp mặt hay tên.</Says>
      {url ? <img className={css.preview} src={url} alt="Ảnh con vừa chọn" /> : <div className={css.paper} aria-hidden="true"><img src="/illustrations/photo.svg" alt="" /></div>}
      {problem && <p className={css.errorBox} role="alert">{problem}</p>}
      {url && (
        <button type="button" className={css.cta} data-cta="" disabled={busy} onClick={onUse}><Icon name="check" />{busy ? "Đang gửi…" : "Dùng ảnh này"}</button>
      )}
      <label className={`${url ? css.alt : css.cta} ${css.fileBtn}`} {...(url ? {} : { "data-cta": "" })}>
        <Icon name={capture ? "camera" : "image"} />{url ? (capture ? "Chụp lại" : "Chọn lại") : capture ? "Chụp bài" : "Chọn ảnh"}
        <input type="file" accept="image/png,image/jpeg,image/webp" capture={capture ? "environment" : undefined} onChange={(e) => void choose(e.target.files?.[0])} />
      </label>
      <div className={css.centerRow}>
        <button type="button" className={css.quiet} onClick={onType}><Icon name="edit" />Gõ đề</button>
        <InfoButton title="Ảnh của con">
          <p className={css.sheetP}>{live ? "Ảnh gửi lên máy chủ của Lạc để đọc đề, tự xóa sau tối đa 24 giờ. Ba mẹ tắt được quyền dùng ảnh bất cứ lúc nào." : "Ảnh chỉ nằm trên máy này, không gửi đi."}</p>
        </InfoButton>
      </div>
    </div>
  );
}

/** Đề đã xác nhận. Đề dài thì thu gọn sau khi đọc, luôn có “Xem đề”. */
function QuestionCard({ text, compact, numbers, ask }: { text: string; compact: boolean; numbers: ReadonlySet<number>; ask: boolean }) {
  const body = <MarkedText text={text} numbers={numbers} ask={ask} />;
  return compact ? <details className={css.fold}><summary>Xem đề</summary>{body}</details> : body;
}

async function shrink(file: File): Promise<Blob | null> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
  } catch { return null; }
}

function Reading({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    const t = setTimeout(() => done.current(), 1500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className={css.stack}>
      <Says>Lạc đang đọc đề…</Says>
      <button type="button" className={css.alt} onClick={onCancel}>Hủy</button>
    </div>
  );
}
