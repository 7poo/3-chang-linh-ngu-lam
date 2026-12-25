"use client";
// Bốn thẻ tự chọn (docs/30), dùng ở trang Tự chọn việc và ngay tại trang Việc khi trống việc (docs/34 mục 4).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { illustrationSrc } from "@/components/visual/logic-b";
import { likedCategories, openSelfPick, pickFour, selfPickCards, SELF_PICK_MAX, type SelfPickCard } from "@/lib/self-pick";
import { today, useStore } from "@/lib/store";
import { CATEGORY_INFO, type TaskCategory } from "@/lib/task-catalog";
import { taskArt } from "@/lib/task-art";
import css from "./tu-chon/tuchon.module.css";

const art = (c: SelfPickCard) => illustrationSrc(taskArt({ title: c.title, kind: CATEGORY_INFO[c.category].kind, category: c.category }) as Parameters<typeof illustrationSrc>[0]);
const fullText = `Con đủ ${SELF_PICK_MAX} việc rồi. Làm xong rồi chọn tiếp nhé.`;

export function useSelfPick(asked?: TaskCategory) {
  const { tasks, pickSelf, reload } = useStore();
  const router = useRouter();
  const [seed, setSeed] = useState(0);
  const [category, setCategory] = useState<TaskCategory | undefined>(asked);
  const [open, setOpen] = useState<SelfPickCard | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const guard = useRef(false); // chạm hai lần liền chỉ gửi một lần

  // Cùng cách đếm với máy chủ: việc tự chọn đang mở, không tính việc quá ngày.
  const day = today();
  const full = !sending && tasks.filter((t) => openSelfPick(t, day)).length >= SELF_PICK_MAX;
  const cards = pickFour(seed, category, likedCategories(tasks));
  const many = !category || selfPickCards().filter((c) => c.category === category).length > 4;

  const take = async (card: SelfPickCard) => {
    if (guard.current) return;
    guard.current = true;
    setSending(true); setError("");
    const r = await pickSelf(card.id, null);
    if ("id" in r) return router.push(`/viec-hom-nay/${r.id}`); // giữ khóa nút đến khi sang trang
    guard.current = false; setSending(false); setError(r.error);
    void reload(); // việc có thể đã đổi ở máy khác (đủ số, trùng việc)
  };
  /** Câu cho nút Nghe. */
  const say = full ? fullText : open ? `${open.title}. ${open.steps.length} bước nhỏ.` : `Con chọn một việc nhé. ${cards.map((c) => c.title).join(". ")}.`;
  return {
    full, cards, many, category, open, sending, error, say, take, seed,
    show: (c: SelfPickCard | null) => { setError(""); setOpen(c); },
    shuffle: () => setSeed(seed + 1),
    all: () => { setCategory(undefined); setSeed(0); },
  };
}

export function SelfPickHand({ pick }: { pick: ReturnType<typeof useSelfPick> }) {
  const { full, cards, many, category, open, sending, error, take, show } = pick;
  const title = useRef<HTMLHeadingElement>(null);
  const returnTo = useRef<string | null>(null);
  const hand = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (open) title.current?.focus();
    else if (returnTo.current) { hand.current?.querySelector<HTMLButtonElement>(`[data-card="${returnTo.current}"]`)?.focus(); returnTo.current = null; }
  }, [open]);

  if (full) {
    return (
      <div className={css.full} role="status">
        <Lac pose="success" size={128} />
        <p>{fullText}</p>
        <Link className="btn primary block" href="/viec-hom-nay">Việc hôm nay</Link>
      </div>
    );
  }
  if (open) {
    return (
      <section key={open.id} className={`${css.opened} ${css[open.category] ?? ""}`} aria-labelledby="the-viec">
        <img className={css.openedArt} src={art(open)} alt={CATEGORY_INFO[open.category].label} />
        <h2 id="the-viec" ref={title} tabIndex={-1} data-user-text="">{open.title}</h2>
        <p className={css.count}>{open.steps.length} bước nhỏ</p>
        {error && (
          <div className="error stack" role="alert">
            <p>Chưa chọn được. {error}</p>
            <div><button type="button" className="btn" disabled={sending} onClick={() => void take(open)}><Icon name="refresh" />Thử lại</button></div>
          </div>
        )}
        <button type="button" className={`btn primary block ${css.take}`} disabled={sending} onClick={() => void take(open)}>
          <Icon name="check" />{sending ? "Đang chọn" : "Tớ làm việc này"}
        </button>
        <button type="button" className="btn block" disabled={sending} onClick={() => { returnTo.current = open.id; show(null); }}>Thẻ khác</button>
      </section>
    );
  }
  return (
    <>
      <div className={css.table}>
        <ul ref={hand} key={pick.seed} className={`${css.hand} ${cards.length === 1 ? css.single : ""}`}>
          {cards.map((c) => (
            <li key={c.id}>
              <button type="button" data-card={c.id} className={`${css.card} ${css[c.category] ?? ""}`} onClick={() => show(c)}>
                <span className={css.picture}><img src={art(c)} alt={CATEGORY_INFO[c.category].label} /></span>
                <span className={css.name} data-user-text="">{c.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={css.more}>
        {many && <button type="button" className="btn" onClick={pick.shuffle}><Icon name="refresh" />Đổi thẻ khác</button>}
        {category && <button type="button" className="btn ghost" onClick={pick.all}>Xem tất cả</button>}
      </div>
    </>
  );
}
