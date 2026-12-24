"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Loading, PageHeader } from "@/components/ui";
import { illustrationSrc } from "@/components/visual/logic-b";
import { likedCategories, openSelfPick, pickFour, selfPickCards, selfPickCategory, SELF_PICK_MAX, type SelfPickCard } from "@/lib/self-pick";
import { today, useStore } from "@/lib/store";
import { CATEGORY_INFO, TASK_CATEGORIES, type TaskCategory } from "@/lib/task-catalog";
import type { PlanTime } from "@/lib/tasks";
import { PlanChoices, PlanLine } from "../PlanPicker";
import plan from "../plan.module.css";
import css from "./tuchon.module.css";

/** Tên rất ngắn dưới hình ở hàng lọc (tên đầy đủ của loại việc quá dài cho bé lướt). */
const SHORT: Partial<Record<TaskCategory, string>> = { hoc: "Học", doc: "Đọc", cap: "Cặp", viec_nha: "Việc nhà", ca_nhan: "Tự lo", van_dong: "Vận động", sang_tao: "Sáng tạo", gia_dinh: "Gia đình" };
const art = (c: TaskCategory) => illustrationSrc(CATEGORY_INFO[c].art as Parameters<typeof illustrationSrc>[0]);

export default function SelfPickPage() {
  return <Suspense fallback={<Loading>Đang mở thẻ việc…</Loading>}><SelfPick /></Suspense>;
}

function SelfPick() {
  const { tasks, ready, pickSelf, reload } = useStore();
  const router = useRouter();
  const [seed, setSeed] = useState(0);
  const asked = selfPickCategory(useSearchParams().get("loai")); // từ "Điều tớ thích"; giá trị lạ thì bỏ qua
  const [category, setCategory] = useState<TaskCategory | undefined>(asked);
  const [when, setWhen] = useState<PlanTime | null>(null);
  const [open, setOpen] = useState<SelfPickCard | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const guard = useRef(false); // chạm hai lần liền chỉ gửi một lần
  const title = useRef<HTMLHeadingElement>(null);
  const returnTo = useRef<string | null>(null);
  const hand = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (open) title.current?.focus();
    else if (returnTo.current) { hand.current?.querySelector<HTMLButtonElement>(`[data-card="${returnTo.current}"]`)?.focus(); returnTo.current = null; }
  }, [open]);

  // Cùng cách đếm với máy chủ: việc tự chọn đang mở, không tính việc quá ngày.
  const day = today();
  const mine = tasks.filter((t) => openSelfPick(t, day));
  const full = !sending && mine.length >= SELF_PICK_MAX;
  const categories = TASK_CATEGORIES.filter((c) => selfPickCards().some((x) => x.category === c));
  const cards = pickFour(seed, category, likedCategories(tasks));
  const many = !category || selfPickCards().filter((c) => c.category === category).length > 4;

  const take = async (card: SelfPickCard) => {
    if (guard.current) return;
    guard.current = true;
    setSending(true); setError("");
    const r = await pickSelf(card.id, when);
    if ("id" in r) return router.push(`/viec-hom-nay/${r.id}`); // giữ khóa nút đến khi sang trang
    guard.current = false; setSending(false); setError(r.error);
    void reload(); // việc có thể đã đổi ở máy khác (đủ số, trùng việc)
  };
  const close = () => { returnTo.current = open?.id ?? null; setOpen(null); setWhen(null); setError(""); };

  return (
    <div className={css.page}>
      <PageHeader title="Tự chọn việc" back="/viec-hom-nay" />
      {!ready ? <Loading>Đang mở thẻ việc…</Loading> : full ? (
        <div className={css.full} role="status">
          <Lac pose="success" size={128} />
          <p>Con đủ {SELF_PICK_MAX} việc rồi. Làm xong rồi chọn tiếp nhé.</p>
          <Link className="btn primary block" href="/viec-hom-nay">Việc hôm nay</Link>
        </div>
      ) : open ? (
        <section className={`${css.opened} ${css[open.category] ?? ""}`} aria-labelledby="the-viec">
          <img className={css.openedArt} src={art(open.category)} alt={CATEGORY_INFO[open.category].label} />
          <h2 id="the-viec" ref={title} tabIndex={-1} data-user-text="">{open.title}</h2>
          <ol className={css.steps}>{open.steps.map((s) => <li key={s.label} data-user-text="">{s.label}</li>)}</ol>
          <div className={plan.box}>
            <h3>Làm lúc nào?</h3>
            <PlanChoices value={when} disabled={sending} onPick={(id) => setWhen(when === id ? null : id)} />
            <p role="status">{when ? <PlanLine plan={when} title={open.title} /> : "Chưa chọn cũng được."}</p>
          </div>
          {error && (
            <div className="error stack" role="alert">
              <p>Chưa chọn được. {error}</p>
              <div><button type="button" className="btn" disabled={sending} onClick={() => void take(open)}><Icon name="refresh" />Thử lại</button></div>
            </div>
          )}
          <button type="button" className="btn primary block" disabled={sending} onClick={() => void take(open)}>
            <Icon name="check" />{sending ? "Đang chọn" : "Tớ làm việc này"}
          </button>
          <button type="button" className="btn block" disabled={sending} onClick={close}>Thẻ khác</button>
        </section>
      ) : (
        <>
          <div className={css.filter} role="group" aria-label="Lọc theo loại việc">
            {[undefined, ...categories].map((c) => (
              <button key={c ?? "all"} type="button" aria-pressed={category === c} onClick={() => { setCategory(c); setSeed(0); }}>
                <img src={c ? art(c) : "/illustrations/cards.svg"} alt="" aria-hidden="true" />
                <span>{c ? SHORT[c] ?? CATEGORY_INFO[c].label : "Tất cả"}</span>
              </button>
            ))}
          </div>
          <div className={css.table}>
            <ul ref={hand} className={`${css.hand} ${cards.length === 1 ? css.single : ""}`}>
              {cards.map((c) => (
                <li key={c.id}>
                  <button type="button" data-card={c.id} className={`${css.card} ${css[c.category] ?? ""}`} onClick={() => { setError(""); setOpen(c); }}>
                    <span className={css.picture}><img src={art(c.category)} alt={CATEGORY_INFO[c.category].label} /></span>
                    <span className={css.name} data-user-text="">{c.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {many && <button type="button" className={`btn ${css.shuffle}`} onClick={() => setSeed(seed + 1)}><Icon name="refresh" />Đổi thẻ khác</button>}
        </>
      )}
    </div>
  );
}
