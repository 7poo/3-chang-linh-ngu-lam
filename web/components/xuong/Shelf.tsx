"use client";
// Kệ trò của con: chơi lại, bỏ bớt. `childId`: ba mẹ xem và chơi trò của con (chỉ chơi, không đổi, không xóa).
import { useEffect, useState } from "react";
import { call } from "@/lib/api";
import type { SavedGame } from "@/lib/lac/contract";
import { SAMPLES } from "@/lib/xuong/samples";
import { svgUrl } from "./art";
import { Scribble } from "./Sketch";
import { Workshop } from "./Workshop";
import css from "./xuong.module.css";

export function Shelf({ onClose, childId }: { onClose: () => void; childId?: string }) {
  const [games, setGames] = useState<SavedGame[] | null>(null);
  const [open, setOpen] = useState<SavedGame | null>(null);
  const [asking, setAsking] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const r = await call<{ games: SavedGame[] }>("GET", `/api/lac/games${childId ? `?child=${encodeURIComponent(childId)}` : ""}`);
      setGames(r.games);
      setError("");
    } catch {
      setGames([]);
      setError("Chưa mở được kệ trò. Thử lại sau nhé.");
    }
  }
  useEffect(() => { void load(); }, [childId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function drop(id: string) {
    if (asking !== id) return setAsking(id);
    setAsking("");
    try { await call("DELETE", `/api/lac/games?id=${encodeURIComponent(id)}`); } catch { /* đọc lại để thấy đúng */ }
    void load();
  }

  if (open) return <Workshop idea="" saved={open} play={!!childId} onClose={() => { setOpen(null); void load(); }} />;

  const card = (g: SavedGame, mine: boolean) => (
    <li key={g.id}>
      <button type="button" className={css.sample} onClick={() => setOpen(g)} style={{ background: `linear-gradient(${g.spec.sky} 0 64%, ${g.spec.ground} 64%)` }}>
        {g.sprites.hero ? <img src={svgUrl(g.sprites.hero)} alt="" /> : <span className={css.noart}>★</span>}
        <span>{g.spec.title}</span>
        {g.best > 0 && <small>★ {g.best}</small>}
      </button>
      {mine && !childId && (
        <button type="button" className={`${css.drop} ${asking === g.id ? css.sure : ""}`} aria-label={`Bỏ trò ${g.spec.title}`} onClick={() => void drop(g.id)} onBlur={() => setAsking("")}>
          {asking === g.id ? "Bỏ?" : "✕"}
        </button>
      )}
    </li>
  );

  return (
    <div className={css.shop} data-testid="shelf">
      <button type="button" className={css.close} aria-label="Đóng" onClick={onClose}>✕</button>
      <div className={css.shelf}>
        <h2>{childId ? "Trò con làm" : "Trò của con"}</h2>
        {error && <p role="status">{error}</p>}
        {games === null ? <Scribble /> : games.length ? <ul>{games.map((g) => card(g, true))}</ul>
          : <p>{childId ? "Con chưa cất trò nào." : "Chưa có trò nào. Kể Lạc nghe con muốn chơi gì!"}</p>}
        {!childId && (
          <>
            <h3>Trò mẫu</h3>
            <ul>{SAMPLES.map((g) => card(g, false))}</ul>
          </>
        )}
      </div>
    </div>
  );
}
