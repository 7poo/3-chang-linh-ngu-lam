// docs/38 "Mưu": bàn của bốn kiểu phải TÍNH TRƯỚC (cổng số, đá trên suối, ghép cặp, xếp thứ tự).
// Mã sinh, mã duyệt hết mọi cách đi: luôn có lời giải, và chọn bừa hiếm khi trúng.
import type { Brain } from "../lac/contract.ts";
import { int, pickOne, rand, shuffle, type Seeded } from "./rng.ts";

type Tinh = Extract<Brain, { t: "tinh" }>;

// ---------- "Con số lớn lên" ----------
export type Gate = { op: "+" | "−" | "×" | ":"; k: number };
export type Gates = { start: number; target: number; rows: Gate[][] };
export const applyGate = (v: number, g: Gate): number => (g.op === "+" ? v + g.k : g.op === "−" ? v - g.k : g.op === "×" ? v * g.k : v / g.k);
export const gateText = (g: Gate) => `${g.op}${g.k}`;

/** Giá trị cuối của MỌI đường; null nếu có đường ra số âm, số lẻ hay quá lớn. */
export function allEnds(start: number, rows: Gate[][], top = 999): number[] | null {
  let now = [start];
  for (const row of rows) {
    const next: number[] = [];
    for (const v of now) for (const g of row) {
      const x = applyGate(v, g);
      if (!Number.isInteger(x) || x < 0 || x > top) return null;
      next.push(x);
    }
    now = next;
  }
  return now;
}

function gatePool(s: Seeded, b: Tinh): { start: () => number; pool: () => Gate } {
  const t = b.table ?? int(s, 2, 5);
  const add = (k: number): Gate => ({ op: "+", k }), sub = (k: number): Gate => ({ op: "−", k });
  const small = Math.max(4, Math.min(20, Math.round(b.max / 5)));
  if (b.op === "nhan") {
    return { start: () => t * int(s, 1, 4), pool: () => pickOne(s, [{ op: "×", k: 2 }, { op: "×", k: 3 }, add(t * int(s, 1, 4)), sub(t * int(s, 1, 2)), add(t * int(s, 1, 4))] as Gate[]) };
  }
  if (b.op === "chia") {
    return { start: () => t * pickOne(s, [12, 18, 24, 30, 36]), pool: () => pickOne(s, [{ op: ":", k: 2 }, { op: ":", k: 3 }, { op: ":", k: t }, add(t * int(s, 1, 4)), sub(t * int(s, 1, 3)), { op: "×", k: 2 }] as Gate[]) };
  }
  if (b.op === "tru") {
    return { start: () => int(s, 5, 9) * small, pool: () => (rand(s) < 0.65 ? sub(int(s, 2, small * 2)) : add(int(s, 2, small))) };
  }
  return { start: () => int(s, 1, small), pool: () => { const r = rand(s); return r < 0.65 ? add(int(s, 2, small)) : r < 0.85 ? sub(int(s, 1, small)) : { op: "×", k: 2 }; } };
}

export function makeGates(s: Seeded, b: Tinh, level: number, extraRow: boolean): Gates {
  const depth = Math.min(5, [3, 3, 4, 4, 5][Math.min(5, Math.max(1, level)) - 1] + (extraRow ? 1 : 0)), width = level >= 3 ? 3 : 2;
  const limit = level <= 1 ? 0.3 : 0.15;
  const make = gatePool(s, b);
  // Số phải nhẩm được: lớp nhỏ không quá 150.
  const top = level <= 2 ? 150 : 300;
  for (let attempt = 0; attempt < 600; attempt++) {
    const start = make.start();
    const rows = Array.from({ length: depth }, () => {
      const row = new Map<string, Gate>();
      for (let i = 0; row.size < width && i < 40; i++) { const g = make.pool(); row.set(gateText(g), g); }
      return [...row.values()];
    });
    if (rows.some((r) => r.length < width)) continue;
    const ends = allEnds(start, rows, top);
    if (!ends) continue;
    const target = ends[Math.floor(rand(s) * ends.length)];
    if (target !== start && ends.filter((v) => v === target).length / ends.length <= limit) return { start, target, rows };
  }
  // Không bao giờ kẹt: cổng cộng lũy thừa hai, mỗi đích đúng một đường.
  const rows = Array.from({ length: depth }, (_, i) => [{ op: "+", k: 1 << i }, { op: "+", k: 1 << (i + depth) }] as Gate[]);
  return { start: 1, target: 1 + rows.reduce((a, r) => a + r[int(s, 0, 1)].k, 0), rows };
}

/** Đường cổng (số thứ tự cột ở từng hàng) tới đúng đích, hoặc null. */
export function solveGates(g: Gates, from = 0, value = g.start): number[] | null {
  if (from === g.rows.length) return value === g.target ? [] : null;
  for (let i = 0; i < g.rows[from].length; i++) {
    const rest = solveGates(g, from + 1, applyGate(value, g.rows[from][i]));
    if (rest) return [i, ...rest];
  }
  return null;
}

