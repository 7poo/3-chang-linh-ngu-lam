// docs/34 mục 6: diễn bài toán bằng hạt. Thuần, chạy ở máy bé. Dữ liệu vào chỉ là các số có trong đề và KIỂU CHUYỆN BÉ TỰ CHỌN;
// không biết phép tính đúng, không in kết quả: trạng thái chỉ là danh sách hạt nằm ở đâu, không có số đếm nào.
import type { LessonPicture } from "./api.ts";

/** Kiểu chuyện bé chọn. "chia" hỏi thêm một câu để ra share hoặc fit. */
export const STORIES = ["join", "rest", "groups", "share", "more", "less"] as const;
export type StoryKind = LessonPicture["kind"];

/** Hai số của đề và kiểu bé chọn thành hình. Số không hợp (chia không hết, chia 0...) thì null và bước diễn được bỏ qua. */
export function pictureFrom(kind: StoryKind, a: number, b: number): LessonPicture | null {
  if (![a, b].every((n) => Number.isInteger(n) && n >= 1 && n <= 1000)) return null;
  const big = Math.max(a, b), small = Math.min(a, b);
  switch (kind) {
    case "join": return { kind, parts: [a, b] };
    case "rest": return { kind, whole: big, part: small };
    case "more": return { kind, base: a, diff: b };
    case "less": return { kind, base: big, diff: small };
    case "groups": return { kind, groups: a, each: b };
    case "share": return big % small ? null : { kind, whole: big, parts: small };
    case "fit": return big % small ? null : { kind, whole: big, each: small };
  }
}

/**
 * Số nào đứng trước trong pictureFrom: đọc theo CHỮ của đề, không theo thứ tự số xuất hiện ("mỗi hộp 5, có 3 hộp" là 3 nhóm 5).
 * Chỉ sắp hai số đã có trong đề, không tính gì. Nhiều nhóm mà đề không nói rõ thì trả null: để bé tự chọn số nhóm.
 * "hơn N" thì N là phần chênh.
 */
export function storyOrder(kind: StoryKind, text: string, a: number, b: number): [number, number] | null {
  const t = text.normalize("NFC").toLocaleLowerCase("vi");
  const only = (re: RegExp) => {
    const found = [...new Set([...t.matchAll(re)].map((m) => Number(m[m.length - 1])))];
    return found.length === 1 && (found[0] === a || found[0] === b) ? found[0] : null;
  };
  const other = (n: number) => (n === a ? b : a);
  if (kind === "more" || kind === "less") {
    const diff = only(/hơn(?: \p{L}+){0,3}? (\d+)/gu);
    return diff === null ? [a, b] : [other(diff), diff];
  }
  if (kind !== "groups") return [a, b];
  // "mỗi hộp (có) N": N là số trong một nhóm. N lại đứng ngay trước chính chữ "hộp" thì đó là số hộp, coi như không chắc.
  const each = only(/mỗi (\p{L}+)(?: \p{L}+){0,3}? (\d+)(?!\d)(?! \1(?!\p{L}))/gu);
  if (each !== null) return [other(each), each];
  if (/mỗi/u.test(t)) return null;
  const times = only(/(\d+) lần(?!\p{L})/gu);
  return times === null ? null : [times, other(times)];
}

/** Cách bày: từng hạt, thanh chục và hạt lẻ, hoặc thanh dài có nhãn (một thao tác). */
export type Tier = "beads" | "tens" | "bar";
export const BOXES_MAX = 15;
export function tierOf(p: LessonPicture): Tier {
  const size = p.kind === "join" ? p.parts[0] + p.parts[1] : p.kind === "groups" ? p.groups * p.each
    : p.kind === "more" ? p.base + p.diff : p.kind === "less" ? p.base : p.whole;
  const boxes = p.kind === "groups" ? p.groups : p.kind === "share" ? p.parts : p.kind === "fit" ? p.whole / p.each : 0;
  return size > 100 || boxes > BOXES_MAX ? "bar" : size > 30 ? "tens" : "beads";
}

