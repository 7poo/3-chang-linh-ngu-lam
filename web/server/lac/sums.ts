// docs/38: máy soát phép tính. Mọi "a × b = c" trong một câu được tính lại bằng num.ts; sai thì thay kết quả hoặc bỏ cả câu.
// Cùng bộ đọc tìm phép tính bé hỏi ("7 nhân 8", "7x8", "bay nhan tam"). Thuần, không phụ thuộc máy chủ.
import { type Q, add, div, eq, fmt, mul, parseQ, q, sub, toNumber } from "../../lib/tutor/num.ts";
import { vnNumber } from "../../lib/talk.ts";

type Op = "+" | "-" | "*" | "/";
type Tok =
  | { t: "num"; s: number; e: number; v: Q; frac?: boolean; places: number; pct?: boolean }
  | { t: "op"; s: number; e: number; op: Op }
  | { t: "eq"; s: number; e: number; word: boolean }
  | { t: "(" | ")" | "punct" | "approx"; s: number; e: number }
  | { t: "word"; s: number; e: number; w: string };

/** Chữ số viết không dấu chỉ dùng khi đọc câu của bé; "muoi" là mươi hay mười tùy chữ đứng trước. */
const PLAIN: Record<string, string> = { khong: "không", mot: "một", hai: "hai", ba: "ba", bon: "bốn", tu: "tư", nam: "năm", lam: "lăm", sau: "sáu", bay: "bảy", tam: "tám", chin: "chín", tram: "trăm", nghin: "nghìn", ngan: "ngàn", linh: "linh" };
const NUMBER_WORD = new Set("không một mốt hai ba bốn tư năm lăm sáu bảy tám chín mười mươi trăm nghìn ngàn linh lẻ".split(" "));
const OP_WORD: Record<string, Op> = { "cộng": "+", "trừ": "-", "nhân": "*", "chia": "/", x: "*" };
const PLAIN_OP: Record<string, Op> = { cong: "+", tru: "-", nhan: "*", chia: "/" };
const EQ_WORD = new Set(["bằng", "là", "được", "ra"]);
const SCALE: Record<string, number> = { "chục": 10, "trăm": 100, "nghìn": 1000, "ngàn": 1000, "triệu": 1e6, "tỷ": 1e9, "tỉ": 1e9 };
const SCAN = /(?<n>\d{1,3}(?:[ .\u00a0\u202f]\d{3})+(?:,\d+)?(?!\d)|\d+(?:[.,]\d+)?)(?<pct>\s?%)?|(?<w>\p{L}+[²³]?)|(?<o>[+\-−–×*·÷])|(?<c>:)|(?<eq>=)|(?<ap>[≈~])|(?<p>[()])|(?<x>\S)/gu;

function lex(s: string, plain: boolean): Tok[] {
  const raw: Tok[] = [];
  for (const m of s.matchAll(SCAN)) {
    const g = m.groups!, at = m.index!, end = at + m[0].length;
    if (g.n) {
      const thousands = /^\d{1,3}(?:[ .\u00a0\u202f]\d{3})+(?:,\d+)?$/.test(g.n);
      const text = thousands ? g.n.replace(/[ .\u00a0\u202f]/g, "") : g.n;
      const v = parseQ(text);
      raw.push(v ? { t: "num", s: at, e: end, v, places: /[.,](\d+)$/.exec(text)?.[1].length ?? 0, ...(g.pct ? { pct: true } : {}) } : { t: "punct", s: at, e: end });
    } else if (g.w) {
      const w = g.w.toLocaleLowerCase("vi");
      raw.push({ t: "word", s: at, e: end, w });
    } else if (g.o) raw.push({ t: "op", s: at, e: end, op: g.o === "+" ? "+" : "-−–".includes(g.o) ? "-" : g.o === "÷" ? "/" : "*" });
    else if (g.c) {
      // "48:6" hay "48 : 6" là chia; "Bước 1: 5 + 3" là dấu câu.
      const before = /\s/.test(s[at - 1] ?? ""), after = /\s/.test(s[end] ?? "");
      raw.push(before === after ? { t: "op", s: at, e: end, op: "/" } : { t: "punct", s: at, e: end });
    } else if (g.eq) raw.push({ t: "eq", s: at, e: end, word: false });
    else if (g.ap) raw.push({ t: "approx", s: at, e: end });
    else if (g.p) raw.push({ t: g.p as "(", s: at, e: end });
    else raw.push({ t: "punct", s: at, e: end });
  }
  return group(raw, plain, (t) => s.slice(t.s, t.e) === "/");
}

