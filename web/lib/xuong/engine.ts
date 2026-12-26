// docs/38: luật chơi của Xưởng. Thuần: không DOM, không đồng hồ, không Math.random. Cùng hạt, cùng thao tác thì ra cùng ván.
// Suy nghĩ LÀ cách chơi, không có câu hỏi ba đáp án: lọc liên tục, gom cho vừa, tính cổng, tính bước nhảy, ghép cặp, vẽ đường, loại suy.
import type { Brain, GameSpec, Twist } from "../lac/contract.ts";
import { makeRound, ruleLine, type FilterBrain } from "./puzzle.ts";
import { applyGate, gateText, makeGates, makeGatesTo, makeHop, makeOrder, makePairs, pairValue, type Bubbles, type Gates, type Hop } from "./boards.ts";
import { makeBoard, neighbors, solve, type Board } from "./grid.ts";
import { cluesFor, colsFor, makeCase, suspectsFor, type Case } from "./clues.ts";
import { int, rand, shuffle, type Seeded } from "./rng.ts";
import { codeRule, makeSecret, scoreGuess, type CodeRule, type Row } from "./secret.ts";
import { candidates, fresh, need, scaleLesson, scaleRule, weigh, weighFixed, type Poss, type ScaleRule, type Tilt } from "./scale.ts";

export const DT = 1 / 60;
const WHY_SEC = 2.6;

