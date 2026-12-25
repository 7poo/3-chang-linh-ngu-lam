// Bố cục máy vẽ (docs/36): số nào hợp lệ cũng phải vẽ được, chữ không đè nhau, không ra ngoài khung, đủ to trên điện thoại.
import test from "node:test";
import assert from "node:assert/strict";
import { hitShapes, hideRoles, pickTarget, elementBoxes, layoutBoard, isShown, isFresh, zoomBox, elementBox, type Scene, type Prim } from "../components/board/layout.ts";
import { wrap, textWidth, packLanes, overlaps } from "../components/board/core.ts";
import { SAMPLES, allIds } from "../components/board/samples.ts";
import { FLOW_ICONS, ITEM_ICONS, type BoardView, type Val } from "../lib/tutor/contract.ts";

let seed = 7;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
const pick = <T>(l: readonly T[]) => l[int(0, l.length - 1)];
const list = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const WORDS = ["số", "học", "sinh", "nghiêng", "Trường", "vườn", "quyển", "chiều", "rộng", "nước", "bay", "hơi", "khuỷu", "của", "lớp", "Năm"];
const words = (a: number, b: number) => list(int(a, b), () => pick(WORDS)).join(" ");
const val = (max = 100000, hide = 0.2): Val => {
  if (rnd() < hide) return { s: "?", v: null };
  const v = rnd() < 0.3 ? int(1, 999) / 10 : int(1, pick([9, 99, max]));
  return { s: `${String(v).replace(".", ",")}${rnd() < 0.5 ? " cm" : ""}`, v };
};
const base = { id: "x", alt: "thử" };
const digitsOf = (n: number) => [...String(n)].reverse();

