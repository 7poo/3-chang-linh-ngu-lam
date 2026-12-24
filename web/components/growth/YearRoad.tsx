"use client";
// Năm = bản đồ con đường qua bốn mùa (docs/29 mục 3). Cảnh vẽ chỉ để nhìn (aria-hidden); nút thật đặt chồng lên, đọc theo tháng 1 → 12.
import { useEffect, useRef, useState } from "react";
import { Lac } from "@/components/Lac";
import { ASPECT_INFO, topicOf, type Aspect } from "@/lib/growth-catalog";
import type { JourneyEvent, Pair, Station, YearView } from "@/lib/growth";
import { dayMonth, fullDay } from "./dates";
import { jitter, roadHeight, roadPath, signBox, stickerBoxes, stoneBox, stonePos, W, STONE } from "./layout";
import { aspectStyle, Art, INK, label, Mark, PALETTE } from "./marks";
import { Season } from "./MonthCalendar";
import y from "./year.module.css";

const num = (m: string) => +m.slice(5, 7);
type Props = { view: YearView; narrow: boolean; onMonth: (month: string) => void; onDay: (date: string) => void };

export function YearRoad({ view, narrow, onMonth, onDay }: Props) {
  const here = useRef<HTMLButtonElement | null>(null);
  const done = useRef<number | null>(null);
  const current = view.stations.find((s) => s.current);
  // Mở ra thì cuộn tới chỗ Lạc đứng (một lần cho mỗi năm).
  useEffect(() => {
    if (done.current === view.year) return;
    done.current = view.year;
    const t = setTimeout(() => here.current?.scrollIntoView({ block: "center" }), 80);
    return () => clearTimeout(t);
  }, [view.year]);
  const lastMonth = view.stations.reduce((n, s) => (s.future ? n : num(s.month)), 0);
  const describe = (s: Station) => {
    const has = s.aspects.length ? `Có chuyện về ${s.aspects.map((a) => label(a).toLowerCase()).join(", ")}` : "Chưa có ai kể";
    return `Tháng ${num(s.month)}. ${has}.${s.current ? " Đang ở đây." : ""}`;
  };

  if (narrow) {
    return (
      <ol className={y.list} aria-label={`Con đường năm ${view.year}`} data-scene="road-list">
        {view.stations.filter((s) => !s.future).map((s) => (
          <li key={s.month}>
            <button type="button" className={y.listStone} data-month={s.month} onClick={() => onMonth(s.month)} aria-label={describe(s)} ref={s.current ? here : undefined}>
              <b>Tháng {num(s.month)}</b>
              <span className={y.listMarks} aria-hidden="true">{s.aspects.map((a) => <Mark key={a} aspect={a} size={20} />)}</span>
            </button>
            {s.milestones.map((m) => (
              <button type="button" key={m.id} className={y.listSign} data-milestone={m.id} onClick={() => onDay(m.date)}><span data-user-text="">{m.text}</span><small>{dayMonth(m.date)}</small></button>
            ))}
          </li>
        ))}
      </ol>
    );
  }

  const H = roadHeight();
  const pct = (x: number) => `${(x / W) * 100}%`;
  const top = (v: number) => `${(v / H) * 100}%`;
  const box = (b: { x: number; y: number; w: number; h: number }) => ({ left: pct(b.x), top: top(b.y), width: pct(b.w), height: top(b.h) });
  return (
    <div className={y.map} data-scene="road" style={{ aspectRatio: `${W} / ${H}` }}>
      <Scenery view={view} height={H} lastMonth={lastMonth} />
      <ol className={y.over} aria-label={`Con đường năm ${view.year}`}>
        {view.stations.map((s) => {
          const m = num(s.month), sign = signBox(m), first = s.milestones[0];
          // Mỗi tháng đổi lượt để cả sáu mảng đều có lúc được dán, không tháng nào cũng ba hình giống nhau.
          const from = s.aspects.length ? (m * 2) % s.aspects.length : 0;
          const stickers = [...s.aspects.slice(from), ...s.aspects.slice(0, from)].slice(0, 3);
          return (
            <li key={s.month}>
              {s.future
                ? <span className={`${y.stone} ${y.future}`} style={box(stoneBox(m))}><span aria-hidden="true">{m}</span><span className="sr-only">Tháng {m}, chưa tới</span></span>
                : <button type="button" className={`${y.stone} ${s.current ? y.now : ""}`} style={box(stoneBox(m))} data-month={s.month} aria-label={describe(s)} aria-current={s.current ? "date" : undefined}
                    ref={s.current ? here : undefined} onClick={() => onMonth(s.month)}>{m}</button>}
              {stickerBoxes(m, stickers.length).map((b, i) => (
                <span key={stickers[i]} className={y.sticker} style={{ ...box(b), ...aspectStyle(stickers[i]), rotate: `${Math.round(jitter(s.month, i) * 24 - 12)}deg` }} aria-hidden="true" data-sticker={stickers[i]}>
                  <Mark aspect={stickers[i]} size={16} />
                </span>
              ))}
              {first && (
                <div className={`${y.signSlot} ${stonePos(m).side === "right" ? y.signLeft : y.signRight}`} style={box(sign)}>
                  <button type="button" className={y.sign} data-milestone={first.id} onClick={() => onDay(first.date)}>
                    <span className={y.pennant} aria-hidden="true" />
                    <span className="sr-only">Cột mốc ngày {dayMonth(first.date)}: </span>
                    <span className={y.signText} data-user-text="">{first.text}</span>
                  </button>
                  {s.milestones.length > 1 && (
                    <button type="button" className={y.plus} onClick={() => onMonth(s.month)} aria-label={`Còn ${s.milestones.length - 1} cột mốc nữa trong tháng ${m}`}>+{s.milestones.length - 1}</button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {current && (
        <span className={y.lac} style={{ left: pct(stonePos(num(current.month)).x - 34), top: top(stonePos(num(current.month)).y - STONE / 2 - 62) }} aria-hidden="true">
          <Lac pose="welcome" size={68} />
        </span>
      )}
    </div>
  );
}

/** Nền bốn mùa, đồi, đường đi. Tất cả theo tọa độ cố định nên lần nào cũng như nhau. */
function Scenery({ view, height: H, lastMonth }: { view: YearView; height: number; lastMonth: number }) {
  const edge = (m: number) => stonePos(m).y - 39; // mép trên của tháng m
  const bands = [
    { to: 0, from: edge(10), fill: "#e8effa" }, // đông (trên cùng)
    { to: edge(10), from: edge(7), fill: "#fdefd2" }, // thu
    { to: edge(7), from: edge(4), fill: "#dff1fb" }, // hè
    { to: edge(4), from: H, fill: "#fdeaf0" }, // xuân
  ];
  const wave = (yy: number) => `M0 ${yy} C60 ${yy - 16} 110 ${yy + 14} 180 ${yy} S300 ${yy - 14} 360 ${yy + 2}`;
  // Chỗ trống bên kia phiến đá (khi tháng không có bảng gỗ) dành cho cảnh mùa.
  const spot = (m: number) => { const b = signBox(m); return { x: b.x + b.w * (0.25 + jitter(`d${m}`) * 0.4), y: b.y + b.h / 2 }; };
  const free = view.stations.filter((s) => !s.milestones.length).map((s) => num(s.month));
  return (
    <svg className={y.scene} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {bands.map((b, i) => <path key={i} d={i === 3 ? `${wave(b.to)} L360 ${H} L0 ${H}Z` : i === 0 ? `M0 0H360V${b.from} ${wave(b.from).replace("M0", "L0")}Z` : `${wave(b.to)} L360 ${b.from} L0 ${b.from}Z`} fill={b.fill} />)}
      {/* đồi xa */}
      {[2, 5, 8, 11].map((m, i) => <path key={m} d={`M${i % 2 ? 180 : -20} ${stonePos(m).y + 40} q60 -54 120 -8 q40 -30 90 8z`} fill={["#f8d5e0", "#c4e3f4", "#f7dfa8", "#d3def2"][i]} />)}
      {/* đường: viền mực, lòng kem; đoạn chưa tới để nét đứt */}
      <path d={roadPath(1, 12)} fill="none" stroke="#9aa8b5" strokeWidth="3" strokeDasharray="3 10" strokeLinecap="round" />
      {lastMonth > 1 && <>
        <path d={roadPath(1, lastMonth)} fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" />
        <path d={roadPath(1, lastMonth)} fill="none" stroke="#fff3d9" strokeWidth="22" strokeLinecap="round" />
        <path d={roadPath(1, lastMonth)} fill="none" stroke="#e3bd7a" strokeWidth="2.5" strokeDasharray="1 14" strokeLinecap="round" />
      </>}
      <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
        {free.map((m) => { const p = spot(m); return <g key={m} transform={`translate(${p.x} ${p.y})`}><Deco month={m} /></g>; })}
        {/* mặt trời và biển của mùa hè nằm ở mép giấy */}
        <path d={`M0 ${edge(4) - 8} q12 -8 24 0 t24 0 t24 0`} fill="none" stroke="#2f7fb8" />
        <path d={`M284 ${edge(5) - 4} q12 -8 24 0 t24 0 t24 0`} fill="none" stroke="#2f7fb8" />
        {/* cổng xuất phát */}
        <g transform={`translate(${stonePos(1).x - 118} ${H - 30})`}>
          <path d="M0 26V-6M70 26V-6" /><path d="M-8 -20h86v18h-86z" fill="#fff" /><circle cx="14" cy="-11" r="3" fill="#e8564a" /><circle cx="35" cy="-11" r="3" fill="#ffc53d" /><circle cx="56" cy="-11" r="3" fill="#4fbf86" />
        </g>
        {/* ngọn cờ đích ở đỉnh */}
        <g transform={`translate(${stonePos(12).x > 180 ? 70 : 290} 44)`}><path d="M0 30V-26" /><path d="M0 -26h34l-10 10 10 10H0z" fill="#e8564a" /><ellipse cx="0" cy="31" rx="16" ry="5" fill="#fff" /></g>
      </g>
    </svg>
  );
}

/** Mỗi tháng một vật nhỏ của mùa: đào, lì xì, mầm; dù, mặt trời, thuyền; lá vàng, đèn ông sao, trăng; mây, khăn len, cây thông. */
function Deco({ month }: { month: number }) {
  const flower = (x: number, yy: number, r: number) => <g transform={`translate(${x} ${yy})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r} cy={Math.sin((a * Math.PI) / 180) * r} r={r * 0.75} fill="#ff9fbd" />)}<circle r={r * 0.5} fill="#ffd257" /></g>;
  switch (month) {
    case 1: return <><path d="M-30 18C-10 14 0 0 28-16M2 4l10 12" fill="none" />{flower(-12, 4, 7)}{flower(26, -16, 8)}{flower(14, 16, 5)}</>;
    case 2: return <><rect x="-13" y="-18" width="26" height="36" rx="4" fill="#e8564a" /><path d="M-13-6L0 3l13-9" fill="none" /><circle cy="4" r="5" fill="#ffd257" />{flower(30, -6, 6)}</>;
    case 3: return <><path d="M0 18V-2" /><path d="M0 0C-4-16-20-16-22-12-20 0-8 4 0 0zM0-6C4-22 18-22 22-18 20-6 10-2 0-6z" fill="#8fd08f" />{flower(34, 8, 5)}</>;
    case 4: return <><path d="M0 22V-8" /><path d="M-24-6a24 20 0 0 1 48 0z" fill="#e8564a" /><path d="M-8-6a8 20 0 0 1 16 0" fill="#fff" /></>;
    case 5: return <><circle r="13" fill="#ffc53d" /><path d="M0-23v5M0 18v5M-23 0h5M18 0h5M-16-16l4 4M12 12l4 4M16-16l-4 4M-12 12l-4 4" fill="none" /></>;
    case 6: return <><path d="M-24 8h48l-10 12h-28z" fill="#fff" /><path d="M0 8V-22l20 24z" fill="#ffd257" /><path d="M-3-16v18h-16z" fill="#8ecdf5" /></>;
    case 7: return <><path d="M-20 10c0-18 16-28 32-24 0 18-14 28-32 24z" fill="#f2a63b" /><path d="M-20 10L4-6" fill="none" /><path d="M16 16c0-10 8-14 16-12 0 10-8 14-16 12z" fill="#e8564a" /></>;
    case 8: return <><path d="M0-22l6 14 15 1-12 10 4 15-13-8-13 8 4-15-12-10 15-1z" fill="#ffd257" /><path d="M0 10v18" /><circle r="5" fill="#e8564a" /></>;
    case 9: return <><circle r="17" fill="#ffe58a" /><circle cx="-5" cy="-4" r="4" fill="#f4cf63" stroke="none" /><circle cx="6" cy="6" r="3" fill="#f4cf63" stroke="none" /><path d="M22 14c0-8 6-11 12-9 0 8-6 11-12 9z" fill="#f2a63b" /></>;
    case 10: return <path d="M-22 12a11 11 0 0 1 3-21 15 15 0 0 1 28-3 12 12 0 0 1 5 24z" fill="#fff" />;
    case 11: return <><path d="M-20-12h36c6 0 8 10 0 12h-36c-8-2-6-12 0-12z" fill="#e8564a" /><path d="M2 0v20h12V0" fill="#e8564a" /><path d="M-8-12v12M6-12v12M2 14h12M5 20v5M11 20v5" fill="none" stroke="#fff3d9" /></>;
    default: return <><path d="M0-24l14 18h-7l12 15h-38l12-15h-7z" fill="#5fae7d" /><path d="M-4 9h8v10h-8z" fill="#a9754a" /><path d="M28-14v12M22-8h12M24-12l8 8M32-12l-8 8" fill="none" stroke="#7b97c9" /></>;
  }
}

/** "Hồi đó ↔ Bây giờ": hai tấm ảnh lấy ngay đặt lệch, nối bằng nét đứt (docs/29 mục 3). */
export function ThenNow({ pairs, seen, onDay }: { pairs: Partial<Record<Aspect, Pair>>; seen: Aspect[]; onDay: (date: string) => void }) {
  const list = Object.values(pairs) as Pair[];
  const [i, setI] = useState(0);
  const start = useRef<number | null>(null);
  const n = list.length;
  const pair = n ? list[((i % n) + n) % n] : null;
  const photo = (e: JourneyEvent, title: string, side: string) => (
    <button type="button" className={`${y.photo} ${side}`} style={aspectStyle(e.aspect)} onClick={() => onDay(e.date)}>
      <span className={y.shot} aria-hidden="true"><Season month={+e.date.slice(5, 7)} /><Art name={topicOf(e.aspect, e.topic)?.art ?? ASPECT_INFO[e.aspect].art} size={48} /></span>
      <b>{title} · {fullDay(e.date)}</b>
      <span data-user-text="">{e.text}</span>
    </button>
  );
  return (
    <section className={y.thenNow} aria-labelledby="hoi-do">
      <h2 id="hoi-do">Hồi đó <span aria-hidden="true">↔</span><span className="sr-only">và</span> Bây giờ</h2>
      {!pair ? (
        <p className={y.nothing}>{seen.length ? "Cần thêm vài chuyện cách nhau một tháng để đặt cạnh nhau. Mình ghi thêm nhé." : "Mình ghi thêm nhé."}</p>
      ) : (
        <>
          <div className={y.pair} data-pair={pair.aspect}
            onPointerDown={(e) => { start.current = e.clientX; }}
            onPointerUp={(e) => { const from = start.current; start.current = null; if (from !== null && Math.abs(e.clientX - from) > 50) setI(i + (e.clientX < from ? 1 : -1)); }}>
            <svg className={y.thread} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M30 20C70 0 30 90 72 76" fill="none" stroke={PALETTE[pair.aspect].deep} strokeWidth="2" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" /></svg>
            {photo(pair.then, "Hồi đó", y.then)}
            {photo(pair.now, "Bây giờ", y.after)}
          </div>
          <div className={y.turn}>
            <button type="button" onClick={() => setI(i - 1)} disabled={n < 2} aria-label="Cặp trước">‹</button>
            <span role="status"><Mark aspect={pair.aspect} size={20} /> {label(pair.aspect)}</span>
            <button type="button" onClick={() => setI(i + 1)} disabled={n < 2} aria-label="Cặp tiếp theo">›</button>
          </div>
        </>
      )}
    </section>
  );
}
