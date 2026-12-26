"use client";
// "Đố lại người nhà": bé RA ĐỀ thật bằng vài cú chạm. Mã kiểm đề có lời giải ngay trong lúc bé đặt.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Brain, Custom, GameSpec, Sprites } from "@/lib/lac/contract";
import { cluesFor, fits, suspectsFor, type Suspect } from "@/lib/xuong/clues";
import { solve } from "@/lib/xuong/grid";
import { loadArt, type Art } from "./art";
import { suspect, symbol } from "./scene";
import css from "./xuong.module.css";

export type Puzzle = { brain: Brain; custom?: Custom };
type Props = { spec: GameSpec; sprites: Sprites; onPick: (p: Puzzle) => void; onBack: () => void };

const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export function Builder(props: Props) {
  const { spec, onBack } = props;
  return (
    <div className={css.card} role="dialog" aria-label="Đố lại người nhà" data-testid="challenge">
      <h2>Con ra đề đi!</h2>
      {spec.kind === "tham_tu" ? <Culprit {...props} /> : spec.kind === "duong" ? <Maze {...props} /> : spec.kind === "chay" ? <Numbers {...props} />
        : spec.kind === "mat_ma" ? <Secret {...props} /> : spec.kind === "can" ? <Odd {...props} /> : <Rules {...props} />}
      <button type="button" className={css.second} onClick={onBack}>Quay lại</button>
    </div>
  );
}

function Face({ x, art, look }: { x: Suspect; art: Art; look: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const g = ref.current?.getContext("2d");
      if (!g) return;
      g.clearRect(0, 0, 160, 200);
      suspect(g, art, look, x, { x: 4, y: 4, w: 152, h: 192 });
      // Hình nhân vật nạp chậm hơn một nhịp.
      if (!art.get(look)?.img) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [x, art, look]);
  return <canvas ref={ref} width={160} height={200} aria-hidden="true" />;
}

/** Hình thứ `k` của mật mã, vẽ đúng như trong trò. */
function Symbol({ spec, art, k }: { spec: GameSpec; art: Art; k: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const g = ref.current?.getContext("2d");
      if (!g) return;
      g.clearRect(0, 0, 96, 96);
      symbol(g, spec, art, k, { x: 4, y: 4, w: 88, h: 88 });
      const thing = spec.things[k];
      if (thing && !art.get(thing.id)?.img) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [spec, art, k]);
  return <canvas ref={ref} width={96} height={96} aria-hidden="true" />;
}
function useArt(sprites: Sprites): Art {
  const [art] = useState<Art>(() => new Map());
  useEffect(() => loadArt(art, sprites), [art, sprites]);
  return art;
}
const symbolName = (spec: GameSpec, k: number) => spec.things[k]?.name ?? ["chấm tròn", "ô vuông", "tam giác", "ngôi sao", "trái tim", "kim cương"][k];

/** Mật mã: bé xếp 3 hoặc 4 hình làm dãy bí mật. */
function Secret({ spec, sprites, onPick }: Props) {
  const art = useArt(sprites);
  const [code, setCode] = useState<number[]>([]);
  return (
    <>
      <p className={css.status} role="status">{code.length < 3 ? `Xếp ${3 - code.length} hình nữa` : code.length === 3 ? "Xong được rồi, thêm 1 hình thì khó hơn" : "Đủ 4 hình rồi"}</p>
      <div className={css.slots} role="group" aria-label="Dãy bí mật">
        {[0, 1, 2, 3].map((i) => (
          <button key={i} type="button" aria-label={code[i] === undefined ? `Ô ${i + 1} trống` : `Bỏ ${symbolName(spec, code[i])}`} disabled={code[i] === undefined} onClick={() => setCode(code.filter((_, j) => j !== i))}>
            {code[i] === undefined ? "?" : <Symbol spec={spec} art={art} k={code[i]} />}
          </button>
        ))}
      </div>
      <div className={css.symbols} role="group" aria-label="Chọn hình">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <button key={k} type="button" aria-label={symbolName(spec, k)} disabled={code.length >= 4} onClick={() => setCode([...code, k])}><Symbol spec={spec} art={art} k={k} /></button>
        ))}
      </div>
      <button type="button" className={css.big} disabled={code.length < 3} onClick={() => onPick({ brain: { t: "mat_ma" }, custom: { t: "mat_ma", code } })}>Xong đề</button>
    </>
  );
}