const MAKE: Record<BoardView["kind"], () => BoardView> = {
  bars: () => {
    const rows = list(int(1, 3), (i) => {
      const parts = list(int(1, 5), () => (rnd() < 0.3 ? 0.001 + rnd() * 0.02 : rnd()));
      const sum = parts.reduce((a, b) => a + b, 0), len = i === 0 ? 1 : 0.1 + rnd() * 0.9;
      return { id: `r${i}`, label: words(1, 5), segs: parts.map((p, k) => ({ id: `r${i}s${k}`, w: (p / sum) * len, tag: rnd() < 0.7 ? words(1, 3) : undefined, dashed: rnd() < 0.2, ticks: rnd() < 0.2 ? int(2, 40) : undefined })) };
    });
    const braces = [];
    if (rows.length > 1) braces.push({ id: "v", over: rows.map((r) => r.id), tag: words(1, 3) });
    if (rnd() < 0.6) braces.push({ id: "h", over: [rows[0].id], tag: words(1, 4) });
    if (rnd() < 0.6) braces.push({ id: "k", over: rows[0].segs.slice(-2).map((s) => s.id), tag: words(1, 4) });
    return { ...base, kind: "bars", rows, braces };
  },
  column: () => {
    const op = pick(["+", "−", "×", ":"] as const);
    let a = int(1, 9999999), b = int(1, op === ":" || op === "×" ? 99 : 9999999);
    if (op === "−" && a < b) [a, b] = [b, a];
    const view = { ...base, kind: "column" as const, op, a: String(a), b: String(b), r: [] as string[], carry: [] as string[], p: [] as string[], q: [] as string[], m: [] as { s: string; end: number }[], comma: { a: 0, b: 0, r: 0 } };
    if (op === ":") {
      const d = String(a);
      let cur = 0;
      for (let i = 0; i < d.length; i++) {
        cur = cur * 10 + +d[i];
        if (!view.q.length && cur < b && i < d.length - 1) continue;
        view.q.push(String(Math.floor(cur / b)));
        cur %= b;
        view.m.push({ s: String(i < d.length - 1 ? cur * 10 + +d[i + 1] : cur), end: Math.min(i + 1, d.length - 1) });
      }
      return view;
    }
    view.r = digitsOf(op === "+" ? a + b : op === "−" ? a - b : a * b).map((c) => (rnd() < 0.2 ? "?" : c));
    view.carry = view.r.map(() => (rnd() < 0.3 ? String(int(1, 8)) : ""));
    if (op === "×" && b > 9) view.p = digitsOf(b).map((d) => String(a * +d));
    if (op !== "×" && rnd() < 0.3) view.comma = { a: 1, b: 1, r: 1 };
    return view;
  },
  fraction: () => ({ ...base, kind: "fraction", shape: pick(["bar", "circle", "grid100"] as const), sign: pick(["+", ">", undefined]), items: list(int(1, 4), (i) => ({ id: `f${i}`, num: val(20), den: val(pick([12, 100, 1000])), label: rnd() < 0.5 ? words(1, 6) : undefined })) }),
  line: () => {
    const from = pick([0, int(0, 1000), 10000]), tick = pick([0.1, 1, 5, 100, 10000]), to = from + tick * int(1, 60);
    const at = (): Val => (rnd() < 0.2 ? { s: "?", v: null } : { s: String(from), v: from + rnd() * (to - from) });
    return { ...base, kind: "line", from, to, tick, marks: list(int(0, 4), (i) => ({ id: `m${i}`, at: at(), label: rnd() < 0.5 ? words(1, 4) : undefined })), jumps: list(int(0, 4), (i) => ({ id: `j${i}`, from: at(), to: at(), label: rnd() < 0.7 ? `+${int(1, 500)}` : undefined })) };
  },
  places: () => {
    const n = int(2, 7);
    return { ...base, kind: "places", cols: list(n, (i) => pick(["km", "Trăm nghìn", "Chục", "Đơn vị", "m", "Nghìn"]) + (i ? "" : "")), rows: list(int(1, 4), (i) => ({ id: `r${i}`, label: rnd() < 0.5 ? words(1, 3) : undefined, cells: list(n, () => pick(["0", "5", "?", "", "12"])) })) };
  },
  shape: () => {
    const shape = pick(["rectangle", "square", "triangle", "trapezium", "parallelogram", "rhombus", "circle", "angle", "segment"] as const);
    const dims: Record<string, Val> = {};
    for (const k of shape === "angle" ? ["deg"] : shape === "circle" ? [pick(["r", "d"])] : shape === "rhombus" ? ["m", "n"] : ["a", "b", "c", "h"]) if (rnd() < 0.85) dims[k] = shape === "angle" ? { s: "?", v: rnd() < 0.3 ? null : int(1, 180) } : val(pick([10, 1000, 1000000]));
    if (dims.deg && dims.deg.v !== null) dims.deg.s = String(dims.deg.v);
    return { ...base, kind: "shape", shape, dims, names: rnd() < 0.6 ? "ABCD" : undefined };
  },
  solid: () => {
    const shape = pick(["cube", "cuboid"] as const);
    return { ...base, kind: "solid", shape, dims: { a: val(pick([6, 1000])), b: val(pick([6, 1000])), c: val(pick([6, 1000])) } };
  },
  chart: () => ({ ...base, kind: "chart", unit: rnd() < 0.5 ? "cây" : undefined, data: list(int(1, 9), (i) => ({ id: `d${i}`, label: words(1, 4), value: val() })) }),
  clock: () => ({ ...base, kind: "clock", times: list(int(1, 4), (i) => ({ id: `t${i}`, h: rnd() < 0.2 ? { s: "?", v: null } : { s: "3", v: int(0, 23) }, m: rnd() < 0.2 ? { s: "?", v: null } : { s: "5", v: int(0, 59) }, label: rnd() < 0.6 ? words(1, 5) : undefined })) }),
  items: () => {
    let left = 60;
    const groups = list(int(1, 6), (i) => {
      const n = rnd() < 0.15 ? null : int(0, Math.min(left, pick([5, 12, 60])));
      left -= n ?? 0;
      return { id: `g${i}`, count: { s: n === null ? "?" : String(n), v: n }, label: rnd() < 0.6 ? words(1, 4) : undefined, crossed: n && rnd() < 0.3 ? { s: "1", v: int(1, n) } : undefined };
    });
    return { ...base, kind: "items", icon: pick(ITEM_ICONS), groups };
  },
  sentence: () => {
    const text = `${words(2, 20)}.`, w = text.split(" ");
    const cut = int(1, w.length - 1);
    return { ...base, kind: "sentence", text, spans: [{ id: "s1", quote: w.slice(0, cut).join(" "), role: words(1, 3) }, { id: "s2", quote: w.slice(cut).join(" "), role: words(1, 3) }] };
  },
  flow: () => ({ ...base, kind: "flow", layout: pick(["chain", "cycle", "timeline", "web"] as const), nodes: list(int(2, 8), (i) => ({ id: `n${i}`, text: words(1, 7), icon: rnd() < 0.7 ? pick(FLOW_ICONS) : undefined, time: rnd() < 0.5 ? `Năm ${int(1, 2026)}` : undefined })) }),
  table: () => {
    const n = int(2, 4);
    return { ...base, kind: "table", cols: list(n, () => words(1, 3)), rows: list(int(1, 5), (i) => ({ id: `r${i}`, cells: list(n, () => words(1, 7)) })) };
  },
};

