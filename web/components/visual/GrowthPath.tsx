"use client";
/**
 * GrowthPath: "Kệ của tớ", tủ kệ gỗ. Mỗi điều đã làm là một VẬT đứng trên ván, gom theo ngày bằng thẻ gỗ treo.
 * Ngày không có gì thì không vẽ, nên không có ô trống hay chuỗi ngày. Không số, không điểm, không xếp hạng.
 * Chạm một vật thì phóng to thành thẻ (hộp thoại, Esc để đóng).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gardenDayName, OP_SYMBOL, type GardenDay, type GardenItem } from "./progressLogic.ts";
import { DrawingView } from "../growth/child/DrawingView";
import { propSrc } from "@/lib/companion/arts";
import type { Stroke } from "@/lib/companion/room";
import k from "../../app/(child)/tien-bo/cua-to.module.css";

const DAYS_AT_FIRST = 4;
const BLOCK = { add: "#8fd9c2", sub: "#ffd257", mul: "#ff9d8f", div: "#a9c9f5" } as const;

export function GrowthPath({ days, liked, strokes, detail, empty }: {
  days: GardenDay[];
  /** id vật đã thả tim. */
  liked: ReadonlySet<string>;
  /** Nét vẽ của từng tranh, theo id vật. */
  strokes: ReadonlyMap<string, Stroke[]>;
  /** Các nút trong thẻ phóng to. */
  detail: (item: GardenItem, close: () => void) => ReactNode;
  /** Lối đi khi kệ (hoặc ngăn đang lọc) trống. */
  empty: ReactNode;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const shown = all ? days : days.slice(0, DAYS_AT_FIRST);
  const picked = days.flatMap((d) => d.items).find((i) => i.id === open);
  return (
    <div className={k.cabinet} data-cabinet="">
      {days.length > 0 && (
        <ol className={k.days} aria-label="Kệ của tớ">
          {shown.map((d) => (
            <li key={d.day}>
              <h2 className={k.day}>{gardenDayName(d.day)}</h2>
              <div className={k.bed}>
                {d.items.map((i) => (
                  <button key={i.id} type="button" className={k.thing} data-type={i.type} data-item={i.id} aria-haspopup="dialog"
                    aria-label={i.op ? `${i.label}: ${i.say}` : `${i.label}. ${i.say}`} onClick={() => setOpen(i.id)}>
                    <Art item={i} strokes={strokes.get(i.id)} />
                    {liked.has(i.id) && <Love />}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ol>
      )}
      {!all && days.length > shown.length && <button type="button" className={`btn ${k.more}`} onClick={() => setAll(true)}>Xem thêm</button>}
      {/* Ván còn lại của tủ: đồ trang trí mờ để kệ không trống trơn. */}
      <div className={k.rest}>
        <div className={k.decor} aria-hidden="true">
          {["seed", "globe", "cai-dieu", "blocks", "ruong", "sprout"].map((n) => <img key={n} src={propSrc(n)} alt="" />)}
        </div>
        {days.length === 0 && <div className={k.empty} data-empty-shelf="">{empty}</div>}
      </div>
      {picked && <Zoom item={picked} strokes={strokes.get(picked.id)} onClose={() => setOpen(null)}>{detail(picked, () => setOpen(null))}</Zoom>}
    </div>
  );
}

function Art({ item, strokes }: { item: GardenItem; strokes?: Stroke[] }) {
  if (item.type === "drawing") return <span className={k.frame}><DrawingView strokes={strokes ?? []} /></span>;
  if (item.type === "story") return <span className={k.book}><img src={propSrc(item.art)} alt="" aria-hidden="true" /></span>;
  if (item.type === "note") return <span className={k.paper}><img src={propSrc(item.art)} alt="" aria-hidden="true" /></span>;
  if (item.type === "lesson") {
    return (
      <svg className={k.cube} viewBox="0 0 64 64" aria-hidden="true">
        <g stroke="#253653" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M6 18l10-12h42L48 18z" fill="#fff0d2" /><path d="M48 18L58 6v42L48 61z" fill="#c98f5a" />
          <path d="M6 18h42v43H6z" fill={item.op ? BLOCK[item.op] : "#d9d2f5"} />
        </g>
        <text x="27" y="52" textAnchor="middle" fontSize="38" fontWeight="900" fill="#253653">{item.op ? OP_SYMBOL[item.op] : "?"}</text>
      </svg>
    );
  }
  return <span className={k.stand}><img src={`/illustrations/${item.art}.svg`} alt="" aria-hidden="true" /></span>;
}

const Love = () => (
  <svg className={k.love} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S3 15.5 3 9.2C3 6 5.3 4 8 4c1.8 0 3.2 1 4 2.4C12.800 5 14.200 4 16 4c2.700 0 5 2 5 5.200C21 15.500 12 21 12 21z" fill="#f4628f" stroke="#253653" strokeWidth="2" strokeLinejoin="round" /></svg>
);

function Zoom({ item, strokes, onClose, children }: { item: GardenItem; strokes?: Stroke[]; onClose(): void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!, from = document.activeElement as HTMLElement | null;
    d.showModal();
    return () => { if (d.open) d.close(); if (from?.isConnected) from.focus(); };
  }, []);
  return (
    <dialog ref={ref} className={k.zoom} aria-labelledby="vat-ten" onClose={(e) => { if (!e.currentTarget.open) onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} data-zoom="">
      <div className={k.zoomIn}>
        <div className={k.big} data-type={item.type}><Art item={item} strokes={strokes} /></div>
        <h2 id="vat-ten" data-user-text="">{item.title ?? item.say}</h2>
        <p className={k.date}>{gardenDayName(item.day)}</p>
        {item.note && <p className={k.note} data-user-text="">Ba mẹ nhắn: {item.note}</p>}
        {children}
        <button type="button" className={`btn ${k.close}`} onClick={onClose}>Đóng</button>
      </div>
    </dialog>
  );
}
