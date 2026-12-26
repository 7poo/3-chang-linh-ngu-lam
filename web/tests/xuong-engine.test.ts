// docs/38 "Mưu": tiêu chí nhận của Xưởng. Máy tay nhanh nhưng chọn bừa phải thua; máy biết nghĩ mà tay chậm phải thắng.
import test from "node:test";
import assert from "node:assert/strict";
import { cleanSpec } from "../lib/xuong/spec.ts";
import { accuseRect, boardRect, canStep, cardRect, cellCenter, codeKeyRect, codeSlotRect, column, createGame, crossRect, gateRect, IDLE, itemRect, panRect, pathButtons, pointRect, step, tryRect, weighRect, stepRect, stoneRect, type GameEvent, type Input, type State } from "../lib/xuong/engine.ts";
import { makeRound, type FilterBrain } from "../lib/xuong/puzzle.ts";
import { allEnds, applyGate, luckyHop, makeGates, makeHop, makeOrder, makePairs, pairsFor, solveGates, solveHop } from "../lib/xuong/boards.ts";
import { greedySteps, makeBoard, neighbors, solve } from "../lib/xuong/grid.ts";
import { fits, makeCase } from "../lib/xuong/clues.ts";
import { allCodes, consistent, scoreGuess } from "../lib/xuong/secret.ts";
import { after, candidates, fresh, need, scaleLesson, scaleRule, solveWeigh, weigh } from "../lib/xuong/scale.ts";
import { SHAPES } from "../lib/xuong/shapes.ts";
import { openingLevel, rememberRun } from "../lib/xuong/level.ts";
import { WORD_GROUPS } from "../lib/xuong/words.ts";
import { rand, type Seeded } from "../lib/xuong/rng.ts";
import { TWISTS, type Brain, type GameKind, type GameSpec } from "../lib/lac/contract.ts";

const make = (kind: GameKind, brain: Brain | undefined, level: number, extra: Record<string, unknown> = {}): GameSpec => cleanSpec({
  title: "Thử", kind, hero: { name: "mèo", look: "mèo" }, things: [{ id: "a", name: "cá", good: true }, { id: "b", name: "đá", good: false }], brain, level, ...extra,
})!;

const FILTER: FilterBrain[] = [
  { t: "luat", rule: "chia_het", n: 3 }, { t: "luat", rule: "boi", n: 7 }, { t: "luat", rule: "chan_le", n: 2 }, { t: "luat", rule: "chan_le", n: 1 },
  { t: "luat", rule: "lon_hon", n: 25 }, { t: "luat", rule: "phan_so", n: 2 }, { t: "tu", group: "con_vat" }, { t: "tu", group: "trai_cay" },
];
const GATHER: FilterBrain[] = [10, 15, 20, 30].map((n) => ({ t: "luat", rule: "tong_bang", n }));
const TINH: Brain[] = [{ t: "tinh", op: "cong", max: 40 }, { t: "tinh", op: "tru", max: 50 }, { t: "tinh", op: "nhan", table: 7, max: 90 }, { t: "tinh", op: "nhan", max: 90 }, { t: "tinh", op: "chia", max: 90 }];
const DAY: Brain[] = (["cong_deu", "nhan_deu", "xen_ke", "tang_dan"] as const).map((rule) => ({ t: "day", rule }));
const ORDER: Brain[] = [{ t: "luat", rule: "phan_so", n: 2 }, { t: "day", rule: "cong_deu" }];

type Bot = (s: State) => Input;
const press = (x: number, y: number): Input => ({ pointer: { x, y }, press: { x, y }, dir: 0 });
const hold = (x: number, y: number): Input => ({ pointer: { x, y }, press: null, dir: 0 });

type Mode = "smart" | "bua" | "chia_doi";
const mid = (r: { x: number; y: number; w: number; h: number }) => [r.x + r.w / 2, r.y + r.h / 2] as const;

