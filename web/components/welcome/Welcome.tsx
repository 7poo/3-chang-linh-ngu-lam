"use client";
// Trang chào khi chưa đăng nhập: tủ kính sống của sản phẩm. Rất ít chữ; thứ làm được thì cho thấy và cho chơi.
// Phần diễn, hình bìa và trò chơi tải trễ để màn của con không nặng thêm.
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { SavedGame } from "@/lib/lac/contract";
import { Scene } from "@/components/scene/Scene";
import s from "./welcome.module.css";

const Demo = dynamic(() => import("./Demo"), { ssr: false, loading: () => <span className={s.waiting} aria-hidden="true" /> });
const Picks = dynamic(() => import("./Picks"), { ssr: false });
const ParentPeek = dynamic(() => import("./ParentPeek"), { ssr: false });
const TryPlay = dynamic(() => import("./TryPlay"), { ssr: false });

export function Welcome({ onPass, onChild }: { onPass(): void; onChild(): void }) {
  const [game, setGame] = useState<SavedGame | null>(null);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState<boolean | null>(null);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);

  return (
    <main className={s.page} id="noi-dung" data-still={paused ? "" : undefined}>
      <Scene />
      <span className={s.trial}>Bản thử</span>
      {!still && (
        <button type="button" className={s.pause} aria-pressed={paused} aria-label={paused ? "Cho chuyển động tiếp" : "Dừng chuyển động"} onClick={() => setPaused(!paused)}>
          {paused
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /></svg>}
        </button>
      )}

      <h1 className={s.head}><span>Con kể, Lạc dựng trò.</span> <span>Ba mẹ thấy con lớn.</span></h1>

      <div className={s.stage}>
        <div className={s.machine}>{still === null ? <span className={s.waiting} aria-hidden="true" /> : <Demo halted={paused || !!game} still={still} onOpen={setGame} />}</div>
        <div className={s.side}>
          <div className={s.peek}>{still !== null && <ParentPeek halted={paused || !!game} still={still} />}</div>
          <img className={s.lac} src="/lac/welcome.webp" alt="Lạc đang vẫy tay chào" width={640} height={700} />
        </div>
      </div>

      <section className={s.try} aria-labelledby="choi-thu">
        <h2 id="choi-thu">Chơi thử</h2>
        <ul><Picks onOpen={setGame} /></ul>
      </section>

      <nav className={s.ways} aria-label="Vào Lạc">
        <Link className={s.main} href="/phu-huynh/dang-nhap?mode=register" onClick={onPass}>Tạo tài khoản</Link>
        <Link className={s.other} href="/phu-huynh/dang-nhap" onClick={onPass}>Đăng nhập</Link>
        <button type="button" className={s.other} onClick={onChild}>Con vào Lạc</button>
      </nav>

      {game && <TryPlay game={game} onClose={() => setGame(null)} />}
    </main>
  );
}
