"use client";
// Vẽ tranh (docs/34 mục 5): giấy 4:3 trên bàn gỗ, 8 màu, 3 cỡ bút, hoàn tác, xóa hết, "Treo lên".
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import { Table } from "@/components/child/Table";
import { Icon } from "@/components/Icon";
import { useRoom } from "@/lib/companion/room-client";
import { DRAW_COLORS, DRAW_H, DRAW_W, DRAW_WIDTHS, MAX_DRAWINGS, MAX_POINTS, MAX_STROKES, type Stroke } from "@/lib/companion/room";
import { useStore } from "@/lib/store";
import { DrawingView } from "./DrawingView";
import d from "./draw.module.css";

const COLOR_NAMES = ["Đen xanh", "Đỏ", "Cam", "Vàng", "Xanh lá", "Xanh biển", "Tím", "Nâu"];
const WIDTH_NAMES = ["Nét nhỏ", "Nét vừa", "Nét to"];
const PROMPTS = [
  "Vẽ con vật biết bay", "Vẽ ngôi nhà trong mơ", "Vẽ món con thích ăn", "Vẽ một người bạn", "Vẽ cái cây biết nói",
  "Vẽ xe chạy trên mây", "Vẽ cá dưới biển sâu", "Vẽ bầu trời ban đêm", "Vẽ con rồng hiền", "Vẽ đôi giày biết nhảy",
  "Vẽ khu vườn của con", "Vẽ con mèo đội mũ", "Vẽ một hòn đảo lạ", "Vẽ cầu vồng sau mưa", "Vẽ cả nhà đi chơi",
  "Vẽ chiếc thuyền to", "Vẽ con vật chưa ai thấy", "Vẽ Lạc đang ngủ", "Vẽ bánh sinh nhật", "Vẽ nơi con muốn tới",
  "Vẽ một bông hoa to", "Vẽ con sâu đi học", "Vẽ tàu lên mặt trăng", "Vẽ trò chơi con thích",
];

/** Bỏ điểm thừa (Ramer–Douglas–Peucker) để nét dài không vượt MAX_POINTS. */
function simplify(p: number[], eps = 2.5): number[] {
  const n = p.length / 2;
  if (n < 3) return p;
  const keep = new Set([0, n - 1]);
  const stack: [number, number][] = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const ax = p[a * 2], ay = p[a * 2 + 1], dx = p[b * 2] - ax, dy = p[b * 2 + 1] - ay, len = Math.hypot(dx, dy);
    let far = 0, at = 0;
    for (let i = a + 1; i < b; i++) {
      const px = p[i * 2] - ax, py = p[i * 2 + 1] - ay;
      const dist = len ? Math.abs(px * dy - py * dx) / len : Math.hypot(px, py);
      if (dist > far) { far = dist; at = i; }
    }
    if (far > eps) { keep.add(at); stack.push([a, at], [at, b]); }
  }
  return [...keep].sort((x, y) => x - y).flatMap((i) => [p[i * 2], p[i * 2 + 1]]);
}
/** Số điểm (cặp x, y) đã dùng: cùng cách đếm với máy chủ. */
const used = (s: Stroke[]) => s.reduce((n, x) => n + x.p.length / 2, 0);

