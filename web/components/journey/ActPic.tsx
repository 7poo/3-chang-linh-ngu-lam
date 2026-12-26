// Hình của một việc đã làm: trò thì đúng nhân vật con đã dựng, còn lại là hình vẽ theo loại.
import { ActArt, MoodFace, TaskArt, artFor } from "@/components/scene";
import type { SavedGame } from "@/lib/lac/contract";
import { SAMPLES } from "@/lib/xuong/samples";
import type { Act } from "./types";
import s from "./journey.module.css";

export const gameOf = (a: Act, games: SavedGame[] | null | undefined): SavedGame | undefined =>
  a.kind === "tro" || a.kind === "van" || a.kind === "de"
    ? games?.find((g) => g.id === a.ref) ?? SAMPLES.find((g) => g.id === a.ref) ?? games?.find((g) => g.spec.title === a.label)
    : undefined;

export function GameFace({ game, size }: { game: SavedGame; size: number }) {
  return (
    <span className={s.gameFace} style={{ width: size, height: size, background: `linear-gradient(${game.spec.sky} 0 62%, ${game.spec.ground} 62%)` }} aria-hidden="true">
      {game.sprites.hero ? <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(game.sprites.hero)}`} alt="" /> : <ActArt kind="tro" size={size * 0.8} />}
    </span>
  );
}

export function ActPic({ act, games, size = 56 }: { act: Act; games?: SavedGame[] | null; size?: number }) {
  const game = gameOf(act, games);
  if (game) return <GameFace game={game} size={size} />;
  if (act.kind === "tam_trang" && act.mood) return <MoodFace mood={act.mood} size={size} title="" />;
  if (act.kind === "viec") return <TaskArt category={artFor({ title: act.label, category: act.cat })} task={act.label} size={size} />;
  return <ActArt kind={act.kind} size={size} />;
}
