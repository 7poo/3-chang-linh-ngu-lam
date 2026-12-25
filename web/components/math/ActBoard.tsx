"use client";
// Bàn diễn (docs/34 mục 6): hạt nằm trên bàn, tay bé làm, hạt bay sang chỗ mới. Không in kết quả ở bất cứ đâu.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import type { LessonPicture } from "@/lib/api";
import { act, isDone, startAct, tierOf, undo, type ActState, type Move } from "@/lib/math-act";
import { sceneOf, type Rect, type Zone } from "./layout";
import { Bars } from "./Bars";
import c from "./act.module.css";

type Props = { picture: LessonPicture; still?: boolean; onDone?: () => void; onSay?: (line: string) => void };

const START = (p: LessonPicture): string => {
  if (tierOf(p) === "bar") return "Số lớn nên mình dùng thanh. Con chạm nhé.";
  switch (p.kind) {
    case "join": return "Đẩy hai đống vào chung một khay nhé.";
    case "rest": return `Chạm hoặc vuốt để cho đi ${p.part} hạt.`;
    case "share": return "Chạm từng đĩa, hoặc chia một vòng.";
    case "fit": return `Gói mỗi túi ${p.each} hạt nhé.`;
    case "groups": return `Thêm từng nhóm, nhóm nào cũng ${p.each} hạt.`;
    default: return "Ghép mỗi hạt trên với một hạt dưới.";
  }
};
const FINISH: Record<LessonPicture["kind"], string> = {
  join: "Chung một khay rồi. Con đếm thử nhé.",
  rest: "Cho đi đủ rồi. Con đếm phần còn lại.",
  share: "Chia xong rồi. Con đếm một đĩa nhé.",
  fit: "Gói hết rồi. Con đếm số túi nhé.",
  groups: "Đủ nhóm rồi. Con đếm tất cả nhé.",
  more: "Phần dư nổi lên rồi. Con đếm hàng dưới.",
  less: "Phần dư nổi lên rồi. Con đếm hàng dưới.",
};
/** Nói việc vừa xảy ra. */
function happened(p: LessonPicture, m: Move, before: ActState, after: ActState): string {
  if (after.pieces.length > before.pieces.length) return "Đổi thanh chục thành mười hạt lẻ.";
  if (m.t === "all") return "Làm nốt phần còn lại.";
  if (p.kind === "join") return m.t === "take" ? "Thêm một hạt vào khay." : "Đẩy một đống vào khay.";
  if (p.kind === "rest") return "Cho đi thêm một phần.";
  if (p.kind === "share") return m.t === "deal" && !before.pieces.some((x) => x.ten && x.at === "pile") ? "Một đĩa thêm một hạt." : "Mỗi đĩa thêm một phần bằng nhau.";
  if (p.kind === "fit") return "Gói xong một túi.";
  if (p.kind === "groups") return "Thêm một nhóm.";
  return "Ghép thêm một đôi.";
}
const describe = (p: LessonPicture): string => {
  switch (p.kind) {
    case "join": return `Hạt: ${p.parts[0]} và ${p.parts[1]} chung một khay. Tất cả là dấu hỏi.`;
    case "rest": return `Hạt: có ${p.whole}, cho đi ${p.part}. Phần còn lại là dấu hỏi.`;
    case "share": return `Hạt: ${p.whole} chia vào ${p.parts} đĩa bằng nhau. Mỗi đĩa là dấu hỏi.`;
    case "fit": return `Hạt: ${p.whole} gói vào các túi, mỗi túi ${p.each}. Số túi là dấu hỏi.`;
    case "groups": return `Hạt: ${p.groups} nhóm, mỗi nhóm ${p.each}. Tất cả là dấu hỏi.`;
    default: return `Hạt: hàng trên ${p.base}, hàng dưới ${p.kind === "more" ? "nhiều" : "ít"} hơn ${p.diff} và là dấu hỏi.`;
  }
};
const px = (r: Rect): CSSProperties => ({ width: r.w, height: r.h, transform: `translate(${r.x}px, ${r.y}px)` });