/** Đề bé ra: xếp ba hàng cổng để từ `start` về đúng `target`. Cổng cuối tính ngược từ đích nên luôn có đường. */
export function makeGatesTo(s: Seeded, start: number, target: number): Gates {
  const step = (v: number): Gate => pickOne(s, ([{ op: "+", k: int(s, 2, 12) }, { op: "×", k: 2 }, { op: "−", k: int(s, 1, 9) }] as Gate[]).filter((g) => applyGate(v, g) >= 0 && applyGate(v, g) <= 300));
  const last = (from: number): Gate => (target >= from ? { op: "+", k: target - from } : { op: "−", k: from - target });
  let best: Gates | null = null;
  for (let attempt = 0; attempt < 400; attempt++) {
    const a = step(start), v = applyGate(start, a), b = step(v), c = last(applyGate(v, b));
    if (!c.k) continue;
    const rows = [a, b, c].map((g) => {
      for (let i = 0; i < 20; i++) {
        const other: Gate = i < 19 ? { op: pickOne(s, ["+", "−", "+"]), k: int(s, 1, Math.max(12, c.k)) } : { op: "+", k: g.k + 1 };
        if (gateText(other) !== gateText(g)) return shuffle(s, [g, other]);
      }
      return [g, { op: "+", k: g.k + 1 } as Gate];
    });
    const ends = allEnds(start, rows);
    if (!ends) continue;
    best = { start, target, rows };
    if (ends.filter((x) => x === target).length <= 2) return best;
  }
  // Không xếp được kiểu đẹp: cộng dần cho tới đích.
  return best ?? { start, target, rows: [[{ op: "+", k: 1 }, { op: "+", k: 2 }], [{ op: "+", k: 3 }, { op: "+", k: 4 }], [last(start + 4), { op: "+", k: 5 }]] };
}

// ---------- "Bước nhảy" ----------
export type Hop = {
  cols: number; size: number; steps: number[]; goal: number; items: number[]; crocs: number[];
  /** Cá sấu có nhìn thấy không. Không thì bé phải đọc dãy số mà suy ra. */
  seen: boolean; pattern: string; budget: number;
};
const STEP_SETS = [[2, 3, -1], [3, 5, -2], [4, 3, -2], [5, 2, -3], [4, 5, -3], [3, 4, -1]];

function series(s: Seeded, rule: string, size: number): number[] {
  const out: number[] = [];
  if (rule === "nhan_deu") {
    for (let v = pickOne(s, [1, 2, 3]), k = 2; v < size; v *= k) out.push(v);
  } else if (rule === "xen_ke") {
    const x = int(s, 2, 3), y = x + int(s, 1, 2);
    for (let v = int(s, 1, 4), i = 0; v < size; v += i++ % 2 ? y : x) out.push(v);
  } else if (rule === "tang_dan") {
    for (let v = int(s, 1, 4), d = 2; v < size; v += d++) out.push(v);
  } else {
    const d = int(s, 3, 5);
    for (let v = int(s, 1, 4); v < size; v += d) out.push(v);
  }
  return out;
}

/** Số bước ít nhất và đường nhảy (chỉ số bước) để lấy đủ đồ rồi tới cờ, không đạp cá sấu. */
export function solveHop(h: Omit<Hop, "budget">, pos = 0, taken: number[] = []): number[] | null {
  const need = h.items.reduce((m, _, i) => m | (1 << i), 0);
  const maskAt = (p: number, m: number) => h.items.reduce((a, c, i) => (c === p ? a | (1 << i) : a), m);
  const first = taken.reduce((m, c) => m | (1 << h.items.indexOf(c)), 0);
  const seen = new Set<number>([pos * 64 + first]);
  let queue: { p: number; m: number; path: number[] }[] = [{ p: pos, m: first, path: [] }];
  while (queue.length) {
    const next: typeof queue = [];
    for (const q of queue) for (let i = 0; i < h.steps.length; i++) {
      const p = q.p + h.steps[i];
      if (p < 0 || p >= h.size || h.crocs.includes(p)) continue;
      const m = maskAt(p, q.m), path = [...q.path, i];
      if (p === h.goal && m === need) return path;
      if (!seen.has(p * 64 + m)) { seen.add(p * 64 + m); next.push({ p, m, path }); }
    }
    queue = next;
  }
  return null;
}

/** Xác suất một người bấm bừa (chọn đều trong các bước còn bấm được) giải được bàn. */
export function luckyHop(h: Hop): number {
  const need = (1 << h.items.length) - 1;
  const memo = new Map<number, number>();
  const walk = (p: number, m: number, left: number): number => {
    if (!left) return 0;
    const key = (p * 16 + m) * 16 + left;
    let v = memo.get(key);
    if (v !== undefined) return v;
    const moves = h.steps.map((d) => p + d).filter((x) => x >= 0 && x < h.size);
    v = 0;
    for (const x of moves) {
      if (h.crocs.includes(x)) continue;
      const nm = h.items.reduce((a, c, i) => (c === x ? a | (1 << i) : a), m);
      v += x === h.goal && nm === need ? 1 : walk(x, nm, left - 1);
    }
    v /= moves.length || 1;
    memo.set(key, v);
    return v;
  };
  return walk(0, 0, h.budget);
}