/** Máy chơi mật mã và cân: chỉ đọc phản hồi trên màn hình (không đọc dãy bí mật). Mỗi "việc" là một chuỗi thao tác. */
function solverBot(mode: Mode, seed: number): Bot {
  const rng: Seeded = { seed: seed * 104729 };
  const any = <T>(list: T[]) => list[Math.floor(rand(rng) * list.length)];
  const queue: ((s: State) => Input)[] = [];
  let wait = 0;
  // Kéo gồm ba khung liền nhau: không được chen lúc nghỉ, kẻo thành cú chạm.
  const held = new Set<(s: State) => Input>();
  const tap = (rect: (s: State) => { x: number; y: number; w: number; h: number }) => queue.push((s) => press(...mid(rect(s))));
  const drag = (i: number, side: 1 | 2) => {
    const move = (s: State) => hold(...mid(panRect(s, side))), up = () => IDLE;
    held.add(move); held.add(up);
    queue.push((s) => press(...mid(itemRect(s, i))), move, up);
  };
  return (s) => {
    if (s.next || s.wait > 0) { queue.length = 0; return IDLE; }
    if (!held.has(queue[0]!)) {
      if (--wait > 0) return IDLE;
      wait = mode === "smart" ? 20 : 3;
    }
    if (queue.length) return queue.shift()!(s);
    if (s.spec.kind === "mat_ma") {
      const g = s.code!, { len, n, repeat } = g.rule;
      let guess: number[];
      if (mode === "smart") guess = any(consistent(allCodes(g.rule), g.rows));
      else guess = any(allCodes({ len, n, repeat }));
      g.cur.forEach((v, i) => { if (v !== null && v !== guess[i]) tap((s) => codeSlotRect(s, s.code!.rows.length, i)); });
      guess.forEach((k, i) => { if (g.cur[i] !== k) tap((s) => codeKeyRect(s, k)); });
      tap(tryRect);
    } else {
      const g = s.scale!;
      // Cân xong đĩa còn đầy: chạm một món để dọn, chạm lại để trả nó về khay.
      if (g.tilt !== null) {
        const i = g.place.findIndex((v) => v > 0);
        tap((s) => itemRect(s, i)); tap((s) => itemRect(s, i));
        return queue.shift()!(s);
      }
      const cands = candidates(g.poss);
      const point = (i: number) => { tap(pointRect); queue.push((s) => press(...mid(itemRect(s, i)))); };
      let left: number[] = [], right: number[] = [];
      if (mode === "smart") {
        if (cands.length === 1) point(cands[0]);
        else ({ left, right } = solveWeigh(g.poss, g.left)!);
      } else if (mode === "chia_doi") {
        // Chia đôi những món còn nghi, cân, theo bên nặng; hết lượt thì chỉ đại một món còn nghi.
        if (cands.length === 1 || g.left === 0) point(any(cands));
        else { const half = Math.floor(cands.length / 2); left = cands.slice(0, half); right = cands.slice(half, half * 2); }
      } else {
        if (g.left === 0 || rand(rng) < 0.3) point(Math.floor(rand(rng) * g.rule.n));
        else {
          const all = Array.from({ length: g.rule.n }, (_, i) => i).sort(() => rand(rng) - 0.5), k = 1 + Math.floor(rand(rng) * (g.rule.n / 2));
          left = all.slice(0, k); right = all.slice(k, k * 2);
        }
      }
      if (left.length) {
        // Món đầu tiên sau lần cân trước làm cái cân tự dọn đĩa.
        for (const i of left.slice(0, 9)) drag(i, 1);
        for (const i of right.slice(0, 9)) drag(i, 2);
        tap(weighRect);
      }
    }
    return queue.shift()?.(s) ?? IDLE;
  };
}

