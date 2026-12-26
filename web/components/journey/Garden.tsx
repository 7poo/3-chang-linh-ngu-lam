"use client";
// Khu vườn (docs/39): mỗi điều đã tập là một cây, mỗi nhóm một luống, cột mốc là đèn lồng treo trên giàn, điều tò mò là lá sen trong ao.
// Cây không héo, không lùi hình. Không bằng chứng thì không vẽ cây.
import { useState } from "react";
import { Tree, TREE_STAGE_NAME, type TreeGroup } from "@/components/scene";
import { Dialog } from "@/components/lac/Dialog";
import type { SavedGame } from "@/lib/lac/contract";
import { FIELD_NAME, GROUP_NAME, type FieldId } from "@/lib/lac/journey";
import { ActPic } from "./ActPic";
import type { Act, JourneyView, Milestone, Plant } from "./types";
import { actLine, clock, dayName, dm } from "./words";
import s from "./garden.module.css";

export type Bed = Exclude<TreeGroup, "to_mo">;
/** Luống cây có bậc mầm, cây, hoa. Sáng tạo và Tự lập không chia bậc: là giàn, kệ bày những thứ đã có thật. */
export const BEDS: Bed[] = ["toan", "suy_luan", "ke_hoach", "quy_luat"];
export const RACKS = ["sang_tao", "tu_lap"] as const;
const RACK_NAME = { sang_tao: "Giàn sáng tạo", tu_lap: "Kệ tự lập" } as const;
export const BED_NAME: Record<Bed, string> = GROUP_NAME;
type Cay = Extract<Plant, { form: "cay" }>;
/** Đã đứng trong luống thì nhãn không nhắc lại tên luống: "Suy luận · Trò phá án" còn "Phá án". */
const inBed = (name: string, bed: string) => {
  if (!name.startsWith(`${bed} · `)) return name;
  const own = name.slice(bed.length + 3).replace(/^Trò /, "");
  return own.charAt(0).toLocaleUpperCase("vi") + own.slice(1);
};
const SIZE = { 1: 66, 2: 92, 3: 116 } as const;
const SHOW = 4;

type Props = {
  view: JourneyView | null; games?: SavedGame[] | null;
  /** "con": Lạc nói với con, có nút làm tiếp. "ba_me": thấy từng lần kèm ngày. */
  voice: "con" | "ba_me";
  onNext?: (p: Plant) => void;
  /** Trang ba mẹ: cột mốc và ao tò mò thuộc kỳ này, còn cây thì từ trước tới nay. */
  period?: string;
  /** Luống chưa có cây: con chạm để gieo. */
  onSeed?: (bed: Bed | (typeof RACKS)[number]) => void;
};

