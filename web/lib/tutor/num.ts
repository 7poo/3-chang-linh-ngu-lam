// Số chính xác cho bài giảng (docs/36). Phân số nguyên, không dùng số thực: 0,1 + 0,2 phải bằng 0,3.
export type Q = { n: number; d: number };
const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export class NumError extends Error {}
export function q(n: number, d = 1): Q {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) throw new NumError("overflow");
  if (d === 0) throw new NumError("div0");
  const g = gcd(n, d), s = d < 0 ? -1 : 1;
  return { n: (s * n) / g || 0, d: (s * d) / g };
}
export const add = (a: Q, b: Q): Q => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Q, b: Q): Q => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Q, b: Q): Q => q(a.n * b.n, a.d * b.d);
export const div = (a: Q, b: Q): Q => q(a.n * b.d, a.d * b.n);
export const cmp = (a: Q, b: Q): number => Math.sign(a.n * b.d - b.n * a.d);
export const eq = (a: Q, b: Q): boolean => a.n === b.n && a.d === b.d;
export const toNumber = (a: Q): number => a.n / a.d;
export const isInt = (a: Q): boolean => a.d === 1;

/** "12", "3.14", "3,14", "100 000", "3/4", "1 1/2" → Q. Không chắc thì null. */
export function parseQ(raw: string): Q | null {
  const s = raw.normalize("NFC").replace(/[\u00a0\u202f]/g, " ").replace(/[−–]/g, "-").trim();
  try {
    let m = /^(-?)(\d+) (\d+)\s*\/\s*(\d+)$/.exec(s);
    if (m) { const v = add(q(+m[2]), q(+m[3], +m[4])); return m[1] ? sub(q(0), v) : v; }
    m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s);
    if (m) return q(+m[1], +m[2]);
    m = /^(-?)(\d{1,3}(?: \d{3})+|\d+)(?:[.,](\d{1,6}))?$/.exec(s);
    if (!m) return null;
    const whole = m[2].replace(/ /g, ""), frac = m[3] ?? "";
    const v = q(Number(whole + frac), 10 ** frac.length);
    return m[1] ? sub(q(0), v) : v;
  } catch { return null; }
}

export type NumStyle = "decimal" | "fraction" | "mixed";
/** Viết theo sách Việt Nam: 100 000; 3,14; 3/4. Số thập phân vô hạn thì viết phân số. */
export function fmt(v: Q, as: NumStyle = "decimal"): string {
  const sign = v.n < 0 ? "−" : "", n = Math.abs(v.n);
  const group = (s: string) => (s.length > 3 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : s);
  if (v.d === 1) return sign + group(String(n));
  if (as === "mixed" && n > v.d) return `${sign}${Math.floor(n / v.d)} ${n % v.d}/${v.d}`;
  if (as === "decimal") {
    let d = v.d, k = 0;
    while (d % 10 === 0) { d /= 10; k++; }
    while (d % 2 === 0) { d /= 2; k++; }
    while (d % 5 === 0) { d /= 5; k++; }
    if (d === 1 && k <= 6) {
      while ((n * 10 ** k) % v.d) k++;
      const all = String((n * 10 ** k) / v.d).padStart(k + 1, "0");
      return `${sign}${group(all.slice(0, -k))},${all.slice(-k).replace(/0+$/, "")}`;
    }
  }
  return `${sign}${n}/${v.d}`;
}

/** Tính biểu thức trên các mã số: "(a + b) * 2", "s / v". Chỉ + - * / ( ), số nguyên/thập phân và mã đã biết. Không dùng eval. */
export function calc(expr: string, known: (id: string) => Q | undefined): Q {
  const t = expr.match(/[a-zA-Z_][a-zA-Z0-9_]*|\d+(?:\.\d+)?|[-+*/()]|\S/g) ?? [];
  let i = 0;
  const atom = (): Q => {
    const x = t[i++];
    if (x === "(") { const v = sum(); if (t[i++] !== ")") throw new NumError("syntax"); return v; }
    if (x === "-") return sub(q(0), atom());
    if (x && /^\d/.test(x)) return parseQ(x)!;
    if (x && /^[a-zA-Z_]/.test(x)) { const v = known(x); if (!v) throw new NumError(`unknown:${x}`); return v; }
    throw new NumError("syntax");
  };
  const prod = (): Q => { let v = atom(); while (t[i] === "*" || t[i] === "/") v = t[i++] === "*" ? mul(v, atom()) : div(v, atom()); return v; };
  const sum = (): Q => { let v = prod(); while (t[i] === "+" || t[i] === "-") v = t[i++] === "+" ? add(v, prod()) : sub(v, prod()); return v; };
  const v = sum();
  if (i !== t.length) throw new NumError("syntax");
  return v;
}