function check(board: BoardView, width: number, where: string): number {
  const scene: Scene = layoutBoard(board, width, new Set(["net"]));
  assert.ok(Number.isFinite(scene.w) && Number.isFinite(scene.h) && scene.w > 0 && scene.h > 0, `${where}: khung`);
  const texts: Extract<Prim, { t: "text" }>[] = [];
  for (const p of scene.items) {
    const { x, y, w, h } = p.box;
    assert.ok([x, y, w, h].every(Number.isFinite), `${where}: số không hữu hạn ${JSON.stringify(p.ids)}`);
    if (p.t === "path" || p.t === "walk") assert.doesNotMatch(p.d, /NaN|Infinity|undefined/, `${where}: đường vẽ`);
    assert.ok(x >= -2 && y >= -2 && x + w <= scene.w + 2 && y + h <= scene.h + 2, `${where}: ra ngoài khung ${p.t} ${p.ids} ${JSON.stringify(p.box)} / ${scene.w}x${scene.h}`);
    if (p.t === "text") texts.push(p);
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    // Hộp chữ cao 1,2 lần cỡ chữ: chạm mép dưới 1,5 đơn vị thì mắt không thấy đè.
    assert.ok(!overlaps(a.box, b.box, -1.5), `${where}: chữ đè nhau "${a.s}" và "${b.s}" ${JSON.stringify([a.box, b.box])}`);
  }
  return texts.length ? Math.min(...texts.map((t) => t.size)) * Math.min(1, width / scene.w) : 99;
}

for (const [kind, make] of Object.entries(MAKE)) {
  test(`bảng ${kind}: 400 bộ số bất kỳ không đè chữ, không tràn khung`, () => {
    let small = 0;
    for (let i = 0; i < 400; i++) {
      const board = make(), width = pick([328, 360, 420, 560, 700]);
      if (check(board, width, `${kind} #${i} @${width} ${JSON.stringify(board)}`) < 13.5) small++;
    }
    // Chỉ những ca cực đoan (bảng 7 cột chữ dài, nhiều ngoặc dọc) mới được phép thu chữ dưới ngưỡng.
    assert.ok(small <= 40, `${kind}: ${small}/400 ca chữ nhỏ hơn 13,5px`);
  });
}

test("mọi ví dụ ở trang xem thử đều đạt và chữ từ 14px ở màn 360", () => {
  for (const s of SAMPLES) for (const w of [336, 640]) assert.ok(check(s.board, w, `${s.name} @${w}`) >= 13.9, `${s.name}: chữ nhỏ ở ${w}`);
});

test("mã phần tử của mỗi loại đều có nét; mã lạ bị bỏ qua", () => {
  for (const s of SAMPLES) {
    const scene = layoutBoard(s.board, 360, new Set(["net"]));
    const shown = new Set([...(s.shown ?? allIds(s.board)), "khong_co"]);
    assert.ok(scene.items.some((p) => isShown(p, shown)), s.name);
    assert.deepEqual(zoomBox(scene, ["khong_co"]), { x: 0, y: 0, w: scene.w, h: scene.h });
    assert.equal(elementBox(scene, "khong_co"), null);
  }
});

