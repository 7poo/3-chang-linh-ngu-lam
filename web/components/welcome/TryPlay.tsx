"use client";
// Chơi thử một trò mẫu, không cần đăng nhập: Xưởng ở chế độ chỉ chơi (không gọi AI, không cất).
import { Dialog } from "@/components/lac/Dialog";
import { Workshop } from "@/components/xuong";
import type { SavedGame } from "@/lib/lac/contract";
import s from "./welcome.module.css";

export default function TryPlay({ game, onClose }: { game: SavedGame; onClose: () => void }) {
  return (
    <Dialog label={`Chơi trò ${game.spec.title}`} className={s.full} onClose={onClose}>
      <Workshop idea="" saved={game} play onClose={onClose} />
    </Dialog>
  );
}