export function DrawPad() {
  const { mode, ready } = useStore();
  const room = useRoom(mode, ready);
  const router = useRouter();
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [live, setLive] = useState<Stroke | null>(null);
  const [color, setColor] = useState(0);
  const [width, setWidth] = useState(1);
  const [prompt, setPrompt] = useState<number | null>(null);
  const [ask, setAsk] = useState<{ kind: "clear" } | { kind: "leave"; href: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pen = useRef<Stroke | null>(null);
  const dirty = useRef(false);
  dirty.current = strokes.length > 0;
  // Đề ngẫu nhiên chỉ chọn trên máy bé để bản dựng sẵn không lệch.
  useEffect(() => setPrompt(Math.floor(Math.random() * PROMPTS.length)), []);
  // Đang có nét mà bấm lối khác hoặc đóng trang thì hỏi trước.
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]");
      if (!a || !dirty.current) return;
      e.preventDefault(); e.stopPropagation();
      setAsk({ kind: "leave", href: a.getAttribute("href")! });
    };
    const unload = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); };
    document.addEventListener("click", click, true);
    window.addEventListener("beforeunload", unload);
    return () => { document.removeEventListener("click", click, true); window.removeEventListener("beforeunload", unload); };
  }, []);

  const full = (room.data?.drawings.length ?? 0) >= MAX_DRAWINGS;
  const inkOut = strokes.length >= MAX_STROKES || used(strokes) >= MAX_POINTS;
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number, max: number) => Math.round(Math.min(max, Math.max(0, v)));
    return [clamp(((e.clientX - r.left) / r.width) * DRAW_W, DRAW_W), clamp(((e.clientY - r.top) / r.height) * DRAW_H, DRAW_H)];
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (pen.current || inkOut || e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pen.current = { c: color, w: width, p: at(e) };
    setLive(pen.current); setError("");
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = pen.current;
    if (!s) return;
    const [x, y] = at(e);
    if (Math.hypot(x - s.p[s.p.length - 2], y - s.p[s.p.length - 1]) < 4) return;
    pen.current = { ...s, p: [...s.p, x, y] };
    setLive(pen.current);
  };
  const up = () => {
    const s = pen.current;
    if (!s) return;
    pen.current = null;
    const p = simplify(s.p).slice(0, (MAX_POINTS - used(strokes)) * 2);
    setStrokes([...strokes, { ...s, p }]);
    setLive(null);
  };
  const hang = async () => {
    setBusy(true); setError("");
    const id = await room.addDrawing(strokes);
    if (!id) { setBusy(false); setError("Chưa treo được. Con thử lại nhé."); return; }
    dirty.current = false;
    router.push(`/tien-bo?dat=tranh:${id}`);
  };
  const say = full ? "Đủ 12 tranh rồi, cất bớt nhé."
    : inkOut ? "Giấy kín nét rồi, treo lên nhé."
      : prompt === null ? "Con vẽ gì cũng được." : `${PROMPTS[prompt]}.`;
  const shown = live ? [...strokes, live] : strokes;

  return (
    <Table
      head={<><FocusMode /><KidHeader title="Vẽ tranh" back="/tien-bo" backLabel="Về căn phòng" say={say} /></>}
      sceneLabel="Bàn vẽ"
      scene={
        <div className={d.desk}>
          <div className={d.fit}>
            <div className={d.paper} data-paper="" role="img" aria-label="Giấy vẽ. Vẽ bằng ngón tay hoặc chuột." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <DrawingView strokes={shown} />
            </div>
          </div>
          <Pencils />
        </div>
      }
      say={say}
      dock={
        full ? <Link href="/tien-bo/vuon?loc=tranh" className="btn primary block">Cất bớt tranh</Link>
          : strokes.length > 0 && <button type="button" className="btn primary block" disabled={busy} onClick={() => void hang()}>{busy ? "Đang treo" : "Treo lên"}</button>
      }
    >
      {ask ? (
        <div className={d.ask} role="alertdialog" aria-label={ask.kind === "clear" ? "Xóa hết?" : "Bỏ bức đang vẽ?"} onKeyDown={(e) => { if (e.key === "Escape") setAsk(null); }}>
          <p>{ask.kind === "clear" ? "Xóa hết nét vẽ nhé?" : "Bỏ bức đang vẽ nhé?"}</p>
          <div>
            <button type="button" className="btn primary" autoFocus onClick={() => setAsk(null)}>Vẽ tiếp</button>
            <button type="button" className="btn" onClick={() => {
              if (ask.kind === "clear") setStrokes([]); else { dirty.current = false; router.push(ask.href); }
              setAsk(null);
            }}>{ask.kind === "clear" ? "Xóa hết" : "Bỏ đi"}</button>
          </div>
        </div>
      ) : (
        <>
          <div className={d.colors} role="group" aria-label="Màu bút">
            {DRAW_COLORS.map((c, i) => (
              <button key={c} type="button" aria-label={COLOR_NAMES[i]} aria-pressed={color === i} data-color={i} style={{ background: c }} onClick={() => setColor(i)} />
            ))}
          </div>
          <div className={d.tools}>
            <div className={d.sizes} role="group" aria-label="Cỡ bút">
              {DRAW_WIDTHS.map((w, i) => (
                <button key={w} type="button" aria-label={WIDTH_NAMES[i]} aria-pressed={width === i} data-size={i} onClick={() => setWidth(i)}>
                  <i style={{ width: 8 + i * 8, height: 8 + i * 8, background: DRAW_COLORS[color] }} />
                </button>
              ))}
            </div>
            {strokes.length > 0 && (
              <>
                <button type="button" className={d.tool} data-undo="" onClick={() => setStrokes(strokes.slice(0, -1))}><Icon name="refresh" size={22} />Hoàn tác</button>
                <button type="button" className={d.tool} data-clear="" onClick={() => setAsk({ kind: "clear" })}><Icon name="trash" size={22} />Xóa hết</button>
              </>
            )}
          </div>
          <div className={d.more}>
            <button type="button" onClick={() => setPrompt(((prompt ?? 0) + 1) % PROMPTS.length)}>Đề khác</button>
            <Link href="/tien-bo">Không vẽ được? Chọn đồ có sẵn</Link>
          </div>
        </>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </Table>
  );
}

/** Ống bút trang trí trên bàn. */
function Pencils() {
  return (
    <svg className={d.cup} viewBox="0 0 90 90" aria-hidden="true">
      <g stroke="#253653" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M24 46L14 12l8-4 16 36z" fill="#e8392b" /><path d="M38 46V8l6-7 6 7v38z" fill="#ffc53d" /><path d="M52 46l14-35 9 4-11 33z" fill="#3fa66b" />
        <path d="M18 42h54l-6 44H24z" fill="#3a78c2" /><path d="M20 56h50" fill="none" stroke="#fff" />
      </g>
    </svg>
  );
}
