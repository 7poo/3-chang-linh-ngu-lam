// docs/33: phần chung của bốn trò. Thuần và tất định theo seed, không React.
export type Rand = () => number;
/** mulberry32: cùng seed thì cùng ván. */
export function rng(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)];
export function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** So không dấu, không phân biệt hoa thường. */
export const plain = (s: string): string =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export type Level = 1 | 2 | 3;
export type Tune = { level: Level; good: number; bad: number };
export const tune = (level: Level = 1): Tune => ({ level, good: 0, bad: 0 });
/** Trôi 3 lần liền không gợi ý thì lên nấc, bí 2 lần liền thì xuống. null = lượt lưng chừng, cắt cả hai chuỗi. */
export function adapt(t: Tune, smooth: boolean | null): Tune {
  if (smooth === null) return { ...t, good: 0, bad: 0 };
  if (smooth) return t.good + 1 >= 3 ? tune(Math.min(3, t.level + 1) as Level) : { level: t.level, good: t.good + 1, bad: 0 };
  return t.bad + 1 >= 2 ? tune(Math.max(1, t.level - 1) as Level) : { level: t.level, good: 0, bad: t.bad + 1 };
}

export const SEEN_MAX = 200;
export const addSeen = (seen: readonly string[], ids: readonly string[]): string[] =>
  [...seen.filter((x) => !ids.includes(x)), ...ids].slice(-SEEN_MAX);

/** Lấy n món: chưa gặp trước (xáo theo seed), hết thì dùng lại món gặp lâu nhất. */
export function pickFresh<T extends { id: string }>(pool: readonly T[], seen: readonly string[], n: number, rand: Rand): T[] {
  const at = new Map(seen.map((id, i) => [id, i]));
  const fresh = shuffle(pool.filter((x) => !at.has(x.id)), rand);
  const old = pool.filter((x) => at.has(x.id)).sort((a, b) => at.get(a.id)! - at.get(b.id)!);
  return [...fresh, ...old].slice(0, n);
}

/** Ưu tiên đúng nấc; thiếu thì lấy nấc gần nhất. */
export function pickByLevel<T extends { id: string; level: Level }>(all: readonly T[], seen: readonly string[], level: Level, n: number, rand: Rand): T[] {
  const out: T[] = [];
  for (const d of [0, 1, 2]) {
    const pool = all.filter((x) => Math.abs(x.level - level) === d);
    out.push(...pickFresh(pool.filter((x) => !seen.includes(x.id)), [], n - out.length, rand));
    if (out.length >= n) return out;
  }
  return [...out, ...pickFresh(all.filter((x) => !out.includes(x)), seen, n - out.length, rand)];
}
