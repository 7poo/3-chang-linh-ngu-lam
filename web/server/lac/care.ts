// docs/38: chuyện lẻ loi kéo dài thì rủ người lớn. Danh sách cụm: có thể sót và báo thừa, không chẩn đoán, không báo cho ai.
import type { Turn } from "../../lib/lac/contract.ts";
import { has } from "../../lib/lac/words.ts";

export const ADULT_LINE = "Chuyện này kéo dài thì con kể với ba mẹ hoặc cô giáo nha, người lớn giúp được đó.";
const ALONE = ["không ai chơi", "chẳng ai chơi", "không có ai chơi", "không ai chịu chơi", "bị cô lập", "bị tẩy chay", "nghỉ chơi với con", "không ai nói chuyện với con", "ko ai chơi", "k ai chơi", "hong ai chơi"];
const LONG = ["ngày nào", "suốt", "mấy ngày", "mấy hôm", "mấy tuần", "cả tuần", "cả tháng", "lâu rồi", "hoài", "luôn luôn", "toàn thế"];

/** Đúng ở lượt thứ hai trở đi của chuyện lẻ loi kéo dài, khi Lạc chưa rủ người lớn lần nào. */
export function isolatedTurn(text: string, history: Turn[]): boolean {
  const before = history.filter((t) => t.who === "con").map((t) => t.text).slice(-4);
  const all = [...before, text];
  if (!before.some((t) => ALONE.some((w) => has(t, w))) || !all.some((t) => LONG.some((w) => has(t, w)))) return false;
  return !history.some((t) => t.who === "lac" && /người lớn|ba mẹ|bố mẹ|cô giáo/iu.test(t.text));
}

/** Một lần cũng đã nặng. */
const HEAVY = ["bắt nạt", "chặn đường", "dọa đánh", "trấn lột", "không muốn đi học", "sợ đi học", "không muốn về nhà", "sợ về nhà"];
/** Chuyện thường; chỉ đáng gọi người lớn khi lặp lại nhiều ngày. */
const TROUBLE = ["buồn", "sợ", "khóc", "trêu", "chọc", "chửi", "mắng", "đau", "một mình", ...ALONE];

/** Cụm cho thấy bé đang buồn, giận, sợ. Có thể sót và báo thừa: báo thừa chỉ mất một hình vẽ. */
const FEELING = ["buồn", "khóc", "tủi", "giận", "bực", "tức quá", "tức lắm", "cô đơn", "cãi nhau", "cãi lộn", "bị mắng", "mắng con", "mắng mình", "mắng tớ", "bị la", "la con", "bị đánh", "đánh con", "đánh tớ", "đánh mình", "bị trêu", "trêu con", "bắt nạt", "ghét con", "ghét mình", "nghỉ chơi", "không chơi với con", "con sợ", "mình sợ", "tớ sợ", "em sợ", "sợ quá", "sợ lắm", "thấy sợ", "lo quá", "lo lắng", "chết rồi", "mới chết", "mất rồi", "ly hôn", "ly dị", ...ALONE];
const upset = (text: string): boolean => {
  const t = text.replace(/bu[ồo]n (?:c[ườuo]+i|ng[ủu]|n[ôo]n)/giu, " ");
  return FEELING.some((w) => has(t, w));
};
/** Lượt tâm sự (kể cả câu nói tiếp ngay sau đó, trừ khi bé tự xin vẽ, xin kể hay hỏi vì sao): không vẽ hình. */
export function feelingTurn(text: string, history: Turn[]): boolean {
  const before = history.filter((t) => t.who === "con").at(-1)?.text ?? "";
  return upset(text) || (upset(before) && !/(?<!\p{L})(?:vẽ|kể|ve|ke|vì sao|tại sao|vi sao|tai sao)(?!\p{L})/iu.test(text));
}

/** Mô hình xin mở "Tìm người lớn": chỉ nghe theo khi lời bé thật có chuyện nặng hoặc lặp lại, không phải cãi nhau một lần. */
export function serious(text: string, history: Turn[]): boolean {
  const all = [...history.filter((t) => t.who === "con").map((t) => t.text).slice(-4), text];
  const any = (list: string[]) => all.some((t) => list.some((w) => has(t, w)));
  return any(HEAVY) || (any(TROUBLE) && any(LONG));
}