/** `smart`: biết đáp án nhưng nghĩ 1,5 giây mỗi lần và tay chậm. Ngược lại: làm ngay, chọn bừa. */
function bot(smart: boolean, seed: number): Bot {
  const rng: Seeded = { seed: seed * 7919 };
  let wait = 0, last = "", target: number | null = null, finger = -1, path: number[] | null = null, at = 0, held = 0;
  const any = <T>(list: T[]) => list[Math.floor(rand(rng) * list.length)];
  return (s) => {
    const k = s.spec.kind, think = smart ? 90 : 6;
    if (k === "duong") {
      if (s.next || s.running >= 0 || !s.board) { path = null; return IDLE; }
      const key = `${s.board.start}:${s.board.exit}:${s.board.items}:${s.lives}`;
      if (key !== last) { last = key; wait = think; path = null; }
      if (--wait > 0) return IDLE;
      if (!path) {
        if (smart) path = solve(s.board, s.board.budget)!;
        else {
          // Đi lung tung: mỗi bước sang một ô hợp lệ bất kỳ.
          path = [s.board.start];
          while (path.length <= s.board.budget) {
            const end = path[path.length - 1];
            const next = neighbors(s.board.size, end).filter((c) => !s.board!.walls.includes(c) && !path!.includes(c) && (c !== s.board!.door || path!.includes(s.board!.key!)));
            if (!next.length || end === s.board.exit) break;
            path.push(any(next));
          }
        }
        at = 1; held = 0;
      }
      if (at < path.length) {
        const c = cellCenter(s, path[at]);
        if (++held >= (smart ? 20 : 2)) { held = 0; at++; }
        return hold(c.x, c.y);
      }
      wait = 20;
      const run = pathButtons(s).run;
      return press(run.x + run.w / 2, run.y + run.h / 2);
    }
    if (k === "tham_tu") {
      if (s.next || !s.case) { target = null; return IDLE; }
      const key = `${JSON.stringify(s.case.suspects)}:${s.lives}`;
      if (key !== last) { last = key; wait = think; target = smart ? s.case.culprit : Math.floor(rand(rng) * s.case.suspects.length); }
      if (--wait > 0) return IDLE;
      wait = smart ? 48 : 4;
      const tap = (r: { x: number; y: number; w: number; h: number }) => press(r.x + r.w / 2, r.y + r.h / 2);
      // Chạm một bạn rồi "Bắt!": không cần gạch ai.
      return s.picked === target ? tap(accuseRect(s)) : tap(cardRect(s, target!));
    }
    const tapRect = (r: { x: number; y: number; w: number; h: number }) => press(r.x + r.w / 2, r.y + r.h / 2);
    if (k === "chay") {
      if (s.wait > 0 || s.row >= s.gates!.rows.length) return IDLE;
      const key = `${JSON.stringify(s.gates)}:${s.lives}`;
      if (key !== last) { last = key; wait = think; path = smart ? solveGates(s.gates!)! : null; }
      if (--wait > 0) return IDLE;
      wait = smart ? 60 : 6;
      return tapRect(gateRect(s, s.row, path ? path[s.row] : Math.floor(rand(rng) * s.gates!.rows[s.row].length)));
    }
    if (k === "nhay") {
      if (s.wait > 0 || s.air > 0) return IDLE;
      if (--wait > 0) return IDLE;
      wait = smart ? 60 : 6;
      if (!smart) return tapRect(stepRect(s, any(s.hop!.steps.map((_, i) => i).filter((i) => canStep(s, i)))));
      return tapRect(stepRect(s, solveHop(s.hop!, s.pos, s.taken)![0]));
    }
    if (k === "bat") {
      if (s.wait > 0 || !s.items.length) return IDLE;
      if (--wait > 0) return IDLE;
      wait = smart ? 60 : 8;
      let it = any(s.items);
      if (smart && s.spec.brain.t === "tinh") {
        const [a, b] = pairsFor(s.spec.brain.op, s.items.map((x) => x.value), s.bubbles!.target!)[0];
        it = s.picked === s.items[a].uid ? s.items[b] : s.items[a];
      } else if (smart) it = s.items.reduce((m, x) => (x.value < m.value ? x : m));
      return it.age > 0.3 ? press(it.x, it.y) : IDLE;
    }
    // Hứng. Người biết nghĩ: đi tới thứ đúng thấp nhất, không đi ngang qua thứ sai đang sát đầu; không có thì đứng ở khe.
    const c = column(s), lane = c.w / 3, gaps = [c.x + lane, c.x + lane * 2];
    finger = finger < 0 ? s.hero.x : finger;
    if (!smart) {
      const key = s.items.map((i) => i.uid).join();
      if (key !== last && s.items.length) { last = key; target = any(s.items).uid; }
      const it = s.items.find((i) => i.uid === target);
      if (it) finger += Math.max(-40, Math.min(40, it.x - finger));
      return hold(finger, s.hero.y);
    }
    const gather = s.spec.brain.t === "luat" && s.spec.brain.rule === "tong_bang" ? s.spec.brain.n : null;
    const fine = (i: State["items"][number]) => (gather === null ? i.ok : i.value > 0 && s.sum + i.value <= gather);
    const near = (from: number, to: number) => s.items.some((i) => !fine(i) && i.y > s.hero.y - 190 && i.x > Math.min(from, to) - lane * 0.4 && i.x < Math.max(from, to) + lane * 0.4);
    const goal = s.items.filter((i) => fine(i) && !near(s.hero.x, i.x)).sort((a, b) => b.y - a.y)[0];
    const to = goal ? goal.x : gaps.reduce((a, b) => (Math.abs(b - s.hero.x) < Math.abs(a - s.hero.x) ? b : a));
    finger += Math.max(-4, Math.min(4, to - finger));
    return hold(finger, s.hero.y);
  };
}