export function makeHop(s: Seeded, rule: string, level: number, extraItem: boolean): Hop {
  const cols = 5, size = level >= 3 ? 25 : 20, seen = level <= 2;
  const picks = Math.min(3, [1, 1, 2, 2, 3][Math.min(5, Math.max(1, level)) - 1] + (extraItem ? 1 : 0));
  const slack = level <= 1 ? 1 : 0, limit = level <= 1 ? 0.25 : 0.12;
  let fallback: Hop | null = null;
  for (let attempt = 0; attempt < 500; attempt++) {
    const terms = series(s, rule, size);
    const crocs = terms.filter((c) => c > 0);
    const free = shuffle(s, Array.from({ length: size - 1 }, (_, i) => i + 1).filter((c) => !crocs.includes(c)));
    const goal = free.find((c) => c >= size * 0.6);
    if (goal === undefined) continue;
    const items = free.filter((c) => c !== goal).slice(0, picks);
    const steps = pickOne(s, STEP_SETS);
    const base = { cols, size, steps, goal, items, crocs, seen, pattern: terms.slice(0, 3).join(", ") };
    const path = solveHop(base);
    if (!path || path.length < 3 || path.length > 9) continue;
    const hop = { ...base, budget: path.length + slack };
    fallback ??= hop;
    if (luckyHop(hop) <= limit) return hop;
  }
  if (fallback) return fallback;
  const base = { cols, size, steps: [3, 5, -2], goal: 16, items: [6], crocs: [], seen, pattern: "" };
  return { ...base, budget: solveHop(base)!.length };
}

// ---------- "Ghép cặp" và "Bé đến lớn" ----------
export type Bubbles = { ask: string; labels: string[]; values: number[]; target: number | null };

export const pairValue = (op: Tinh["op"], a: number, b: number): number => {
  const hi = Math.max(a, b), lo = Math.min(a, b);
  return op === "cong" ? a + b : op === "tru" ? hi - lo : op === "nhan" ? a * b : hi / lo;
};
export const pairsFor = (op: Tinh["op"], values: number[], target: number): [number, number][] =>
  values.flatMap((a, i) => values.slice(i + 1).flatMap((b, j) => (pairValue(op, a, b) === target ? [[i, i + 1 + j] as [number, number]] : [])));

export function makePairs(s: Seeded, b: Tinh, level: number): Bubbles {
  const count = 8;
  const top = b.op === "nhan" || b.op === "chia" ? (level <= 2 ? 6 : 9) : Math.max(10, Math.round((b.max * (level + 1)) / 6));
  for (;;) {
    const x = b.table ?? int(s, 2, top), y = int(s, 2, top);
    let a: number, c: number, target: number;
    if (b.op === "cong") { a = x; c = y; target = x + y; }
    else if (b.op === "tru") { c = y; target = x; a = x + y; }
    else if (b.op === "nhan") { a = x; c = y; target = x * y; }
    else { c = x; target = y; a = x * y; }
    const values = [a, c];
    for (let i = 0; values.length < count && i < 80; i++) {
      // Số gây nhiễu nằm sát số đúng: đoán theo dáng không được.
      const near = pickOne(s, values), v = near + pickOne(s, [-2, -1, 1, 2, 3, -3, 5]);
      if (v > 0 && (rand(s) < 0.7 || v !== near) && pairsFor(b.op, [...values, v], target).length === 1) values.push(v);
    }
    if (values.length < count || pairsFor(b.op, values, target).length !== 1) continue;
    shuffle(s, values);
    const word = { cong: "cộng lại bằng", tru: "hơn kém nhau", nhan: "nhân nhau bằng", chia: "chia nhau được" }[b.op];
    return { ask: `Hai số ${word} ${target}`, labels: values.map(String), values, target };
  }
}

/** Chạm từ bé đến lớn: số của một dãy, hoặc phân số khi bài là phân số. */
export function makeOrder(s: Seeded, fraction: boolean, level: number, extra: boolean): Bubbles {
  const count = Math.min(7, (level >= 4 ? 6 : 5) + (extra ? 1 : 0));
  const map = new Map<number, string>();
  while (map.size < count) {
    if (fraction) {
      const d = int(s, 2, 4 + level * 2), m = int(s, 1, d - 1);
      if (!map.has(m / d)) map.set(m / d, `${m}/${d}`);
    } else {
      // Số hay đảo chữ số của nhau (37, 73) để phải so từng hàng.
      const v = int(s, 10, 30 + level * 40), w = Number([...String(v)].reverse().join(""));
      for (const x of [v, w]) if (map.size < count && x >= 10) map.set(x, String(x));
    }
  }
  const list = shuffle(s, [...map.entries()]);
  return { ask: "Chạm từ bé đến lớn", labels: list.map((x) => x[1]), values: list.map((x) => x[0]), target: null };
}