export type Item = {
  uid: number; key: string; label: string; ok: boolean; why: string; value: number;
  x: number; y: number; vx: number; vy: number; r: number; age: number; phase: number; gone: boolean;
};
export type Hero = { x: number; y: number; vx: number; vy: number; r: number; face: 1 | -1; tx: number; inv: number };
export type Boss = { x: number; y: number; r: number; state: "in" | "down"; t: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type EventType = "good" | "bad" | "tap" | "jump" | "land" | "step" | "cross" | "bossin" | "bossdown" | "win" | "lose" | "round";
export type GameEvent = { type: EventType; x: number; y: number; n?: number; key?: string; text?: string };

/** Bàn mật mã: dãy bí mật, các lần đã đoán, dãy đang xếp. */
export type CodeGame = { rule: CodeRule; secret: number[]; rows: Row[]; cur: (number | null)[]; reveal: boolean };
/** Bàn cân. `place`: 0 còn ở khay, 1 đĩa trái, 2 đĩa phải. `tilt`: kết quả lần cân đang bày (null: chưa cân). */
export type ScaleGame = {
  rule: ScaleRule; poss: Poss[]; place: (0 | 1 | 2)[]; left: number; log: { left: number[]; right: number[]; tilt: Tilt }[];
  tilt: Tilt | null; pointing: boolean; drag: { i: number; x0: number; y0: number; x: number; y: number; moved: boolean } | null;
  /** Đề bé tự ra: món lạ đã chốt. */
  fixed: { odd: number; heavy: boolean } | null; reveal: number | null;
};

export type State = {
  spec: GameSpec; w: number; h: number; level: number; t: number; seed: number; uid: number;
  hero: Hero; items: Item[];
  got: number; goal: number; lives: number; max: number; score: number; combo: number; hits: number;
  boss: Boss | null; bossDone: boolean;
  /** Giải thích sau một lần sai: hiện một dòng, trò đứng đợi bé đọc. */
  why: { text: string; t: number } | null;
  wait: number; over: "win" | "lose" | null; overAt: number;
  /** Bàn đã giải xong, đang chờ dọn bàn mới. */
  next: boolean;
  /** hứng: còn bao lâu thả thứ kế; số đang gom. */
  drop: number; sum: number; dry: number;
  /** cổng số: hàng đang chọn, các cổng đã qua, số đang mang. */
  gates: Gates | null; row: number; trail: number[]; num: number;
  /** đá trên suối. */
  hop: Hop | null; pos: number; left: number; air: number;
  /** ghép cặp / xếp thứ tự. */
  bubbles: Bubbles | null; picked: number | null;
  board: Board | null; path: number[]; running: number; taken: number[];
  case: Case | null; crossed: boolean[];
  code: CodeGame | null; scale: ScaleGame | null;
  /** Câu rút kinh nghiệm của lần sai gần nhất (cân), để bảng hết ván nhắc lại. */
  lesson: string | null;
  held: boolean;
};

export type Input = {
  /** Ngón tay đang đặt ở đâu (null: không chạm). */
  pointer: { x: number; y: number } | null;
  /** Lần chạm MỚI trong bước này. */
  press: { x: number; y: number } | null;
  /** Phím mũi tên trái/phải. */
  dir: -1 | 0 | 1;
};
export const IDLE: Input = { pointer: null, press: null, dir: 0 };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const has = (s: State, t: Twist) => s.spec.twists.includes(t);
/** Cột chơi ở giữa: màn rộng thì không bắt tay chạy quá xa. */
export const column = (s: { w: number }) => { const w = Math.min(s.w, 540); return { x: (s.w - w) / 2, w }; };
export const laneX = (s: { w: number }, i: number) => { const c = column(s); return c.x + (c.w * (i + 0.5)) / 3; };
export const groundY = (s: { h: number }) => s.h - 110;
export const floorY = (s: { h: number }) => s.h - 110;
/** Kiểu đứng yên cho bé nghĩ (không có gì rơi hay trôi). */
export const isStatic = (k: GameSpec["kind"]) => k === "duong" || k === "tham_tu" || k === "chay" || k === "nhay" || k === "mat_ma" || k === "can";
/** Kiểu chọn đáp án: chọn bừa dễ trúng hơn nên mức nào cũng chỉ hai tim. */
const pickKind = (k: GameSpec["kind"]) => k === "tham_tu" || k === "mat_ma" || k === "can";

const speedOf = (s: State) => (0.8 + s.spec.speed * 0.07) * (has(s, "nhanh_dan") ? 1 + 0.3 * Math.min(1, s.got / s.goal) : 1) * (has(s, "trong_luc_nhe") ? 0.75 : 1);
const heroBase = (spec: GameSpec) => (spec.kind === "bat" ? 50 : spec.kind === "nhay" ? 30 : spec.kind === "chay" ? 38 : 52);
export function heroRadius(s: State): number {
  const k = has(s, "to_dan") ? 1 + Math.min(0.35, s.got * 0.05) : has(s, "nho_dan") ? 1 - Math.min(0.3, s.got * 0.05) : 1;
  return heroBase(s.spec) * k;
}

const gathering = (spec: GameSpec) => spec.brain.t === "luat" && spec.brain.rule === "tong_bang";
const ordering = (spec: GameSpec) => spec.brain.t !== "tinh";

/** Số lần đúng để thắng. */
export function goalOf(spec: GameSpec, level: number): number {
  const i = clamp(level, 1, 5) - 1;
  if (spec.custom) return 1;
  if (spec.kind === "hung") return gathering(spec) ? [2, 3, 3, 3, 3][i] : [5, 6, 7, 7, 8][i];
  if (spec.kind === "bat") return ordering(spec) ? [2, 3, 3, 3, 3][i] : [3, 4, 4, 5, 5][i];
  return level <= 1 ? 2 : 3;
}
/** Từ mức 2, tim nhiều quá thì chọn bừa cũng qua: tối đa 3. */
export const livesOf = (spec: GameSpec, level: number) => (spec.custom ? 3 : pickKind(spec.kind) ? 2 : level >= 2 ? clamp(spec.lives, 2, 3) : Math.max(3, spec.lives));

export function createGame(spec: GameSpec, o: { w: number; h: number; seed: number; level?: number }): State {
  const level = clamp(Math.round(o.level ?? spec.level), 1, 5);
  const lives = livesOf(spec, level);
  const s: State = {
    spec, w: o.w, h: o.h, level, t: 0, seed: o.seed | 0, uid: 0,
    hero: { x: o.w / 2, y: o.h - (spec.kind === "bat" ? 80 : 120), vx: 0, vy: 0, r: heroBase(spec), face: 1, tx: o.w / 2, inv: 0 },
    items: [], got: 0, goal: goalOf(spec, level), lives, max: lives, score: 0, combo: 0, hits: 0,
    boss: null, bossDone: false, why: null, wait: 0, over: null, overAt: 0, next: false,
    drop: 0.3, sum: 0, dry: 0, gates: null, row: 0, trail: [], num: 0, hop: null, pos: 0, left: 0, air: 0,
    bubbles: null, picked: null, board: null, path: [], running: -1, taken: [], case: null, crossed: [], code: null, scale: null, lesson: null, held: false,
  };
  // Đứng ở khe giữa hai làn: chưa chọn gì thì không hứng nhầm gì.
  if (spec.kind === "hung") s.hero.x = s.hero.tx = column(s).x + column(s).w / 3;
  else newRound(s);
  return s;
}

/** Mưu của trò, khi trùm ra thì khó hơn một bậc. */
const hardness = (s: State) => Math.min(5, s.level + (s.boss ? 1 : 0));

function goodSprite(s: State): string {
  const list = s.spec.things.filter((t) => t.good);
  return list[Math.floor(rand(s) * list.length)].id;
}

/** Dọn bàn mới cho mọi kiểu trừ hứng (hứng thì đồ cứ rơi). */
function newRound(s: State): void {
  const k = s.spec.kind;
  s.picked = null;
  if (k === "duong") newBoard(s);
  else if (k === "tham_tu") newCase(s);
  else if (k === "mat_ma") newCode(s);
  else if (k === "can") newScale(s);
  else if (k === "chay") {
    const own = s.spec.custom?.t === "chay" ? s.spec.custom : null;
    s.gates = own ? makeGatesTo({ seed: own.seed }, own.start, own.target) : makeGates(s, s.spec.brain as Extract<Brain, { t: "tinh" }>, s.level, !!s.boss);
    resetGates(s, true);
  }
  else if (k === "nhay") { s.hop = makeHop(s, s.spec.brain.t === "day" ? s.spec.brain.rule : "cong_deu", s.level, !!s.boss); resetHop(s, true); }
  else if (k === "bat") newBubbles(s);
}

// ---------- đúng, sai ----------

function end(s: State, over: "win" | "lose", ev: GameEvent[]): void {
  if (s.over) return;
  s.over = over;
  s.overAt = s.t;
  ev.push({ type: over, x: s.hero.x, y: s.hero.y });
}

/** Một lần bé quyết định xong: đúng thì tiến, sai thì mất một tim và nghe một dòng lý do. Trùm chỉ ngã khi bé giải nốt. */
function judge(s: State, ok: boolean, why: string, x: number, y: number, ev: GameEvent[], key?: string): void {
  if (!ok) {
    s.lives--;
    s.hits++;
    s.combo = 0;
    s.hero.inv = 1.2;
    s.why = { text: why, t: WHY_SEC };
    ev.push({ type: "bad", x, y, text: why, key });
    if (s.lives <= 0) end(s, "lose", ev);
    return;
  }
  s.got++;
  s.combo++;
  const points = has(s, "nhan_doi") ? 2 : 1;
  s.score += points;
  ev.push({ type: "good", x, y, n: points, key });
  if (s.got >= s.goal) {
    if (s.boss) { s.boss.state = "down"; s.boss.t = 0; ev.push({ type: "bossdown", x: s.boss.x, y: s.boss.y }); }
    else end(s, "win", ev);
    return;
  }
  // Hai câu cuối là lúc trùm ra chặn đường.
  if (s.spec.boss && !s.boss && s.got >= s.goal - (s.goal <= 3 ? 1 : 2)) {
    const small = isStatic(s.spec.kind);
    s.boss = { x: s.w - 70, y: -90, r: small ? 40 : 56, state: "in", t: 0 };
    ev.push({ type: "bossin", x: s.boss.x, y: 140 });
  }
}

// ---------- hứng ----------

const LANE_ORDER = [0, 1, 2];
/** Thả một thứ xuống một làn. Cứ tối đa ba thứ thì có một thứ dùng được. */
function dropOne(s: State): void {
  const brain = s.spec.brain as FilterBrain;
  let label: string, ok: boolean, why: string, value = 0;
  if (brain.t === "luat" && brain.rule === "tong_bang") {
    const top = Math.min(9, Math.max(7, Math.round(brain.n / 3)));
    if (s.sum >= 3 && rand(s) < 0.2) value = -int(s, 1, Math.min(4, s.sum));
    else value = int(s, 1, top);
    ok = s.sum + value <= brain.n;
    label = value > 0 ? `+${value}` : `−${-value}`;
    why = "";
  } else {
    const want = s.dry >= 2 || rand(s) < 0.4;
    const o = makeRound(s, brain, hardness(s), 2, 1).options.find((x) => x.ok === want)!;
    ({ label, ok, why } = o);
  }
  s.dry = ok && value >= 0 ? 0 : s.dry + 1;
  const used = s.items.filter((i) => i.y < 290).map((i) => Math.round((i.x - column(s).x) / (column(s).w / 3) - 0.5));
  const free = LANE_ORDER.filter((i) => !used.includes(i));
  const lane = free.length ? free[int(s, 0, free.length - 1)] : int(s, 0, 2);
  const r = Math.min(46, column(s).w / 8.4);
  // Đồ đúng và đồ sai mang cùng một bộ hình: chỉ con số, con chữ trên đó mới phân biệt được.
  s.items.push({ uid: ++s.uid, key: goodSprite(s), label, ok, why, value, x: laneX(s, lane), y: 165, vx: 0, vy: 72 * speedOf(s), r, age: 0, phase: rand(s) * 7, gone: false });
}

function catchItem(s: State, it: Item, ev: GameEvent[]): void {
  it.gone = true;
  const brain = s.spec.brain;
  if (brain.t === "luat" && brain.rule === "tong_bang") {
    const sum = s.sum + it.value, text = `${s.sum} ${it.value < 0 ? "−" : "+"} ${Math.abs(it.value)} = ${sum}`;
    if (sum > brain.n) { s.sum = 0; judge(s, false, `${text}, quá ${brain.n} rồi`, it.x, it.y, ev, it.key); }
    else if (sum === brain.n) { s.sum = 0; judge(s, true, "", it.x, it.y, ev, it.key); }
    else { s.sum = sum; ev.push({ type: "tap", x: it.x, y: it.y - 30, text }); }
  } else judge(s, it.ok, it.why, it.x, it.y, ev, it.key);
  if (s.why) s.items = [];
}

function stepCatch(s: State, input: Input, ev: GameEvent[]): void {
  const h = s.hero, before = h.x;
  const to = input.pointer ?? input.press;
  if (to) h.tx = clamp(to.x, h.r * 0.6, s.w - h.r * 0.6);
  else if (input.dir) h.tx = clamp(h.x + input.dir * 40, h.r * 0.6, s.w - h.r * 0.6);
  const d = h.tx - h.x;
  h.x += Math.sign(d) * Math.min(Math.abs(d), Math.abs(d) * 14 * DT + 2, 900 * DT);
  h.vx = (h.x - before) / DT;
  if (Math.abs(h.vx) > 40) h.face = h.vx > 0 ? 1 : -1;
  // Đang đọc vì sao sai thì không có gì rơi.
  if (s.why) return;
  if ((s.drop -= DT) <= 0) { dropOne(s); s.drop = 1.35 / speedOf(s); ev.push({ type: "round", x: s.w / 2, y: 165 }); }
  const lane = column(s).w / 3;
  const wide = has(s, "nam_cham") ? 0.42 : 0.32;
  for (const it of s.items) {
    it.age += DT;
    it.y += it.vy * DT;
    if (has(s, "rung_lac")) it.x += Math.cos(it.age * 6 + it.phase) * 24 * DT;
    if (!it.gone && !s.over && Math.abs(it.x - h.x) < lane * wide && Math.abs(it.y - (h.y - 14)) < h.r * 0.6 + it.r * 0.4) { catchItem(s, it, ev); break; }
  }
  s.items = s.items.filter((it) => !it.gone && it.y < h.y + 70);
}

// ---------- cổng số ----------

export function gateRect(s: State, row: number, col: number): Rect {
  const c = column(s), g = s.gates!, rows = g.rows.length, cols = g.rows[0].length;
  const top = 190, bottom = s.h - 160, rowH = (bottom - top) / rows, w = (c.w - 24) / cols;
  return { x: c.x + 12 + col * w + 5, y: bottom - (row + 1) * rowH + 6, w: w - 10, h: Math.min(78, rowH - 12) };
}
export const undoRect = (s: State): Rect => ({ x: column(s).x + column(s).w - 140, y: s.h - 76, w: 126, h: 58 });
/** Chỗ nhân vật đứng: trước cổng đầu, hoặc trên cổng vừa qua. */
function gateSpot(s: State): { x: number; y: number } {
  if (!s.row) return { x: column(s).x + 70, y: s.h - 66 };
  const r = gateRect(s, s.row - 1, s.trail[s.row - 1]);
  return { x: r.x + 26, y: r.y + r.h / 2 };
}
function resetGates(s: State, snap: boolean): void {
  s.row = 0; s.trail = []; s.num = s.gates!.start; s.air = 0;
  if (snap) Object.assign(s.hero, gateSpot(s));
}

function stepGates(s: State, input: Input, ev: GameEvent[]): void {
  const g = s.gates!;
  if (s.row >= g.rows.length) {
    if ((s.air -= DT) > 0) return;
    const ok = s.num === g.target;
    judge(s, ok, `Về đích ${s.num}, cần đúng ${g.target}`, s.hero.x, s.hero.y, ev);
    if (s.over) return;
    // Sai thì làm lại đúng bàn đó: còn gỡ được.
    if (ok) { s.wait = 0.9; s.next = true; } else resetGates(s, false);
    return;
  }
  const p = input.press;
  if (!p) return;
  if (s.row > 0 && inside(undoRect(s), p)) {
    s.row--; s.trail.pop(); s.num = s.trail.reduce((v, col, row) => applyGate(v, g.rows[row][col]), g.start);
    ev.push({ type: "step", x: p.x, y: p.y, n: s.row });
    return;
  }
  for (let col = 0; col < g.rows[s.row].length; col++) if (inside(gateRect(s, s.row, col), p)) {
    const gate = g.rows[s.row][col], v = applyGate(s.num, gate);
    s.trail.push(col); s.row++; s.why = null;
    const text = `${s.num} ${gateText(gate).slice(0, 1)} ${gate.k} = ${v}`;
    s.num = v;
    s.air = 0.7;
    const r = gateRect(s, s.row - 1, col);
    ev.push({ type: "jump", x: r.x + r.w / 2, y: r.y, n: s.row, text });
    return;
  }
}

// ---------- đá trên suối ----------

export function stoneRect(s: State, i: number): Rect {
  const c = column(s), h = s.hop!, rows = h.size / h.cols;
  const top = s.h < 720 ? 176 : 196, bottom = s.h - 110, rowH = (bottom - top) / rows, w = (c.w - 20) / h.cols;
  const row = Math.floor(i / h.cols), col = row % 2 ? h.cols - 1 - (i % h.cols) : i % h.cols;
  const hh = Math.min(rowH - 10, w);
  return { x: c.x + 10 + col * w + 3, y: bottom - (row + 1) * rowH + (rowH - hh) / 2, w: w - 6, h: hh };
}
export function stepRect(s: State, j: number): Rect {
  const c = column(s), n = s.hop!.steps.length, w = (c.w - 24) / n;
  return { x: c.x + 12 + j * w + 5, y: s.h - 98, w: w - 10, h: 70 };
}
export const canStep = (s: State, j: number): boolean => { const to = s.pos + s.hop!.steps[j]; return to >= 0 && to < s.hop!.size && s.left > 0; };
function stoneSpot(s: State, i: number): { x: number; y: number } {
  const r = stoneRect(s, i);
  return { x: r.x + r.w / 2, y: r.y + r.h * 0.4 };
}
function resetHop(s: State, snap: boolean): void {
  s.pos = 0; s.left = s.hop!.budget; s.taken = []; s.air = 0;
  if (snap) Object.assign(s.hero, stoneSpot(s, 0));
}

function stepHop(s: State, input: Input, ev: GameEvent[]): void {
  const h = s.hop!;
  if (s.air > 0) {
    if ((s.air -= DT) > 0) return;
    const at = stoneSpot(s, s.pos);
    if (h.crocs.includes(s.pos)) {
      const why = h.seen ? `Đá ${s.pos} có cá sấu!` : `Đá ${s.pos} có cá sấu! Dãy: ${h.pattern}, …`;
      judge(s, false, why, at.x, at.y, ev);
      if (!s.over) resetHop(s, false);
      return;
    }
    ev.push({ type: "land", ...at });
    if (h.items.includes(s.pos) && !s.taken.includes(s.pos)) { s.taken.push(s.pos); ev.push({ type: "tap", x: at.x, y: at.y }); }
    if (s.pos === h.goal && s.taken.length === h.items.length) {
      judge(s, true, "", at.x, at.y, ev);
      if (!s.over) { s.wait = 0.9; s.next = true; }
    } else if (s.left <= 0) {
      judge(s, false, "Hết lượt nhảy rồi, tính đường khác nha", at.x, at.y, ev);
      if (!s.over) resetHop(s, false);
    }
    return;
  }
  const p = input.press;
  if (!p) return;
  for (let j = 0; j < h.steps.length; j++) if (inside(stepRect(s, j), p) && canStep(s, j)) {
    s.hero.face = stoneSpot(s, s.pos + h.steps[j]).x >= s.hero.x ? 1 : -1;
    s.pos += h.steps[j]; s.left--; s.air = 0.45; s.why = null;
    ev.push({ type: "jump", x: s.hero.x, y: s.hero.y, n: 1 });
    return;
  }
}

// ---------- ghép cặp, xếp thứ tự ----------

function newBubbles(s: State): void {
  const b = s.spec.brain, level = hardness(s);
  const set = b.t === "tinh" ? makePairs(s, b, level) : makeOrder(s, b.t === "luat", level, !!s.boss);
  s.bubbles = set;
  // Màn thấp (máy tính) thì dàn bốn cột cho bong bóng khỏi chồng nhau.
  const c = column(s), n = set.labels.length, cols = s.h < 720 ? 4 : 2, rows = Math.ceil(n / cols), top = 190, cellH = (s.h - 190 - top) / rows;
  const r = Math.min(46, c.w / 8.4, cellH * 0.44);
  const slots = shuffle(s, Array.from({ length: rows * cols }, (_, i) => i)).slice(0, n);
  s.items = set.labels.map((label, i) => {
    const a = rand(s) * Math.PI * 2, slot = slots[i];
    return { uid: ++s.uid, key: goodSprite(s), label, ok: true, why: "", value: set.values[i], x: c.x + (c.w * ((slot % cols) + 0.5)) / cols + int(s, -12, 12), y: top + cellH * (Math.floor(slot / cols) + 0.5), vx: Math.cos(a) * 16 * speedOf(s), vy: Math.sin(a) * 16 * speedOf(s), r, age: 0, phase: rand(s) * 7, gone: false };
  });
}

function pick(s: State, it: Item, ev: GameEvent[]): void {
  const b = s.spec.brain, set = s.bubbles!;
  if (b.t !== "tinh") {
    const small = Math.min(...s.items.map((x) => x.value));
    if (it.value !== small) return judge(s, false, `Còn số bé hơn ${it.label}`, it.x, it.y, ev, it.key);
    s.items = s.items.filter((x) => x !== it);
    if (s.items.length) { ev.push({ type: "tap", x: it.x, y: it.y, text: it.label }); return; }
    judge(s, true, "", it.x, it.y, ev, it.key);
  } else {
    if (s.picked === it.uid) { s.picked = null; return; }
    const first = s.items.find((x) => x.uid === s.picked);
    if (!first) { s.picked = it.uid; ev.push({ type: "tap", x: it.x, y: it.y }); return; }
    s.picked = null;
    const [hi, lo] = first.value >= it.value ? [first, it] : [it, first];
    const v = pairValue(b.op, first.value, it.value);
    const sign = { cong: "+", tru: "−", nhan: "×", chia: ":" }[b.op];
    if (v !== set.target) return judge(s, false, `${hi.label} ${sign} ${lo.label} = ${Math.round(v * 100) / 100}, cần ${set.target}`, it.x, it.y, ev, it.key);
    s.items = [];
    judge(s, true, "", it.x, it.y, ev, it.key);
  }
  if (!s.over) { s.wait = 0.8; s.next = true; }
}

function stepBubbles(s: State, input: Input, ev: GameEvent[]): void {
  const c = column(s);
  for (const it of s.items) {
    it.age += DT;
    it.x += it.vx * DT;
    it.y += it.vy * DT;
    if (it.x < c.x + it.r + 8 || it.x > c.x + c.w - it.r - 8) it.vx = it.x < c.x + c.w / 2 ? Math.abs(it.vx) : -Math.abs(it.vx);
    if (it.y < 190 + it.r || it.y > s.h - 180) it.vy = it.y < s.h / 2 ? Math.abs(it.vy) : -Math.abs(it.vy);
  }
  const p = input.press;
  if (!p) return;
  let best: Item | null = null, bd = has(s, "nam_cham") ? 30 : 14;
  for (const it of s.items) {
    const d = Math.hypot(it.x - p.x, it.y - p.y) - it.r;
    if (it.age > 0.25 && d < bd) { best = it; bd = d; }
  }
  s.hero.face = p.x > s.hero.x ? 1 : -1;
  if (best) pick(s, best, ev);
}

// ---------- bàn vẽ đường ----------

export function boardRect(s: { w: number; h: number; board: Board | null }): Rect & { cell: number } {
  const c = column(s), n = s.board!.size;
  const side = Math.min(c.w - 24, s.h - 360);
  return { x: (s.w - side) / 2, y: 200 + Math.max(0, (s.h - 360 - side) / 2), w: side, h: side, cell: side / n };
}
export function cellCenter(s: State, i: number): { x: number; y: number } {
  const b = boardRect(s), n = s.board!.size;
  return { x: b.x + ((i % n) + 0.5) * b.cell, y: b.y + (Math.floor(i / n) + 0.5) * b.cell };
}
export function pathButtons(s: State): { clear: Rect; run: Rect } {
  const b = boardRect(s), y = b.y + b.h + 18, w = Math.min(150, b.w * 0.45);
  return { clear: { x: b.x, y, w, h: 64 }, run: { x: b.x + b.w - w, y, w, h: 64 } };
}
const inside = (r: Rect, p: { x: number; y: number }) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function newBoard(s: State): void {
  const b = s.spec.brain as Extract<Brain, { t: "duong" }>;
  const level = hardness(s);
  // Trùm phá thế: bàn khó hơn một bậc (rộng thêm một ô nếu còn chỗ).
  // Mức cao thì bàn rộng hơn, nhiều món hơn: "khó hơn" phải khó thật.
  const size = Math.min(6, Math.max(b.size, [4, 4, 4, 5, 6][level - 1]) + (s.boss ? 1 : 0));
  const own = s.spec.custom?.t === "duong" ? s.spec.custom : null;
  if (own) {
    const { t: _t, ...base } = own;
    s.board = { ...base, budget: solve(base, base.size * base.size)!.length };
  } else s.board = makeBoard(s, size, Math.max(b.pick, [2, 2, 3, 3, 4][level - 1]), level);
  s.path = [s.board.start];
  s.running = -1;
  s.taken = [];
  const c = cellCenter(s, s.board.start);
  s.hero.x = s.hero.tx = c.x; s.hero.y = c.y;
}

/** Nối thêm hoặc rút lại một ô trên đường bé đang vẽ. */
export function extend(s: State, cell: number, ev: GameEvent[]): void {
  const b = s.board!, end = s.path[s.path.length - 1];
  if (cell === end) return;
  if (cell === s.path[s.path.length - 2]) { s.path.pop(); ev.push({ type: "step", ...cellCenter(s, cell), n: s.path.length - 1 }); return; }
  if (end === b.exit || s.path.length - 1 >= b.budget || !neighbors(b.size, end).includes(cell) || b.walls.includes(cell) || s.path.includes(cell) || (cell === b.door && !s.path.includes(b.key!))) return;
  s.path.push(cell);
  ev.push({ type: "step", ...cellCenter(s, cell), n: s.path.length - 1 });
}

/** Ngón tay lướt nhanh có thể nhảy cóc qua một hai ô giữa hai khung hình: đi nối từng ô một về phía ngón tay. */
function reach(s: State, cell: number, ev: GameEvent[]): void {
  const n = s.board!.size;
  for (let i = 0; i < 3; i++) {
    const end = s.path[s.path.length - 1];
    const dx = (cell % n) - (end % n), dy = Math.floor(cell / n) - Math.floor(end / n);
    if (Math.abs(dx) + Math.abs(dy) <= 1) return extend(s, cell, ev);
    if (Math.abs(dx) + Math.abs(dy) > 3) return;
    const before = s.path.length;
    if (dx) extend(s, end + Math.sign(dx), ev);
    if (s.path.length === before && dy) extend(s, end + Math.sign(dy) * n, ev);
    if (s.path.length === before) return;
  }
}

function cellAt(s: State, p: { x: number; y: number }): number {
  const r = boardRect(s);
  return inside(r, p) ? Math.floor((p.y - r.y) / r.cell) * s.board!.size + Math.floor((p.x - r.x) / r.cell) : -1;
}

function stepPath(s: State, input: Input, ev: GameEvent[]): void {
  const b = s.board!;
  if (s.running >= 0) {
    s.running += DT * 4.5 * speedOf(s);
    const i = Math.min(s.path.length - 1, Math.floor(s.running)), next = Math.min(s.path.length - 1, i + 1), k = Math.min(1, s.running - i);
    const a = cellCenter(s, s.path[i]), z = cellCenter(s, s.path[next]);
    if (Math.abs(z.x - a.x) > 1) s.hero.face = z.x > a.x ? 1 : -1;
    s.hero.x = a.x + (z.x - a.x) * k; s.hero.y = a.y + (z.y - a.y) * k;
    for (const cell of s.path.slice(0, i + 1)) if (b.items.includes(cell) && !s.taken.includes(cell)) {
      s.taken.push(cell);
      ev.push({ type: "tap", ...cellCenter(s, cell) });
    }
    if (s.running < s.path.length - 0.6) return;
    const at = s.path[s.path.length - 1], left = b.items.length - s.taken.length;
    const ok = at === b.exit && left === 0;
    // Thắng rồi mới cho biết đường ngắn nhất, để bé muốn thử lại cho gọn hơn.
    if (ok) ev.push({ type: "tap", x: s.w / 2, y: s.h * 0.62, text: `Con đi ${s.path.length - 1} bước · ngắn nhất ${solve(b, b.budget)!.length - 1}` });
    judge(s, ok, at !== b.exit ? "Chưa về tới cờ đích" : `Còn sót ${left} món`, s.hero.x, s.hero.y, ev);
    s.running = -1;
    if (s.over) return;
    if (ok) { s.wait = 0.9; s.next = true; }
    else { s.taken = []; s.path = [b.start]; const c = cellCenter(s, b.start); s.hero.x = c.x; s.hero.y = c.y; }
    return;
  }
  const run = () => { if (s.path.length > 1) { s.running = 0; s.why = null; } };
  const p = input.press;
  if (p) {
    const btn = pathButtons(s);
    if (inside(btn.run, p)) return run();
    if (inside(btn.clear, p)) { s.path = [b.start]; return; }
  }
  // Chạm nhanh (nhả ngay trong cùng một khung hình) vẫn tính là chạm vào ô.
  const at = input.pointer ?? p;
  if (at) {
    const cell = cellAt(s, at);
    if (cell >= 0) reach(s, cell, ev);
  } else if (s.held && s.path[s.path.length - 1] === b.exit) run();
  // Bàn phím đi qua extend() do phần giao diện gọi.
}

// ---------- vụ án ----------

export function cardRect(s: State, i: number): Rect {
  const c = column(s), n = s.case!.suspects.length;
  const cols = colsFor(n);
  const rows = Math.ceil(n / cols), top = clueRect(s).y + clueRect(s).h + 14, bottom = s.h - 96;
  const w = Math.min((c.w - 16) / cols, ((bottom - top) / rows) * 0.9), h = Math.min((bottom - top) / rows, w * 1.3);
  const x0 = (s.w - w * cols) / 2;
  return { x: x0 + (i % cols) * w + 4, y: top + Math.floor(i / cols) * h + 4, w: w - 8, h: h - 8 };
}
export function clueRect(s: State): Rect {
  const c = column(s);
  return { x: c.x + 12, y: 118, w: c.w - 24, h: 20 + (s.case!.clues.length + s.case!.lies) * 34 };
}
/** Chạm một bạn rồi mới hiện hai nút này: "Bắt!" để kết luận, "Gạch" (tùy chọn) để loại dần. */
export const accuseRect = (s: State): Rect => ({ x: s.w / 2 - 36, y: s.h - 84, w: 184, h: 62 });
export const crossRect = (s: State): Rect => ({ x: s.w / 2 - 172, y: s.h - 84, w: 120, h: 62 });

function newCase(s: State): void {
  const b = s.spec.brain as Extract<Brain, { t: "suy_luan" }>;
  const own = s.spec.custom?.t === "tham_tu" ? s.spec.custom : null;
  if (own) {
    const suspects = suspectsFor({ seed: own.seed }, own.n), all = cluesFor(suspects, own.culprit);
    s.case = { suspects, culprit: own.culprit, lies: 0, clues: own.clues.map((t) => all.find((c) => c.text === t)!) };
    s.crossed = Array(own.n).fill(false);
    return;
  }
  const level = hardness(s);
  const n = Math.min(8, Math.max(b.suspects, [4, 4, 6, 6, 8][level - 1]) + (s.boss ? 2 : 0));
  s.case = makeCase(s, n, level);
  s.crossed = Array(n).fill(false);
}

function stepCase(s: State, input: Input, ev: GameEvent[]): void {
  const c = s.case!, p = input.press;
  if (!p) return;
  const at = s.picked;
  if (at !== null && inside(accuseRect(s), p)) {
    const ok = at === c.culprit;
    const wrong = c.lies ? undefined : c.clues.find((k) => !k.test(c.suspects[at], at, c.suspects));
    const r = cardRect(s, at);
    judge(s, ok, wrong ? `Chưa phải: ${wrong.text.toLowerCase()}` : "Chưa phải bạn này", r.x + r.w / 2, r.y + r.h / 2, ev);
    if (!s.over) { s.wait = ok ? 0.9 : WHY_SEC; s.next = true; }
    return;
  }
  if (at !== null && inside(crossRect(s), p)) {
    s.crossed[at] = !s.crossed[at];
    s.picked = null;
    ev.push({ type: "cross", x: p.x, y: p.y, n: at });
    return;
  }
  for (let i = 0; i < c.suspects.length; i++) if (inside(cardRect(s, i), p)) {
    s.picked = at === i ? null : i;
    ev.push({ type: "tap", x: p.x, y: p.y });
    return;
  }
}

// ---------- mật mã ----------

function newCode(s: State): void {
  const own = s.spec.custom?.t === "mat_ma" ? s.spec.custom.code : null;
  const rule: CodeRule = own ? { n: 6, len: own.length as 3 | 4, repeat: true, budget: own.length + 3 } : codeRule(hardness(s));
  s.code = { rule, secret: own ? [...own] : makeSecret(s, rule), rows: [], cur: Array(rule.len).fill(null), reveal: false };
}

/** Ô thứ `i` của dòng `row` (đếm từ trên). Dòng đang xếp là dòng rows.length; chừa chỗ cho phím hình ở đáy. */
export function codeSlotRect(s: State, row: number, i: number): Rect {
  const c = column(s), r = s.code!.rule, top = 180, bottom = s.h - 182;
  const cols = s.w >= 640 && (bottom - top) / r.budget < 56 ? 2 : 1, rows = Math.ceil(r.budget / cols);
  const rowH = Math.min(84, (bottom - top) / rows), wide = cols === 2 ? Math.min(s.w - 40, 660) / 2 : c.w;
  const side = Math.min(rowH - 14, (wide - (cols === 2 ? 40 : 100)) / r.len - 8, 62);
  const left = cols === 2 ? s.w / 2 + (Math.floor(row / rows) - 1) * wide : c.x;
  const x0 = left + (wide - r.len * (side + 8) + 8) / 2;
  return { x: x0 + i * (side + 8), y: top + (row % rows) * rowH, w: side, h: side };
}
/** Phím hình thứ `k`. */
export function codeKeyRect(s: State, k: number): Rect {
  const c = column(s), n = s.code!.rule.n;
  const w = Math.min(70, (c.w - 16) / n);
  return { x: c.x + (c.w - w * n) / 2 + k * w + 3, y: s.h - 164, w: w - 6, h: 64 };
}
export const tryRect = (s: State): Rect => ({ x: s.w / 2 - 110, y: s.h - 84, w: 220, h: 62 });
export const codeFull = (s: State): boolean => s.code!.cur.every((v) => v !== null);

function stepCode(s: State, input: Input, ev: GameEvent[]): void {
  const g = s.code!, p = input.press;
  if (!p) return;
  for (let k = 0; k < g.rule.n; k++) if (inside(codeKeyRect(s, k), p)) {
    const at = g.cur.indexOf(null);
    if (at < 0 || (!g.rule.repeat && g.cur.includes(k))) return;
    g.cur[at] = k; s.why = null;
    ev.push({ type: "step", x: p.x, y: p.y, n: at });
    return;
  }
  for (let i = 0; i < g.rule.len; i++) if (g.cur[i] !== null && inside(codeSlotRect(s, g.rows.length, i), p)) {
    g.cur[i] = null;
    ev.push({ type: "tap", x: p.x, y: p.y });
    return;
  }
  if (!codeFull(s) || !inside(tryRect(s), p)) return;
  const guess = g.cur as number[], marks = scoreGuess(g.secret, guess);
  const at = codeSlotRect(s, g.rows.length, 0), ok = marks.every((m) => m === 2);
  g.rows.push({ guess: [...guess], marks });
  // Ô đã đúng chỗ được giữ sẵn cho lần sau, bé chỉ phải nghĩ phần còn lại.
  g.cur = marks.map((m, i) => (m === 2 ? guess[i] : null));
  if (!ok && g.rows.length < g.rule.budget) { ev.push({ type: "jump", x: s.w / 2, y: at.y, n: marks.filter((m) => m === 2).length }); return; }
  g.reveal = !ok;
  judge(s, ok, "Hết lượt đoán. Nhìn dãy đúng nha", s.w / 2, at.y, ev);
  if (!s.over) { s.wait = ok ? 1 : WHY_SEC; s.next = true; }
}

// ---------- cân ----------

function newScale(s: State): void {
  const own = s.spec.custom?.t === "can" ? s.spec.custom : null;
  const rule: ScaleRule = own ? { n: own.n, weighs: need(fresh({ n: own.n, both: !own.heavy })), both: !own.heavy } : scaleRule(hardness(s));
  s.scale = { rule, poss: fresh(rule), place: Array(rule.n).fill(0), left: rule.weighs, log: [], tilt: null, pointing: false, drag: null, fixed: own ? { odd: own.odd, heavy: own.heavy } : null, reveal: null };
}

export const onPan = (g: ScaleGame, side: 1 | 2): number[] => g.place.flatMap((p, i) => (p === side ? [i] : []));
/** Đĩa cân: 1 trái, 2 phải. Đĩa trĩu thì xuống thấp. */
export function panRect(s: State, side: 1 | 2): Rect {
  const c = column(s), w = Math.min(162, (c.w - 68) / 2), t = s.scale!.tilt ?? 0;
  const drop = (side === 1 ? -t : t) * 22;
  return { x: side === 1 ? c.x + 8 : c.x + c.w - 8 - w, y: 196 + drop, w, h: 104 };
}
export const trayTop = (s: { h: number }) => Math.max(394, Math.min(440, s.h - 290));
/** Chỗ món thứ `i` đang nằm: trong khay (giữ nguyên chỗ) hoặc trên đĩa. */
export function itemRect(s: State, i: number): Rect {
  const g = s.scale!, c = column(s), side = g.place[i];
  if (!side) {
    const n = g.rule.n, cols = n <= 6 ? 3 : n <= 9 ? 5 : 6, rows = Math.ceil(n / cols), top = trayTop(s);
    const cell = Math.min((c.w - 16) / cols, (s.h - 96 - top) / rows, 84);
    return { x: c.x + (c.w - cell * cols) / 2 + (i % cols) * cell + 2, y: top + Math.floor(i / cols) * cell + 2, w: cell - 4, h: cell - 4 };
  }
  const list = onPan(g, side), at = list.indexOf(i), pan = panRect(s, side);
  const cols = 3, rows = Math.ceil(list.length / cols), cell = Math.min(pan.w / cols, pan.h / Math.max(2, rows), 52);
  const x0 = pan.x + (pan.w - cell * Math.min(cols, list.length)) / 2;
  return { x: x0 + (at % cols) * cell + 1, y: pan.y + pan.h - (rows - Math.floor(at / cols)) * cell, w: cell - 2, h: cell - 2 };
}
export const weighRect = (s: State): Rect => ({ x: s.w / 2 - 172, y: s.h - 84, w: 164, h: 62 });
export const pointRect = (s: State): Rect => ({ x: s.w / 2 + 8, y: s.h - 84, w: 164, h: 62 });
/** Cân được khi còn lượt và hai đĩa bằng số món (khác số thì cân nghiêng vì đông, chẳng biết thêm gì). */
export const canWeigh = (g: ScaleGame): boolean => g.left > 0 && g.tilt === null && onPan(g, 1).length > 0 && onPan(g, 1).length === onPan(g, 2).length;

/** Đặt món vào chỗ; `side` bỏ trống: đang trên đĩa thì về khay, đang ở khay thì lên đĩa ít món hơn. */
export function moveItem(s: State, i: number, side: 0 | 1 | 2 | undefined, ev: GameEvent[]): void {
  const g = s.scale!;
  if (s.next || s.over) return;
  // Động tới món sau khi cân: dọn hai đĩa để xếp lần mới.
  if (g.tilt !== null) { g.tilt = null; g.place.fill(0); }
  const to = side ?? (g.place[i] ? 0 : onPan(g, 1).length <= onPan(g, 2).length ? 1 : 2);
  if (to && g.place[i] !== to && onPan(g, to).length >= 9) return;
  g.place[i] = to; s.why = null;
  ev.push({ type: "step", x: s.w / 2, y: 300, n: to ? onPan(g, to).length : 0 });
}

function answer(s: State, i: number, ev: GameEvent[]): void {
  const g = s.scale!, r = itemRect(s, i), left = candidates(g.poss);
  const sure = left.length === 1;
  const ok = g.fixed ? i === g.fixed.odd : sure && left[0] === i;
  // Chưa chắc: chỉ ra một món khác vẫn hợp với mọi lần cân.
  const other = g.fixed ? g.fixed.odd : left.find((x) => x !== i) ?? left[0];
  g.pointing = false;
  g.reveal = ok ? i : other;
  s.lesson = ok ? null : scaleLesson(g.rule, g.log);
  const short = !sure && !g.fixed ? `Chưa chắc: số ${other + 1} cũng có thể mà` : `Chưa phải, là số ${other + 1}`;
  judge(s, ok, s.lesson ? `${short}. ${s.lesson}` : short, r.x + r.w / 2, r.y + r.h / 2, ev);
  // Câu dài hơn thì để lâu hơn cho kịp đọc.
  const read = s.lesson ? 6 : WHY_SEC;
  if (s.why) s.why.t = read;
  if (!s.over) { s.wait = ok ? 1 : read; s.next = true; }
}

function tapScale(s: State, p: { x: number; y: number }, ev: GameEvent[]): void {
  const g = s.scale!;
  if (inside(weighRect(s), p)) {
    if (!canWeigh(g)) return;
    const left = onPan(g, 1), right = onPan(g, 2);
    const r = g.fixed ? weighFixed(g.poss, left, right, g.fixed.odd, g.fixed.heavy) : weigh(s, g.poss, left, right);
    g.poss = r.poss; g.tilt = r.tilt; g.left--;
    g.log.push({ left, right, tilt: r.tilt });
    ev.push({ type: "jump", x: s.w / 2, y: 200, n: g.log.length });
    return;
  }
  if (inside(pointRect(s), p)) { g.pointing = !g.pointing; s.why = null; ev.push({ type: "tap", ...p }); return; }
  const i = g.place.findIndex((_, i) => inside(itemRect(s, i), p));
  if (i < 0) return;
  if (g.pointing) answer(s, i, ev);
  else moveItem(s, i, undefined, ev);
}

/** Chạm hoặc kéo món lên đĩa. Kéo thì chọn được đĩa; chạm thì mã xếp xen kẽ cho hai đĩa bằng nhau. */
function stepScale(s: State, input: Input, ev: GameEvent[]): void {
  const g = s.scale!, p = input.press;
  if (p) {
    const i = g.pointing || !input.pointer ? -1 : g.place.findIndex((_, i) => inside(itemRect(s, i), p));
    if (i < 0) return tapScale(s, p, ev);
    g.drag = { i, x0: p.x, y0: p.y, x: p.x, y: p.y, moved: false };
    return;
  }
  const d = g.drag;
  if (!d) return;
  if (input.pointer) {
    d.x = input.pointer.x; d.y = input.pointer.y;
    if (Math.hypot(d.x - d.x0, d.y - d.y0) > 16) d.moved = true;
    return;
  }
  g.drag = null;
  if (!d.moved) return moveItem(s, d.i, undefined, ev);
  moveItem(s, d.i, d.y > trayTop(s) - 20 ? 0 : d.x < s.w / 2 ? 1 : 2, ev);
}

// ---------- một bước ----------

export function step(s: State, input: Input = IDLE): GameEvent[] {
  const ev: GameEvent[] = [];
  if (s.over) return ev;
  s.t += DT;
  const k = s.spec.kind, h = s.hero;
  h.r = heroRadius(s);
  h.inv = Math.max(0, h.inv - DT);
  if (s.why && (s.why.t -= DT) <= 0) s.why = null;
  const b = s.boss;
  if (b) {
    b.t += DT;
    const home = { x: s.w - b.r - 8, y: k === "hung" ? s.h * 0.56 : k === "bat" ? s.h - b.r - 90 : s.h - b.r - 14 };
    // Đá và cổng đã chiếm đáy sân: trùm đứng góc trên.
    if (k === "nhay" || k === "chay" || k === "mat_ma" || k === "can") { home.y = 150; home.x = s.w - b.r + 8; }
    if (b.state === "down") {
      b.y += (b.t * 900 - 260) * DT;
      b.x += 60 * DT;
      if (b.t > 1.7) { s.boss = null; s.bossDone = true; end(s, "win", ev); }
      return ev;
    }
    b.x += (home.x - b.x) * Math.min(1, DT * 3);
    b.y += (home.y + Math.sin(b.t * 2.4) * 8 - b.y) * Math.min(1, DT * 3);
  }

  // Nhân vật trên cổng và đá trượt tới chỗ mới.
  if (k === "chay" || k === "nhay") {
    const to = k === "chay" ? gateSpot(s) : stoneSpot(s, s.pos);
    h.x += (to.x - h.x) * Math.min(1, DT * 10);
    h.y += (to.y - h.y) * Math.min(1, DT * 10);
  }
  if (s.wait > 0) {
    s.wait -= DT;
    if (s.wait <= 0 && s.next) { s.next = false; newRound(s); ev.push({ type: "round", x: s.w / 2, y: 200 }); }
    if (s.next) { s.held = false; return ev; }
  }

  if (k === "hung") stepCatch(s, input, ev);
  else if (k === "bat") stepBubbles(s, input, ev);
  else if (k === "duong") stepPath(s, input, ev);
  else if (k === "tham_tu") stepCase(s, input, ev);
  else if (k === "mat_ma") stepCode(s, input, ev);
  else if (k === "can") stepScale(s, input, ev);
  else if (k === "chay") stepGates(s, input, ev);
  else stepHop(s, input, ev);
  s.held = !!input.pointer;
  return ev;
}

/** Dòng "đang hỏi gì" trên bảng điểm. */
export function askLine(s: State): string | null {
  const k = s.spec.kind, b = s.spec.brain;
  if (k === "hung") return b.t === "luat" && b.rule === "tong_bang" ? `Đang có ${s.sum} / ${b.n}` : null;
  if (k === "bat") return s.bubbles?.ask ?? null;
  if (k === "chay") return s.gates ? `Đang ${s.num} → đích ${s.gates.target}` : null;
  if (k === "nhay" && s.hop) return s.hop.seen ? `Còn ${s.left} lần nhảy` : `Cá sấu ở đá ${s.hop.pattern}, …`;
  if (k === "mat_ma" && s.code) return `Còn ${s.code.rule.budget - s.code.rows.length} lần đoán`;
  if (k === "can" && s.scale) return `${s.scale.rule.both ? "Nặng hoặc nhẹ" : "Nặng"} hơn · còn ${s.scale.left} lần cân`;
  return null;
}

/** Phóng to nhỏ lúc mới hiện ra. */
export function grow(_s: State, it: Item): number {
  return clamp(it.age / 0.22, 0.3, 1);
}

export { ruleLine };
