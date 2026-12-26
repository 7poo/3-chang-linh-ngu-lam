"use client";
// "Trò của con" (docs/39): kệ trò với hình thật. Chơi, ra đề, dựng trò mới ngay tại đây. Không phụ thuộc sổ hành trình.
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";
import { Dialog } from "@/components/lac/Dialog";
import { GameCover } from "@/components/welcome/GameCover";
import { Workshop } from "@/components/xuong";
import { call } from "@/lib/api";
import type { SavedGame } from "@/lib/lac/contract";
import { useStore } from "@/lib/store";
import { SAMPLES } from "@/lib/xuong/samples";
import { useGames } from "./data";
import c from "./child.module.css";
import s from "./shelf.module.css";

const IDEAS = [
  { label: "Tra án", idea: "Ai ăn trộm bánh mì? Mình cùng tra án theo manh mối" },
  { label: "Cổng số", idea: "Chạy qua cổng, tính số cho thật khéo" },
  { label: "Lập đường", idea: "Lập đường đi cho robot né bẫy tới kho báu" },
  { label: "Quy luật", idea: "Đoán quy luật dãy số để mở cửa hang rồng" },
  { label: "Mật mã", idea: "Đoán mật mã để mở két của cướp biển" },
  { label: "Cân", idea: "Dùng cân tìm đồng vàng giả" },
];

type Open = { idea: string; saved?: SavedGame; quiz?: boolean };

export function GameShelf() {
  const { auth, mode, child } = useStore();
  const who = mode === "demo" ? null : auth.status === "child" ? auth.childId : null;
  const games = useGames(who);
  const [open, setOpen] = useState<Open | null>(null);
  const [words, setWords] = useState("");
  const [asking, setAsking] = useState("");
  const list = mode === "demo" ? [] : games.data;

  function make(e: FormEvent) {
    e.preventDefault();
    if (!words.trim()) return;
    setOpen({ idea: words.trim() });
    setWords("");
  }
  async function drop(id: string) {
    if (asking !== id) return setAsking(id);
    setAsking("");
    try { await call("DELETE", `/api/lac/games?id=${encodeURIComponent(id)}`); } catch { /* đọc lại để thấy đúng */ }
    games.reload();
  }
  const close = () => { setOpen(null); games.reload(); };
  const card = (g: SavedGame, own: boolean) => (
    <li key={g.id} className={s.item}>
      <button type="button" className={s.cover} data-testid="shelf-game" onClick={() => setOpen({ idea: "", saved: g })} aria-label={`Chơi ${g.spec.title}`}>
        <span className={s.scene}>
          <GameCover spec={g.spec} sprites={g.sprites} className={s.art} />
          <i aria-hidden="true"><Icon name="play" size={24} /></i>
        </span>
        <b data-user-text="">{g.spec.title}</b>
      </button>
      {own && (
        <div className={s.tools}>
          <button type="button" className={s.quiz} onClick={() => setOpen({ idea: "", saved: g, quiz: true })} aria-label={`Ra đề: ${g.spec.title}`}>Ra đề</button>
          <button type="button" className={`${s.drop} ${asking === g.id ? s.sure : ""}`} aria-label={`Bỏ trò ${g.spec.title}`} onClick={() => void drop(g.id)} onBlur={() => setAsking("")}>
            {asking === g.id ? "Bỏ?" : <Icon name="trash" size={20} />}
          </button>
        </div>
      )}
    </li>
  );

  return (
    <div className={c.shelfPage} data-testid="game-shelf">
      <h1 className={c.title}>Trò của <span data-user-text="">{child.nickname}</span></h1>

      <section className={`${c.paper} ${s.maker}`} aria-label="Làm trò mới">
        <img src="/lac/welcome.webp" alt="" aria-hidden="true" width={104} height={114} />
        <div>
          <h2>Con muốn chơi gì?</h2>
          <form onSubmit={make}>
            <input value={words} maxLength={300} aria-label="Con muốn chơi gì?" placeholder="Mèo bắt cá trên trăng" enterKeyHint="send" onChange={(e) => setWords(e.target.value)} />
            <button type="submit" disabled={!words.trim()}>Làm</button>
          </form>
          <div className={s.ideas}>
            {IDEAS.map((x) => <button key={x.label} type="button" onClick={() => setOpen({ idea: x.idea })}>{x.label}</button>)}
          </div>
        </div>
      </section>

      {games.failed && <p className={c.error} role="alert">Chưa mở được kệ trò. <button type="button" className={c.textBtn} onClick={games.reload}>Thử lại</button></p>}
      {list && list.length > 0 && <ul className={s.shelf}>{list.map((g) => card(g, true))}</ul>}
      {list && list.length === 0 && !games.failed && <p className={s.none}>Kệ đang chờ trò đầu tiên của con.</p>}

      <h2 className={s.sampleHead}>Trò mẫu</h2>
      <ul className={s.shelf}>{SAMPLES.map((g) => card(g, false))}</ul>

      {open && (
        <Dialog label="Xưởng trò chơi" className={c.full} onClose={close}>
          <Workshop idea={open.idea} saved={open.saved} quiz={open.quiz} onClose={close} />
        </Dialog>
      )}
    </div>
  );
}
