// Khay bày phòng: năm tab có hình; đổi là thấy ngay trên phòng.
import Link from "next/link";
import { type KeyboardEvent, type PointerEvent } from "react";
import { RUGS, VIEWS, WALLS, WEARS, type Ref, type RoomState, type RoomView, type Rug, type Wall, type Wear } from "@/lib/companion/room";
import { sceneSrc } from "@/lib/companion/arts";
import { INK, RugArt, WALL_LOOK, WallTile } from "./Backdrop";
import type { Catalog } from "./catalog";
import { WearArt } from "./Lac";
import { ThingArt } from "./ThingArt";
import r from "../room.module.css";

const WALL_NAME: Record<Wall, string> = { kem: "Kem sọc", troi: "Trời mây", la: "Lá xanh", hong: "Tim hồng", dem: "Đêm sao" };
const VIEW_NAME: Record<RoomView, string> = { vuon: "Vườn", "bai-bien": "Bãi biển", rung: "Rừng", "lang-may": "Làng mây", "troi-sao": "Trời sao", "bien-dem": "Biển đêm" };
const RUG_NAME: Record<Rug, string> = { do: "Thảm đỏ", bien: "Thảm sóng", co: "Thảm cỏ", sao: "Thảm sao" };
const WEAR_NAME: Record<Wear, string> = { khan: "Khăn", mu: "Nón lá", kinh: "Kính", no: "Nơ" };

const TABS = ["tuong", "cua", "tham", "lac", "do"] as const;
export type Tab = (typeof TABS)[number];
const TAB_NAME: Record<Tab, string> = { tuong: "Tường", cua: "Cửa sổ", tham: "Thảm", lac: "Lạc", do: "Đồ" };
const TAB_ART: Record<Tab, React.ReactNode> = {
  tuong: <><path d="M4 5h24v22H4z" fill="#fbe0bd" /><path d="M11 5v22M20 5v22" stroke="#e8a866" strokeWidth="3" /></>,
  cua: <><path d="M5 28V12c0-10 22-10 22 0v16z" fill="#bfe6f7" /><path d="M16 5v23M5 17h22" /></>,
  tham: <><ellipse cx="16" cy="17" rx="14" ry="10" fill="#e8564a" /><ellipse cx="16" cy="17" rx="8" ry="5" fill="#ffd257" /></>,
  lac: <><path d="M6 14c4-10 16-10 20 0 2 8-4 14-10 14S4 22 6 14z" fill="#e8564a" /><path d="M9 9L7 3l7 3M23 9l2-6-7 3" fill="#ffc53d" /><path d="M11 15v1M21 15v1M12 21q4 3 8 0" /></>,
  do: <><path d="M4 16h12v12H4z" fill="#8fc3f2" /><circle cx="22" cy="21" r="7" fill="#ffd257" /><path d="M10 3l6 11H4z" fill="#8fd9c2" /></>,
};

type Props = {
  tab: Tab; onTab(t: Tab): void; room: RoomState; onChange(patch: Partial<RoomState>): void;
  catalog: Catalog; holding: Ref | null; onPick(ref: Ref): void; onDrag(e: PointerEvent, ref: Ref): void;
  canRemove: boolean; onRemove(): void;
};

export function Tray({ tab, onTab, room, onChange, catalog, holding, onPick, onDrag, canRemove, onRemove }: Props) {
  const arrows = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = TABS[(TABS.indexOf(tab) + d + TABS.length) % TABS.length];
    onTab(next);
    e.currentTarget.querySelector<HTMLElement>(`[data-tab=${next}]`)?.focus();
  };
  const option = (key: string, name: string, on: boolean, set: Partial<RoomState>, art: React.ReactNode) => (
    <button key={key} type="button" className={r.option} aria-pressed={on} aria-label={name} title={name} data-option={key} onClick={() => onChange(set)}>{art}</button>
  );
  const svg = (box: string, children: React.ReactNode) => <svg viewBox={box} aria-hidden="true">{children}</svg>;
  return (
    <div className={r.tray}>
      <div className={r.tabs} role="tablist" aria-label="Đổi gì" onKeyDown={arrows}>
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls="khay" tabIndex={tab === t ? 0 : -1} data-tab={t} onClick={() => onTab(t)}>
            <svg viewBox="0 0 32 32" aria-hidden="true"><g stroke={INK} strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round">{TAB_ART[t]}</g></svg>
            <span>{TAB_NAME[t]}</span>
          </button>
        ))}
      </div>
      <div className={`${r.options} ${tab === "do" ? r.items : ""}`} id="khay" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "tuong" && WALLS.map((w) => option(w, WALL_NAME[w], room.wall === w, { wall: w },
          svg("0 0 92 72", <><rect width="92" height="72" fill={WALL_LOOK[w].base} /><pattern id={`sw-${w}`} width="72" height="72" patternUnits="userSpaceOnUse"><WallTile wall={w} /></pattern><rect width="92" height="72" fill={`url(#sw-${w})`} /></>)))}
        {tab === "cua" && VIEWS.map((v) => option(v, VIEW_NAME[v], room.view === v, { view: v }, <img src={sceneSrc(v)} alt="" draggable={false} />))}
        {tab === "tham" && RUGS.map((g) => option(g, RUG_NAME[g], room.rug === g, { rug: g }, svg("0 0 90 70", <RugArt rug={g} cx={45} cy={35} rx={42} ry={24} />)))}
        {tab === "lac" && <>
          {option("khong", "Không mặc thêm", room.wear === null, { wear: null }, svg("100 0 440 440", <image href="/lac/welcome.webp" width="640" height="700" />))}
          {WEARS.map((w) => option(w, WEAR_NAME[w], room.wear === w, { wear: w }, svg("100 0 440 440", <><image href="/lac/welcome.webp" width="640" height="700" /><WearArt wear={w} /></>)))}
        </>}
        {tab === "do" && <>
          {canRemove && <button type="button" className={`${r.option} ${r.word}`} data-remove="" onClick={onRemove}>Cất đi</button>}
          <Link href="/tien-bo/ve" className={`${r.option} ${r.word}`} data-draw="">
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M4 28l3-9L22 4l6 6-15 15z" fill="#ffd257" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" /></svg>Vẽ tranh
          </Link>
          {catalog.tray.map((t) => (
            <button key={t.ref} type="button" className={`${r.option} ${r.item}`} aria-pressed={holding === t.ref} aria-label={t.title} title={t.title} data-item={t.ref}
              onClick={() => onPick(t.ref)} onPointerDown={(e) => onDrag(e, t.ref)}>
              <ThingArt thing={t} />
              {Object.values(room.spots).includes(t.ref) && <i className={r.placed} aria-hidden="true" />}
            </button>
          ))}
        </>}
      </div>
    </div>
  );
}
