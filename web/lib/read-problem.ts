// Tách đề để con tự đọc hiểu (docs/31): câu nào là câu hỏi, số nào nằm ở đâu. Chỉ nhìn chữ của đề, không đoán phép tính, không có kết quả.
export type Piece = { text: string; ask: boolean };
export type Bit = { text: string; num: number | null; ask: boolean };

const ASK = /\?|(?<!\p{L})(bao nhiêu|mấy|hỏi)(?!\p{L})/iu;

/** Các câu của đề. Đề một câu thì tách ở dấu phẩy cuối ("Có 24 cam chia 4 hộp, mỗi hộp mấy quả?"). Không tách được thì trả một mảnh. */
export function pieces(text: string): Piece[] {
  let parts = text.match(/[^.?!]+[.?!]*\s*/g) ?? [text];
  if (parts.length === 1) {
    const cut = text.lastIndexOf(",");
    if (cut > 0 && cut < text.length - 2) parts = [text.slice(0, cut + 1), text.slice(cut + 1)];
  }
  let asked = -1;
  parts.forEach((p, i) => { if (ASK.test(p)) asked = i; });
  return parts.map((t, i) => ({ text: t, ask: i === asked }));
}
/** Cắt nhỏ thêm theo số để vẽ vòng tròn quanh số. `num` là thứ tự của số trong đề. */
export function bits(text: string): Bit[] {
  let n = 0;
  return pieces(text).flatMap((p) => p.text.split(/(\d+)/).filter((t) => t !== "").map((t) => ({ text: t, num: /^\d+$/.test(t) ? n++ : null, ask: p.ask })));
}
export const countNumbers = (text: string) => (text.match(/\d+/g) ?? []).length;
/** Chỉ hỏi "đề hỏi gì" khi đề có ít nhất hai mảnh và nhận ra được câu hỏi. */
export const canFindAsk = (text: string) => { const p = pieces(text); return p.length > 1 && p.some((x) => x.ask); };
