// Máy trạng thái của màn nói chuyện với Lạc (docs/40). Hàm thuần: không React, không mic, không tiếng; hook chỉ nối.
// Vòng: nghe → nghĩ → nói → nghe lại. Mic chỉ mở ở `listening` và ở câu hỏi lại đáp số, không bao giờ lúc Lạc nói.
import { understand, vnNumber } from "../../lib/talk.ts";

export type Why = "denied" | "nomic" | "insecure" | "noear";
export type Phase = "listening" | "thinking" | "speaking" | "confirm" | "resting" | "cant";
export type Talk = {
  phase: Phase;
  /** Đổi mỗi lần mở một lượt mới: kết quả của lượt cũ về muộn thì bỏ. */
  turn: number;
  misses: number;
  /** Câu máy vừa nghe được. */
  heard: string;
  /** Đáp số đang hỏi lại "Con nói … đúng không?". */
  value: string;
  /** Lúc hỏi lại: Lạc đang đọc câu hỏi, đang nghe đúng/không, hay chỉ còn hai nút. */
  mic: "wait" | "on" | "off";
  why?: Why;
  /** Lúc nghĩ: việc đã bắt đầu thật chưa. Chưa bắt đầu thì "không bận" chưa phải là xong. */
  seen: boolean;
  /** Mạng trục trặc hay cần báo gì khi nghỉ. */
  note?: "network";
};

export type Ev =
  | { type: "heard"; turn: number; text: string }
  | { type: "silence"; turn: number }
  | { type: "fail"; turn: number; why: Why | "network" }
  /** Câu vừa nghe là một đáp số: hỏi lại trước khi nộp. */
  | { type: "confirm"; value: string }
  /** Đã đọc xong câu hỏi lại, giờ nghe đúng/không. */
  | { type: "asked"; turn: number }
  | { type: "yes" }
  | { type: "no" }
  /** Việc của màn bên dưới: đang chờ máy chủ, đang đọc. */
  | { type: "work"; busy: boolean; speaking: boolean }
  /** Đợi mãi không có gì xảy ra. */
  | { type: "idle"; turn: number }
  /** Ngắt lời, "Sai rồi, nói lại", hay bấm mic để nói tiếp: nghe ngay. */
  | { type: "listen" }
  | { type: "rest" }
  | { type: "cant"; why: Why };

export const MAX_MISSES = 2;

export const start = (turn = 0): Talk => ({ phase: "listening", turn: turn + 1, misses: 0, heard: "", value: "", mic: "off", seen: false });

const go = (s: Talk, phase: Phase, more: Partial<Talk> = {}): Talk => ({ ...s, phase, turn: s.turn + 1, seen: false, note: undefined, why: undefined, ...more });

/** Mic đang phải mở? */
export const wantsMic = (s: Talk): boolean => s.phase === "listening" || (s.phase === "confirm" && s.mic === "on");

export function talk(s: Talk, e: Ev): Talk {
  if ("turn" in e && e.turn !== s.turn) return s;
  switch (e.type) {
    case "heard":
      if (!wantsMic(s)) return s;
      return go(s, "thinking", { heard: e.text, misses: 0 });
    case "silence": {
      if (!wantsMic(s)) return s;
      const misses = s.misses + 1;
      // Đang hỏi lại đáp số thì giữ hai nút trên màn, chỉ thôi nghe.
      if (s.phase === "confirm") return { ...s, turn: s.turn + 1, misses, mic: misses < MAX_MISSES ? "on" : "off" };
      return misses < MAX_MISSES ? go(s, "listening", { misses }) : go(s, "resting", { misses });
    }
    case "fail":
      if (!wantsMic(s)) return s;
      return e.why === "network" ? go(s, "resting", { note: "network" }) : go(s, "cant", { why: e.why });
    case "confirm": return go(s, "confirm", { value: e.value, mic: "wait", misses: 0 });
    case "asked": return s.phase === "confirm" && s.mic === "wait" ? { ...s, turn: s.turn + 1, mic: "on" } : s;
    case "yes": return s.phase === "confirm" ? go(s, "thinking", { heard: s.value }) : s;
    case "no": return s.phase === "confirm" ? go(s, "listening", { misses: 0 }) : s;
    case "work": {
      // Nghỉ, không nghe được, đang hỏi lại: tiếng đọc bên ngoài không đổi trạng thái.
      if (s.phase === "resting" || s.phase === "cant" || s.phase === "confirm") return s;
      if (e.speaking) return s.phase === "speaking" ? s : go(s, "speaking", { heard: s.heard, misses: 0 });
      if (s.phase === "speaking") return e.busy ? go(s, "thinking", { seen: true }) : go(s, "listening");
      if (s.phase === "thinking") {
        if (e.busy) return s.seen ? s : { ...s, seen: true };
        return s.seen ? go(s, "listening") : s;
      }
      return s;
    }
    case "idle": return s.phase === "thinking" ? go(s, "listening") : s;
    case "listen": return go(s, "listening", { misses: 0 });
    case "rest": return s.phase === "cant" ? s : go(s, "resting");
    case "cant": return go(s, "cant", { why: e.why });
  }
}

