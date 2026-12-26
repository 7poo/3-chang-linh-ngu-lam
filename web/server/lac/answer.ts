// Soát dòng đáp số của mô hình với một đáp số tính độc lập: MỌI số trong dòng phải là đáp số hoặc số đã có trong đề,
// đơn vị (nếu có) phải cùng loại với đơn vị của đề. Có số lạ ("24 hoặc 36") thì coi là lệch.
import { eq, q, type Q } from "../../lib/tutor/num.ts";
import { numbersIn } from "../tutor/ai/text.ts";

const UNIT = /\d\s*(cm²|dm²|km²|m²|cm2|dm2|m2|cm³|dm³|m³|cm|dm|km|mm|m|kg|tạ|tấn|yến|g|ml|lít|l|đồng|giờ|phút|giây|%)(?![\p{L}\d])/giu;
/** Đơn vị -> loại, và dấu hiệu trong đề cho thấy đề đang nói về loại đó. */
const KINDS: [RegExp, RegExp][] = [
  [/^(mm|cm|dm|m|km)/, /\d\s*(mm|cm|dm|m|km)(?!\p{L})|(?<!\p{L})(mét|dài|rộng|cao|cạnh|chu vi|diện tích|thể tích|quãng|bán kính|đường kính)(?!\p{L})/u],
  [/^(kg|g|tạ|tấn|yến)$/, /\d\s*(kg|g|tạ|tấn|yến)(?!\p{L})|(?<!\p{L})(cân|nặng|khối lượng|ki-lô)/u],
  [/^(ml|l|lít)$/, /\d\s*(ml|l|lít)(?!\p{L})|(?<!\p{L})lít(?!\p{L})/u],
  [/^đồng$/, /(?<!\p{L})(đồng|tiền|giá)(?!\p{L})/u],
  [/^(giờ|phút|giây)$/, /(?<!\p{L})(giờ|phút|giây|thời gian|bao lâu)(?!\p{L})|\d\s*(h|:)\s*\d/u],
  [/^%$/, /%|phần trăm|tỉ số/u],
];

function unitsFit(line: string, problem: string): boolean {
  if (!problem.trim()) return true; // đề ở trong ảnh mà không chép được: không có gì để so
  const text = problem.normalize("NFC").toLocaleLowerCase("vi");
  return [...line.normalize("NFC").toLocaleLowerCase("vi").matchAll(UNIT)].every((m) => KINDS.every(([unit, seen]) => !unit.test(m[1]) || seen.test(text)));
}

/** `every`: phải có đủ mọi đáp số (lượt giải độc lập); không thì chỉ cần một (hỏi nối: máy giữ cả các ý phụ). */
export function answerFits(line: string, finals: Q[], problem: string, every = true): boolean {
  if (!finals.length || !unitsFit(line, problem)) return false;
  const known = numbersIn(problem);
  const bare = line.replace(/(?<=(?:cm|dm|km|m))[23²³](?!\d)/g, "");
  // "9 giờ 30" cũng là 9,5; "20%" cũng là 0,2: mỗi cách đọc phải tự nó trọn vẹn.
  const time = /(\d{1,3})\s*(?:giờ|g|h|:)\s*(\d{1,2})(?!\d)(?:\s*phút)?/giu, percent = /(\d{1,6})\s*%/g;
  const readings: Q[][] = [numbersIn(bare)];
  for (const [re, value] of [[time, (m: RegExpMatchArray) => q(Number(m[1]) * 60 + Number(m[2]), 60)], [percent, (m: RegExpMatchArray) => q(Number(m[1]), 100)]] as const) {
    const found = [...bare.matchAll(re)];
    if (found.length) readings.push([...numbersIn(bare.replace(re, " ")), ...found.map(value)]);
  }
  return readings.some((mine) => {
    const has = (f: Q) => mine.some((v) => eq(v, f));
    return (every ? finals.every(has) : finals.some(has)) && mine.every((v) => finals.some((f) => eq(f, v)) || known.some((k) => eq(k, v)));
  });
}