const sizes: [number, number][] = [[400, 760], [960, 640]];
function play(spec: GameSpec, seed: number, smart: boolean, size = sizes[0], mode: Mode = smart ? "smart" : "bua") {
  const s = createGame(spec, { w: size[0], h: size[1], seed });
  const input = spec.kind === "mat_ma" || spec.kind === "can" ? solverBot(mode, seed) : bot(smart, seed), events: GameEvent[] = [];
  for (let i = 0; i < 60 * 240 && !s.over; i++) {
    events.push(...step(s, input(s)));
    assert.ok([s.hero.x, s.hero.y].every(Number.isFinite), "số hỏng");
  }
  return { s, events };
}

/** Tỉ lệ thắng qua nhiều hạt, trải đều mức 2..5 và hai cỡ màn. */
function rate(kind: GameKind, brain: Brain | undefined, smart: boolean, runs: number, extra: Record<string, unknown> = {}): number {
  let wins = 0;
  for (let i = 0; i < runs; i++) {
    const level = 2 + (i % 4);
    const { s } = play(make(kind, brain, level, { lives: 5, ...extra }), i + 1, smart, sizes[i % 2]);
    // Máy tay nhanh chọn bừa được phép không xong ván (bỏ dở cũng là không thắng); máy biết nghĩ phải xong.
    if (s.over === "win") wins++;
  }
  return wins / runs;
}

for (const [name, kind, brains] of [["hung lọc", "hung", FILTER], ["hung gom", "hung", GATHER], ["chay", "chay", TINH], ["nhay", "nhay", DAY], ["bat ghép", "bat", TINH], ["bat xếp", "bat", ORDER]] as const) {
  test(`${name}: nghĩ thì thắng, bừa thì thua, với mọi loại mưu`, () => {
    let total = 0, low = 1;
    for (const brain of brains) {
      const smart = rate(kind, brain, true, 24), dumb = rate(kind, brain, false, 120);
      assert.ok(smart >= 0.9, `${name} ${JSON.stringify(brain)} biết nghĩ chỉ thắng ${smart}`);
      assert.ok(dumb <= 0.2, `${name} ${JSON.stringify(brain)} chọn bừa thắng ${dumb}`);
      total += dumb; low = Math.min(low, smart);
    }
    console.log(`  ${name}: biết nghĩ thấp nhất ${(low * 100).toFixed(0)}%, chọn bừa trung bình ${(total / brains.length * 100).toFixed(1)}%`);
  });
}
for (const [kind, brains] of [["duong", [{ t: "duong", size: 4, pick: 2 }, { t: "duong", size: 5, pick: 3 }, { t: "duong", size: 6, pick: 4 }]], ["tham_tu", [{ t: "suy_luan", suspects: 4 }, { t: "suy_luan", suspects: 6 }, { t: "suy_luan", suspects: 8 }]]] as const) {
  test(`${kind}: nghĩ thì thắng, bừa thì thua`, () => {
    for (const brain of brains) {
      const smart = rate(kind, brain, true, 24), dumb = rate(kind, brain, false, 200);
      console.log(`  ${kind} ${JSON.stringify(brain)}: biết nghĩ ${(smart * 100).toFixed(0)}%, bừa ${(dumb * 100).toFixed(1)}%`);
      assert.ok(smart >= 0.9, `biết nghĩ chỉ thắng ${smart}`);
      assert.ok(dumb <= 0.2, `chọn bừa thắng ${dumb}`);
    }
  });
}

