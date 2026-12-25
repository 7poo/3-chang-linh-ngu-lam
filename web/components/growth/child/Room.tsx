"use client";
// Căn phòng của tớ (docs/34 mục 5): phòng là nội dung, bé bày. Hai bố cục vẽ thật; chỗ quá hẹp hoặc chữ 200% thì thêm danh sách.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { Icon } from "@/components/Icon";
import { EMPTY_ROOM, SPOTS, type Ref, type RoomState, type Spot, type Thing } from "@/lib/companion/room";
import { useRoom } from "@/lib/companion/room-client";
import { useStore } from "@/lib/store";
import { thingLine, useCatalog } from "./room/catalog";
import { LANDSCAPE, PORTRAIT, SPOT_NAME } from "./room/geometry";
import { Scene } from "./room/Scene";
import { ThingArt } from "./room/ThingArt";
import { Tray, type Tab } from "./room/Tray";
import r from "./room.module.css";

const LAC_LINES = ["Phòng này là của con đấy.", "Con bày khéo ghê, mình thích ở đây.", "Hôm nay con muốn đổi gì?", "Mình ngồi đây chơi với con."];

/** list: chỗ quá hẹp tính theo cỡ chữ. wide: màn rộng đủ cho bản ngang. */
function useShape() {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const [shape, setShape] = useState({ list: false, wide: false });
  useEffect(() => {
    if (!el) return;
    const check = () => {
      const em = el.clientWidth / parseFloat(getComputedStyle(el).fontSize);
      setShape({ list: em < 17, wide: window.innerWidth >= 900 && em >= 40 });
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    const mo = new MutationObserver(check);
    mo.observe(document.head, { childList: true, subtree: true });
    mo.observe(document.documentElement, { attributes: true });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, [el]);
  return [setEl, shape] as const;
}

/** header: đầu trang của màn ngắm. dat: món được mang tới để đặt (?dat=). */
export function Room({ header, dat }: { header: ReactNode; dat: string | null }) {
  const { ready, mode, consent, childJournal } = useStore();
  const router = useRouter();
  const api = useRoom(mode, ready);
  const catalog = useCatalog(api.data);
  const journal = ready && !!consent.growthJournal;
  const [sizer, { list, wide }] = useShape();
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<Tab>("tuong");
  const [holding, setHolding] = useState<Ref | null>(null);
  const [selected, setSelected] = useState<Spot | null>(null);
  const [say, setSay] = useState("");
  const [bounce, setBounce] = useState<string | null>(null);
  const [placed, setPlaced] = useState<string | null>(null);
  const [ghost, setGhost] = useState<{ thing: Thing; x: number; y: number } | null>(null);
  const turn = useRef(0), dragged = useRef(false), arrived = useRef(false), opened = useRef(false);
  const placedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneRef = useRef<HTMLButtonElement>(null), openRef = useRef<HTMLButtonElement>(null), rootRef = useRef<HTMLDivElement>(null);
  const room = api.data?.room ?? EMPTY_ROOM;
  const loaded = !!api.data;

  const triggerPlaced = useCallback((who: string) => {
    if (placedTimer.current !== null) clearTimeout(placedTimer.current);
    setPlaced(null);
    requestAnimationFrame(() => {
      setPlaced(who);
      placedTimer.current = setTimeout(() => {
        setPlaced(null);
        placedTimer.current = null;
      }, 360);
    });
  }, []);

  useEffect(() => () => {
    if (placedTimer.current !== null) clearTimeout(placedTimer.current);
  }, []);

  const change = (patch: Partial<RoomState>) => {
    api.save({ ...room, ...patch });
    if ("wear" in patch) triggerPlaced("lac");
  };
  const setRoot = useCallback((el: HTMLDivElement | null) => { rootRef.current = el; sizer(el); }, [sizer]);
  const dropQuery = () => { if (dat) router.replace("/tien-bo", { scroll: false }); };
  const speak = (text: string, who: string) => {
    setSay(text);
    setBounce(null);
    requestAnimationFrame(() => setBounce(who));
  };
  useEffect(() => {
    if (!say) return;
    const t = setTimeout(() => { setSay(""); setBounce(null); }, 5000);
    return () => clearTimeout(t);
  }, [say]);

  // ?dat=<ref>: vào thẳng chế độ bày với món cầm sẵn, khi món đã tra ra được.
  useEffect(() => {
    if (arrived.current || !dat || !loaded || !catalog.find(dat as Ref)) return;
    arrived.current = true;
    setEditing(true); setTab("do"); setHolding(dat as Ref);
  }, [dat, loaded, catalog]);

  // Tiêu điểm theo chế độ: vào bày thì tới "Xong", ra thì về "Bày phòng".
  useEffect(() => {
    if (editing) { opened.current = true; doneRef.current?.focus(); }
    else if (opened.current) openRef.current?.focus();
  }, [editing]);

  const close = () => { setEditing(false); setHolding(null); setSelected(null); dropQuery(); };

  const place = (spot: Spot, ref: Ref) => {
    const spots = { ...room.spots };
    const from = SPOTS.find((s) => spots[s] === ref);
    if (from === spot) { setHolding(null); setSelected(null); return; }
    // Kéo từ chỗ này sang chỗ có đồ thì hai món đổi chỗ.
    if (from) { if (spots[spot]) spots[from] = spots[spot]; else delete spots[from]; }
    spots[spot] = ref;
    change({ spots });
    setHolding(null); setSelected(null);
    triggerPlaced(spot);
    dropQuery();
  };
  const remove = () => {
    const spot = selected ?? SPOTS.find((s) => room.spots[s] === holding);
    if (!spot) return;
    const spots = { ...room.spots };
    delete spots[spot];
    change({ spots });
    setSelected(null); setHolding(null);
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>(`[data-spot="${spot}"]`)?.focus());
  };

  const onSpot = (spot: Spot, thing: Thing | null) => {
    if (dragged.current) { dragged.current = false; return; }
    if (!editing) { if (thing) speak(thingLine(thing, turn.current++), spot); return; }
    if (holding) return place(spot, holding);
    setSelected(selected === spot ? null : spot);
    setTab("do");
  };
  const onPick = (ref: Ref) => {
    if (dragged.current) { dragged.current = false; return; }
    if (selected) return place(selected, ref);
    setHolding(holding === ref ? null : ref);
  };
  /** Kéo thả bằng pointer events; chạm vẫn là đường chính. */
  const onDrag = (e: PointerEvent, ref: Ref) => {
    const thing = catalog.find(ref);
    if (!thing || e.button !== 0) return;
    const el = e.currentTarget as HTMLElement;
    const x0 = e.clientX, y0 = e.clientY;
    let moved = false;
    dragged.current = false;
    const move = (ev: globalThis.PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return;
      if (!moved) { moved = true; setHolding(ref); setSelected(null); }
      setGhost({ thing, x: ev.clientX, y: ev.clientY });
    };
    const end = (ev: globalThis.PointerEvent) => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      if (!moved) return;
      setGhost(null);
      dragged.current = true;
      setTimeout(() => { dragged.current = false; }, 50);
      const spot = ev.type === "pointerup" ? (document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-spot]") as HTMLElement | null)?.dataset.spot : undefined;
      if (spot) place(spot as Spot, ref); else setHolding(null);
    };
    el.setPointerCapture(e.pointerId);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  };

  const inRoom = holding ? SPOTS.some((s) => room.spots[s] === holding) : false;
  const canRemove = selected ? !!room.spots[selected] : inRoom;
  const line = holding ? "Con đặt ở đâu?" : selected ? "Chọn một món nhé." : tab === "do" ? "Chạm chỗ sáng hoặc một món." : "Con thích cái nào?";
  const scene = (
    <Scene layout={wide ? LANDSCAPE : PORTRAIT} room={room} catalog={catalog} editing={editing} interactive={!list}
      journal={journal} hasMail={childJournal.hasNewMail} selected={selected} holding={holding} bounce={bounce} placed={placed} say={say}
      onSpot={onSpot} onLac={() => speak(LAC_LINES[turn.current++ % LAC_LINES.length], "lac")} onDrag={onDrag} />
  );
  const things = SPOTS.flatMap((s) => { const t = catalog.find(room.spots[s]); return t ? [{ spot: s, t }] : []; });

  return (
    <div ref={setRoot} className={`${r.root} ${editing ? r.editing : ""} ${wide ? r.wide : ""} ${list ? r.narrow : ""}`}
      data-room={list ? "list" : "scene"} data-mode={editing ? "bay" : "ngam"}
      onKeyDown={(e) => { if (e.key !== "Escape" || !editing) return; if (holding || selected) { setHolding(null); setSelected(null); } else close(); }}>
      {editing ? <FocusMode /> : header}
      <p className="sr-only" role="status">{editing ? "" : say}</p>
      {api.failed && <p role="status" className={r.problem}>Chưa mở được phòng. <button type="button" className="btn" onClick={() => void api.reload()}>Thử lại</button></p>}
      {!editing && journal && childJournal.failed && <p role="status" className={r.problem}>Chưa xem được thư. <button type="button" className="btn" onClick={() => void childJournal.reload()}>Thử lại</button></p>}

      <div className={r.stage} aria-label="Căn phòng của tớ" role="group">{scene}</div>

      {editing ? (
        <section className={r.panel} aria-label="Bày phòng">
          <div className={r.bar}>
            <p role="status">{line}</p>
            <Link href="/gioi-thieu/nguoi-lon" className={r.help} aria-label="Tìm người lớn" title="Tìm người lớn"><Icon name="hand" size={26} /></Link>
            <button type="button" ref={doneRef} className={r.done} onClick={close}><Icon name="check" size={22} />Xong</button>
          </div>
          {api.data && !api.data.remember && <p className={r.hint}>Đóng máy là mình quên. Nhờ ba mẹ bật nhớ nhé.</p>}
          {api.saveError && <p role="alert" className={r.problem}>Chưa lưu được. Con thử lại nhé.</p>}
          {list && (
            <ul className={r.spotList}>
              {SPOTS.map((s) => (
                <li key={s}><button type="button" data-spot={s} aria-pressed={selected === s} onClick={() => onSpot(s, catalog.find(room.spots[s]))}>
                  <b>{SPOT_NAME[s]}</b><span data-user-text="">{catalog.find(room.spots[s])?.title ?? "trống"}</span>
                </button></li>
              ))}
            </ul>
          )}
          <Tray tab={tab} onTab={(t) => { setTab(t); if (t !== "do") { setHolding(null); setSelected(null); } }} room={room} onChange={change}
            catalog={catalog} holding={holding} onPick={onPick} onDrag={onDrag} canRemove={canRemove} onRemove={remove} />
        </section>
      ) : (
        <>
          {list && (
            <ul className={r.list}>
              <li><Link href="/tien-bo/vuon" data-thing="shelf">Kệ của tớ</Link></li>
              {journal && <li><Link href="/tien-bo/thu" data-thing="mail">Thư{childJournal.hasNewMail && " có thư mới"}</Link></li>}
              {things.map(({ spot, t }) => (
                <li key={spot}><button type="button" data-spot={spot} onClick={() => speak(thingLine(t, turn.current++), spot)}><ThingArt thing={t} /><span data-user-text="">{t.title}</span></button></li>
              ))}
              {say && <li className={r.said} aria-hidden="true">{say}</li>}
            </ul>
          )}
          <div className={r.actions}>
            <button type="button" ref={openRef} className={r.decorate} disabled={!loaded} onClick={() => { setSay(""); setEditing(true); }}>
              <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><g stroke="#253653" strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round"><path d="M19 17L28 4l1 1-7 15z" fill="#fff" /><path d="M13 16c5-1 9 3 8 8-2 6-11 6-18 4 5-3 3-11 10-12z" fill="#3a78c2" /></g></svg>Bày phòng
            </button>
            <Link href="/gioi-thieu" className={r.about}><Icon name="shield" size={20} />Lạc là AI</Link>
          </div>
        </>
      )}
      {ghost && <span className={r.ghost} style={{ left: ghost.x, top: ghost.y }} aria-hidden="true"><ThingArt thing={ghost.thing} /></span>}
    </div>
  );
}
