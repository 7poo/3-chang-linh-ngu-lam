// Soát lời mô hình khi giảng phép đặt tính: đúng số học chưa đủ, mỗi hàng chỉ được dùng số của chính bước đó trong bộ giải.
// Không chắc thì coi là sai: thà bỏ một câu còn hơn dạy sai hàng.
import type { Lesson } from "../../lib/tutor/contract.ts";
import { values } from "../../lib/tutor/check.ts";
import { fmt } from "../../lib/tutor/num.ts";
import { numbersIn } from "../tutor/ai/text.ts";

const PLACE = "đơn vị|chục nghìn|trăm nghìn|chục|trăm|nghìn|phần mười|phần trăm";
type Row = { all: Set<number>; heads: Set<number>; tails: Set<number> | null };

const nums = (s: string) => numbersIn(s).map((q) => q.n / q.d);

export function columnCheck(lesson: Lesson): (line: string) => boolean {
  if (!/^(cong|tru|nhan)-cot$/.test(lesson.kind)) return () => false;
  const vals = values(lesson), num = new Map(lesson.nums.map((n) => [n.id, n]));
  const fill = (t: string) => t.replace(/\{([^{}]*)\}/g, (_, x: string) => { const id = x.replace(/\.u$/, ""), v = vals.get(id); return v ? fmt(v, num.get(id)?.as) : "?"; });
  const rows = new Map<string, Row>();
  for (const s of lesson.steps) {
    const at = /^Hàng (.+)$/.exec(s.title)?.[1];
    const got = s.ask?.kind === "number" ? vals.get(s.ask.answer) : undefined;
    if (!at || !got || s.ask?.kind !== "number") continue;
    const [a, b = 0, c] = nums(fill(s.ask.prompt).replace(/=\s*\?/, "")), r = got.n / got.d;
    if (lesson.kind === "tru-cot") {
      const heads = [a, a - 1, a - b], tails = [b, 1];
      rows.set(at, { all: new Set([...heads, ...tails, r, 1, ...(a >= 10 ? [a - 10] : [])]), heads: new Set(heads), tails: new Set(tails) });
    } else {
      const part = lesson.kind === "nhan-cot" ? a * b : a + b, all = new Set([a, b, part, r, r % 10, Math.floor(r / 10), 1, 9, 10, ...(c === undefined ? [] : [c])]);
      rows.set(at, { all, heads: all, tails: null });
    }
  }
  // Nhân nhiều chữ số đi theo tích riêng, không có bước "Hàng …" để đối chiếu: chỉ còn soát số học.
  if (!rows.size) return () => false;
  const whole = new Set(nums(lesson.problem));
  return (line) => {
    let t = line.normalize("NFC").toLocaleLowerCase("vi");
    const named = [...t.matchAll(new RegExp(`hàng (${PLACE})`, "gu"))].map((m) => rows.get(m[1])).filter((r): r is Row => !!r);
    // "mượn 1 chục", "thành 10 đơn vị" là cách nói quy đổi, không phải chữ số của hàng.
    t = t.replace(new RegExp(`(?<![\\d,])(?:10|1|một|mười) (?:${PLACE})`, "gu"), " ").replace(new RegExp(`(?:${PLACE})`, "gu"), " ")
      .replace(/(?<![\p{L}])(?:một|không)(?![\p{L}])/gu, " ").replace(/(\d)\s*(?:trừ đi|trừ)\s*(?=\d)/gu, "$1 − ").replace(/(\d)\s*cộng(?: thêm)?\s*(?=\d)/gu, "$1 + ");
    const pool = named.length ? named : [...rows.values()];
    const used = nums(t).filter((v) => !whole.has(v));
    if (used.length && !(named.length ? used.every((v) => pool.some((r) => r.all.has(v))) : pool.some((r) => used.every((v) => r.all.has(v))))) return true;
    // Phép trừ: số bị trừ và số trừ phải đúng vai ở cùng một hàng.
    return [...t.matchAll(/(\d+)((?:\s*[−-]\s*\d+)+)/g)].some((m) => {
      const head = Number(m[1]), tails = m[2].split(/[−-]/).map((x) => x.trim()).filter(Boolean).map(Number);
      if (whole.has(head)) return false;
      return !pool.some((r) => r.heads.has(head) && (!r.tails || tails.every((x) => r.tails!.has(x))));
    });
  };
}