// Hai kiểu nghĩ của docs/39: đo từng mức. Từ mức 2 máy bừa (và chia đôi mù quáng) phải thua ít nhất 80%.
for (const kind of ["mat_ma", "can"] as const) {
  test(`${kind}: nghĩ thì thắng, bừa hay chia đôi thì thua, từng mức`, () => {
    for (let level = 1; level <= 5; level++) {
      const win = (mode: Mode, runs: number) => {
        let n = 0;
        for (let i = 0; i < runs; i++) if (play(make(kind, { t: kind }, level), i + 1, mode === "smart", sizes[i % 2], mode).s.over === "win") n++;
        return n / runs;
      };
      const smart = win("smart", kind === "can" ? 24 : 40), dumb = win("bua", 120), halving = kind === "can" ? win("chia_doi", 60) : 0;
      console.log(`  ${kind} mức ${level}: biết nghĩ ${(smart * 100).toFixed(0)}%, bừa ${(dumb * 100).toFixed(1)}%${kind === "can" ? `, chia đôi ${(halving * 100).toFixed(1)}%` : ""}`);
      assert.ok(smart >= 0.9, `biết nghĩ chỉ thắng ${smart}`);
      if (level >= 2) assert.ok(dumb <= 0.2 && halving <= 0.2, `mức ${level}: bừa ${dumb}, chia đôi ${halving}`);
    }
  });
}

test("cái cân không bao giờ nói dối, và cách cân tốt luôn đủ số lượt", () => {
  for (let level = 1; level <= 5; level++) {
    const rule = scaleRule(level);
    assert.equal(need(fresh(rule)), rule.weighs, `mức ${level}: số lượt đúng bằng tối ưu`);
    for (let seed = 1; seed <= 40; seed++) {
      const rng = { seed };
      let poss = fresh(rule);
      const log: [number[], number[], -1 | 0 | 1][] = [];
      for (let k = rule.weighs; candidates(poss).length > 1; k--) {
        const { left, right } = solveWeigh(poss, k)!;
        assert.equal(left.length, right.length);
        const r = weigh(rng, poss, left, right);
        log.push([left, right, r.tilt]);
        poss = r.poss;
      }
      // Món còn lại phải đúng với MỌI lần cân đã báo.
      const [odd] = candidates(poss);
      let check = fresh(rule);
      for (const [l, r, t] of log) check = after(check, l, r, t);
      assert.ok(candidates(check).includes(odd));
    }
  }
});

test("mật mã: chấm đúng cả khi lặp hình, và luôn còn dãy đúng trong số dãy hợp phản hồi", () => {
  assert.deepEqual(scoreGuess([0, 1, 2], [0, 2, 3]), [2, 1, 0]);
  assert.deepEqual(scoreGuess([0, 0, 1, 2], [0, 1, 0, 0]), [2, 1, 1, 0]);
  assert.deepEqual(scoreGuess([3, 3, 3, 1], [1, 3, 1, 1]), [0, 2, 0, 2]);
});

test("thám tử: chạm một bạn rồi Bắt! là xong; Gạch chỉ là tùy chọn", () => {
  const s = createGame(make("tham_tu", { t: "suy_luan", suspects: 4 }, 2), { w: 400, h: 760, seed: 5 });
  const tapOn = (r: { x: number; y: number; w: number; h: number }) => step(s, { pointer: null, press: { x: r.x + r.w / 2, y: r.y + r.h / 2 }, dir: 0 });
  tapOn(accuseRect(s));
  assert.equal(s.got + s.hits, 0, "chưa chọn ai thì Bắt! không làm gì");
  const other = (s.case!.culprit + 1) % 4;
  tapOn(cardRect(s, other)); tapOn(crossRect(s));
  assert.equal(s.crossed[other], true);
  tapOn(cardRect(s, s.case!.culprit)); tapOn(accuseRect(s));
  assert.deepEqual([s.got, s.hits], [1, 0]);
});

const DEFAULT: Record<GameKind, Brain> = { hung: FILTER[0], bat: TINH[2], chay: TINH[0], nhay: DAY[0], duong: { t: "duong", size: 4, pick: 2 }, tham_tu: { t: "suy_luan", suspects: 4 }, mat_ma: { t: "mat_ma" }, can: { t: "can" } };

test("không chơi thì không bao giờ thắng, và không bị thúc giờ mà thua", () => {
  for (const kind of Object.keys(DEFAULT) as GameKind[]) {
    const s = createGame(make(kind, DEFAULT[kind], 3), { w: 400, h: 760, seed: 3 });
    for (let i = 0; i < 60 * 120; i++) step(s, IDLE);
    assert.equal(s.over, null, kind);
    assert.equal(s.got, 0, kind);
  }
});

