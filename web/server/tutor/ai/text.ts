// Cổng chữ và số dùng chung cho bài giảng, câu trả lời thêm và ảnh đề.
import { bannedIn } from "../../../lib/companion/check.ts";
import { guardInput, keepSums } from "../../../lib/companion/guard.ts";
import { hasDangerWords } from "../../../lib/growth-catalog.ts";
import { vnNumber } from "../../../lib/talk.ts";
import { type Q, parseQ, q } from "../../../lib/tutor/num.ts";
import { isUnsafe, scrubForProvider } from "../../ai/task-suggest.ts";

export const syllables = (s: string) => s.split(/\s+/).filter((x) => /[\p{L}\p{N}{]/u.test(x)).length;

/** Lời được phép đưa tới trẻ: chữ thuần, không câu cấm, không chuyện nguy hiểm. Trả lý do nếu không đạt. */
export function unsafeText(s: string): string | null {
  if (/<[a-z/!]|\*\*|`|\p{Cc}/iu.test(s)) return "không phải chữ thuần";
  const banned = bannedIn(s);
  if (banned) return `câu cấm (${banned})`;
  if (guardInput(s) === "danger" || hasDangerWords(s)) return "có chữ nguy hiểm";
  // Bài giảng được viết phép tính "8 + 5 = 13" và chữ "đáp án"; các mẫu còn lại của bộ lọc vẫn giữ.
  if (isUnsafe(s.replace(/=/g, " ").replace(/đáp án/giu, " "))) return "nội dung không phù hợp";
  return null;
}

/** Che biệt danh, email, liên kết, số điện thoại trước khi gửi đi. Số lớn viết tách nhóm (25 000 000) không phải số điện thoại. */
export function scrub(text: string, nickname?: string | null): string {
  const kept: string[] = [];
  const hide = (m: string) => `\ue000${String.fromCharCode(0xe100 + kept.push(m) - 1)}\ue000`;
  const masked = keepSums(text.normalize("NFC"), hide).replace(/(?<![\d+]|\d[ .])[1-9]\d{0,2}([ .])\d{3}(?:\1\d{3})*(?!\d)/g, hide);
  return scrubForProvider(masked, nickname).replace(/\ue000(.)\ue000/gu, (_, c: string) => kept[c.charCodeAt(0) - 0xe100]);
}

export const DIGITS = /\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:,\d+)?|\d+(?:\.\d{3})+(?!\d)|\d+(?:[.,]\d+)?(?:\s?\/\s?\d+)?/g;
/** Số viết bằng chữ số ("1.000" đọc được hai cách thì lấy cả hai). */
export function digitNumbers(s: string): Q[] {
  const read = (t: string): (Q | null)[] => {
    try { return [parseQ(t), /^\d{1,3}(\.\d{3})+$/.test(t) ? parseQ(t.replace(/\./g, "")) : null]; } catch { return []; }
  };
  return (s.match(DIGITS) ?? []).flatMap(read).filter((v): v is Q => !!v);
}

/** Số viết bằng chữ: "mười ba", "ba phần tư", "một nửa", "hai phẩy năm". Lấy cụm dài nhất. */
export function wordNumbers(s: string): Q[] {
  const w = s.normalize("NFC").toLocaleLowerCase("vi").replace(/[.,;:!?()"“”|]/g, " | ").split(/\s+/).filter(Boolean);
  const out: Q[] = [];
  const run = (from: number): [number, number] | null => {
    if (/^\d/.test(w[from] ?? "")) return null;
    for (let j = Math.min(w.length, from + 9); j > from; j--) {
      const n = vnNumber(w.slice(from, j).join(" "));
      if (n !== null && !w.slice(from, j).includes("|")) return [n, j];
    }
    return null;
  };
  for (let i = 0; i < w.length;) {
    if (w[i] === "nửa" || w[i] === "rưỡi") out.push(q(1, 2));
    const a = run(i);
    if (!a) { i++; continue; }
    const link = w[a[1]];
    const b = link === "phần" || link === "phẩy" ? run(a[1] + 1) : null;
    const v = !b ? null : link === "phẩy" ? parseQ(`${a[0]},${b[0]}`) : b[0] ? q(a[0], b[0]) : null;
    out.push(v ?? q(a[0]));
    i = b && v ? b[1] : a[1];
  }
  return out;
}

export const numbersIn = (s: string): Q[] => [...digitNumbers(s), ...wordNumbers(s)];
