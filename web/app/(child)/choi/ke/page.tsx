"use client";
// Kệ truyện (docs/33 mục 4): truyện đã xong, đọc lại từng trang với tên và ý tưởng của bé. Xóa được một cuốn.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { KidHeader } from "@/components/child/KidHeader";
import { Loading } from "@/components/ui";
import { propSrc, sceneSrc } from "@/lib/companion/arts";
import { useCompanion } from "@/lib/companion/client";
import { loadPack } from "@/lib/companion/content";
import { fill, restore } from "@/lib/companion/engine";
import { pagesOf } from "@/lib/companion/pages";
import type { RunState, Script } from "@/lib/companion/types";
import { useStore } from "@/lib/store";
import css from "./ke.module.css";

type Story = { script: Script; state: RunState };

/** Tô nhẹ những chỗ có chữ của bé. */
function Marked({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return text;
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i} className={css.mine}>{part}</mark> : part));
}

export default function Shelf() {
  const { mode, ready } = useStore();
  const companion = useCompanion(mode, ready);
  const [scripts, setScripts] = useState<Script[] | null>(null);
  const [open, setOpen] = useState<{ id: string; page: number } | null>(null);
  const [asking, setAsking] = useState(false);
  useEffect(() => { loadPack("phieu-luu").then(setScripts).catch(() => setScripts([])); }, []);
  // "Đọc lại" ở Kệ của tớ mở thẳng cuốn đó; không còn cuốn đó thì ở lại kệ truyện.
  useEffect(() => { const id = new URLSearchParams(window.location.search).get("truyen"); if (id) setOpen({ id, page: 0 }); }, []);

  const view = companion.view;
  const stories: Story[] = (view?.runs ?? []).flatMap((r) => {
    const script = scripts?.find((s) => s.id === r.script);
    const state = script && r.done ? restore(script, r.state) : null;
    return script && state ? [{ script, state }] : [];
  });
  const story = open && stories.find((s) => s.script.id === open.id);

  if (story) {
    const pages = pagesOf(story.script, story.state);
    const at = Math.min(open.page, pages.length - 1);
    const page = pages[at];
    const title = fill(story.script.title, story.state.slots);
    const turn = (n: number) => setOpen({ id: open.id, page: n });
    if (asking) {
      return (
        <div className={css.page}>
          <KidHeader title="Xóa truyện?" onBack={() => setAsking(false)} say={`Xóa truyện ${title}? Mình sẽ quên truyện này.`} />
          <p className={css.confirm}>Xóa "{title}"? Mình sẽ quên truyện này.</p>
          <button type="button" className="btn primary block" onClick={() => setAsking(false)}>Giữ lại</button>
          <button type="button" className="btn block" onClick={() => { companion.dropRun(story.script.id); setAsking(false); setOpen(null); }}><Icon name="trash" />Xóa</button>
        </div>
      );
    }
    return (
      <div className={css.page}>
        <KidHeader title={title} onBack={() => setOpen(null)} backLabel="Về kệ" say={page.who ? `${page.who} nói: ${page.say}` : page.say} />
        <article className={css.leaf}>
          {page.scene && <img className={css.scene} src={sceneSrc(page.scene)} alt="" aria-hidden="true" />}
          <div className={css.words}>
            {page.art && <img className={css.art} src={propSrc(page.art)} alt="" aria-hidden="true" />}
            {page.who && <b className={css.who}>{page.who}</b>}
            <p data-story=""><Marked text={page.say} words={page.mine} /></p>
          </div>
        </article>
        <div className={css.turn}>
          <button type="button" className="btn" style={{ visibility: at ? "visible" : "hidden" }} onClick={() => turn(at - 1)}><Icon name="back" />Trước</button>
          <span aria-label={`Trang ${at + 1} trên ${pages.length}`}>{at + 1}/{pages.length}</span>
          {at < pages.length - 1
            ? <button type="button" className="btn primary" onClick={() => turn(at + 1)}>Tiếp<Icon name="chevron" /></button>
            : <button type="button" className="btn primary" onClick={() => setOpen(null)}>Gấp sách<Icon name="check" /></button>}
        </div>
        <button type="button" className={`btn ghost ${css.drop}`} onClick={() => setAsking(true)}><Icon name="trash" />Xóa cuốn này</button>
      </div>
    );
  }

  return (
    <div className={css.page}>
      <KidHeader title="Kệ truyện" back="/choi" say={stories.length ? "Con muốn đọc lại cuốn nào?" : "Kệ còn trống. Mình đi phiêu lưu nhé."} />
      {companion.failed ? <button type="button" className="btn block" onClick={() => void companion.reload()}><Icon name="refresh" />Thử lại</button>
        : !view || !scripts ? <Loading>Đang mở kệ…</Loading>
        : !stories.length ? (
          <div className={css.empty}>
            <img src={propSrc("book")} alt="" aria-hidden="true" />
            <p>{view.remember ? "Kệ còn trống." : "Ba mẹ chưa bật cho Lạc nhớ. Con vẫn chơi được."}</p>
            <Link className="btn primary block" href="/choi/phieu-luu">Đi phiêu lưu</Link>
          </div>
        ) : (
          <ul className={css.shelf}>
            {stories.map(({ script, state }, i) => (
              <li key={script.id}>
                <button type="button" className={`${css.book} ${css[`c${i % 4}`]}`} data-book={script.id} onClick={() => setOpen({ id: script.id, page: 0 })}>
                  <img src={propSrc(script.cover)} alt="" aria-hidden="true" />
                  <span data-user-text="">{fill(script.title, state.slots)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}