test("trùm ra ở hai câu cuối, chỉ ngã khi bé giải nốt", () => {
  for (const kind of Object.keys(DEFAULT) as GameKind[]) {
    const { s, events } = play(make(kind, DEFAULT[kind], 2, { boss: { name: "Trùm", throws: "b" } }), 5, true);
    const types = events.map((e) => e.type);
    assert.equal(s.over, "win", kind);
    assert.ok(types.indexOf("bossin") > types.indexOf("good") && types.indexOf("bossdown") > types.indexOf("bossin"), kind);
    assert.equal(types.filter((t) => t === "good").length, s.goal, kind);
  }
});

test("biến tấu không phá mưu: người biết nghĩ vẫn thắng", () => {
  for (const kind of Object.keys(DEFAULT) as GameKind[]) for (const twist of TWISTS) {
    assert.equal(play(make(kind, DEFAULT[kind], 3, { twists: [twist] }), 11, true).s.over, "win", `${kind} ${twist}`);
  }
});

test("sai thì mất một tim và có một dòng lý do; mức 1 rộng tim hơn", () => {
  for (const kind of Object.keys(DEFAULT) as GameKind[]) {
    const bad = play(make(kind, DEFAULT[kind], 3), 2, false).events.find((e) => e.type === "bad")!;
    assert.ok(bad.text && bad.text.length > 8, kind);
  }
  assert.equal(createGame(make("bat", TINH[0], 3, { lives: 5 }), { w: 400, h: 760, seed: 1 }).lives, 3);
  assert.equal(createGame(make("bat", TINH[0], 1, { lives: 5 }), { w: 400, h: 760, seed: 1 }).lives, 5);
});

test("cùng hạt, cùng thao tác thì ra cùng ván", () => {
  const a = play(make("hung", FILTER[6], 3), 99, true), b = play(make("hung", FILTER[6], 3), 99, true);
  assert.deepEqual([a.s.score, a.s.t, a.events.length], [b.s.score, b.s.t, b.events.length]);
});

const value = (label: string) => { const [m, d] = label.split("/").map(Number); return d ? m / d : m; };
test("thứ rơi xuống: đúng hay sai kiểm lại bằng cách tính riêng", () => {
  const rng = { seed: 5 };
  for (const brain of FILTER) for (let level = 1; level <= 5; level++) for (let i = 0; i < 60; i++) {
    const r = makeRound(rng, brain, level, 4);
    assert.equal(r.options.filter((o) => o.ok).length, 1);
    assert.equal(new Set(r.options.map((o) => o.label)).size, 4, "trùng");
    for (const o of r.options) {
      assert.ok(o.why && o.label);
      const v = value(o.label);
      if (brain.t === "luat") assert.equal(o.ok, brain.rule === "chia_het" || brain.rule === "boi" ? v % brain.n === 0 : brain.rule === "chan_le" ? v % 2 === brain.n % 2 : brain.rule === "lon_hon" ? v > brain.n : v > 1 / brain.n, o.label);
      else assert.equal(o.ok, (WORD_GROUPS[brain.group as keyof typeof WORD_GROUPS].words as readonly string[]).includes(o.label));
    }
  }
});

test("bàn cổng, bàn đá, bàn ghép cặp: luôn có lời giải và đúng như đề", () => {
  const rng = { seed: 21 };
  for (let level = 1; level <= 5; level++) for (let i = 0; i < 40; i++) {
    for (const brain of TINH as Extract<Brain, { t: "tinh" }>[]) {
      const g = makeGates(rng, brain, level, i % 2 === 1);
      const path = solveGates(g)!;
      assert.equal(path.reduce((v, col, row) => applyGate(v, g.rows[row][col]), g.start), g.target);
      const ends = allEnds(g.start, g.rows)!;
      assert.ok(ends.filter((v) => v === g.target).length / ends.length <= (level <= 1 ? 0.3 : 0.15), `cổng dễ quá ${JSON.stringify(g)}`);
      const p = makePairs(rng, brain, level);
      assert.equal(pairsFor(brain.op, p.values, p.target!).length, 1, p.ask);
      assert.ok(p.values.every((v) => Number.isInteger(v) && v > 0));
    }
    for (const rule of ["cong_deu", "nhan_deu", "xen_ke", "tang_dan"]) {
      const h = makeHop(rng, rule, level, i % 2 === 1);
      const path = solveHop(h)!;
      let pos = 0;
      for (const j of path) { pos += h.steps[j]; assert.ok(pos >= 0 && pos < h.size && !h.crocs.includes(pos)); }
      assert.ok(pos === h.goal && path.length <= h.budget);
      assert.ok(luckyHop(h) <= (level <= 1 ? 0.25 : 0.12), `${rule} mức ${level}: may mắn ${luckyHop(h)}`);
      assert.equal(h.seen, level <= 2);
    }
    for (const fraction of [true, false]) {
      const o = makeOrder(rng, fraction, level, false);
      assert.equal(new Set(o.values).size, o.values.length);
    }
  }
});