/** Gộp số viết bằng chữ, "ba phần tư", "hai phẩy năm", "3/4", "3 chục"; đổi chữ thành dấu phép tính. */
function group(raw: Tok[], plain: boolean, slashAt: (t: Tok) => boolean): Tok[] {
  const wordAt = (i: number): string | null => { const t = raw[i]; return t?.t === "word" ? t.w : null; };
  const viet = (i: number): string | null => {
    const w = wordAt(i);
    if (w === null) return null;
    if (NUMBER_WORD.has(w)) return w;
    if (!plain) return null;
    if (w === "muoi") { const p = wordAt(i - 1); return p && (PLAIN[p] || NUMBER_WORD.has(p)) ? "mươi" : "mười"; }
    return PLAIN[w] ?? null;
  };
  const run = (i: number): { tok: Tok; next: number } | null => {
    const first = raw[i];
    if (first?.t === "num") return { tok: first, next: i + 1 };
    const words: string[] = [];
    for (let j = i; j < i + 8; j++) { const w = viet(j); if (w === null) break; words.push(w); }
    // "đúng không" không phải số 0: chữ "không" đứng một mình chỉ là số khi cạnh một phép tính.
    const opNear = (k: number) => raw[k]?.t === "op" || !!OP_WORD[wordAt(k) ?? ""] || !!PLAIN_OP[wordAt(k) ?? ""];
    if (words.length === 1 && (words[0] === "không" || wordAt(i) === "khong") && !opNear(i - 1) && !opNear(i + 1)) return null;
    for (let len = words.length; len > 0; len--) {
      const n = vnNumber(words.slice(0, len).join(" "));
      if (n !== null) return { tok: { t: "num", s: raw[i].s, e: raw[i + len - 1].e, v: q(n), places: 0 }, next: i + len };
    }
    return null;
  };
  const out: Tok[] = [];
  for (let i = 0; i < raw.length;) {
    const a = run(i);
    if (a && a.tok.t === "num") {
      let tok = a.tok, next = a.next;
      const link = raw[next];
      const isSlash = link?.t === "punct" && slashAt(link);
      const w = link?.t === "word" ? link.w : null;
      const b = w === "phần" || w === "phẩy" || w === "phan" || isSlash ? run(next + 1) : null;
      if (b && b.tok.t === "num" && b.tok.v.d === 1) {
        try {
          if (w === "phẩy") { const v = parseQ(`${tok.v.n},${b.tok.v.n}`); if (v) { tok = { ...tok, v, e: b.tok.e, places: String(b.tok.v.n).length }; next = b.next; } }
          else if (tok.v.d === 1) { tok = { ...tok, v: q(tok.v.n, b.tok.v.n), e: b.tok.e, frac: true }; next = b.next; }
        } catch { /* mẫu số 0: để nguyên */ }
      }
      const scale = raw[next];
      if (raw[i].t === "num" && scale?.t === "word" && SCALE[scale.w]) {
        try { tok = { ...tok, v: mul(tok.v, q(SCALE[scale.w])), e: scale.e }; next++; } catch { /* quá lớn */ }
      }
      out.push(tok);
      i = next;
      continue;
    }
    const t = raw[i];
    if (t.t === "word") {
      const op = OP_WORD[t.w] ?? (plain ? PLAIN_OP[t.w] : undefined);
      if (op) {
        // "chia cho", "nhân với", "trừ đi", "cộng thêm".
        const tail = wordAt(i + 1);
        const skip = tail && ["cho", "với", "voi", "đi", "di", "thêm"].includes(tail) ? 1 : 0;
        out.push({ t: "op", s: t.s, e: raw[i + skip].e, op });
        i += 1 + skip;
        continue;
      }
      if (EQ_WORD.has(t.w) || (plain && t.w === "bang")) { out.push({ t: "eq", s: t.s, e: t.e, word: true }); i++; continue; }
    }
    out.push(t);
    i++;
  }
  return out;
}

type Expr = { next: number; v: Q; ops: number; s: number; e: number; unit: string; single?: Extract<Tok, { t: "num" }>; text: string[] };
const SIGN: Record<Op, string> = { "+": "+", "-": "−", "*": "×", "/": ":" };
const apply = (op: Op, a: Q, b: Q): Q => (op === "+" ? add(a, b) : op === "-" ? sub(a, b) : op === "*" ? mul(a, b) : div(a, b));

/** Vị trí sau đơn vị ("8 m", "7 cái") nếu ngay sau đó là phép tính hoặc dấu bằng. */
function units(toks: Tok[], i: number): { next: number; unit: string } {
  let j = i;
  const w: string[] = [];
  while (w.length < 3) { const t = toks[j]; if (t?.t !== "word") break; w.push(t.w); j++; }
  const after = toks[j];
  return w.length && (after?.t === "op" || after?.t === "eq" || after?.t === ")") ? { next: j, unit: w.join(" ") } : { next: i, unit: "" };
}

