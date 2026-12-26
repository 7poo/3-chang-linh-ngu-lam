// docs/38 "Mưu", kiểu vẽ đường: bàn N×N có tường, đồ cần lấy và đích. Mã sinh bàn LUÔN giải được trong số bước cho phép.
import { int, shuffle, type Seeded } from "./rng.ts";

export type Board = { size: number; start: number; exit: number; walls: number[]; items: number[]; budget: number; /** Từ mức 4: cửa chỉ mở khi đã đi qua ô chìa. */ door?: number; key?: number };

export function neighbors(size: number, c: number): number[] {
  const x = c % size, y = Math.floor(c / size), out: number[] = [];
  if (x > 0) out.push(c - 1);
  if (x < size - 1) out.push(c + 1);
  if (y > 0) out.push(c - size);
  if (y < size - 1) out.push(c + size);
  return out;
}
const dist = (size: number, a: number, b: number) => Math.abs((a % size) - (b % size)) + Math.abs(Math.floor(a / size) - Math.floor(b / size));

/** Đường ngắn nhất không đi lại ô cũ, lấy hết đồ rồi tới đích, tối đa `limit` bước. null: không có. */
export function solve(b: Omit<Board, "budget">, limit: number): number[] | null {
  const walls = new Set(b.walls), used = new Set([b.start]), path = [b.start];
  let best: number[] | null = null, nodes = 0;
  const need = (c: number): number => {
    let h = dist(b.size, c, b.exit);
    for (const i of b.items) if (!used.has(i)) h = Math.max(h, dist(b.size, c, i) + dist(b.size, i, b.exit));
    return h;
  };
  const walk = (c: number, left: number) => {
    if (++nodes > 200_000) return;
    if (best && path.length >= best.length) return;
    if (c === b.exit) {
      if (b.items.every((i) => used.has(i))) best = [...path];
      return;
    }
    for (const n of neighbors(b.size, c)) {
      if (walls.has(n) || used.has(n) || need(n) > left - 1 || (n === b.door && !used.has(b.key!))) continue;
      used.add(n); path.push(n);
      walk(n, left - 1);
      used.delete(n); path.pop();
    }
  };
  walk(b.start, limit);
  return best;
}

/** Cách nghĩ lười: cứ chạy tới món gần nhất (theo đường đi ngắn) rồi về đích. Trả số bước, hoặc Infinity nếu tự bít đường. */
export function greedySteps(b: Omit<Board, "budget">): number {
  const walls = new Set(b.walls), used = new Set([b.start]);
  let at = b.start, steps = 0;
  const left = new Set(b.items);
  for (;;) {
    const goals = left.size ? left : new Set([b.exit]);
    const prev = new Map<number, number>([[at, at]]), queue = [at];
    let hit = -1;
    while (queue.length && hit < 0) {
      const c = queue.shift()!;
      for (const n of neighbors(b.size, c)) {
        if (walls.has(n) || used.has(n) || prev.has(n) || (left.size && n === b.exit) || (n === b.door && !used.has(b.key!))) continue;
        prev.set(n, c);
        if (goals.has(n)) { hit = n; break; }
        queue.push(n);
      }
    }
    if (hit < 0) return Infinity;
    for (let c = hit; c !== at; c = prev.get(c)!) { used.add(c); left.delete(c); steps++; }
    if (hit === b.exit && !left.size) return steps;
    at = hit;
  }
}

export function makeBoard(s: Seeded, size: number, pick: number, level: number): Board {
  const cells = Array.from({ length: size * size }, (_, i) => i);
  let fallback: Board | null = null;
  for (let attempt = 0; attempt < 120; attempt++) {
    const mix = shuffle(s, [...cells]);
    const start = mix[0], exit = mix.find((c) => dist(size, c, start) >= size - 1)!;
    const rest = mix.filter((c) => c !== start && c !== exit);
    const walls = rest.slice(0, int(s, size - 2, size + Math.min(level, 3)));
    const items = rest.slice(walls.length, walls.length + pick);
    const [door, key] = rest.slice(walls.length + pick);
    const locked = level >= 4 && attempt < 90 && key !== undefined;
    const base = { size, start, exit, walls, items, ...(locked ? { door, key } : {}) };
    const path = solve(base, size * size);
    // Cửa phải nằm trên đường đi, không thì chìa chỉ để trang trí.
    if (!path || (locked && !path.includes(door))) continue;
    const steps = path.length - 1;
    const board = { ...base, budget: steps + (level <= 1 ? 2 : level === 2 ? 1 : 0) };
    fallback ??= board;
    // Từ mức 2: cứ chạy tới món gần nhất là hụt bước, phải tính cả đường trước.
    if (steps >= size + 2 && (level < 2 || greedySteps(base) > board.budget)) return board;
  }
  if (fallback) return fallback;
  // Bàn trống luôn giải được: chỉ để không bao giờ kẹt.
  const base = { size, start: 0, exit: size * size - 1, walls: [], items: [size - 1, size * (size - 1)].slice(0, pick) };
  return { ...base, budget: solve(base, size * size)!.length + 1 };
}