test("kho từ không có từ nào nằm ở hai nhóm", () => {
  const all = Object.values(WORD_GROUPS).flatMap((g) => g.words as readonly string[]);
  assert.equal(new Set(all).size, all.length);
  for (const g of Object.values(WORD_GROUPS)) assert.ok(g.words.length >= 10);
});

test("bàn vẽ đường: luôn có đường trong số bước cho phép; từ mức 2 cách chạy tới món gần nhất thường hụt", () => {
  const rng = { seed: 8 };
  for (const [size, pick] of [[4, 2], [5, 3], [6, 4]] as const) for (let level = 2; level <= 5; level++) {
    let lazy = 0;
    for (let i = 0; i < 15; i++) {
      const b = makeBoard(rng, size, pick, level);
      const path = solve(b, b.budget)!;
      assert.ok(path && path.length - 1 <= b.budget, "không giải được");
      assert.equal(path[0], b.start);
      assert.equal(path[path.length - 1], b.exit);
      assert.ok(b.items.every((c) => path.includes(c)));
      if (b.door !== undefined) assert.ok(path.indexOf(b.key!) >= 0 && path.indexOf(b.key!) < path.indexOf(b.door), "qua cửa khi chưa có chìa");
      if (level < 4) assert.equal(b.door, undefined);
      for (let j = 1; j < path.length; j++) assert.ok(neighbors(size, path[j - 1]).includes(path[j]) && !b.walls.includes(path[j]));
      if (greedySteps(b) <= b.budget) lazy++;
    }
    assert.ok(lazy <= 5, `${size}x${size} mức ${level}: cách lười qua được ${lazy}/15`);
  }
});

test("vụ án: đúng một nghi phạm hợp manh mối, kể cả manh mối nhìn bạn bên cạnh và có câu nói dối", () => {
  const rng = { seed: 3 };
  for (const n of [4, 6, 8]) for (let level = 1; level <= 5; level++) for (let i = 0; i < 80; i++) {
    const c = makeCase(rng, n, level);
    assert.deepEqual(fits(c), [c.culprit]);
    assert.equal(c.lies, level >= 5 ? 1 : 0);
    const truths = c.clues.filter((q) => q.test(c.suspects[c.culprit], c.culprit, c.suspects)).length;
    assert.equal(truths, c.clues.length - c.lies);
    assert.ok(c.clues.length >= 2 && c.clues.length <= 4);
    if (!c.lies) for (let skip = 0; skip < c.clues.length; skip++) assert.ok(fits({ ...c, clues: c.clues.filter((_, j) => j !== skip) }).length > 1, "manh mối thừa");
  }
});

test("bàn đường nằm trong khung ở cả hai cỡ màn", () => {
  for (const [w, h] of sizes) {
    const s = createGame(make("duong", { t: "duong", size: 6, pick: 4 }, 5), { w, h, seed: 1 });
    const b = boardRect(s), btn = pathButtons(s);
    assert.ok(b.x >= 0 && b.y >= 150 && b.x + b.w <= w && btn.run.y + btn.run.h <= h, `${w}x${h} ${JSON.stringify(b)}`);
    const gates = createGame(make("chay", TINH[0], 5, { boss: { name: "Trùm" } }), { w, h, seed: 1 }), stream = createGame(make("nhay", DAY[0], 5), { w, h, seed: 1 });
    assert.ok(gateRect(gates, gates.gates!.rows.length - 1, 0).y >= 150 && gateRect(gates, 0, 0).h >= 40, "cổng");
    assert.ok(stoneRect(stream, stream.hop!.size - 1).y >= 150 && stoneRect(stream, 0).h >= 36 && stepRect(stream, 0).y + 70 <= h, "đá");
  }
});

