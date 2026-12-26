// docs/38: mô hình chỉ trả DỮ LIỆU trò chơi. Mã ở đây kẹp mọi số, cắt chữ, lọc chữ, điền chỗ thiếu.
// Dùng ở máy chủ (khi dựng và khi LƯU) và ở trình duyệt. Chạy lại trên kết quả của chính nó không đổi gì.
import { bannedIn } from "../companion/check.ts";
import { guardInput } from "../companion/guard.ts";
import { hasDangerWords } from "../growth-catalog.ts";
import { GAME_KINDS, TWISTS, type Boss, type Brain, type GameKind, type GameSpec, type Custom, type Thing, type Twist } from "../lac/contract.ts";
import { isWordGroup } from "./words.ts";
import { cluesFor, fits, suspectsFor } from "./clues.ts";
import { solve } from "./grid.ts";

const BLOCK = /(?<![\p{L}])(máu|giết|chém|đâm chết|bắn (?:chết|người|súng|đạn)|súng|dao|lựu đạn|bom|chết (?:người|đi)|xác chết|sex|khỏa thân|khiêu dâm|ngực|mông đít|ma túy|heroin|rượu|bia|thuốc lá|thuốc phiện|cờ bạc|đánh bạc|cá độ|đồ ngu|thằng ngu|con ngu|ngu như|óc chó|đĩ|địt|đụ|lồn|cặc|đéo|vãi)(?![\p{L}])/iu;

