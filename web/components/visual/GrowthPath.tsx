"use client";
/**
 * GrowthPath: "vườn" của bé, một thân cây đi xuống từ ngày mới nhất. Mỗi ngày CÓ việc là một mắt cây với các hình (mỗi việc hoặc bài một hình).
 * Ngày không có gì thì không vẽ, nên không có ô trống, chuỗi ngày hay cây héo. Không số, không điểm, không xếp hạng.
 * Chạm một hình để xem đó là việc gì (bằng lời của bé); chạm lại để đóng.
 * Props: days (từ gardenDays).
 */
import { useState } from "react";
import { Icon } from "../Icon";
import { gardenDayName, OP_SYMBOL, type GardenDay, type GardenItem } from "./progressLogic.ts";
import k from "../../app/(child)/tien-bo/cua-to.module.css";

const DAYS_AT_FIRST = 4;

export function GrowthPath({ days }: { days: GardenDay[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  if (days.length === 0) return null;
  const shown = all ? days : days.slice(0, DAYS_AT_FIRST);
  return (
    <>
      <ol className={k.vine} aria-label="Vườn của tớ">
        {shown.map((d) => {
          const picked = d.items.find((i) => i.id === open);
          return (
            <li key={d.day} className={k.node}>
              <h2 className={k.day}>{gardenDayName(d.day)}</h2>
              <div className={k.bed}>
                {d.items.map((i) => (
                  <button key={i.id} type="button" className={k.tile} data-type={i.type} aria-expanded={open === i.id} aria-label={i.op ? `${i.label}: ${i.say}` : `${i.label}. ${i.say}`}
                    onClick={() => setOpen(open === i.id ? null : i.id)}>
                    <img src={`/illustrations/${i.art}.svg`} alt="" aria-hidden="true" />
                    {i.op && <span className={k.op} aria-hidden="true">{OP_SYMBOL[i.op]}</span>}
                  </button>
                ))}
              </div>
              {picked && <Detail item={picked} onClose={() => setOpen(null)} />}
            </li>
          );
        })}
      </ol>
      {!all && days.length > shown.length && <button type="button" className={`btn ${k.more}`} onClick={() => setAll(true)}>Xem thêm</button>}
    </>
  );
}

function Detail({ item, onClose }: { item: GardenItem; onClose(): void }) {
  return (
    <div className={k.detail} role="status">
      <div>
        <p className={k.say}>{item.say}</p>
        {item.note && <p className={k.note}>Ba mẹ nhắn: {item.note}</p>}
      </div>
      <button type="button" className={k.close} aria-label="Đóng" onClick={onClose}><Icon name="close" size={22} /></button>
    </div>
  );
}
