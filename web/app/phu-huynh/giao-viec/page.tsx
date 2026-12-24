"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type RefObject } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Skeleton } from "@/components/ui";
import { StepDots } from "@/components/visual/StepDots";
import { SUBJECTS } from "@/lib/growth-catalog";
import { illustrationSrc, taskIllustration } from "@/components/visual/logic-b";
import { dueDateProblem, lastAssignableDay, newKey, shiftDay } from "@/lib/api";
import { overviewHref } from "@/lib/overview";
import { today, useStore } from "@/lib/store";
import { CATEGORY_INFO, SUGGEST_LIMITS, TASK_CATEGORIES, categoryOf, type TaskCategory, type TaskSuggestion } from "@/lib/task-catalog";
import type { Task } from "@/lib/tasks";
import { saveWay } from "@/lib/onboarding";
import { useDeviceWay } from "../_components/DeviceWay";
import { CategoryTiles } from "./CategoryTiles";
import { StepsEditor } from "./StepsEditor";
import { STARTER, bagDraft, draftNeedsAdult, draftProblems, isUntouchedBag, manualDraft, newStep, stepsOut, suggestedDraft, type Draft } from "./draft";
import s from "../giaoviec.module.css";
import c from "./giao.module.css";
import a from "../phA.module.css";

const artOf = (category: TaskCategory) => illustrationSrc(taskIllustration({ kind: CATEGORY_INFO[category].kind, category }));
const shortDay = (day: string, tomorrow: string) => (day === today() ? "Hôm nay" : day === tomorrow ? "Ngày mai" : day.split("-").reverse().slice(0, 2).join("/"));
const SOURCE_LABEL: Partial<Record<Draft["source"], string>> = { ai: "AI soạn, ba mẹ xem lại nhé", template: "Từ mẫu có sẵn", bag: "Từ mẫu có sẵn" };

type Ask = { text: string; variant: number; category?: TaskCategory };
type Failure = { message: string; ask: Ask };

/** Câu báo lỗi theo loại: mất mạng, máy chủ bận (429) hay lỗi khác. Luôn còn đường tự viết. */
function failureText(error: string): string {
  if (typeof navigator !== "undefined" && !navigator.onLine) return "Không có mạng. Ba mẹ vẫn tự viết được.";
  if (/hơi nhiều|2 đến/.test(error)) return error; // câu của store đã nói đúng việc cần làm (429, chữ quá ngắn)
  if (/kết nối|mạng/i.test(error)) return "Chưa kết nối được. Ba mẹ thử lại hoặc tự viết.";
  return "Lạc chưa gợi ý được. Ba mẹ thử lại hoặc tự viết.";
}

/** Mỗi hồ sơ trẻ một form riêng (key theo trẻ): đổi trẻ là đặt lại nội dung, xóa lỗi/thông báo "đã giao" cũ, và phản hồi muộn của trẻ trước bị bỏ. */
export default function AssignTask() {
  return <Suspense fallback={<Skeleton label="Đang mở…" rows={3} />}><Assign /></Suspense>;
}

/** `?viec=<câu>` (Tiến bộ dẫn sang): điền sẵn và xin gợi ý đúng một lần, không bao giờ tự giao. Nhớ ở ngoài form để đổi hồ sơ không xin lại. */
function Assign() {
  const { activeChildId } = useStore();
  const phrase = (useSearchParams().get("viec") ?? "").trim().slice(0, SUGGEST_LIMITS.textMax);
  const used = useRef("");
  return <AssignForm key={activeChildId ?? "none"} phrase={phrase} used={used} />;
}

