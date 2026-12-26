// "Hồi đó ↔ Bây giờ": hai lần thật của cùng một điều, có ngày. Được phép hiện cả điều còn khó.
import type { SavedGame } from "@/lib/lac/contract";
import { ActPic } from "./ActPic";
import type { Act, Pair } from "./types";
import { actLine, dm } from "./words";
import s from "./pairs.module.css";

export function Pairs({ pairs, games }: { pairs: Pair[]; games?: SavedGame[] | null }) {
  const side = (title: string, a: Act) => (
    <figure>
      <figcaption><b>{title}</b> {dm(a.day)}</figcaption>
      <ActPic act={a} games={games} size={52} />
      <p data-user-text="">{actLine(a)}</p>
    </figure>
  );
  return (
    <section className={s.pairs} aria-label="Hồi đó và Bây giờ">
      <h2>Hồi đó ↔ Bây giờ</h2>
      <ul>
        {pairs.slice(0, 6).map((p) => (
          <li key={p.skill}>
            <h3 data-user-text="">{p.name}</h3>
            <div>
              {side("Hồi đó", p.then)}
              <svg viewBox="0 0 40 24" width="36" height="22" aria-hidden="true"><path d="M2 14q10-10 20-4t12 1M26 4l10 7-11 5" fill="none" stroke="#33170d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {side("Bây giờ", p.now)}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