/** Chữ thuần một dòng, đã lọc và cắt theo từ. Không đạt thì trả "". */
export function cleanText(v: unknown, max: number, words = 99): string {
  if (typeof v !== "string") return "";
  let s = v.slice(0, 600).normalize("NFC").replace(/[\p{Cc}\p{Cf}<>{}`*_#\\|]+/gu, " ").replace(/—/g, ",").replace(/\s+/g, " ").trim();
  if (!s || BLOCK.test(s) || bannedIn(s) || guardInput(s) !== "ok" || hasDangerWords(s)) return "";
  s = s.split(" ").slice(0, words).join(" ");
  if (s.length > max) {
    const cut = s.slice(0, max + 1);
    const at = cut.lastIndexOf(" ");
    s = cut.slice(0, at > max / 2 ? at : max).trim();
  }
  return s;
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : {});
function clamp(v: unknown, lo: number, hi: number, fallback: number): number {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
}
const int = (v: unknown, lo: number, hi: number, fallback: number) => Math.round(clamp(v, lo, hi, fallback));
const hex = (v: unknown, fallback: string): string => {
  if (typeof v !== "string") return fallback;
  const s = v.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(s)) return s;
  return /^#[0-9a-f]{3}$/.test(s) ? `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}` : fallback;
};

export const KIND_ALIAS: Record<string, GameKind> = { ne: "hung", né: "hung", "hứng": "hung", "chạy": "chay", "nhảy": "nhay", "bắt": "bat", "đường": "duong", "thám tử": "tham_tu", thamtu: "tham_tu", "mật mã": "mat_ma", "cân": "can" };
/** Kiểu có bàn chơi riêng: mưu quyết định sân. */
const OWN: readonly GameKind[] = ["duong", "tham_tu", "mat_ma", "can"];
const IDS = ["a", "b", "c", "d", "e", "f"];
export const DEFAULT_MORE = ["Thêm một ông trùm thật to", "Cho trời tối có nhiều sao", "Nhanh hơn nữa đi"];
const GOOD_DEFAULT = { name: "Ngôi sao", look: "ngôi sao vàng mũm mĩm đang cười" };
const BAD_DEFAULT = { name: "Đá cau có", look: "hòn đá xám cau có, lông mày chau lại" };

function thingList(raw: unknown): Thing[] {
  const list = (Array.isArray(raw) ? raw : []).slice(0, 8).map(obj).map((o) => {
    const name = cleanText(o.name, 24) || cleanText(o.look, 24);
    if (!name) return null;
    const good = o.good !== false && o.good !== "false";
    return {
      id: typeof o.id === "string" ? o.id : "", name, look: cleanText(o.look, 120) || name, good,
      points: good ? int(o.points, 1, 5, 1) : 0, size: clamp(o.size, 0.6, 1.6, 1), rate: clamp(o.rate, 0.2, 1, good ? 0.8 : 0.6),
    } satisfies Thing;
  }).filter((t) => t !== null);
  // Tối đa 5, mà vẫn còn cả đồ tốt lẫn đồ xấu nếu bản gốc có.
  while (list.length > 5) {
    const goods = list.filter((t) => t.good).length;
    const drop = list.findLastIndex((t) => (t.good ? goods > 1 : list.length - goods > 1));
    list.splice(drop, 1);
  }
  const add = (d: { name: string; look: string }, good: boolean) => {
    if (list.length >= 5) list.splice(list.findLastIndex((t) => t.good !== good), 1);
    list.push({ id: "", ...d, good, points: good ? 1 : 0, size: 1, rate: good ? 0.8 : 0.6 });
  };
  if (!list.some((t) => t.good)) add(GOOD_DEFAULT, true);
  if (!list.some((t) => !t.good)) add(BAD_DEFAULT, false);
  const used = new Set<string>();
  // Giữ id cũ trước (giao diện dùng lại hình), phần còn lại lấy chữ cái còn trống.
  const keep = list.map((t) => (IDS.includes(t.id) && !used.has(t.id) ? (used.add(t.id), true) : false));
  list.forEach((t, i) => {
    if (keep[i]) return;
    t.id = IDS.find((id) => !used.has(id))!;
    used.add(t.id);
  });
  return list;
}

function bossOf(raw: unknown, things: Thing[], seconds: number): Boss | undefined {
  const o = obj(raw);
  const name = cleanText(o.name, 24) || cleanText(o.look, 24);
  if (!name) return undefined;
  const bad = things.find((t) => !t.good && t.id === o.throws) ?? things.find((t) => !t.good);
  if (!bad) return undefined;
  // Trùm phải ra đủ sớm để bé còn kịp hạ nó.
  return { name, look: cleanText(o.look, 120) || name, at: int(o.at, 8, Math.min(40, seconds - 14), Math.min(12, seconds - 14)), throws: bad.id };
}

const oneOf = <T extends string>(v: unknown, list: readonly T[]): T | null => (list.includes(v as T) ? (v as T) : null);
export const LUAT_RULES = ["chia_het", "boi", "chan_le", "lon_hon", "phan_so", "tong_bang"] as const;
export const DAY_RULES = ["cong_deu", "nhan_deu", "xen_ke", "tang_dan"] as const;

/** Mưu của trò. Mô hình chỉ chọn loại và tham số; mọi số ở đây bị kẹp vào khoảng mà bộ sinh câu chắc chắn làm được. */
export function cleanBrain(raw: unknown, kind: GameKind, level: number, seed = ""): Brain {
  const o = obj(raw);
  if (kind === "duong") return { t: "duong", size: int(o.size, 4, 6, level <= 2 ? 4 : level <= 4 ? 5 : 6) as 4 | 5 | 6, pick: int(o.pick, 2, 4, level <= 2 ? 2 : 3) };
  if (kind === "tham_tu") {
    const n = int(o.suspects, 4, 8, level <= 2 ? 4 : 6);
    return { t: "suy_luan", suspects: n <= 4 ? 4 : n <= 6 ? 6 : 8 };
  }
  if (kind === "mat_ma") return { t: "mat_ma" };
  if (kind === "can") return { t: "can" };
  if (o.t === "luat") {
    const rule = oneOf(o.rule, LUAT_RULES);
    if (rule) {
      const n = rule === "chia_het" || rule === "boi" ? int(o.n, 2, 9, 3) : rule === "chan_le" ? 2 - (Math.abs(int(o.n, 0, 100, 2)) % 2)
        : rule === "lon_hon" ? int(o.n, 3, 90, 10 * level) : rule === "phan_so" ? int(o.n, 2, 4, 2) : int(o.n, 10, 40, 20);
      return { t: "luat", rule, n };
    }
  }
  if (o.t === "tinh") {
    const op = oneOf(o.op, ["cong", "tru", "nhan", "chia"] as const);
    if (op) {
      const mul = op === "nhan" || op === "chia";
      const table = mul && o.table !== undefined && o.table !== null && o.table !== "" ? int(o.table, 2, 9, 2) : undefined;
      return { t: "tinh", op, ...(table !== undefined ? { table } : {}), max: int(o.max, 10, 100, mul ? 90 : 20) };
    }
  }
  if (o.t === "day") return { t: "day", rule: oneOf(o.rule, DAY_RULES) ?? "cong_deu" };
  if (o.t === "tu" && isWordGroup(o.group)) return { t: "tu", group: o.group };
  // Không có mưu nào dùng được thì mã chọn, mỗi tên trò một kiểu cho đỡ trùng.
  const spare: Brain[] = kind === "chay" ? [{ t: "tinh", op: "cong", max: 40 }] : kind === "bat" ? [{ t: "tinh", op: "nhan", max: 90 }] : kind === "nhay" ? [{ t: "day", rule: "cong_deu" }]
    : [{ t: "luat", rule: "chan_le", n: 2 }, { t: "tu", group: "con_vat" }, { t: "luat", rule: "chia_het", n: 3 }];
  return spare[[...seed].reduce((h, c) => h + c.charCodeAt(0), 0) % spare.length];
}

/** Mỗi mưu chơi ở sân hợp với nó: lọc và gom thì hứng, phép tính thì qua cổng hay ghép cặp, dãy số thì nhảy đá hay xếp thứ tự. */
export function kindFor(kind: GameKind, brain: Brain): GameKind {
  if (brain.t === "duong") return "duong";
  if (brain.t === "suy_luan") return "tham_tu";
  if (brain.t === "mat_ma" || brain.t === "can") return brain.t;
  if (brain.t === "tinh") return kind === "bat" ? "bat" : "chay";
  if (brain.t === "day") return kind === "bat" ? "bat" : "nhay";
  return brain.t === "luat" && brain.rule === "phan_so" && kind === "bat" ? "bat" : "hung";
}

/** Đề bé tự ra: chỉ nhận khi mã kiểm được là có đúng lời giải. */
export function cleanCustom(raw: unknown, kind: GameKind): Custom | undefined {
  const o = obj(raw);
  if (o.t !== kind) return undefined;
  const seed = int(o.seed, 0, 2147483647, 1);
  if (o.t === "tham_tu") {
    const n = o.n === 4 || o.n === 8 ? o.n : 6;
    const culprit = int(o.culprit, 0, n - 1, 0);
    const suspects = suspectsFor({ seed }, n), all = cluesFor(suspects, culprit);
    const texts = [...new Set((Array.isArray(o.clues) ? o.clues : []).filter((t): t is string => typeof t === "string"))];
    const clues = texts.flatMap((t) => all.filter((c) => c.text === t));
    if (clues.length !== texts.length || clues.length < 2 || clues.length > 4 || fits({ suspects, clues, lies: 0 }).length !== 1) return undefined;
    return { t: "tham_tu", seed, n, culprit, clues: texts };
  }
  if (o.t === "duong") {
    const size = o.size === 5 ? 5 : 4;
    const cell = (v: unknown) => typeof v === "number" && Number.isInteger(v) && v >= 0 && v < size * size;
    const list = (v: unknown, max: number) => [...new Set((Array.isArray(v) ? v : []).filter(cell) as number[])].slice(0, max);
    if (!cell(o.start) || !cell(o.exit) || o.start === o.exit) return undefined;
    const start = o.start as number, exit = o.exit as number;
    const walls = list(o.walls, size * size).filter((c) => c !== start && c !== exit);
    const items = list(o.items, 4).filter((c) => c !== start && c !== exit && !walls.includes(c));
    if (items.length < 2 || !solve({ size, start, exit, walls, items }, size * size)) return undefined;
    return { t: "duong", size, start, exit, walls, items };
  }
  if (o.t === "chay") {
    const start = int(o.start, 1, 50, 1), target = int(o.target, 2, 200, 20);
    return start === target ? undefined : { t: "chay", seed, start, target };
  }
  if (o.t === "mat_ma") {
    const code = Array.isArray(o.code) ? o.code : [];
    if (code.length < 3 || code.length > 4 || !code.every((v) => typeof v === "number" && Number.isInteger(v) && v >= 0 && v < 6)) return undefined;
    return { t: "mat_ma", code: [...(code as number[])] };
  }
  if (o.t === "can") {
    const n = o.n === 6 ? 6 : 9;
    if (typeof o.odd !== "number" || !Number.isInteger(o.odd) || o.odd < 0 || o.odd >= n) return undefined;
    return { t: "can", n, odd: o.odd, heavy: o.heavy !== false };
  }
  return undefined;
}

/** null chỉ khi đầu vào chẳng có gì để dựng trò. */
export function cleanSpec(raw: unknown): GameSpec | null {
  const o = obj(raw);
  const h = obj(o.hero);
  if (!o.hero && !Array.isArray(o.things) && !o.title) return null;
  const rawKind = String(o.kind ?? "").toLowerCase();
  let kind: GameKind = (GAME_KINDS as readonly string[]).includes(rawKind) ? (rawKind as GameKind) : KIND_ALIAS[rawKind] ?? "hung";
  // Mưu vẽ đường và suy luận có bàn chơi riêng.
  const want = obj(o.brain).t;
  if (!OWN.includes(kind)) kind = want === "duong" ? "duong" : want === "suy_luan" ? "tham_tu" : want === "mat_ma" || want === "can" ? want : kind;
  const level = int(o.level, 1, 5, 2) as GameSpec["level"];
  const brain = cleanBrain(o.brain, kind, level, String(o.title ?? ""));
  kind = kindFor(kind, brain);
  const things = thingList(o.things);
  const seconds = int(o.seconds, 20, 60, 30);
  const custom = cleanCustom(o.custom, kind);
  const boss = custom ? undefined : bossOf(o.boss, things, seconds);
  const twists = [...new Set((Array.isArray(o.twists) ? o.twists : []).filter((t): t is Twist => (TWISTS as readonly unknown[]).includes(t)))].slice(0, 2);
  const night = twists.includes("ban_dem");
  const heroName = cleanText(h.name, 24) || cleanText(h.look, 24) || "Bạn nhỏ";
  const more = (Array.isArray(o.more) ? o.more : []).map((m) => cleanText(m, 40)).filter(Boolean);
  return {
    v: 1,
    title: cleanText(o.title, 40) || `Trò của ${heroName}`.slice(0, 40),
    kind,
    hero: { name: heroName, look: cleanText(h.look, 120) || heroName },
    things,
    ...(boss ? { boss } : {}),
    brain,
    ...(custom ? { custom } : {}),
    level,
    twists,
    sky: hex(o.sky, night ? "#1d2250" : "#8fd3ff"),
    ground: hex(o.ground, "#6cc24a"),
    speed: int(o.speed, 1, 5, 2) as GameSpec["speed"],
    lives: int(o.lives, 1, 5, 3) as GameSpec["lives"],
    seconds,
    win: cleanText(o.win, 120, 20) || "Con thắng rồi! Giỏi quá trời!",
    lose: cleanText(o.lose, 120, 20) || "Suýt nữa thôi! Chơi lại nha?",
    hello: cleanText(o.hello, 120, 20) || "Trò của con xong rồi đó, chơi thử đi!",
    more: [...new Set([...more, ...DEFAULT_MORE])].slice(0, 3),
  };
}

/** Khóa hình của một trò, theo thứ tự nên vẽ. */
export function spriteSlots(spec: GameSpec): { key: string; look: string; name: string; good?: boolean }[] {
  return [
    { key: "hero", look: spec.hero.look, name: spec.hero.name },
    ...(spec.boss ? [{ key: "boss", look: spec.boss.look, name: spec.boss.name }] : []),
    ...spec.things.map((t) => ({ key: t.id, look: t.look, name: t.name, good: t.good })),
  ];
}