/** "đúng" / "không" cho câu hỏi lại; câu khác thì null. */
export function yesNo(text: string): boolean | null {
  const t = text.normalize("NFC").toLocaleLowerCase("vi").replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim().replace(/^(dạ|con)\s+(?=\S)/, "");
  if (/^(không|chưa|sai|hông|hổng|không phải|không đúng|chưa đúng|sai rồi|không phải vậy)( đâu| ạ| nha| nhé| rồi)*$/.test(t)) return false;
  if (/^(đúng|đúng rồi|đúng vậy|ừ|ừm|ờ|vâng|dạ|phải|phải rồi|có)( rồi| ạ| nha| nhé)*$/.test(t)) return true;
  return null;
}

/** Đáp số trong câu nghe được: "chín", "con nghĩ là 9", "3/4". Không phải một con số thì null. */
export function hearsNumber(text: string): string | null {
  const raw = text.trim().replace(/[.?!]+$/, "");
  if (/^-?\d[\d ]*([.,]\d+)?(\s*\/\s*\d+)?$/.test(raw)) return raw.replace(".", ",");
  // Máy nghe hay ghi "hai mươi" thành "hai mười", "hay mười" (voice/README.md). Đáp số nào cũng còn được hỏi lại.
  const part = raw.normalize("NFC").toLocaleLowerCase("vi").replace(/\s+(ạ|nhé|nha)$/, "").replace(/^((dạ|con|em|nghĩ|là|bằng|đáp số|kết quả)\s+)+/, "")
    .replace(/^hay (?=mười|mươi)/, "hai ").replace(/(hai|ba|bốn|năm|sáu|bảy|tám|chín) mười/g, "$1 mươi");
  const fraction = part.split(/\s+phần\s+/);
  if (fraction.length === 2) {
    const [a, b] = fraction.map(vnNumber);
    return a !== null && b !== null && b !== 0 ? `${a}/${b}` : null;
  }
  const h = understand(part);
  return h.type === "number" ? h.value : null;
}

/** Lựa chọn mà câu nghe được nói tới; không rõ là cái nào thì null. */
export function hearsChoice<T extends { label: string }>(text: string, options: T[]): T | null {
  const flat = (x: string) => ` ${x.normalize("NFC").toLocaleLowerCase("vi").replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim()} `;
  const said = flat(text);
  const hit = options.filter((o) => said.includes(flat(o.label)));
  // Nhãn này nằm trong nhãn kia thì lấy nhãn dài hơn.
  const best = hit.filter((o) => !hit.some((x) => x !== o && flat(x.label).includes(flat(o.label))));
  if (hit.length) return best.length === 1 ? best[0] : null;
  // Máy nghe hay lệch dấu hoặc rơi một tiếng ("lần lượt từ hàng phải sáng"): so từng tiếng, bỏ dấu, cần trúng từ ba phần tư nhãn
  // dài ít nhất bốn tiếng, và chỉ một nhãn trúng. Sau đó vẫn hỏi lại con.
  const bare = (x: string) => flat(x).normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").trim().split(" ");
  const words = new Set(bare(text));
  const near = options.filter((o) => { const l = bare(o.label); return l.length >= 4 && l.filter((w) => words.has(w)).length >= l.length * .75; });
  return near.length === 1 ? near[0] : null;
}

/** Một câu cho bé, một dòng cho ba mẹ. */
export const WHY: Record<Why, { child: string; parent: string }> = {
  denied: { child: "Máy đang chặn micro nên mình không nghe được. Con gõ cho mình nhé.", parent: "Ba mẹ: bấm hình ổ khóa cạnh địa chỉ trang, cho phép Micro, rồi tải lại." },
  nomic: { child: "Mình không thấy micro trên máy này. Con gõ cho mình nhé.", parent: "Ba mẹ: cắm hoặc bật micro, rồi bấm lại nút nói." },
  insecure: { child: "Trang này chưa được dùng micro. Con gõ cho mình nhé.", parent: "Ba mẹ: mở trang bằng địa chỉ https (hoặc localhost trên máy đang chạy)." },
  noear: { child: "Máy này chưa nghe được giọng con. Con gõ cho mình nhé.", parent: "Ba mẹ: chạy npm run dev:noi để bật máy giọng cùng web (xem voice/README.md)." },
};