/** Một hạt hoặc một thanh chục. `home`: chỗ lúc đầu; `at`: chỗ đang nằm ("a", "b", "pile", "tray", "gone", "stock", "box:A", "top", "bot", "pair-top", "pair-bot"). */
export type Piece = { id: string; ten: boolean; tone: "xanh" | "cam"; home: string; at: string };
export type ActState = { pieces: Piece[]; moved: boolean; prev: ActState | null };
export type Move =
  | { t: "take"; id: string }          // gộp, bớt: một hạt
  | { t: "push"; from: "a" | "b" }     // gộp: cả đống
  | { t: "deal"; box: string }         // chia đều: một đĩa
  | { t: "step" }                      // một nhịp: một vòng, một túi, một nhóm, một đôi, cho đi một hạt
  | { t: "all" };                      // đường tắt: làm nốt

export const boxName = (i: number) => String.fromCharCode(65 + i);
const worth = (x: Piece) => (x.ten ? 10 : 1);
export const valueOf = (xs: Piece[]) => xs.reduce((s, x) => s + worth(x), 0);
const alpha = (i: number): string => (i >= 26 ? alpha(Math.floor(i / 26) - 1) : "") + String.fromCharCode(97 + (i % 26));
const inAt = (xs: Piece[], at: string) => xs.filter((x) => x.at === at);

export function startAct(p: LessonPicture): ActState {
  const tens = tierOf(p) === "tens";
  const pieces: Piece[] = [];
  const add = (n: number, at: string, tone: Piece["tone"] = "xanh") => {
    const rods = tens ? Math.floor(n / 10) : 0;
    for (let i = 0; i < rods + (n - rods * 10); i++) pieces.push({ id: alpha(pieces.length), ten: i < rods, tone, home: at, at });
  };
  if (tierOf(p) !== "bar") {
    if (p.kind === "join") { add(p.parts[0], "a"); add(p.parts[1], "b", "cam"); }
    else if (p.kind === "rest" || p.kind === "share" || p.kind === "fit") add(p.whole, "pile");
    else if (p.kind === "groups") for (let i = 0; i < p.groups; i++) add(p.each, "stock");
    else if (p.kind === "more") { add(p.base, "top"); add(p.base, "bot", "cam"); add(p.diff, "bot", "cam"); }
    else { add(p.base - p.diff, "top"); add(p.diff, "top"); add(p.base - p.diff, "bot", "cam"); }
  }
  return { pieces, moved: false, prev: null };
}

/** Chuyển các hạt (theo id) tới chỗ mới; xếp cuối danh sách để chỗ đến giữ đúng thứ tự tới. */
function send(xs: Piece[], ids: string[], at: string): Piece[] {
  const set = new Set(ids);
  return [...xs.filter((x) => !set.has(x.id)), ...ids.map((id) => ({ ...xs.find((x) => x.id === id)!, at }))];
}
/** Đổi một thanh chục thành mười hạt ngay tại chỗ. */
function crack(xs: Piece[], id: string): Piece[] {
  return xs.flatMap((x) => (x.id === id ? Array.from({ length: 10 }, (_, i) => ({ ...x, id: `${x.id}.${alpha(i)}`, ten: false })) : [x]));
}
/** Chuyển đúng `n` đơn vị từ `from` sang `at`, tự đổi thanh chục khi thiếu hạt lẻ. */
function carry(xs: Piece[], from: string, n: number, at: string): Piece[] {
  for (;;) {
    let need = n;
    const ids: string[] = [];
    const pool = inAt(xs, from);
    for (const x of [...pool.filter((y) => y.ten), ...pool.filter((y) => !y.ten)]) if (need >= worth(x)) { ids.push(x.id); need -= worth(x); }
    const rod = pool.find((x) => x.ten && !ids.includes(x.id));
    if (!need || !rod) return send(xs, ids, at);
    xs = crack(xs, rod.id);
  }
}
/** Đĩa đang ít nhất, theo thứ tự. */
function lowest(xs: Piece[], parts: number): string[] {
  const sizes = Array.from({ length: parts }, (_, i) => valueOf(inAt(xs, `box:${boxName(i)}`)));
  const min = Math.min(...sizes);
  return sizes.flatMap((v, i) => (v === min ? [`box:${boxName(i)}`] : []));
}
/** Cho đi: chỉ được cho tới đủ số của đề. Thanh chục lớn hơn phần còn thiếu thì đổi ra hạt lẻ. */
function give(p: LessonPicture & { kind: "rest" }, xs: Piece[], id: string): Piece[] {
  const x = xs.find((y) => y.id === id);
  const need = p.part - valueOf(inAt(xs, "gone"));
  if (!x || x.at !== "pile" || need <= 0) return xs;
  return worth(x) > need ? crack(xs, id) : send(xs, [id], "gone");
}
/** Hạt nên cho đi tiếp theo: thanh chục khi còn thiếu từ mười, nếu không thì hạt lẻ (lấy từ cuối đống). */
function nextGive(p: LessonPicture & { kind: "rest" }, xs: Piece[]): Piece | undefined {
  const pool = inAt(xs, "pile").reverse();
  const ten = p.part - valueOf(inAt(xs, "gone")) >= 10;
  return pool.find((x) => x.ten === ten) ?? pool[0];
}