test("sáu dáng dự phòng của mật mã đôi một khác nhau dù bỏ màu", () => {
  const inside = (poly: readonly (readonly number[])[], x: number, y: number) =>
    poly.reduce((hit, [ax, ay], i) => {
      const [bx, by] = poly[(i + 1) % poly.length];
      return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !hit : hit;
    }, false);
  const cells = SHAPES.map((p) => Array.from({ length: 48 * 48 }, (_, i) => inside(p, ((i % 48) + 0.5) / 20 - 1.2, (Math.floor(i / 48) + 0.5) / 20 - 1.2)));
  assert.equal(SHAPES.length, 6);
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) {
    let union = 0, differ = 0;
    cells[a].forEach((v, i) => { if (v || cells[b][i]) union++; if (v !== cells[b][i]) differ++; });
    assert.ok(differ / union > 0.15, `dáng ${a + 1} và ${b + 1} chỉ khác ${((differ / union) * 100).toFixed(0)}%`);
  }
});

test("câu rút kinh nghiệm của cân tính từ sổ cân", () => {
  const nine = scaleRule(2);
  assert.equal(scaleLesson(nine, [{ left: [0, 1], right: [2, 3], tilt: 0 }]), "Lần đầu để ngoài 5 món thì một lần cân nữa không đủ. Thử chia 3 nhóm bằng nhau xem");
  assert.match(scaleLesson(nine, [{ left: [0, 1, 2, 3], right: [4, 5, 6, 7], tilt: -1 }])!, /^Lần đầu mỗi đĩa 4 món, còn 4 món có thể thì một lần cân nữa không đủ/);
  // Lần đầu khéo, lần hai vụng: chỉ đúng lần hai.
  const good = { left: [0, 1, 2], right: [3, 4, 5], tilt: 0 as const };
  assert.match(scaleLesson(nine, [good, { left: [], right: [], tilt: 0 }])!, /^Lần 2 để ngoài 3 món thì hết lượt cân mà chưa chắc/);
  assert.match(scaleLesson(nine, [good])!, /^Còn 1 lần cân mà/);
  assert.equal(scaleLesson(nine, [good, { left: [6], right: [7], tilt: 0 }]), null);
});

test("chỉ sai khi còn nhiều món: lời giải thích có ý học được và đủ lâu để đọc", () => {
  const s = createGame(make("can", { t: "can" }, 2), { w: 400, h: 760, seed: 4 });
  const tap = (r: { x: number; y: number; w: number; h: number }) => step(s, { pointer: null, press: { x: r.x + r.w / 2, y: r.y + r.h / 2 }, dir: 0 });
  for (const i of [0, 1, 2, 3]) tap(itemRect(s, i));
  tap(weighRect(s)); tap(pointRect(s)); tap(itemRect(s, 8));
  assert.equal(s.hits, 1);
  assert.match(s.why!.text, /lần cân|chia 3 nhóm/);
  assert.ok(s.lesson && s.why!.t > 5);
});

test("mức mở đầu nhớ riêng theo con và theo kiểu; mật mã và cân lần đầu ở mức 1", () => {
  const kept = new Map<string, string>();
  const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) };
  for (const brain of ["mat_ma", "can"] as const) assert.equal(openingLevel(store, "a", brain, 3), 1);
  rememberRun(store, "a", "suy_luan", 2, true); rememberRun(store, "a", "suy_luan", 2, true);
  assert.equal(openingLevel(store, "a", "suy_luan", 2), 3);
  assert.equal(openingLevel(store, "a", "can", 2), 1, "thắng thám tử không đẩy khó trò cân");
  assert.equal(openingLevel(store, "b", "suy_luan", 2), 2, "con khác không bị ảnh hưởng");
  rememberRun(store, "a", "can", 1, true);
  assert.equal(openingLevel(store, "a", "can", 2), 1);
  rememberRun(store, "a", "can", 1, true);
  assert.equal(openingLevel(store, "a", "can", 2), 2);
  rememberRun(store, "a", "can", 2, false);
  assert.equal(openingLevel(store, "a", "can", 4), 2, "sang mức mới thì đếm lại, không theo mức ghi trong trò");
  rememberRun(store, "a", "can", 2, false);
  assert.equal(openingLevel(store, "a", "can", 4), 1);
});
