// docs/39 mục 5, "Cân": một món khác cân, tìm bằng số lần cân có hạn. Thuần: trạng thái "còn có thể", bộ giải, cái cân.
// Cân KHÔNG chốt trước món lạ: mỗi lần cân nó trả kết quả khó nhất mà vẫn đúng với mọi lần trước, và chỉ nhận đáp án khi
// các lần cân đã đủ để biết chắc. Nhờ vậy đoán mò hay chia đôi không ăn may được; chia nhóm khéo thì luôn đủ.
import { shuffle, type Seeded } from "./rng.ts";

export type ScaleRule = { n: number; weighs: number; /** nặng HOẶC nhẹ */ both: boolean };
export const scaleRule = (level: number): ScaleRule => ([
  { n: 6, weighs: 2, both: false },
  { n: 9, weighs: 2, both: false },
  { n: 18, weighs: 3, both: false },
  { n: 9, weighs: 3, both: true },
  { n: 12, weighs: 3, both: true },
] as const)[Math.min(5, Math.max(1, level)) - 1];

/** Mỗi món: còn có thể là món nặng hơn (h), món nhẹ hơn (l). Cả hai false: chắc chắn là món thường. */
export type Poss = { h: boolean; l: boolean };
export const fresh = (r: Pick<ScaleRule, "n" | "both">): Poss[] => Array.from({ length: r.n }, () => ({ h: true, l: r.both }));
export const candidates = (p: Poss[]): number[] => p.flatMap((x, i) => (x.h || x.l ? [i] : []));
/** -1: đĩa trái trĩu xuống. 1: đĩa phải trĩu. 0: thăng bằng. */
export type Tilt = -1 | 0 | 1;

/** Còn lại gì nếu cân (left, right) ra `t`. */
export function after(p: Poss[], left: number[], right: number[], t: Tilt): Poss[] {
  return p.map((x, i) => {
    const L = left.includes(i), R = right.includes(i);
    if (t === 0) return L || R ? { h: false, l: false } : x;
    const down = t === -1 ? L : R, up = t === -1 ? R : L;
    return { h: down && x.h, l: up && x.l };
  });
}

// ---- bộ giải: chỉ cần đếm bốn loại món (chưa biết, chỉ có thể nặng, chỉ có thể nhẹ, chắc chắn thường) ----

const memo = new Map<string, number[] | null>();
/** Một cách cân [u,h,l,g của đĩa trái, rồi đĩa phải] để còn `k` lần là chắc chắn tìm ra; null nếu không kịp. */
function plan(U: number, H: number, L: number, G: number, k: number): number[] | null {
  if (U + H + L <= 1) return [];
  if (k <= 0 || U * 2 + H + L > 3 ** k) return null;
  const key = `${U},${H},${L},${G},${k}`;
  const seen = memo.get(key);
  if (seen !== undefined) return seen;
  const N = U + H + L + G;
  const ok = (u: number, h: number, l: number) => u + h + l <= 1 || plan(u, h, l, N - u - h - l, k - 1) !== null;
  let found: number[] | null = null;
  for (let a = 0; a <= U && !found; a++) for (let b = 0; b <= H && !found; b++) for (let c = 0; c <= L && !found; c++) for (let d = 0; d <= G && !found; d++) {
    const size = a + b + c + d;
    if (!size || size * 2 > N) continue;
    for (let e = 0; e <= U - a && !found; e++) for (let f = 0; f <= H - b && !found; f++) for (let g = 0; g <= L - c && !found; g++) {
      const h = size - e - f - g;
      if (h < 0 || h > G - d) continue;
      if (ok(0, a + b, e + g) && ok(0, e + f, a + c) && ok(U - a - e, H - b - f, L - c - g)) found = [a, b, c, d, e, f, g, h];
    }
  }
  memo.set(key, found);
  return found;
}
const kinds = (p: Poss[]) => {
  const out: number[][] = [[], [], [], []];
  p.forEach((x, i) => out[x.h && x.l ? 0 : x.h ? 1 : x.l ? 2 : 3].push(i));
  return out;
};
/** Số lần cân ít nhất để chắc chắn tìm ra từ trạng thái này (tối đa 9). */
export function need(p: Poss[]): number {
  const [u, h, l, g] = kinds(p).map((x) => x.length);
  let k = 0;
  while (k < 9 && plan(u, h, l, g, k) === null) k++;
  return k;
}
/** Cách cân còn kịp trong `k` lần; null nếu không còn cách chắc chắn. */
export function solveWeigh(p: Poss[], k: number): { left: number[]; right: number[] } | null {
  const pool = kinds(p);
  const [u, h, l, g] = pool.map((x) => x.length);
  const w = plan(u, h, l, g, k);
  if (!w?.length) return null;
  const take = (from: number) => [0, 1, 2, 3].flatMap((i) => pool[i].splice(0, w[from + i]));
  return { left: take(0), right: take(4) };
}

/** Cân: chọn kết quả làm người chơi còn nhiều việc nhất, vẫn đúng với mọi lần cân trước. */
export function weigh(s: Seeded, p: Poss[], left: number[], right: number[]): { tilt: Tilt; poss: Poss[] } {
  const all = shuffle(s, [-1, 0, 1] as Tilt[]).map((tilt) => ({ tilt, poss: after(p, left, right, tilt) })).filter((x) => candidates(x.poss).length);
  const rank = (x: { poss: Poss[] }) => need(x.poss) * 1000 + x.poss.reduce((n, v) => n + Number(v.h) + Number(v.l), 0);
  return all.reduce((a, b) => (rank(b) > rank(a) ? b : a));
}

/** Đề bé tự ra: món lạ đã chốt, cái cân nói đúng như thế. */
export function weighFixed(p: Poss[], left: number[], right: number[], odd: number, heavy: boolean): { tilt: Tilt; poss: Poss[] } {
  const tilt: Tilt = left.includes(odd) ? (heavy ? -1 : 1) : right.includes(odd) ? (heavy ? 1 : -1) : 0;
  return { tilt, poss: after(p, left, right, tilt) };
}

/**
 * Câu rút kinh nghiệm khi con chỉ sai lúc còn nhiều món có thể, tính từ sổ cân (không do AI viết):
 * tìm lần cân đầu tiên làm số lượt còn lại không đủ nữa. null: các lần cân đã đủ để biết chắc.
 */
export function scaleLesson(rule: ScaleRule, log: { left: number[]; right: number[]; tilt: Tilt }[]): string | null {
  let p = fresh(rule);
  for (let i = 0; i < log.length; i++) {
    const { left, right, tilt } = log[i];
    p = after(p, left, right, tilt);
    const rest = rule.weighs - i - 1;
    if (need(p) <= rest) continue;
    const when = i ? `Lần ${i + 1}` : "Lần đầu", many = candidates(p).length;
    const what = tilt === 0 ? `để ngoài ${many} món` : `mỗi đĩa ${left.length} món, còn ${many} món có thể`;
    const short = rest === 0 ? "hết lượt cân mà chưa chắc" : `${["", "một", "hai"][rest] ?? rest} lần cân nữa không đủ`;
    const tip = rule.both ? "Thử chia 3 nhóm gần bằng nhau, và lấy món đã biết là thường ra so xem" : "Thử chia 3 nhóm bằng nhau xem";
    return `${when} ${what} thì ${short}. ${tip}`;
  }
  const left = rule.weighs - log.length;
  return candidates(p).length > 1 && left > 0 ? `Còn ${left} lần cân mà. Cân tiếp cho chắc rồi hãy chỉ nha` : null;
}