test("hình rất dài hay rất mỏng bị kẹp khoảng 1:4, số đo vẫn đúng", () => {
  const scene = layoutBoard({ ...base, kind: "shape", shape: "rectangle", dims: { a: { s: "1 000 m", v: 1000 }, b: { s: "1 m", v: 1 } } }, 360);
  const o = elementBox(scene, "outline")!;
  assert.ok(o.w / o.h > 3.5 && o.w / o.h < 4.5, `${o.w}x${o.h}`);
  assert.ok(scene.items.some((p) => p.t === "text" && p.s === "1 000 m"));
});

test("đoạn tí hon vẫn thấy được, mũi tên chỉ hiện khi đủ hai đầu, nét cũ không vẽ lại", () => {
  const bars = layoutBoard({ ...base, kind: "bars", rows: [{ id: "r", label: "A", segs: [{ id: "s", w: 0.999 }, { id: "t", w: 0.001 }] }] }, 360);
  assert.ok(elementBox(bars, "t")!.w >= 11.9);
  const flow = layoutBoard({ ...base, kind: "flow", layout: "chain", nodes: [{ id: "a", text: "một" }, { id: "b", text: "hai" }] }, 360);
  const arrows = flow.items.filter((p) => p.need);
  assert.ok(arrows.length && arrows.every((p) => !isShown(p, new Set(["b"])) && isShown(p, new Set(["a", "b"]))));
  const shown = new Set(["r", "s", "t"]);
  assert.ok(bars.items.filter((p) => p.ids.includes("s") && p.ids.includes("r")).every((p) => !isFresh(p, shown, new Set(["t"]))));
});

test("ngắt dòng không mất chữ, xếp làn không đè", () => {
  const s = "Chiều dài mảnh vườn hình chữ nhật của bác Năm";
  assert.equal(wrap(s, 17, 90).join(" "), s);
  assert.ok(wrap(s, 17, 90).every((l) => textWidth(l, 17) <= 90));
  const items = list(12, () => ({ cx: int(0, 300), w: int(20, 90) })), pos = packLanes(items, 0, 320);
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (pos[i].lane === pos[j].lane) assert.ok(Math.abs(pos[i].x - pos[j].x) >= (items[i].w + items[j].w) / 2 - 0.01);
});

/** Mọi chuỗi chữ của người soạn trong một bảng. */
function labels(b: unknown, out: string[] = []): string[] {
  if (Array.isArray(b)) b.forEach((v) => labels(v, out));
  else if (b && typeof b === "object") for (const [k, v] of Object.entries(b)) {
    if (["label", "tag", "text", "time", "role"].includes(k) && typeof v === "string") out.push(v);
    else if (["cells", "cols"].includes(k) && Array.isArray(v) && v.every((x) => typeof x === "string")) out.push(...v);
    else labels(v, out);
  }
  return out;
}
const bare = (s: string) => s.split(/\s+/).map((w) => w.replace(/^[.,:;!?]+|[.,:;!?]+$/g, "")).filter(Boolean);

test("không loại hình nào cắt giữa từ (trừ từ rộng hơn cả hình)", () => {
  const whole = (board: BoardView, width: number) => {
    const seen = new Set(layoutBoard(board, width, new Set(["net"])).items.flatMap((p) => (p.t === "text" ? bare(p.s) : [])));
    // Mốc thời gian chỉ được vẽ ở dòng thời gian.
    const drawn = board.kind === "flow" && board.layout !== "timeline" ? { ...board, nodes: board.nodes.map((n) => ({ ...n, time: undefined })) } : board;
    for (const s of labels(drawn)) for (const w of bare(s)) if (textWidth(w, 22, true) < 300) assert.ok(seen.has(w), `${board.kind} @${width}: mất hoặc cắt từ "${w}" ${JSON.stringify(board)}`);
  };
  for (const s of SAMPLES) for (const w of [328, 364, 640]) whole(s.board, w);
  for (const make of Object.values(MAKE)) for (let i = 0; i < 150; i++) whole(make(), pick([328, 364, 560]));
  const long = "photosynthesis";
  whole({ ...base, kind: "table", cols: ["a", long, long, "b"], rows: [{ id: "r", cells: [long, "x", long, long] }] }, 328);
  whole({ ...base, kind: "flow", layout: "chain", nodes: list(8, (i) => ({ id: `n${i}`, text: long, icon: "la" as const })) }, 328);
  assert.deepEqual(wrap(long, 17, 30), [long]);
  assert.deepEqual(wrap("có 100 000 đồng", 17, 40), ["có", "100 000", "đồng"]);
});