function expr(toks: Tok[], i: number): Expr | null {
  const term = (at: number): Expr | null => {
    const t = toks[at];
    if (!t) return null;
    if (t.t === "(") {
      const inner = expr(toks, at + 1);
      if (!inner || toks[inner.next]?.t !== ")") return null;
      const u = units(toks, inner.next + 1);
      return { ...inner, next: u.next, s: t.s, e: toks[inner.next].e, unit: u.unit || inner.unit, ops: inner.ops + 1, single: undefined, text: ["(", ...inner.text, ")"] };
    }
    if (t.t !== "num") return null;
    const of = toks[at + 1];
    if ((t.pct || t.frac) && of?.t === "word" && (of.w === "của" || of.w === "cua")) {
      const rest = term(at + 2);
      if (rest) return { ...rest, v: mul(t.pct ? div(t.v, q(100)) : t.v, rest.v), ops: rest.ops + 1, s: t.s, single: undefined, text: [t.pct ? `${fmt(t.v)}% của` : `${fmt(t.v, "fraction")} của`, ...rest.text] };
    }
    const u = units(toks, at + 1);
    return { next: u.next, v: t.pct ? div(t.v, q(100)) : t.v, ops: 0, s: t.s, e: t.e, unit: u.unit, single: t, text: [fmt(t.v, t.frac ? "fraction" : "decimal") + (t.pct ? "%" : "")] };
  };
  try {
    const terms: Expr[] = [], ops: Op[] = [];
    let cur = term(i);
    if (!cur) return null;
    terms.push(cur);
    while (toks[cur.next]?.t === "op") {
      const op = (toks[cur.next] as Extract<Tok, { t: "op" }>).op, rhs = term(cur.next + 1);
      if (!rhs) break;
      ops.push(op);
      terms.push(rhs);
      cur = rhs;
    }
    if (!ops.length) return terms[0];
    // Nhân chia trước, cộng trừ sau.
    const sums: Q[] = [terms[0].v], signs: Op[] = [];
    ops.forEach((op, k) => {
      if (op === "*" || op === "/") sums[sums.length - 1] = apply(op, sums[sums.length - 1], terms[k + 1].v);
      else { signs.push(op); sums.push(terms[k + 1].v); }
    });
    const v = signs.reduce((acc, op, k) => apply(op, acc, sums[k + 1]), sums[0]);
    const unit = terms.map((t) => t.unit).filter(Boolean).at(-1) ?? "";
    return {
      next: cur.next, v, ops: ops.length + terms.reduce((n, t) => n + t.ops, 0), s: terms[0].s, e: cur.e, unit,
      text: terms.flatMap((t, k) => (k ? [SIGN[ops[k - 1]], ...t.text] : t.text)),
    };
  } catch { return null; } // chia cho 0, số quá lớn
}

/** Trước số này đã có dấu phép tính hay ẩn số thì đây chỉ là đuôi của một biểu thức không đọc được. */
const cutOff = (toks: Tok[], i: number): boolean => toks[i - 1]?.t === "op" || toks[i - 1]?.t === ")";
const NOT_A_RESULT = new Set(["lần", "phần", "số", "phép", "chữ", "bước", "cách", "câu"]);
/** Vế phải còn nói tiếp bằng chữ ("= 7 × 10 bớt đi 7 × 2") thì chưa phải kết quả. */
const GOES_ON = new Set(["bớt", "thêm"]);
const DOUBT = /(?<!\p{L})(sai|nhầm|chưa đúng|không đúng|chưa phải|không phải)(?!\p{L})/iu;

