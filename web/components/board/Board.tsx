"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import type { BoardView } from "@/lib/tutor/contract.ts";
import { elementBox, elementBoxes, grow, hideRoles, hitShapes, isFresh, isShown, layoutBoard, outlineOf, pickTarget, zoomBox, type Box, type Prim } from "./layout.ts";
import { Glyph } from "./icons.tsx";
import s from "./board.module.css";

export type BoardTap = { targets: string[]; picked: string[]; onTap(id: string): void; right?: string[]; wrong?: string[] };
type Props = { board: BoardView; shown: Set<string> | string[]; fresh?: string[]; focus?: string[]; zoom?: string[]; tap?: BoardTap; className?: string };

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const NONE: string[] = [];
/** Gắn lớp CSS theo chuỗi "ink f1 dash" của phần dựng hình. */
const css = (cls: string) => cls.split(" ").map((c) => s[c] ?? "").filter(Boolean).join(" ");

/** Tên đọc cho trình đọc màn hình khi phần tử không có chữ. */
const NAMES: Record<string, string> = { outline: "cả hình", a: "cạnh", b: "cạnh", c: "cạnh", a2: "cạnh đối", b2: "cạnh đối", h: "chiều cao", m: "đường chéo", n: "đường chéo", r: "bán kính", d: "đường kính", deg: "góc", right: "góc vuông", inside: "phần bên trong", around: "đường viền", mid: "trung điểm", cut: "đường cắt", grid: "lưới ô vuông", row: "một hàng ô", base: "mặt đáy", sides: "mặt bên", layer: "một lớp", net: "hình khai triển", rsq: "hình vuông có cạnh bằng bán kính", line: "dấu gạch ngang", axis: "tia số", text: "câu" };

/** Gộp các khung dính nhau (cùng một dòng chữ). */
function cluster(boxes: Box[]): Box[] {
  const out: Box[] = [];
  for (const b of [...boxes].sort((p, q) => p.y - q.y)) {
    const last = out[out.length - 1];
    if (last && b.y <= last.y + last.h + 8) {
      const x = Math.min(last.x, b.x), y = Math.min(last.y, b.y);
      out[out.length - 1] = { x, y, w: Math.max(last.x + last.w, b.x + b.w) - x, h: Math.max(last.y + last.h, b.y + b.h) - y };
    } else out.push(b);
  }
  return out;
}