test("bảng 7 hàng ở màn 390: tiêu đề còn từ 13px", () => {
  const cols = ["Triệu", "Trăm nghìn", "Chục nghìn", "Nghìn", "Trăm", "Chục", "Đơn vị"];
  const s = layoutBoard({ ...base, kind: "places", cols, rows: [{ id: "so", cells: ["2", "4", "0", "5", "3", "1", "7"] }] }, 364);
  for (const p of s.items) if (p.t === "text") assert.ok(p.size * Math.min(1, 364 / s.w) >= 13, `${p.s} ${p.size} ${s.w}`);
});

test("đang hỏi chạm thì giấu tên vai của phần được hỏi, giữ tên một ký tự", () => {
  const board: BoardView = { ...base, kind: "sentence", text: "Tối qua em học.", spans: [{ id: "a", quote: "Tối qua", role: "lúc nào" }, { id: "b", quote: "em", role: "B" }, { id: "c", quote: "học", role: "làm gì" }] };
  const texts = layoutBoard(hideRoles(board, ["a", "b"]), 364).items.flatMap((p) => (p.t === "text" ? [p.s] : []));
  assert.ok(!texts.includes("lúc nào") && texts.includes("B") && texts.includes("làm gì"), texts.join("|"));
});

test("chạm: phần gần nhất thắng, lề nới không cướp cú chạm trúng phần bên cạnh", () => {
  const sample = (name: string) => SAMPLES.find((s) => s.name === name)!;
  for (const name of ["chạm: đoạn sát nhau", "chạm: tên vai được giấu", "chạm: phần của câu"]) {
    const { board, tap } = sample(name);
    const scene = layoutBoard(hideRoles(board, tap!.targets), 364);
    const targets = tap!.targets.map((id) => ({ id, boxes: elementBoxes(scene, id) })), min = 48 / Math.min(1, 364 / scene.w);
    for (const t of targets) {
      // Đoạn hoặc chữ của chính nó: chạm giữa và sát hai mép đều phải trúng.
      const own = scene.items.filter((p) => (p.own ?? p.ids).includes(t.id) && (p.t === "text" || (p.t === "path" && p.box.h >= 8 && p.box.w >= 8)));
      for (const { box: b } of own) for (const fx of [0.15, 0.5, 0.85]) assert.equal(pickTarget(b.x + b.w * fx, b.y + b.h / 2, targets, min), t.id, `${name} ${t.id} ${fx}`);
    }
    assert.equal(pickTarget(-500, -500, targets, min), null);
  }
});

test("vùng chạm hình phẳng: mảng nền nằm dưới, viền và cạnh nằm trên", () => {
  for (const s of SAMPLES.filter((v) => v.board.kind === "shape" && v.tap)) {
    const hits = hitShapes(layoutBoard(s.board, 364), s.tap!.targets, new Set([...s.shown!, ...s.tap!.targets]), 1);
    for (const id of s.tap!.targets) assert.ok(hits.some((h) => h.id === id), `${s.name}: thiếu ${id}`);
    const last = (id: string) => hits.map((h) => h.id).lastIndexOf(id), area = hits.findIndex((h) => h.id === "inside");
    for (const id of s.tap!.targets) if (id !== "inside" && area >= 0) assert.ok(last(id) > area, `${s.name}: ${id} bị nền đè`);
  }
});