/** Cân: bé chọn món lạ, và nó nặng hơn hay nhẹ hơn. */
function Odd({ spec, sprites, onPick }: Props) {
  const [n, setN] = useState<6 | 9>(9);
  const [odd, setOdd] = useState<number | null>(null);
  const [heavy, setHeavy] = useState(true);
  const thing = spec.things.find((t) => t.good)!;
  const pic = sprites[thing.id];
  return (
    <>
      <p className={css.status} role="status">{odd === null ? "Chạm món con muốn giấu khác cân" : `Món số ${odd + 1} ${heavy ? "nặng" : "nhẹ"} hơn`}</p>
      <div className={css.odds} role="group" aria-label="Chọn món lạ">
        {Array.from({ length: n }, (_, i) => (
          <button key={i} type="button" aria-label={`${thing.name} số ${i + 1}`} aria-pressed={odd === i} onClick={() => setOdd(i)}>
            {pic && <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(pic)}`} alt="" />}<span>{i + 1}</span>
          </button>
        ))}
      </div>
      <div className={css.picks}>
        <div role="group" aria-label="Nặng hay nhẹ">
          <button type="button" aria-pressed={heavy} onClick={() => setHeavy(true)}>Nặng hơn</button>
          <button type="button" aria-pressed={!heavy} onClick={() => setHeavy(false)}>Nhẹ hơn (khó)</button>
        </div>
        <div role="group" aria-label="Số món">
          {([6, 9] as const).map((v) => <button key={v} type="button" aria-pressed={n === v} onClick={() => { setN(v); setOdd(null); }}>{v} món</button>)}
        </div>
      </div>
      <button type="button" className={css.big} disabled={odd === null} onClick={() => onPick({ brain: { t: "can" }, custom: { t: "can", n, odd: odd!, heavy } })}>Xong đề</button>
    </>
  );
}

const describe = (x: Suspect) => {
  const color = ["đỏ", "xanh", "vàng"];
  return `áo ${color[x.shirt]}, ${x.hat < 0 ? "không nón" : `nón ${color[x.hat]}`}${x.glasses ? ", đeo kính" : ""}${x.scarf ? ", quàng khăn" : ""}`;
};

/** Chọn thủ phạm, rồi chọn manh mối đến khi chỉ còn đúng một bạn khớp. */
function Culprit({ spec, sprites, onPick }: Props) {
  const [seed] = useState(newSeed);
  const n = 6 as const;
  const suspects = useMemo(() => suspectsFor({ seed }, n), [seed]);
  const [art] = useState<Art>(() => new Map());
  useEffect(() => loadArt(art, sprites), [art, sprites]);
  const [culprit, setCulprit] = useState<number | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const all = useMemo(() => (culprit === null ? [] : cluesFor(suspects, culprit)), [suspects, culprit]);
  const left = fits({ suspects, clues: all.filter((c) => chosen.includes(c.text)), lies: 0 });
  const ready = left.length === 1 && chosen.length >= 2;
  const look = spec.things.find((t) => t.good)!.id;
  const say = culprit === null ? "Chạm vào bạn làm thủ phạm" : ready ? "Xong! Chỉ còn đúng 1 bạn khớp" : left.length === 1 ? "Chọn thêm 1 manh mối nữa" : `Còn ${left.length} bạn khớp, thêm manh mối nữa`;
  return (
    <>
      <div className={css.suspects} role="group" aria-label="Chọn thủ phạm">
        {suspects.map((x, i) => (
          <button key={i} type="button" aria-label={describe(x)} aria-pressed={culprit === i} className={culprit !== null && !left.includes(i) ? css.out : ""}
            onClick={() => { setCulprit(i); setChosen([]); }}>
            <Face x={x} art={art} look={look} />
          </button>
        ))}
      </div>
      <p className={css.status} role="status">{say}</p>
      {culprit !== null && (
        <div className={css.clues} role="group" aria-label="Manh mối">
          {all.map((c) => (
            <button key={c.text} type="button" aria-pressed={chosen.includes(c.text)} disabled={!chosen.includes(c.text) && chosen.length >= 4}
              onClick={() => setChosen((now) => (now.includes(c.text) ? now.filter((t) => t !== c.text) : [...now, c.text]))}>{c.text}</button>
          ))}
        </div>
      )}
      <button type="button" className={`${css.big} ${css.done}`} disabled={!ready} onClick={() => onPick({ brain: { t: "suy_luan", suspects: n }, custom: { t: "tham_tu", seed, n, culprit: culprit!, clues: chosen } })}>Xong đề</button>
    </>
  );
}

/** Chạm ô trên bàn để đặt món cần lấy hoặc vật cản; mã tìm đường ngắn nhất. */
function Maze({ sprites, spec, onPick }: Props) {
  const size = 4 as const, start = 12, exit = 3;
  const [items, setItems] = useState<number[]>([]);
  const [walls, setWalls] = useState<number[]>([]);
  const path = useMemo(() => solve({ size, start, exit, walls, items }, size * size), [walls, items]);
  const good = spec.things.find((t) => t.good)!, bad = spec.things.find((t) => !t.good)!;
  const tap = (c: number) => {
    if (items.includes(c)) { setItems(items.filter((x) => x !== c)); setWalls([...walls, c]); }
    else if (walls.includes(c)) setWalls(walls.filter((x) => x !== c));
    else if (items.length < 4) setItems([...items, c]);
    else setWalls([...walls, c]);
  };
  const ready = items.length >= 2 && !!path;
  const say = items.length < 2 ? "Chạm ô để đặt ít nhất 2 món. Chạm lần nữa thành vật cản" : path ? `Giải được! Ngắn nhất ${path.length - 1} bước` : "Chưa tới được, bớt vật cản đi";
  const pic = (key: string, fallback: string) => (sprites[key] ? <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sprites[key])}`} alt="" /> : fallback);
  return (
    <>
      <div className={css.maze} role="group" aria-label="Bàn đường đi">
        {Array.from({ length: size * size }, (_, c) => {
          const what = c === start ? "chỗ xuất phát" : c === exit ? "đích" : items.includes(c) ? good.name : walls.includes(c) ? bad.name : "ô trống";
          return (
            <button key={c} type="button" disabled={c === start || c === exit} aria-label={`Ô ${c + 1}: ${what}`} onClick={() => tap(c)}>
              {c === start ? pic("hero", "🙂") : c === exit ? "🏁" : items.includes(c) ? pic(good.id, "⭐") : walls.includes(c) ? pic(bad.id, "⛔") : ""}
            </button>
          );
        })}
      </div>
      <p className={css.status} role="status">{say}</p>
      <button type="button" className={`${css.big} ${css.done}`} disabled={!ready} onClick={() => onPick({ brain: { t: "duong", size, pick: items.length }, custom: { t: "duong", size, start, exit, walls, items } })}>Xong đề</button>
    </>
  );
}

/** Chọn số đầu và số đích; mã xếp cổng sao cho có đường tới. */
function Numbers({ onPick }: Props) {
  const [start, setStart] = useState(5);
  const [target, setTarget] = useState(30);
  const [seed] = useState(newSeed);
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const row = (label: string, value: number, set: (v: number) => void, a: number, b: number) => (
    <div className={css.picks} role="group" aria-label={label}>
      <span>{label}: <b data-testid={label === "Số đầu" ? "start" : "target"}>{value}</b></span>
      <div>{[-10, -1, 1, 10].map((d) => <button key={d} type="button" aria-label={`${label} ${d > 0 ? "thêm" : "bớt"} ${Math.abs(d)}`} onClick={() => set(clamp(value + d, a, b))}>{d > 0 ? `+${d}` : `−${-d}`}</button>)}</div>
    </div>
  );
  return (
    <>
      {row("Số đầu", start, setStart, 1, 50)}
      {row("Số đích", target, setTarget, 2, 200)}
      <button type="button" className={css.big} disabled={start === target} onClick={() => onPick({ brain: { t: "tinh", op: "cong", max: 40 }, custom: { t: "chay", seed, start, target } })}>Xong đề</button>
    </>
  );
}

const NAMES = { con_vat: "Con vật", trai_cay: "Trái cây", do_hoc_tap: "Đồ học tập", phuong_tien: "Xe cộ" } as const;
/** Hứng, ghép, nhảy đá: chọn luật, mã sinh đề. */
function rulesFor(spec: GameSpec): { ask: string; picks: [string, Brain][] }[] {
  if (spec.kind === "bat") return [
    { ask: "Ghép cặp theo bảng nhân", picks: [3, 6, 7, 8].map((n) => [String(n), { t: "tinh", op: "nhan", table: n, max: 90 }]) },
    { ask: "Hay là", picks: [["Cộng đến 50", { t: "tinh", op: "cong", max: 50 }], ["Xếp số bé đến lớn", { t: "day", rule: "cong_deu" }]] },
  ];
  if (spec.kind === "nhay") return [{ ask: "Cá sấu nấp theo dãy nào?", picks: [["Cộng đều", { t: "day", rule: "cong_deu" }], ["Gấp đôi", { t: "day", rule: "nhan_deu" }], ["Xen kẽ", { t: "day", rule: "xen_ke" }], ["Tăng dần", { t: "day", rule: "tang_dan" }]] }];
  return [
    { ask: "Gom cho vừa đúng", picks: [10, 20, 30].map((n) => [String(n), { t: "luat", rule: "tong_bang", n }]) },
    { ask: "Chỉ lấy số chia hết cho", picks: [2, 3, 4, 5].map((n) => [String(n), { t: "luat", rule: "chia_het", n }]) },
    { ask: "Chỉ lấy từ chỉ", picks: (Object.keys(NAMES) as (keyof typeof NAMES)[]).map((group) => [NAMES[group], { t: "tu", group }]) },
  ];
}
function Rules({ spec, onPick }: Props) {
  return (
    <>
      {rulesFor(spec).map((p) => (
        <div key={p.ask} className={css.picks} role="group" aria-label={p.ask}>
          <span>{p.ask}</span>
          <div>{p.picks.map(([name, brain]) => <button key={name} type="button" onClick={() => onPick({ brain })}>{name}</button>)}</div>
        </div>
      ))}
    </>
  );
}
