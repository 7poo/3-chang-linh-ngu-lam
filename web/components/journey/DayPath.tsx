"use client";
// Đường đi trong ngày: mỗi việc đã làm là một trạm có hình. Cùng một việc làm liền nhau thì gộp lại.
import { useState } from "react";
import type { SavedGame } from "@/lib/lac/contract";
import { ActPic, gameOf } from "./ActPic";
import type { Act } from "./types";
import { actLine, clock } from "./words";
import { stops } from "@/lib/lac/stops";
import s from "./path.module.css";

/** Cùng một trò, "dựng" khác "chơi qua mức": nói rõ ngay dưới trạm. */
export const deed = (a: Act): string =>
  a.kind === "tro" ? "Dựng trò" : a.kind === "de" ? "Tự ra đề" : a.kind === "van" ? `${a.ok ? "Qua" : "Chưa qua"} mức ${a.level ?? 1}` : "";

export function DayPath({ acts, games, onPlay }: { acts: Act[]; games?: SavedGame[] | null; onPlay?: (g: SavedGame) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const list = stops(acts);
  const picked = list.find((x) => x.act.id === open)?.act;
  return (
    <>
      <ol className={s.path} data-testid="day-path">
        {list.map(({ act, n, built }) => {
          const said = built ? `Dựng trò · ${deed(act).toLocaleLowerCase("vi")}` : deed(act);
          const game = onPlay ? gameOf(act, games) : undefined;
          return (
            <li key={act.id} data-kind={act.kind}>
              <button type="button" aria-expanded={game ? undefined : open === act.id} aria-label={`${clock(act.at)}. ${built ? "Dựng trò. " : ""}${actLine(act)}${n > 1 ? `, ${n} lần` : ""}${game ? ". Chạm để chơi" : ""}`}
                onClick={() => (game ? onPlay!(game) : setOpen(open === act.id ? null : act.id))}>
                <span className={s.pic}>
                  <ActPic act={act} games={games} size={60} />
                  {n > 1 && <b>×{n}</b>}
                  {game && <i aria-hidden="true">▶</i>}
                </span>
                <time>{clock(act.at)}</time>
                {act.kind !== "tam_trang" && act.kind !== "ghi" && act.kind !== "ke" && <small data-user-text="">{act.label}</small>}
                {said && <em className={s.deed}>{said}</em>}
              </button>
            </li>
          );
        })}
      </ol>
      {picked && <p className={s.line} role="status" data-user-text="">{actLine(picked)}{picked.text ? `: ${picked.text}` : ""}</p>}
    </>
  );
}
