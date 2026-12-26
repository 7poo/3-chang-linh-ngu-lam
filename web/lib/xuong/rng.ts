/** mulberry32: trạng thái nằm trong đối tượng gọi nên ván tái hiện được. Không dùng Math.random trong luật chơi. */
export type Seeded = { seed: number };
export function rand(s: Seeded): number {
  s.seed = (s.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const int = (s: Seeded, a: number, b: number): number => a + Math.floor(rand(s) * (b - a + 1));
export const pickOne = <T>(s: Seeded, list: readonly T[]): T => list[Math.floor(rand(s) * list.length)];
export function shuffle<T>(s: Seeded, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