function AssignForm({ phrase: linked, used }: { phrase: string; used: RefObject<string> }) {
  const { createTask, suggestTask, child, ready, busy, tasks, activeChildId } = useStore();
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  // Cùng một lần giao: bấm lại sau lỗi mạng dùng cùng khóa nên máy chủ không tạo việc thứ hai.
  // Đổi nội dung sau khi lỗi thì là một lần giao khác: dùng khóa mới (tránh máy chủ coi là trùng khóa nhưng khác nội dung).
  const key = useRef(newKey());
  const lastSig = useRef("");
  const sending = useRef(false);
  // Chỉ phản hồi của lần xin gợi ý mới nhất được dùng; mọi lựa chọn khác của ba mẹ cũng làm phản hồi đang chờ thành cũ.
  const asked = useRef(0);
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [edited, setEdited] = useState(false);
  const [openUid, setOpenUid] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [replace, setReplace] = useState<(() => void) | null>(null);
  const [dueDate, setDueDate] = useState(today);
  const [subject, setSubject] = useState("");
  const [pickDate, setPickDate] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [done, setDone] = useState<{ id: string; title: string; draft: boolean; day: string; name: string; category: TaskCategory } | null>(null);
  const titleInput = useRef<HTMLInputElement>(null);
  const askInput = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  // Thẻ mới mở ra (khác với đang gõ trong thẻ): đưa tiêu điểm vào thẻ để bàn phím và trình đọc màn hình không bị lạc.
  const [opened, setOpened] = useState(0);
  useEffect(() => {
    if (!opened) return;
    const el = cardRef.current;
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "start" });
  }, [opened]);

  // Nút "Giao việc" dính ngay trên thanh điều hướng dưới (cao bao nhiêu tùy cỡ chữ nên đo thật).
  const [navHeight, setNavHeight] = useState(0);
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".parent-nav");
    if (!nav) return;
    const measure = () => setNavHeight(nav.offsetWidth > window.innerWidth * 0.8 ? nav.offsetHeight : 0);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(nav);
    window.addEventListener("resize", measure);
    return () => { watch.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  const name = child.nickname;
  const tomorrow = shiftDay(new Date(), 1);
  const preset: "today" | "tomorrow" | "other" = pickDate ? "other" : dueDate === today() ? "today" : dueDate === tomorrow ? "tomorrow" : "other";

  // Việc gần đây của ĐÚNG trẻ đang xem (store đã xóa việc của trẻ trước khi đổi). Bỏ trùng tên, tối đa 2.
  const recent = (() => {
    const seen = new Set<string>();
    return [...tasks].filter((t) => t.status !== "cancelled").sort((x, y) => y.dueDate.localeCompare(x.dueDate))
      .filter((t) => (seen.has(t.title) ? false : (seen.add(t.title), true))).slice(0, 2);
  })();

  function show(next: Draft | null) {
    asked.current++;
    setLoading(false);
    setFailure(null);
    setReplace(null);
    setErrors([]);
    setDraft(next);
    setEdited(false);
    setOpenUid(null);
    setSubject("");
    if (next) setOpened((n) => n + 1);
  }
  /** Phần ba mẹ đã sửa không bị thay mất mà chưa hỏi. */
  function guard(go: () => void) {
    if (draft && edited) setReplace(() => go); else go();
  }
  function change(patch: Partial<Draft>) {
    setDraft((d) => (d ? { ...d, ...patch } : d));
    setEdited(true);
    setErrors([]);
    setReplace(null);
  }

  async function suggest(ask: Ask) {
    if (!activeChildId) return;
    const seq = ++asked.current;
    setLoading(true);
    setFailure(null);
    setReplace(null);
    setErrors([]);
    let r: { ok: true; suggestion: TaskSuggestion } | { ok: false; error: string };
    try { r = await suggestTask(ask.text, ask.variant); }
    catch { r = { ok: false, error: "" }; }
    if (!alive.current || seq !== asked.current) return; // phản hồi cũ: ba mẹ đã chọn việc khác
    setLoading(false);
    if (!r.ok) return setFailure({ message: failureText(r.error), ask });
    show(suggestedDraft(r.suggestion, ask.text, ask.variant, ask.category));
  }

  useEffect(() => {
    if (!ready || !activeChildId || !linked || used.current === linked) return;
    used.current = linked;
    setText(linked);
    setDone(null);
    guard(() => void suggest({ text: linked, variant: 0 }));
    // guard/suggest đổi theo mỗi lần vẽ; chỉ chạy khi có câu mới từ đường dẫn.
  }, [ready, activeChildId, linked]);

  function submitAsk() {
    const phrase = text.trim();
    if (!phrase) { askInput.current?.focus(); return; }
    guard(() => void suggest({ text: phrase, variant: 0 }));
  }
  /** Chạm một loại việc: có chữ thì xin gợi ý cho đúng chữ đó, chưa gõ gì thì lấy ví dụ của loại đó. */
  function pick(category: TaskCategory) {
    const phrase = text.trim();
    if (phrase) return void suggest({ text: phrase, variant: 0, category });
    if (category === "cap") return show(bagDraft());
    const starter = STARTER[category];
    if (!starter) return show(manualDraft(category));
    void suggest({ text: starter, variant: 0, category });
  }
  /** Sao chép tiêu đề, loại và bước; đặt lại ngày; không mang lịch sử, lời nhắn hay trạng thái cũ. */
  function reuse(t: Task) {
    show({ category: categoryOf(t), title: t.title, steps: t.steps.map((x) => newStep(x.label, x.hint)), source: "reuse", needsAdult: false, variant: 0 });
    setDueDate(today());
    setPickDate(false);
  }
  function writeByHand(f: Failure) {
    show(manualDraft(f.ask.category ?? "khac", text.trim() || f.ask.text));
  }
  function close() {
    show(null);
    setTimeout(() => askInput.current?.focus(), 0);
  }

  async function save(asDraft: boolean) {
    if (!draft || sending.current) return; // chặn bấm lặp khi đang gửi
    const found = draftProblems(draft);
    const dayBad = dueDateProblem(dueDate);
    if (dayBad) found.push(dayBad);
    setErrors(found);
    if (found.length) {
      const blank = draft.steps.find((x) => !x.label.trim());
      if (blank) setOpenUid(blank.uid);
      if (!draft.title.trim()) titleInput.current?.focus();
      return;
    }
    const input = {
      title: draft.title.trim(), kind: CATEGORY_INFO[draft.category].kind, category: draft.category, dueDate, draft: asDraft,
      steps: isUntouchedBag(draft) ? undefined : stepsOut(draft),
      ...(draft.category === "hoc" && subject ? { subject } : {}),
    };
    const sig = JSON.stringify([activeChildId, input]);
    if (sig !== lastSig.current) { key.current = newKey(); lastSig.current = sig; }
    sending.current = true;
    asked.current++; // gợi ý đang chờ không được thay thẻ đang gửi
    setLoading(false);
    try {
      const r = await createTask(input, key.current);
      if (!alive.current) return; // đã đổi sang trẻ khác: bỏ phản hồi muộn, không hiện kết quả của trẻ trước
      if (!r.ok) return setErrors([r.error]); // lỗi: giữ nguyên nội dung đã nhập để thử lại
      key.current = newKey(); lastSig.current = "";
      setDone({ id: r.id, title: input.title, draft: asDraft, day: dueDate, name, category: draft.category });
    } finally { sending.current = false; }
  }

  if (!ready) return <Skeleton label="Đang mở…" rows={3} />;

  if (done) return <Done done={done} onAgain={() => { setDone(null); setText(""); setDueDate(today()); setPickDate(false); show(null); }} />;

  const sourceLabel = draft && SOURCE_LABEL[draft.source];
  const shownSteps = draft ? draft.steps.filter((x) => x.label.trim()).length : 0;
  return (
    <div className={s.page}>
      <header className={s.head}>
        <Link href="/phu-huynh" className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
        <h1>Giao việc</h1>
        <span className={s.recv} role="img" aria-label={`Giao cho ${name}`}><Lac pose="avatar" size={28} /></span>
      </header>

      <form className={c.ask} noValidate onSubmit={(e) => { e.preventDefault(); submitAsk(); }}>
        <label className={c.askLabel} htmlFor="muon-gi">Ba mẹ muốn con làm gì?</label>
        <input id="muon-gi" ref={askInput} className={`input ${c.askIn}`} value={text} maxLength={SUGGEST_LIMITS.textMax} enterKeyHint="go"
          placeholder="Dọn phòng, ôn bảng nhân 6…" onChange={(e) => setText(e.target.value)} />
        <button type="submit" className={`btn ${draft ? "" : "primary"} ${c.askBtn}`} disabled={loading}>
          <Icon name="bulb" size={22} />{loading ? "Lạc đang soạn…" : "Lạc gợi ý"}
        </button>
      </form>
      <p className="sr-only" role="status">{loading ? "Lạc đang soạn gợi ý" : ""}</p>

      {failure && (
        <div className={`note ${c.failed}`} role="alert">
          <p>{failure.message}</p>
          <div className={c.failedBtns}>
            <button type="button" className="btn" onClick={() => void suggest(failure.ask)}>Thử lại</button>
            <button type="button" className="btn" onClick={() => guard(() => writeByHand(failure))}>Tự viết</button>
          </div>
        </div>
      )}

      {replace && (
        <div className="note stack" role="group" aria-label="Thay nội dung đã sửa" onKeyDown={(e) => { if (e.key === "Escape") setReplace(null); }}>
          <p>Thay bằng nội dung mới? Phần ba mẹ đã sửa sẽ mất.</p>
          <div className="row">
            <button type="button" className="btn" onClick={() => { const go = replace; setReplace(null); go(); }}>Thay</button>
            <button type="button" className="btn" autoFocus onClick={() => setReplace(null)}>Không, giữ nguyên</button>
          </div>
        </div>
      )}

      {!draft && (
        <>
          <CategoryTiles onPick={pick} />
          {recent.length > 0 && (
            <div className={s.recent}>
              <span className={s.recentIcon} role="img" aria-label="Gần đây"><Icon name="history" size={24} /></span>
              <div className={s.recentRow} style={{ flexWrap: "wrap" }}>
                {recent.map((t) => (
                  <button key={t.id} type="button" className={s.rchip} onClick={() => reuse(t)}>
                    <img src={illustrationSrc(taskIllustration(t))} alt="" aria-hidden="true" />
                    <span data-user-text="">{t.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {draft && (
        <form className={s.page} noValidate onSubmit={(e) => { e.preventDefault(); void save(false); }}>
          <section ref={cardRef} tabIndex={-1} className={c.card} aria-label="Việc sắp giao">
            <div className={c.cardTop}>
              <img className={c.cardArt} src={artOf(draft.category)} alt="" aria-hidden="true" />
              <div className={c.cardMeta}>
                {sourceLabel && <span className={c.source}>{sourceLabel}</span>}
                <select className={`input ${c.select}`} aria-label="Loại việc" value={draft.category} onChange={(e) => change({ category: e.target.value as TaskCategory })}>
                  {TASK_CATEGORIES.map((id) => <option key={id} value={id}>{CATEGORY_INFO[id].label}</option>)}
                </select>
              </div>
              <button type="button" className="icon-btn" aria-label="Chọn việc khác" onClick={() => guard(close)}><Icon name="close" size={22} /></button>
            </div>

            {draft.category === "hoc" && (
              <select className={`input ${c.select}`} aria-label="Môn học" value={subject} onChange={(e) => { setSubject(e.target.value); setEdited(true); }}>
                <option value="">Môn học (không bắt buộc)</option>
                {SUBJECTS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
              </select>
            )}

            {/* Nhận diện bằng từ khóa vẫn có thể sót: không có cảnh báo không có nghĩa là an toàn. */}
            {draftNeedsAdult(draft) ? <p className={c.adult}><Icon name="hand" size={22} />Việc này cần ba mẹ ở cạnh</p>
              : draft.category !== "cap" && <p className={c.adultAsk}>Ba mẹ xem con có cần người lớn ở cạnh không nhé.</p>}

            <label className={c.field}>
              Tên việc
              <input ref={titleInput} className={`input ${c.titleIn}`} value={draft.title} maxLength={SUGGEST_LIMITS.titleMax} onChange={(e) => change({ title: e.target.value })}
                onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} />
            </label>

            <p className={s.dayQ} id="khi-nao">Khi nào <span data-user-text="">{name}</span> thực hiện?</p>
            <div className={s.days} role="group" aria-labelledby="khi-nao">
              <button type="button" className={s.dayBtn} aria-pressed={preset === "today"} onClick={() => { setPickDate(false); setDueDate(today()); }}>Hôm nay</button>
              <button type="button" className={s.dayBtn} aria-pressed={preset === "tomorrow"} onClick={() => { setPickDate(false); setDueDate(tomorrow); }}>Ngày mai</button>
              <button type="button" className={s.dayBtn} aria-pressed={preset === "other"} onClick={() => setPickDate(true)}>Ngày khác</button>
            </div>
            {preset === "other" && (
              <label className={c.field}>
                <span className="sr-only">Ngày dự kiến</span>
                <input className={`input ${s.dateIn}`} type="date" min={today()} max={lastAssignableDay()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </label>
            )}

            <StepsEditor steps={draft.steps} openUid={openUid} setOpenUid={setOpenUid} onChange={(steps) => change({ steps })} />

            {draft.phrase && (
              <div className={c.cardTools}>
                <button type="button" className="btn ghost" disabled={loading}
                  onClick={() => guard(() => void suggest({ text: draft.phrase!, variant: draft.variant + 1 }))}>
                  <Icon name="refresh" size={20} />Đổi gợi ý
                </button>
              </div>
            )}
          </section>

          <section className={s.previewWrap} aria-label="Xem trước">
            <button type="button" className={s.stepsHead} aria-expanded={previewOpen} aria-controls="xem-truoc" onClick={() => setPreviewOpen(!previewOpen)}>
              <Icon name="eye" size={22} />
              <span className="grow">Xem trước</span>
              <span className={`${s.caret} ${previewOpen ? s.caretOpen : ""}`} aria-hidden="true"><Icon name="chevron" size={20} /></span>
            </button>
            {previewOpen && (
              <div id="xem-truoc" className={s.preview}>
                <img className={s.prevArt} src={artOf(draft.category)} alt="" aria-hidden="true" />
                <div className={s.prevMain}>
                  <div className={s.prevWho}>
                    <span className={s.prevAvatar}><Lac pose="avatar" size={28} /></span>
                    <span><Icon name="calendar" size={18} />{shortDay(dueDate, tomorrow)}</span>
                  </div>
                  {shownSteps > 0 && <StepDots total={Math.min(shownSteps, SUGGEST_LIMITS.stepMax)} completed={0} size="md" label={`${shownSteps} bước`} />}
                </div>
              </div>
            )}
          </section>

          <div className={c.sticky} style={{ bottom: navHeight }}>
            {errors.length > 0 && <div className={`error ${s.errBox}`} role="alert">{errors.map((e) => <p key={e}>{e}</p>)}</div>}
            <button type="submit" className={`btn primary ${s.cta}`} disabled={busy}>{busy ? "Đang gửi" : "Giao việc"}</button>
          </div>
          <button type="button" className={`btn ghost ${s.ghost}`} disabled={busy} onClick={() => void save(true)}>Lưu nháp</button>
        </form>
      )}
    </div>
  );
}

type DoneInfo = { id: string; title: string; draft: boolean; day: string; name: string; category: TaskCategory };

/** PH11: màn thành công theo ngữ cảnh thiết bị của bé: dùng chung -> giao máy; máy riêng -> cách bé đăng nhập; chưa thiết lập -> hỏi một câu. */
function Done({ done, onAgain }: { done: DoneInfo; onAgain(): void }) {
  const router = useRouter();
  const { activeChildId } = useStore();
  const { way, loaded, account, error: acctErr, retry } = useDeviceWay(activeChildId);
  const [later, setLater] = useState(false);
  const ctx = done.draft || !loaded ? null : way;
  const showErr = !done.draft && loaded && acctErr && way !== "chung";
  const ask = !done.draft && loaded && !acctErr && !way && !later;
  const view = `/phu-huynh/viec/${done.id}?ve=${encodeURIComponent(overviewHref(done.day, null))}`;
  const pick = (w: "chung" | "rieng") => { if (activeChildId) saveWay(activeChildId, w); router.push(`/phu-huynh/giao-may?cach=${w}`); };
  return (
    <div className={s.page}>
      <section className={s.done} role="status" aria-labelledby="da-giao">
        <span className={s.doneIcon}><Icon name={done.draft ? "edit" : "check"} size={36} strokeWidth={2.6} /></span>
        <h1 id="da-giao">{done.draft ? "Đã lưu nháp" : `Đã giao cho ${done.name}`}</h1>
        <p className={s.doneMeta}><img src={artOf(done.category)} alt="" aria-hidden="true" /><span data-user-text="">{done.title}</span></p>
        {ask && (
          <div className="stack" role="group" aria-labelledby="may-nao" style={{ width: "100%" }}>
            <p className={a.ctxQ} id="may-nao"><span data-user-text="">{done.name}</span> sẽ dùng Lạc ở đâu?</p>
            <div className={a.ctxRow}>
              <button type="button" className="btn" onClick={() => pick("chung")}>Dùng chung máy</button>
              <button type="button" className="btn" onClick={() => pick("rieng")}>Máy riêng</button>
              <button type="button" className="btn ghost" onClick={() => setLater(true)}>Để sau</button>
            </div>
          </div>
        )}
        <div className={s.doneBtns}>
          {ctx === "chung" && <Link className="btn primary" href="/phu-huynh/giao-may?cach=chung">Giao máy cho {done.name}</Link>}
          {showErr && (
            <div className="stack" role="alert" style={{ width: "100%" }}>
              <p className="note">Chưa tải được thông tin tài khoản của {done.name}. Ba mẹ chưa cần tạo lại, hãy thử tải lại.</p>
              <button type="button" className="btn" onClick={retry}>Thử tải lại</button>
            </div>
          )}
          {ctx === "rieng" && !showErr && account && <Link className="btn primary" href="/phu-huynh/giao-may?cach=rieng">Xem cách {done.name} đăng nhập</Link>}
          {ctx === "rieng" && !showErr && !account && <Link className="btn primary" href="/phu-huynh/giao-may?cach=rieng">Tạo tài khoản cho {done.name}</Link>}
          <Link className={`btn ${ctx ? "ghost" : "primary"}`} href={view}>Xem việc</Link>
          <Link className="btn ghost" href={overviewHref(done.day, null)}>Về Hôm nay</Link>
          <button type="button" className="btn ghost" onClick={onAgain}>Giao việc khác</button>
        </div>
      </section>
    </div>
  );
}