/** Câu đã soát (có thể đã sửa kết quả), hoặc null nếu sai mà không sửa được. */
export function checkSums(sentence: string): string | null {
  const s = sentence.normalize("NFC");
  // Số đo ghép ("7 giờ 30", "2 m 5 cm") và "rưỡi" thì không soát: đọc từng nửa sẽ "sửa" câu đúng thành sai.
  if (/rưỡi|(?<!\p{L})nửa(?!\p{L})|\d\s*(giờ|g|h|phút|m|dm|km|tạ|tấn|kg)\s*\d/iu.test(s)) return s;
  const toks = lex(s, false);
  const fixes: { s: number; e: number; text: string }[] = [];
  for (let i = 0; i < toks.length;) {
    const t = toks[i];
    if ((t.t !== "num" && t.t !== "(") || cutOff(toks, i)) { i++; continue; }
    let left = expr(toks, i);
    if (!left) { i++; continue; }
    let j = left.next;
    while (toks[j]?.t === "eq") {
      let word = (toks[j] as Extract<Tok, { t: "eq" }>).word;
      let k = j + 1;
      while (toks[k]?.t === "eq") { word &&= (toks[k] as Extract<Tok, { t: "eq" }>).word; k++; }
      const right = expr(toks, k);
      if (!right) { j = k; break; }
      j = right.next;
      const after = toks[right.next], afterWord = after?.t === "word" ? after.w : "";
      const fractions = !!left.single?.frac && !!right.single?.frac;
      // "3 bạn là 3 × 2" không phải phép tính sai: chữ "là/được/ra" chỉ soát khi phép tính đứng trước.
      const skip = !(left.ops || (right.ops && !word) || fractions) || (word && NOT_A_RESULT.has(afterWord)) || GOES_ON.has(afterWord) || (!!left.unit && !!right.unit && left.unit !== right.unit);
      if (!skip) {
        let ok = eq(left.v, right.v);
        // "7 : 2 = 3 dư 1"
        const rest = toks[afterWord ? right.next + (/^(và|còn)$/.test(afterWord) ? 2 : 1) : right.next];
        const remainder = (afterWord === "dư" || afterWord === "còn") && rest?.t === "num" ? rest : null;
        const slash = toks.findIndex((x, n) => n > i && x.t === "op" && x.op === "/");
        if (remainder && left.ops === 1 && slash > 0 && slash < k) {
          const a = toks[slash - 1], b = toks[slash + 1];
          if (a.t === "num" && b?.t === "num" && a.v.d === 1 && b.v.d === 1 && b.v.n > 0) {
            const whole = Math.floor(a.v.n / b.v.n), mod = a.v.n - whole * b.v.n;
            if (right.v.d === 1 && right.v.n === whole && remainder.v.n === mod && remainder.v.d === 1) return s;
            return null;
          }
        }
        // Kết quả làm tròn ("10 : 3 = 3,33").
        if (!ok && right.single?.places) ok = Math.abs(toNumber(left.v) - toNumber(right.v)) <= 0.5 * 10 ** -right.single.places + 1e-9;
        if (!ok) {
          if (DOUBT.test(s)) return null;
          if (right.single && !right.single.pct) {
            fixes.push({ s: right.single.s, e: right.single.e, text: fmt(left.v, right.single.frac || (left.v.d !== 1 && !right.single.places) ? "fraction" : "decimal") });
            right.v = left.v;
          } else if (left.single && !left.single.pct && right.ops) {
            fixes.push({ s: left.single.s, e: left.single.e, text: fmt(right.v) });
          } else return null;
        }
      }
      left = right;
    }
    i = Math.max(j, i + 1);
  }
  return fixes.sort((a, b) => b.s - a.s).reduce((out, f) => out.slice(0, f.s) + f.text + out.slice(f.e), s);
}

export type Asked = { expr: string; value: Q; answer: string; /** hai số nhỏ, một phép: nói luôn kết quả */ small: boolean };

/** Phép tính bé hỏi thẳng. Chỉ nhận khi cả câu có đúng một phép tính và không còn số nào khác (trừ số bé đoán sau dấu bằng). */
export function findAsked(text: string): Asked | null {
  const s = text.normalize("NFC").toLocaleLowerCase("vi").replace(/(?<!\p{L})(một|mot|1) (chút|tí|xíu|chut|ti|xiu)(?!\p{L})|(?<!\p{L})(ba|bố) (ơi|oi|mẹ|me)(?!\p{L})/gu, " ");
  const toks = lex(s, true);
  let found: Expr | null = null;
  for (let i = 0; i < toks.length;) {
    const t = toks[i];
    if (t.t !== "num" && t.t !== "(") { i++; continue; }
    const e: Expr | null = cutOff(toks, i) ? null : expr(toks, i);
    if (!e || !e.ops) {
      if (toks[i - 1]?.t !== "eq" || !found) return null;
      i++;
      continue;
    }
    if (found) return null;
    found = e;
    i = e.next;
  }
  if (!found || found.v.n < 0) return null;
  const nums = toks.filter((t): t is Extract<Tok, { t: "num" }> => t.t === "num" && t.s >= found!.s && t.e <= found!.e);
  const small = found.ops === 1 && nums.length === 2 && nums.every((n) => n.v.d === 1 && !n.pct && n.v.n <= 20);
  const frac = nums.some((n) => n.frac);
  let answer = fmt(found.v, frac ? "fraction" : "decimal");
  const [a, b] = nums;
  if (found.ops === 1 && found.text[1] === ":" && a?.v.d === 1 && b?.v.d === 1 && b.v.n && a.v.n % b.v.n) answer = `${Math.floor(a.v.n / b.v.n)} dư ${a.v.n % b.v.n}`;
  return { expr: found.text.join(" "), value: found.v, answer, small };
}
