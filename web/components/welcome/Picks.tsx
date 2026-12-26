"use client";
// Ba trò mẫu chọn bằng hình bìa. Không chữ: tên trò nằm ở nhãn đọc màn hình.
import { SAMPLES } from "@/lib/xuong/samples";
import type { SavedGame } from "@/lib/lac/contract";
import { GameCover } from "./GameCover";
import s from "./welcome.module.css";

const SHOW = ["mau-dino", "mau-ca", "mau-ech"];

export default function Picks({ onOpen }: { onOpen: (g: SavedGame) => void }) {
  const picked = SHOW.map((id) => SAMPLES.find((g) => g.id === id)).filter((g) => g !== undefined);
  const list = picked.length === 3 ? picked : SAMPLES.slice(0, 3);
  return (
    <>
      {list.map((g) => (
        <li key={g.id}>
          <button type="button" className={s.pick} aria-label={`Chơi thử: ${g.spec.title}`} onClick={() => onOpen(g)}>
            <GameCover spec={g.spec} sprites={g.sprites} className={s.cover} />
            <i aria-hidden="true" />
          </button>
        </li>
      ))}
    </>
  );
}