export function Garden({ view, games, voice, onNext, onSeed, period }: Props) {
  const [open, setOpen] = useState<Plant | null>(null);
  const [thing, setThing] = useState<{ act: Act; plant: Plant } | null>(null);
  const [all, setAll] = useState<Bed | null>(null);
  const [lamp, setLamp] = useState<Milestone | null>(null);
  const plants = view?.plants ?? [];
  const lamps = [...(view?.milestones ?? [])].sort((a, b) => b.at - a.at).slice(0, 8).reverse();
  const curious = view?.curious ?? [];

  return (
    <div className={s.garden} data-testid="garden">
      {lamps.length > 0 && (
        <section className={s.lamps} aria-label="Cột mốc">
          {period && <p className={s.period}>Cột mốc · {period}</p>}
          <ul>
            {lamps.map((m, i) => (
              <li key={m.id} style={{ animationDelay: `${-i * 0.7}s` }}>
                <button type="button" aria-expanded={lamp?.id === m.id} aria-label={`Cột mốc ${dm(m.day)}: ${m.label}`} onClick={() => setLamp(lamp?.id === m.id ? null : m)}>
                  <Lantern tone={i % 3} />
                  <small aria-hidden="true">{dm(m.day)}</small>
                </button>
              </li>
            ))}
          </ul>
          <p className={s.lampText} role="status">{lamp ? <span data-user-text="">{lamp.label}</span> : ""}</p>
        </section>
      )}

      {period && <p className={s.period}>Vườn · Từ trước tới nay</p>}
      <ul className={s.beds}>
        {BEDS.map((bed) => {
          const mine = plants.filter((p): p is Cay => p.group === bed && p.form === "cay").sort((a, b) => b.stage - a.stage);
          const shown = all === bed ? mine : mine.slice(0, SHOW);
          return (
            <li key={bed} className={s.bed} data-bed={bed}>
              <h2 className={s.sign}>{BED_NAME[bed]}</h2>
              <div className={s.row}>
                {shown.map((p) => (
                  <button key={p.skill} type="button" className={s.plant} data-plant={p.skill} data-stage={p.stage} onClick={() => setOpen(p)}
                    aria-label={`${p.name}: ${TREE_STAGE_NAME[p.stage]}. ${p.line}`}>
                    <span className={s.sway}><Tree skill={p.skill} stage={p.stage} size={SIZE[p.stage]} /></span>
                    {p.name !== BED_NAME[bed] && <span className={s.name} data-user-text="">{inBed(p.name, BED_NAME[bed])}</span>}
                  </button>
                ))}
                {!mine.length && (onSeed ? (
                  <button type="button" className={s.seed} data-seed={bed} onClick={() => onSeed(bed)} aria-label={`Gieo hạt ở luống ${BED_NAME[bed]}`}>
                    <Seed /><span>Gieo hạt</span>
                  </button>
                ) : <span className={s.seed}><Seed /><span>Chưa gieo</span></span>)}
                {mine.length > SHOW && <button type="button" className={s.more} aria-expanded={all === bed} onClick={() => setAll(all === bed ? null : bed)}>{all === bed ? "Thu lại" : `+${mine.length - SHOW}`}</button>}
              </div>
              <div className={s.soil} aria-hidden="true" />
            </li>
          );
        })}
      </ul>

      <ul className={s.racks}>
        {RACKS.map((rack) => {
          // Mỗi thứ một món: một trò, một đề, một lần việc nhà.
          const things = plants.filter((p) => p.group === rack).flatMap((plant) => plant.tries.filter((a) => a.ok).map((act) => ({ act, plant }))).sort((a, b) => b.act.at - a.act.at);
          const nDe = things.filter((t) => t.act.kind === "de").length, n = things.length - nDe;
          const count = rack === "tu_lap" ? (n ? `${n} việc` : "") : [n ? `${n} trò` : "", nDe ? `${nDe} đề` : ""].filter(Boolean).join(", ");
          return (
            <li key={rack} className={s.rack} data-rack={rack}>
              <h2 className={s.sign}>{RACK_NAME[rack]}{count && <em>{count}</em>}</h2>
              <div className={s.things}>
                {things.slice(0, 8).map((t) => (
                  <button key={t.act.id} type="button" className={s.thing} aria-label={actLine(t.act)} onClick={() => setThing(t)}>
                    <ActPic act={t.act} games={games} size={52} />
                  </button>
                ))}
                {things.length > 8 && <span className={s.plus}>+{things.length - 8}</span>}
                {!things.length && (onSeed ? (
                  <button type="button" className={s.seed} data-seed={rack} onClick={() => onSeed(rack)} aria-label={`Thêm vào ${RACK_NAME[rack]}`}>
                    <Seed /><span>{rack === "tu_lap" ? "Làm một việc" : "Làm một trò"}</span>
                  </button>
                ) : <span className={s.seed}><Seed /><span>Chưa có</span></span>)}
              </div>
              <div className={s.plank} aria-hidden="true" />
            </li>
          );
        })}
      </ul>

      {curious.length > 0 && (
        <section className={s.pond} aria-label={voice === "con" ? "Ao tò mò" : "Con tò mò về"}>
          <h2 className={s.sign}>{voice === "con" ? "Ao tò mò" : "Con tò mò về"}{period && ` · ${period}`}</h2>
          <ul>
            {curious.slice(0, 6).map((c) => (
              <li key={c.field}>
                <details>
                  <summary><Lotus /><b data-user-text="">{FIELD_NAME[c.field as FieldId] ?? c.field}</b><i aria-label={`${c.n} lần hỏi`}>{c.n}</i></summary>
                  {c.labels.length > 0 && <p data-user-text="">{c.labels.slice(0, 6).join(", ")}</p>}
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}

      {thing && (
        <Dialog label={actLine(thing.act)} className={s.sheet} onClose={() => setThing(null)}>
          <button type="button" className={s.close} aria-label="Đóng" onClick={() => setThing(null)}>✕</button>
          <ul className={s.tries}><Try act={thing.act} games={games} /></ul>
          {voice === "con" && onNext && <button type="button" className={s.next} onClick={() => { const p = thing.plant; setThing(null); onNext(p); }}>{thing.plant.group === "tu_lap" ? "Xem việc hôm nay" : "Làm thêm"}</button>}
        </Dialog>
      )}
      {open && <Story plant={open} games={games} voice={voice} onClose={() => setOpen(null)} onNext={onNext ? () => { setOpen(null); onNext(open); } : undefined} />}
    </div>
  );
}

function Story({ plant, games, voice, onClose, onNext }: { plant: Plant; games?: SavedGame[] | null; voice: "con" | "ba_me"; onClose: () => void; onNext?: () => void }) {
  const tries = [...plant.tries].sort((a, b) => b.at - a.at);
  return (
    <Dialog label={plant.name} className={s.sheet} onClose={onClose}>
      <button type="button" className={s.close} aria-label="Đóng" onClick={onClose}>✕</button>
      <header className={s.storyHead}>
        <Tree skill={plant.skill} stage={plant.form === "cay" ? plant.stage : 1} size={104} />
        <div>
          <h2 data-user-text="">{plant.name}</h2>
          <p data-user-text="">{plant.line}</p>
        </div>
      </header>
      {plant.form === "cay" && plant.best?.kept && <p className={s.kept}>Sau một tuần con vẫn làm được</p>}
      {voice === "con" && <p className={s.say}><img src="/lac/avatar.webp" alt="" />Mình còn nhớ nè</p>}
      <ol className={s.tries}>
        {tries.slice(0, 12).map((a) => <Try key={a.id} act={a} games={games} />)}
      </ol>
      {voice === "con" && onNext && <button type="button" className={s.next} onClick={onNext}>{plant.next?.text ?? "Làm tiếp"}</button>}
    </Dialog>
  );
}

export function Try({ act, games }: { act: Act; games?: SavedGame[] | null }) {
  return (
    <li className={s.try}>
      <ActPic act={act} games={games} size={44} />
      <div>
        <p data-user-text="">{actLine(act)}</p>
        <small>{dayName(act.day)}, {clock(act.at)}{act.kind === "van" && act.ok === false ? ", thử lại được mà" : ""}</small>
        {act.text && <small data-user-text="">{act.text}</small>}
      </div>
    </li>
  );
}

function Lantern({ tone }: { tone: number }) {
  const fill = ["#e8492f", "#ffb52e", "#3f9a6a"][tone];
  return (
    <svg viewBox="0 0 44 62" width="44" height="62" aria-hidden="true">
      <g stroke="#33170d" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M22 0v8" fill="none" />
        <rect x="13" y="7" width="18" height="6" rx="2" fill="#6b3a1f" />
        <ellipse cx="22" cy="29" rx="19" ry="17" fill={fill} />
        <path d="M22 13v32M12 17q-6 12 0 24M32 17q6 12 0 24" fill="none" strokeWidth="1.6" />
        <rect x="14" y="44" width="16" height="6" rx="2" fill="#6b3a1f" />
        <path d="M18 51v9M22 51v11M26 51v9" fill="none" stroke="#c4502f" />
      </g>
    </svg>
  );
}

function Seed() {
  return (
    <svg viewBox="0 0 80 66" width="72" height="60" aria-hidden="true">
      <g stroke="#33170d" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M8 58q32-22 64 0Z" fill="#c98a52" />
        <path d="M40 46c-12-2-14-16-2-24 14 6 14 20 2 24Z" fill="#ffd06a" />
        <path d="M38 24q-2-10 8-14" fill="none" />
        <path d="M46 10q12-4 14 6-10 6-14-6Z" fill="#8cc84f" />
      </g>
    </svg>
  );
}

function Lotus() {
  return (
    <svg viewBox="0 0 64 44" width="56" height="38" aria-hidden="true">
      <g stroke="#33170d" strokeWidth="2.4" strokeLinejoin="round">
        <ellipse cx="32" cy="34" rx="30" ry="9" fill="#5c9e55" />
        <path d="M32 34C14 30 12 16 14 10C24 12 32 22 32 34ZM32 34C50 30 52 16 50 10C40 12 32 22 32 34Z" fill="#f28d8a" />
        <path d="M32 34C20 22 24 8 32 2C40 8 44 22 32 34Z" fill="#ffb3a7" />
      </g>
    </svg>
  );
}
