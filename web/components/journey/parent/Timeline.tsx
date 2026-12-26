"use client";
// "Cả ngày": giờ, hình, tên, nhãn trạng thái. Chạm trò thì chơi lại; việc khác thì mở câu đầy đủ.
import { useState } from "react";
import type { SavedGame } from "@/lib/lac/contract";
import { stops } from "@/lib/lac/stops";
import { ActPic, gameOf } from "../ActPic";
import type { Act } from "../types";
import { actLine, clock } from "../words";
import s from "./parent.module.css";

export function stateOf(a: Act): { text: string; wait?: boolean } | null {
  if (a.kind === "bai") return a.ok ? { text: a.alone ? "Tự làm" : "Làm đúng" } : { text: "Đang tập", wait: true };
  if (a.kind === "van") return a.ok ? { text: `Qua mức ${a.level ?? 1}` } : { text: `Đang thử mức ${a.level ?? 1}`, wait: true };
  if (a.kind === "viec") return a.ok ? { text: "Xong" } : { text: "Chờ xem", wait: true };
  if (a.kind === "tro") return { text: "Dựng trò" };
  if (a.kind === "de") return { text: "Tự ra đề" };
  if (a.kind === "hoi") return { text: "Con hỏi" };
  if (a.kind === "ghi") return { text: "Ba mẹ ghi" };
  return null;
}

export function Timeline({ acts, games, onPlay }: { acts: Act[]; games?: SavedGame[] | null; onPlay?: (g: SavedGame) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ol className={s.line} data-testid="day-path">
      {stops(acts).map(({ act, n }) => {
        const state = stateOf(act);
        const game = onPlay ? gameOf(act, games) : undefined;
        return (
          <li key={act.id} data-kind={act.kind}>
            <button type="button" aria-expanded={game ? undefined : open === act.id}
              aria-label={`${clock(act.at)}. ${actLine(act)}${n > 1 ? `, ${n} lần` : ""}${state ? `. ${state.text}` : ""}${game ? ". Chạm để chơi" : ""}`}
              onClick={() => (game ? onPlay!(game) : setOpen(open === act.id ? null : act.id))}>
              <time>{clock(act.at)}</time>
              <ActPic act={act} games={games} size={38} />
              <span data-user-text="">{act.label}{n > 1 ? ` ×${n}` : ""}</span>
              {state && <em className={state.wait ? s.tagWait : s.tag}>{state.text}</em>}
            </button>
            {open === act.id && !game && <p className={s.more} role="status" data-user-text="">{actLine(act)}</p>}
          </li>
        );
      })}
    </ol>
  );
}