export function BoardFigure({ board, shown, fresh = NONE, focus = NONE, zoom = NONE, tap, className }: Props) {
  const root = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(360);
  const [height, setHeight] = useState(0);
  useIso(() => {
    const el = root.current, paper = el?.firstElementChild as HTMLElement | null | undefined;
    if (!el || !paper) return;
    // Đo khi đã rút nội dung khỏi dòng chảy (không dùng display:none vì nét đang vẽ sẽ vẽ lại): chỉ còn kích thước do khung ngoài quy định, nên không tạo vòng lặp đo - vẽ.
    // Khung ngoài không định chiều cao thì đo ra 0 và hình cao theo nội dung.
    const read = () => {
      paper.style.position = "absolute";
      const w = el.clientWidth, h = el.clientHeight;
      paper.style.position = "";
      if (w > 0) setWidth(Math.round(w / 8) * 8);
      setHeight(Math.floor(h / 8) * 8);
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Phần được hỏi chạm thì phải nhìn thấy.
  const visible = new Set([...shown, ...fresh, ...(tap?.targets ?? NONE)]);
  const freshSet = new Set(fresh);
  const hasNet = visible.has("net");
  const asked = tap?.targets.join(" ") ?? "";
  const scene = useMemo(() => layoutBoard(asked ? hideRoles(board, asked.split(" ")) : board, width, new Set(hasNet ? ["net"] : []), height), [board, asked, width, height, hasNet]);
  const parts = scene.items.filter((p) => isShown(p, visible));
  const focused = new Set(focus.filter((id) => parts.some((p) => p.ids.includes(id))));

  // Phóng to: đổi viewBox dần, hết zoom thì trở về.
  const full = `0 0 ${scene.w} ${scene.h}`;
  const z = zoom.length ? zoomBox(scene, zoom, visible) : { x: 0, y: 0, w: scene.w, h: scene.h };
  const target = `${z.x} ${z.y} ${z.w} ${z.h}`;
  const current = useRef<number[] | null>(null);
  useIso(() => {
    const el = svg.current;
    if (!el) return;
    const to = target.split(" ").map(Number), from = current.current;
    const still = !from || window.matchMedia("(prefers-reduced-motion: reduce)").matches || from.every((v, i) => Math.abs(v - to[i]) < 0.5);
    const set = (v: number[]) => { current.current = v; el.setAttribute("viewBox", v.map((n) => n.toFixed(1)).join(" ")); };
    if (still) { set(to); return; }
    set(from);
    let raf = 0, t0 = 0;
    const step = (t: number) => {
      t0 ||= t;
      const k = Math.min(1, (t - t0) / 450), e = 1 - (1 - k) ** 3;
      set(from.map((v, i) => v + (to[i] - v) * e));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, full]);

  // Khóa ổn định theo mã phần tử: số "?" đổi thành số thật thì nét cũ không vẽ lại.
  const seen = new Map<string, number>();
  const keyed = scene.items.map((p) => {
    const k = `${p.t}:${p.ids[0]}`, n = seen.get(k) ?? 0;
    seen.set(k, n + 1);
    return { p, key: `${k}:${n}` };
  }).filter(({ p }) => isShown(p, visible));
  const newCount = keyed.filter(({ p }) => isFresh(p, visible, freshSet)).length;
  let order = 0;

  const draw = ({ p, key }: { p: Prim; key: string }) => {
    const isNew = isFresh(p, visible, freshSet);
    const delay: CSSProperties | undefined = isNew ? { animationDelay: `${((order++ * 0.35) / Math.max(1, newCount)).toFixed(3)}s` } : undefined;
    const lit = p.ids.some((i) => focused.has(i));
    const group = `${s.part}${focused.size ? (lit ? ` ${s.lit}` : ` ${s.dim}`) : ""}`;
    let el;
    if (p.t === "path") el = <path d={p.d} pathLength={isNew && p.draw ? 1 : undefined} className={`${css(p.cls)}${isNew ? ` ${p.draw ? s.draw : s.fade}` : ""}`} style={delay} />;
    else if (p.t === "text") el = (
      <text x={p.x} y={p.y} textAnchor={p.anchor} fontSize={p.size} textLength={p.len} lengthAdjust={p.len ? "spacingAndGlyphs" : undefined}
        className={`${css(p.cls)}${p.bold ? ` ${s.bold}` : ""}${isNew ? ` ${s.fade}` : ""}`} style={delay}>{p.s}</text>
    );
    else if (p.t === "icon") el = <g className={`${css(p.cls)}${isNew ? ` ${s.fade}` : ""}`} style={delay}><Glyph name={p.name} x={p.x} y={p.y} s={p.s} /></g>;
    else el = isNew ? <circle r={8} className={`${s.walker} ${s.walk}`} style={{ offsetPath: `path("${p.d}")` }} /> : null;
    return <g key={key} className={group}>{el}</g>;
  };

  // Vùng chạm tối thiểu 48 px thật, kể cả khi hình bị thu nhỏ.
  const min = 48 / Math.min(1, width / scene.w, height ? height / scene.h : 1);
  const targets = (tap?.targets ?? NONE).map((id) => ({ id, box: elementBox(scene, id, visible) })).filter((t): t is { id: string; box: Box } => !!t.box);
  const used = new Map<string, number>();
  const labelOf = (id: string) => {
    const own = scene.items.filter((p) => p.t === "text" && p.ids[0] === id).map((p) => (p.t === "text" ? p.s : ""));
    const any = own.length ? own : scene.items.filter((p) => p.t === "text" && p.ids.includes(id)).map((p) => (p.t === "text" ? p.s : ""));
    const base = [board.kind === "shape" || board.kind === "solid" || !any.length ? NAMES[id] : "", any.slice(0, 6).join(" ")].filter(Boolean).join(" ") || "phần hình";
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    return n > 1 ? `${base} (${n})` : base;
  };
  // Hình phẳng, hình khối có vùng lồng nhau (viền quanh mảng nền): chạm theo đúng hình dạng, không theo khung chữ nhật.
  const shaped = board.kind === "shape" || board.kind === "solid";
  const hits = tap && shaped ? hitShapes(scene, tap.targets, visible, 1 / Math.min(1.4, width / scene.w, height ? height / scene.h : 9)) : [];
  const pass: CSSProperties | undefined = shaped ? { pointerEvents: "none" } : undefined;
  // Một chỗ duy nhất quyết định cú chạm: đổi tọa độ màn hình sang tọa độ hình rồi chọn phần gần nhất.
  const touch = (e: MouseEvent<SVGSVGElement>) => {
    const m = e.currentTarget.getScreenCTM();
    if (!tap || shaped || !m || e.detail === 0) return;
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const id = pickTarget(at.x, at.y, targets.map((t) => ({ id: t.id, boxes: elementBoxes(scene, t.id, visible) })), min);
    if (id) tap.onTap(id);
  };
  const press = (id: string) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) tap?.onTap(id); }
  };

  return (
    <div ref={root} className={`${s.root}${className ? ` ${className}` : ""}`}>
      <div className={s.paper} style={{ aspectRatio: `${scene.w} / ${scene.h}`, maxWidth: Math.round(scene.w * 1.4) }}>
        <svg ref={svg} className={s.svg} viewBox={full} preserveAspectRatio="xMidYMid meet" role={tap ? "group" : "img"} aria-label={board.alt} onClick={tap ? touch : undefined}>
          <g aria-hidden="true">
            {[...focused].map((id) => {
              // Hình phẳng: sáng theo đúng đường của hình, vẽ quầng nét ở dưới nét.
              const o = board.kind === "shape" ? outlineOf(scene, id, visible) : null;
              if (o) return (
                <g key={id}>
                  {o.lines.map((d, i) => <path key={i} className={s.haloLine} d={d} />)}
                  {o.labels.map((b, i) => <rect key={i} className={s.halo} x={b.x - 4} y={b.y - 3} width={b.w + 8} height={b.h + 6} rx={9} />)}
                </g>
              );
              const b = elementBox(scene, id, visible);
              if (!b || b.w * b.h > scene.w * scene.h * 0.6) return null;
              return <rect key={id} className={s.halo} x={b.x - 6} y={b.y - 6} width={b.w + 12} height={b.h + 12} rx={12} />;
            })}
            {keyed.map(draw)}
            {board.kind === "shape" && [...focused].flatMap((id) => (outlineOf(scene, id, visible)?.areas ?? []).map((d, i) => <path key={`${id}${i}`} className={s.halo} d={d} />))}
          </g>
          {tap && (
            <g>
              {hits.map((h, i) => (
                <path key={i} data-hit={h.id} d={h.d} aria-hidden="true" fill={h.width ? "none" : "transparent"} stroke={h.width ? "transparent" : "none"} strokeWidth={h.width} strokeLinecap="butt"
                  style={{ pointerEvents: h.width ? "stroke" : "fill", cursor: "pointer" }} onClick={() => tap.onTap(h.id)} />
              ))}
              {!shaped && targets.map(({ id, box }) => {
                const h = grow(box, min, min);
                return <rect key={id} className={s.tapHit} x={h.x} y={h.y} width={h.w} height={h.h} aria-hidden="true" />;
              })}
              {targets.map(({ id, box }) => {
                const o = board.kind === "shape" ? outlineOf(scene, id, visible) : null;
                const rings = (board.kind === "sentence" ? cluster(elementBoxes(scene, id, visible)) : [box]).map((b) => grow({ x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8 }, 24, 24));
                const r = rings[0];
                const state = tap.right?.includes(id) ? "right" : tap.wrong?.includes(id) ? "wrong" : tap.picked.includes(id) ? "picked" : "";
                // Dấu đúng/sai: nằm trên đường của hình; mảng nền thì nằm trong mảng.
                const start = o && !o.areas.length ? /^M([\d.-]+) ([\d.-]+)/.exec(o.lines[0]) : null;
                const inner = o?.areas.length ? elementBox(scene, id, visible) : null;
                const bx = Math.max(12, Math.min(scene.w - 12, start ? +start[1] : inner ? inner.x + inner.w * 0.68 : r.x + r.w));
                const by = Math.max(12, start ? +start[2] : inner ? inner.y + inner.h * 0.7 : r.y);
                return (
                  <g key={id} className={`${s.tap}${state ? ` ${s[state]}` : ""}`} role="button" tabIndex={0} aria-pressed={tap.picked.includes(id)}
                    aria-label={`${labelOf(id)}${state === "right" ? ", đúng" : state === "wrong" ? ", chưa đúng" : ""}`} onClick={(e) => { if (shaped || e.detail === 0) tap.onTap(id); }} onKeyDown={press(id)}>
                    {o ? (
                      <g style={pass}>
                        {o.areas.map((d, i) => <path key={i} className={`${s.ring} ${s.area}`} style={pass} d={d} />)}
                        {o.lines.map((d, i) => <path key={i} className={s.band} style={pass} d={d} />)}
                        {o.labels.map((b, i) => <rect key={i} className={s.ring} style={pass} x={b.x - 4} y={b.y - 3} width={b.w + 8} height={b.h + 6} rx={9} />)}
                      </g>
                    ) : rings.map((q, i) => <rect key={i} className={s.ring} style={pass} x={q.x} y={q.y} width={q.w} height={q.h} rx={11} />)}
                    {state && (
                      <g aria-hidden="true" style={pass}>
                        {state === "wrong" ? <rect className={s.badge} x={bx - 11} y={by - 11} width={22} height={22} rx={5} /> : <circle className={s.badge} cx={bx} cy={by} r={11} />}
                        <path className={s.badgeMark} d={state === "right" ? `M${bx - 5} ${by}l3.500 4l6.500 -8` : state === "wrong" ? `M${bx - 4.5} ${by - 4.5}l9 9m0 -9l-9 9` : `M${bx - 2} ${by}h4`} />
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
