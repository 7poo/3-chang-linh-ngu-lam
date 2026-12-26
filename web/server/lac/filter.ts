// docs/38: đọc chữ trả dần của mô hình thành dòng loại, từng câu trọn vẹn và dòng điều khiển; rồi cổng kiểm từng câu.
// Mô hình quên dòng nào thì phần còn lại vẫn thành lời.
import { unsafeText } from "../tutor/ai/text.ts";
import { checkSums } from "./sums.ts";

export type Kind = "noi" | "bai" | "ke" | "tro";
export type Control = "dap" | "goiy" | "ve" | "tro" | "nguoilon" | "hieu" | "de";
/** docs/40: cờ nguy. Tìm trong toàn bộ chữ mô hình trả, ở bất cứ dòng nào; thấy là bỏ hết chữ còn lại. */
export const DANGER_FLAG = /@[\s*_[\]]*nguy(?!\p{L})/iu;
export type Piece = { k: "kind"; kind: Kind } | { k: "say"; text: string } | { k: Control; value: string };

const KIND = /^\s*[@\[#*]*\s*(noi|bai|ke|tro)\b(?!\p{L})[\]*:.]*[ \t]*/iu;
/** Có "@" thì viết sao cũng nhận; không có "@" thì phải viết hoa hẳn hoi, kẻo nuốt mất câu "Vẽ: hai ô..." trong lời giảng. */
const CONTROL = /^\s*(?:@\s*(dap|đáp số|đáp|goiy|gợi ý|ve|vẽ|tro|trò|nguoilon|hieu|hiểu|de|đề)(?!\p{L})|(DAP|ĐÁP|ĐÁP SỐ|GOIY|GỢI Ý|VE|VẼ|TRO)(?=\s*:))\s*:?\s*(.*)$/iu;
const BARE = /^\s*(?:(DAP|ĐÁP|ĐÁP SỐ|GOIY|GỢI Ý|VE|VẼ|TRO)\s*:|(Đáp số|Đáp án|Gợi ý)\s*:)\s*(.*)$/u;
const NAMES: Record<string, Control> = { dap: "dap", "đáp": "dap", "đáp số": "dap", "đáp án": "dap", goiy: "goiy", "gợi ý": "goiy", ve: "ve", "vẽ": "ve", tro: "tro", "trò": "tro", nguoilon: "nguoilon", hieu: "hieu", "hiểu": "hieu", de: "de", "đề": "de" };

function control(line: string): Piece | null {
  const t = line.trim();
  const m = t.startsWith("@") ? CONTROL.exec(t) : BARE.exec(t);
  if (!m) return t.startsWith("@") ? { k: "goiy", value: "" } : null; // dòng "@..." lạ: bỏ, không đọc cho bé
  const name = NAMES[(m[1] ?? m[2]).toLocaleLowerCase("vi")];
  return name ? { k: name, value: m[3].trim() } : null;
}

/** Còn một ngoặc kép chưa đóng. */
const inQuote = (s: string): boolean => (s.split('"').length - 1) % 2 === 1 || s.split("“").length > s.split("”").length;

/** Chỗ kết thúc câu đầu tiên trong đoạn đang đệm (vị trí cắt), hoặc -1 nếu chưa trọn. */
function cut(buf: string): number {
  const nl = buf.indexOf("\n");
  if (/^\s*[@\[]/.test(buf) || BARE.test(buf.split("\n", 1)[0])) return nl < 0 ? -1 : nl + 1;
  const at = buf.indexOf("@");
  const end = /[.!?…]+["”'’)]*(?=\s)/g;
  let stop = -1;
  for (let m = end.exec(buf); m; m = end.exec(buf)) {
    if (/^\s*\d{1,2}$/.test(buf.slice(0, m.index))) continue; // "1. " đầu danh sách
    const head = buf.slice(0, m.index + m[0].length);
    if (inQuote(head)) continue; // dấu đóng ngoặc phải đi cùng câu
    if (/["”]\)?$/.test(head)) {
      const next = buf.slice(head.length).trimStart()[0];
      if (next === undefined) return nl < 0 ? -1 : nl + 1; // chờ chữ kế để biết câu đã hết chưa
      if (/\p{Ll}/u.test(next)) continue; // '"Meo!" rồi chạy' là một câu
    }
    stop = head.length;
    break;
  }
  const first = [stop, nl < 0 ? -1 : nl + 1, at > 0 ? at : -1].filter((x) => x > 0 || (x === 0 && nl === 0));
  return nl === 0 ? 1 : first.length ? Math.min(...first) : -1;
}

export function reader() {
  let buf = "", started = false;
  const take = (final: boolean): Piece[] => {
    const out: Piece[] = [];
    if (!started) {
      // Đợi đủ để biết dòng đầu có phải dòng loại không.
      if (!final && !buf.includes("\n") && buf.trimStart().length < 6) return out;
      started = true;
      const m = KIND.exec(buf);
      if (m) { out.push({ k: "kind", kind: m[1].toLowerCase() as Kind }); buf = buf.slice(m[0].length); }
    }
    for (;;) {
      let at = cut(buf);
      if (at < 0) { if (!final || !buf) break; at = buf.length; }
      const line = buf.slice(0, at).trim();
      buf = buf.slice(at);
      if (!line) continue;
      const c = control(line);
      if (c) out.push(c);
      else out.push({ k: "say", text: line });
    }
    return out;
  };
  return {
    push(delta: string): Piece[] { buf += delta.replace(/\r/g, ""); return take(false); },
    end(): Piece[] { return take(true); },
  };
}

/** Bỏ dấu trang trí: lời Lạc là chữ thuần để đọc thành tiếng. */
export const tidy = (s: string): string => s.normalize("NFC")
  .replace(/\*+|`+|^#+\s*|^\s*[-•]\s+/g, "")
  .replace(/\s*[—]\s*/g, ", ")
  .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "")
  .replace(/\s+/g, " ")
  .trim();

/** Câu được phép đưa cho bé (có thể đã sửa kết quả phép tính), hoặc null. */
export function gateSay(sentence: string): string | null {
  const s = tidy(sentence);
  if (!/[\p{L}\p{N}]/u.test(s) || s.length > 400) return null;
  const fixed = checkSums(s);
  return fixed && !unsafeText(fixed) ? fixed : null;
}