export function ActBoard(p: Props) {
  // Đổi hình thì bày lại từ đầu.
  return <Stage key={JSON.stringify(p.picture)} {...p} />;
}

function Stage({ picture: p, still = false, onDone, onSay }: Props) {
  const [s, setS] = useState<ActState>(() => (still ? act(p, startAct(p), { t: "all" }) : startAct(p)));
  const [news, setNews] = useState("");
  const [size, setSize] = useState({ w: 0, h: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const tools = useRef<HTMLDivElement>(null);
  const live = useRef(s);
  const dragging = useRef(false);
  const told = useRef(false);
  const cb = useRef({ onDone, onSay });
  cb.current = { onDone, onSay };
  const done = isDone(p, s);
  const bar = tierOf(p) === "bar";

  useEffect(() => { if (!still) cb.current.onSay?.(START(p)); }, [p, still]);
  useEffect(() => {
    const el = stage.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const commit = (next: ActState, line: string) => {
    live.current = next;
    setS(next);
    setNews(line);
  };
  const go = (m: Move) => {
    const before = live.current;
    const next = act(p, before, m);
    if (next === before) {
      if (m.t === "deal" && !isDone(p, before)) { setNews("Đĩa này đang nhiều hơn."); cb.current.onSay?.("Đĩa khác đang ít hơn, chia cho nó trước."); }
      return;
    }
    commit(next, happened(p, m, before, next));
    if (!isDone(p, next)) return;
    cb.current.onSay?.(FINISH[p.kind]);
    if (!told.current) { told.current = true; cb.current.onDone?.(); }
  };
  // Nút vừa bấm biến mất thì tiêu điểm về nút còn lại hoặc về bàn.
  useEffect(() => {
    if (still || !s.prev || document.activeElement !== document.body) return;
    (tools.current?.querySelector("button") ?? stage.current)?.focus();
  }, [s, still]);

  const beadAt = (el: Element | null) => el?.closest<HTMLElement>("[data-bead]")?.dataset.bead;
  /** Chạm một hạt: gộp và bớt thì đúng hạt đó đi; các kiểu khác thì đi một nhịp. */
  const touch = (id: string) => go(p.kind === "join" || p.kind === "rest" ? { t: "take", id } : { t: "step" });

  const scene = size.w && !bar ? sceneOf(p, s, size.w, size.h, still, done) : null;
  const was = new Map(s.prev?.pieces.map((x) => [x.id, x.at]) ?? []);
  let order = 0;
  const nextGhost = scene?.zones.find((z) => z.look === "ghost")?.key;
  const zoneAct = (z: Zone): { name: string; run: () => void } | null => {
    if (still || done) return null;
    if (p.kind === "join" && (z.key === "a" || z.key === "b")) return s.pieces.some((x) => x.at === z.key) ? { name: `Đẩy đống ${z.tag} vào khay`, run: () => go({ t: "push", from: z.key as "a" | "b" }) } : null;
    if (p.kind === "share" && z.box) return { name: `Đĩa ${z.box}: thêm một hạt`, run: () => go({ t: "deal", box: z.box! }) };
    if ((p.kind === "fit" || p.kind === "groups") && z.key === nextGhost) return { name: p.kind === "fit" ? "Gói một túi" : "Thêm một nhóm", run: () => go({ t: "step" }) };
    return null;
  };

  const main: { label: string; run: () => void }[] = [];
  if (!still && !done) {
    const step = (label: string) => main.push({ label, run: () => go({ t: "step" }) });
    const all = (label: string) => { if (s.moved) main.push({ label, run: () => go({ t: "all" }) }); };
    if (bar) main.push({ label: { join: "Gộp lại", rest: "Cho đi", share: "Chia đều", fit: "Cắt từng phần", groups: "Xếp các nhóm", more: "Ghép đôi", less: "Ghép đôi" }[p.kind], run: () => go({ t: "all" }) });
    else if (p.kind === "join") (["a", "b"] as const).forEach((from, i) => { if (s.pieces.some((x) => x.at === from)) main.push({ label: `Đẩy đống ${p.parts[i]}`, run: () => go({ t: "push", from }) }); });
    else if (p.kind === "rest") { step("Cho đi một"); main.push({ label: `Cho đi đủ ${p.part}`, run: () => go({ t: "all" }) }); }
    else if (p.kind === "share") { step("Chia một vòng"); all("Chia nốt"); }
    else if (p.kind === "fit") { step("Gói một túi"); all("Gói hết"); }
    else if (p.kind === "groups") { step("Thêm một nhóm"); all("Thêm hết"); }
    else { step("Ghép một đôi"); all("Ghép hết"); }
  }

  return (
    <div className={`${c.board} ${still ? c.still : ""}`} data-act-board="">
      <div ref={stage} className={c.stage} tabIndex={-1} role={still ? "img" : "group"} aria-label={still ? describe(p) : "Bàn hạt"}
        onPointerDown={still ? undefined : (e) => {
          const id = beadAt(e.target as Element);
          if (!id) return;
          e.preventDefault();
          (e.target as Element).releasePointerCapture?.(e.pointerId);
          dragging.current = true;
          touch(id);
        }}
        onPointerMove={still ? undefined : (e) => {
          if (!dragging.current || !(p.kind === "join" || p.kind === "rest" || p.kind === "more" || p.kind === "less")) return;
          const id = beadAt(document.elementFromPoint(e.clientX, e.clientY));
          if (id) touch(id);
        }}
        onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }} onPointerLeave={() => { dragging.current = false; }}>
        {bar && <Bars p={p} done={s.moved} />}
        {scene?.zones.map((z) => {
          const a = zoneAct(z);
          const body = z.tag && <span className={`${c.tag} ${z.tag === "+" ? c.plus : ""}`} aria-hidden="true">{z.tag}</span>;
          const cls = `${c.zone} ${c[z.look]} ${z.h < 80 ? c.small : ""}`;
          return a
            ? <button key={z.key} type="button" className={`${cls} ${c.tap}`} style={px(z)} aria-label={a.name} onClick={a.run}>{body}</button>
            : <div key={z.key} className={cls} style={px(z)} aria-hidden="true">{body}</div>;
        })}
        {scene?.holes.map((h, i) => <span key={i} className={c.hole} style={px(h)} aria-hidden="true"><i /></span>)}
        {scene?.links.map((l, i) => <span key={i} className={c.link} style={px(l)} aria-hidden="true" />)}
        {scene?.spots.map((x) => {
          const moved = was.size > 0 && was.get(x.piece.id) !== x.piece.at;
          const movable = !still && !done && (x.piece.at === "pile" || x.piece.at === "a" || x.piece.at === "b" || x.piece.at === "top" || x.piece.at === "bot");
          return (
            <span key={x.piece.id} data-bead={movable ? x.piece.id : undefined} aria-hidden="true"
              className={`${c.spot} ${movable ? c.movable : ""} ${x.lift ? c.lift : ""} ${x.piece.at === "gone" ? c.away : ""}`}
              style={{ ...px(x), transitionDelay: moved ? `${Math.min(order++ * 35, 350)}ms` : "0ms" }}>
              <i className={`${x.piece.ten ? c.rod : c.bead} ${x.piece.tone === "cam" ? c.cam : ""}`} />
            </span>
          );
        })}
        {scene?.tags.map((t) => <span key={t.x + t.y} className={`${c.float} ${c[t.x]} ${c[t.y]}`} aria-hidden="true">{t.text}</span>)}
      </div>
      {!still && (
        <div className={c.tools} ref={tools}>
          {main.map((b) => <button key={b.label} type="button" className={c.btn} onClick={b.run}>{b.label}</button>)}
          {s.prev && <button type="button" className={c.undo} aria-label="Lùi một bước" onClick={() => commit(undo(live.current), "Lùi một bước.")}><Icon name="undo" /></button>}
        </div>
      )}
      <p className={c.sr} aria-live="polite">{news}</p>
    </div>
  );
}
export { StoryPicker } from "./StoryPicker";