function stepOnce(p: LessonPicture, xs: Piece[]): Piece[] {
  switch (p.kind) {
    case "join": { const rest = inAt(xs, inAt(xs, "a").length ? "a" : "b"); return rest.length ? send(xs, rest.map((x) => x.id), "tray") : xs; }
    case "rest": { const x = nextGive(p, xs); return x ? give(p, xs, x.id) : xs; }
    case "share": {
      const rods = inAt(xs, "pile").filter((x) => x.ten);
      if (rods.length && rods.length < p.parts) return rods.reduce((s, r) => crack(s, r.id), xs);
      const boxes = lowest(xs, p.parts);
      return boxes.reduce((s, box) => { const pool = inAt(s, "pile"); const x = pool.find((y) => y.ten) ?? pool.at(-1); return x ? send(s, [x.id], box) : s; }, xs);
    }
    case "fit": {
      if (!inAt(xs, "pile").length) return xs;
      return carry(xs, "pile", p.each, `box:${boxName(new Set(xs.filter((x) => x.at !== "pile").map((x) => x.at)).size)}`);
    }
    case "groups": {
      if (!inAt(xs, "stock").length) return xs;
      return carry(xs, "stock", p.each, `box:${boxName(new Set(xs.filter((x) => x.at !== "stock").map((x) => x.at)).size)}`);
    }
    default: {
      const bot = inAt(xs, "bot");
      for (const t of inAt(xs, "top")) {
        const b = bot.find((x) => x.ten === t.ten);
        if (b) return send(send(xs, [t.id], "pair-top"), [b.id], "pair-bot");
      }
      return xs;
    }
  }
}

export function isDone(p: LessonPicture, s: ActState): boolean {
  if (tierOf(p) === "bar") return s.moved;
  const none = (at: string) => !s.pieces.some((x) => x.at === at);
  switch (p.kind) {
    case "join": return none("a") && none("b");
    case "rest": return valueOf(inAt(s.pieces, "gone")) === p.part;
    case "share": case "fit": return none("pile");
    case "groups": return none("stock");
    case "more": return none("top");
    case "less": return none("bot");
  }
}

/** Một bước đi của tay bé. Đi không được thì trả lại đúng trạng thái cũ (cùng đối tượng). */
export function act(p: LessonPicture, s: ActState, m: Move): ActState {
  if (isDone(p, s)) return s;
  if (tierOf(p) === "bar") return { pieces: s.pieces, moved: true, prev: s };
  let xs = s.pieces;
  if (m.t === "take") {
    const x = xs.find((y) => y.id === m.id);
    if (p.kind === "join" && x && (x.at === "a" || x.at === "b")) xs = send(xs, [x.id], "tray");
    if (p.kind === "rest") xs = give(p, xs, m.id);
  } else if (m.t === "push") {
    if (p.kind === "join" && inAt(xs, m.from).length) xs = send(xs, inAt(xs, m.from).map((x) => x.id), "tray");
  } else if (m.t === "deal") {
    if (p.kind !== "share") return s;
    // Thanh chục thì cả vòng cùng nhận; hạt lẻ thì đĩa đang nhiều hơn phải chờ, nhờ vậy lúc xong luôn đều.
    if (inAt(xs, "pile").some((x) => x.ten)) xs = stepOnce(p, xs);
    else if (lowest(xs, p.parts).includes(`box:${m.box}`)) xs = send(xs, [inAt(xs, "pile").at(-1)!.id], `box:${m.box}`);
  } else if (m.t === "step") xs = stepOnce(p, xs);
  else for (let next = stepOnce(p, xs); next !== xs; next = stepOnce(p, xs)) xs = next;
  return xs === s.pieces ? s : { pieces: xs, moved: true, prev: s };
}

/** Hoàn tác một bước. */
export const undo = (s: ActState): ActState => s.prev ?? s;
