// Cảnh phòng: nền SVG, chín chỗ đặt, hai đồ vật có lối đi và Lạc. Chỗ quá hẹp thì interactive=false: chỉ để ngắm.
import Link from "next/link";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { SPOTS, type Ref, type RoomState, type Spot, type Thing, type Wear } from "@/lib/companion/room";
import { Backdrop } from "./Backdrop";
import type { Catalog } from "./catalog";
import { CabinetArt, MailArt } from "./Furniture";
import { isFrame, SPOT_NAME, type Box, type Layout } from "./geometry";
import { Lac } from "./Lac";
import { ThingArt } from "./ThingArt";
import r from "../room.module.css";

/** Khung còn trống có sẵn hình vẽ nhạt, mỗi khung một kiểu, để phòng ngày đầu đã ấm. */
const doodle = (children: ReactNode) => <svg viewBox="0 0 80 60" preserveAspectRatio="xMidYMid slice">{children}</svg>;
const DOODLE: Partial<Record<Spot, ReactNode>> = {
  "tuong-1": doodle(<><circle cx="58" cy="17" r="8" fill="#ffd257" /><path d="M0 60V44q20-18 42 0 18-14 38-4v20z" fill="#a9dc8c" /></>),
  "tuong-2": doodle(<path d="M40 49C22 37 17 29 20 21c4-9 16-8 20 0 4-8 16-9 20 0 3 8-2 16-20 28z" fill="#ffabc0" />),
  "tuong-3": doodle(<><path d="M40 9l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffd257" /><path d="M10 14h8M14 10v8M64 48h8M68 44v8" stroke="#8fc3f2" strokeWidth="3" strokeLinecap="round" /></>),
};

export type SceneProps = {
  layout: Layout; room: RoomState; catalog: Catalog; editing: boolean; interactive: boolean;
  journal: boolean; hasMail: boolean; selected: Spot | null; holding: Ref | null;
  bounce: string | null; placed: string | null; say: string;
  onSpot(spot: Spot, thing: Thing | null): void;
  onLac(): void;
  onDrag(e: PointerEvent, ref: Ref): void;
};

export function Scene({ layout: l, room, catalog, editing, interactive, journal, hasMail, selected, holding, bounce, placed, say, onSpot, onLac, onDrag }: SceneProps) {
  const pos = (b: Box): CSSProperties => ({ left: `${(b.x / l.W) * 100}%`, top: `${(b.y / l.H) * 100}%`, width: `${(b.w / l.W) * 100}%`, height: `${(b.h / l.H) * 100}%` });
  const lac = <Lac wear={room.wear as Wear | null} className={r.lacArt} />;
  return (
    <div className={r.scene} data-scene={l.id} data-editing={editing || undefined} style={{ "--ratio": l.W / l.H, aspectRatio: `${l.W} / ${l.H}` } as CSSProperties} aria-hidden={interactive ? undefined : true}>
      <Backdrop layout={l} wall={room.wall} view={room.view} rug={room.rug} />

      {!editing && interactive ? <>
        <Link href="/tien-bo/vuon" className={r.door} style={pos(l.shelf)} data-thing="shelf"><CabinetArt /><span className={r.label}>Kệ của tớ</span></Link>
        {journal && <Link href="/tien-bo/thu" className={r.door} style={pos(l.mail)} data-thing="mail"><MailArt mail={hasMail} /><span className={r.label}>Thư{hasMail && <span className="sr-only"> có thư mới</span>}</span></Link>}
      </> : <>
        <span className={r.door} style={pos(l.shelf)} aria-hidden="true"><CabinetArt /></span>
        {journal && <span className={r.door} style={pos(l.mail)} aria-hidden="true"><MailArt mail={hasMail} /></span>}
      </>}

      {SPOTS.map((spot) => {
        const thing = catalog.find(room.spots[spot]);
        const frame = isFrame(spot);
        const art = thing ? <ThingArt thing={thing} framed={frame} />
          : frame ? <span className={r.blank} aria-hidden="true">{DOODLE[spot]}</span> : null;
        const common = { className: `${r.spot} ${frame ? r.wallSpot : ""}`, style: pos(l.spots[spot]) };
        if (!interactive || (!editing && !thing)) return art && <span key={spot} {...common} aria-hidden="true">{art}</span>;
        return (
          <button key={spot} type="button" {...common} data-spot={spot} data-thing-ref={thing?.ref}
            data-bounce={bounce === spot || undefined} data-placed={placed === spot || undefined} data-ready={editing && holding ? "" : undefined}
            aria-pressed={editing ? selected === spot : undefined}
            aria-label={editing ? `${SPOT_NAME[spot]}, ${thing ? thing.title : "trống"}` : undefined}
            onClick={() => onSpot(spot, thing)}
            onPointerDown={editing && thing ? (e) => onDrag(e, thing.ref) : undefined}>
            {art}{!editing && <span className="sr-only" data-user-text="">{thing!.title}</span>}
          </button>
        );
      })}

      {!editing && interactive
        ? <button type="button" className={r.lac} style={pos(l.lac)} aria-label="Lạc" data-bounce={bounce === "lac" || undefined} data-placed={placed === "lac" || undefined} onClick={onLac}>{lac}</button>
        : <span className={r.lac} style={pos(l.lac)} data-placed={placed === "lac" || undefined} aria-hidden="true">{lac}</span>}

      {/* Lời nói nằm dưới sàn, không che món bé vừa chạm. */}
      {interactive && !editing && say && <p className={r.bubble} aria-hidden="true" style={{ left: `${((l.lac.x + l.lac.w / 2) / l.W) * 100}%` }} data-user-text="">{say}</p>}
    </div>
  );
}
