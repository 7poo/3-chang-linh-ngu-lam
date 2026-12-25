// Lesson + tiến trình → LessonView (docs/36 mục 7). Đáp số chưa được phép thấy không bao giờ nằm trong kết quả.
import type { AskView, Board, BoardCue, BoardView, HelpMode, Id, Lesson, LessonView, Step, StepView, Text, Val } from "./contract.ts";
import { type Q, add, cmp, div, eq, fmt, q, toNumber } from "./num.ts";
import { PLACEHOLDER, calcRefs, column, expand, values, wantsRest } from "./check.ts";

export type StepResult = { done?: "alone" | "hinted" | "shown"; hinted: boolean; wrong: string[] };
export type State = { id: string; lesson: Lesson; results: Record<Id, StepResult> };

/** Bước đang chờ bé: câu hỏi đầu tiên chưa xong; xong hết thì bằng số bước. */
export function pendingIndex(s: State): number {
  const i = s.lesson.steps.findIndex((x) => x.ask && !s.results[x.id]?.done);
  return i < 0 ? s.lesson.steps.length : i;
}

/** Số nào đang được thấy. Số trích đề luôn thấy; đáp số chưa trả lời (và mọi thứ suy ra hay trùng giá trị) thì không. */
export function sight(s: State) {
  const l = s.lesson, vals = values(l);
  const locked = new Set<Id>(), done = new Set<Id>();
  for (const st of l.steps) if (st.ask?.kind === "number") (s.results[st.id]?.done ? done : locked).add(st.ask.answer);
  const known = l.nums.flatMap((n) => (!("calc" in n) || done.has(n.id) ? [vals.get(n.id)].filter((v): v is Q => !!v) : []));
  const secret = [...locked].map((id) => vals.get(id)).filter((v): v is Q => !!v && !known.some((k) => eq(k, v)));
  const isSecret = (v: Q) => secret.some((x) => eq(x, v));
  const hidden = new Set<Id>();
  for (const n of l.nums) {
    if (!("calc" in n) || done.has(n.id)) continue;
    const v = vals.get(n.id);
    if (!v || locked.has(n.id) || isSecret(v) || calcRefs(n.calc).some((r) => hidden.has(r))) hidden.add(n.id);
  }
  const num = new Map(l.nums.map((n) => [n.id, n]));
  const see = (id: Id): Q | null => (hidden.has(id) ? null : (vals.get(id) ?? null));
  const unit = (u: string) => (u === "%" || u === "°" ? u : ` ${u}`);
  const show = (id: Id, withUnit: boolean): string => {
    const v = see(id), n = num.get(id);
    return (v ? fmt(v, n?.as) : "?") + (withUnit && n?.unit ? unit(n.unit) : "");
  };
  /** Điền chỗ trống; `open` false: phần tử chưa hiện, mọi chỗ điền thành "?". */
  const fill = (t: Text, open = true): string => t.replace(PLACEHOLDER, (_, x: string) => {
    const u = x.endsWith(".u"), id = u ? x.slice(0, -2) : x;
    if (open) return show(id, u);
    const n = num.get(id);
    return "?" + (u && n?.unit ? unit(n.unit) : "");
  });
  return { vals, hidden, see, show, fill, isSecret };
}
export type Sight = ReturnType<typeof sight>;

/** Phần đã hiện của từng hình, cộng dồn qua các bước đã thấy. */
export function revealed(s: State): Map<Id, Set<Id>> {
  const boards = new Map(s.lesson.boards.map((b) => [b.id, b]));
  const out = new Map<Id, Set<Id>>();
  const take = (c?: BoardCue) => {
    const b = c && boards.get(c.use);
    if (c && b) out.set(c.use, expand(b, [...(out.get(c.use) ?? []), ...(c.reveal ?? [])]));
  };
  const at = pendingIndex(s);
  s.lesson.steps.slice(0, at + 1).forEach((st, i) => {
    take(st.board);
    if (i < at) take(st.after?.board);
  });
  return out;
}

export function boardView(board: Board, lesson: Lesson, see: Sight, open: Set<Id>): BoardView {
  const nums = new Map(lesson.nums.map((n) => [n.id, n]));
  const val = (ref: Id, shown: boolean): Val => {
    const v = shown ? see.see(ref) : null;
    return v ? { s: see.show(ref, true), v: toNumber(v) } : { s: "?", v: null };
  };
  const has = (...ids: Id[]) => ids.some((i) => open.has(i));
  const text = (t: Text | undefined, shown = true) => (t === undefined ? undefined : see.fill(t, shown));
  const head = { id: board.id, alt: see.fill(board.alt) };
  switch (board.kind) {
    case "bars": {
      const sum = (segs: { size: Ref }[]) => segs.reduce((a, x) => add(a, see.vals.get(x.size)!), q(0));
      const max = board.rows.reduce((m, r) => (cmp(sum(r.segs), m) > 0 ? sum(r.segs) : m), q(1, 1000000));
      return {
        ...head, kind: "bars",
        rows: board.rows.map((r) => ({
          id: r.id, label: see.fill(r.label),
          segs: r.segs.map((x) => {
            const shown = has(x.id), ticks = x.ticks && shown ? see.see(x.ticks) : null;
            return {
              id: x.id, w: Math.round(toNumber(div(see.vals.get(x.size)!, max)) * 100) / 100,
              ...(x.tag !== undefined && shown ? { tag: see.fill(x.tag) } : {}), ...(x.dashed ? { dashed: true } : {}), ...(ticks ? { ticks: ticks.n } : {}),
            };
          }),
        })),
        ...(board.braces ? { braces: board.braces.map((b) => ({ id: b.id, over: b.over, tag: see.fill(b.tag, has(b.id)) })) } : {}),
      };
    }
    case "column": {
      const c = column(board.op, see.vals.get(board.a)!, see.vals.get(board.b)!, wantsRest(lesson, board.id))!;
      const known = !!see.see(board.a) && !!see.see(board.b);
      const cut = (list: string[], tag: string) => list.map((d, i) => (known && has(`${tag}${i}`) ? d : "?"));
      const r = cut(c.r, "r"), qs = cut(c.q, "q"), p = c.p.map((d, i) => (known && has(`p${i}`) && !see.isSecret(c.partials[i]) ? d : "?"));
      const m = c.m.map((x, i) => ({ s: known && (has(`m${i}`) || (i === c.m.length - 1 && has("rest"))) ? x.s : "?", end: x.end }));
      // Kết quả còn giấu thì không bao giờ đủ mọi chữ số.
      if (see.isSecret(c.result)) for (const list of [r, qs]) if (list.length && !list.includes("?")) list[list.length - 1] = "?";
      if (m.length && see.isSecret(q(Number(c.m[c.m.length - 1].s)))) m[m.length - 1].s = "?";
      return {
        ...head, kind: "column", op: board.op,
        a: has("a") && see.see(board.a) ? c.a : "?", b: has("b") && see.see(board.b) ? c.b : "?",
        r, carry: cut(c.carry, "carry"), p, q: qs, m, comma: c.comma,
      };
    }
    case "fraction": {
      // Đáp số còn giấu là cả phân số: hai tầng gộp lại không được bằng nó.
      const spoils = (x: { num: Ref; den: Ref }) => { const n = see.vals.get(x.num)!, d = see.vals.get(x.den)!; return d.n !== 0 && see.isSecret(div(n, d)); };
      return {
        ...head, kind: "fraction", shape: board.shape,
        items: board.items.map((x) => ({ id: x.id, num: val(x.num, has(x.id) && !spoils(x)), den: val(x.den, has(x.id)), ...(x.label !== undefined ? { label: text(x.label, has(x.id))! } : {}) })),
        ...(board.sign && has("sign") ? { sign: board.sign } : {}),
      };
    }
    case "line": {
      const plain = (ref: Id) => toNumber(see.vals.get(ref)!);
      return {
        ...head, kind: "line", from: plain(board.from), to: plain(board.to), tick: plain(board.tick),
        marks: (board.marks ?? []).map((x) => ({ id: x.id, at: val(x.at, has(x.id)), ...(x.label !== undefined ? { label: text(x.label, has(x.id))! } : {}) })),
        jumps: (board.jumps ?? []).map((x) => ({ id: x.id, from: val(x.from, has(x.id)), to: val(x.to, has(x.id)), ...(x.label !== undefined ? { label: text(x.label, has(x.id))! } : {}) })),
      };
    }
    case "places":
      return {
        ...head, kind: "places", cols: board.cols.map((c) => see.fill(c)),
        rows: board.rows.map((r) => ({ id: r.id, ...(r.label !== undefined ? { label: see.fill(r.label, has(r.id) || r.cells.some((_, i) => has(`${r.id}.${i}`))) } : {}), cells: r.cells.map((c, i) => (has(`${r.id}.${i}`) ? see.fill(c) : c ? "?" : "")) })),
      };
    case "shape": {
      const dims = Object.fromEntries(Object.entries(board.dims).map(([k, ref]) => [k, val(ref, has(k, `${k}2`) || ((k === "a" || k === "b") && has("grid", "row")))]));
      return { ...head, kind: "shape", shape: board.shape, dims, ...(board.names ? { names: board.names } : {}) };
    }
    case "solid": {
      const { a, b = a, c = a } = board.dims;
      return { ...head, kind: "solid", shape: board.shape, dims: { a: val(a, has("a", "base", "layer", "sides", "net")), b: val(b, has("b", "base", "layer", "sides", "net")), c: val(c, has("c", "sides", "net")) } };
    }
    case "chart":
      return { ...head, kind: "chart", ...(board.unit ? { unit: board.unit } : {}), data: board.data.map((d) => ({ id: d.id, label: see.fill(d.label), value: val(d.value, has(d.id)) })) };
    case "clock":
      return { ...head, kind: "clock", times: board.times.map((t) => ({ id: t.id, h: val(t.h, has(t.id)), m: val(t.m, has(t.id)), ...(t.label !== undefined ? { label: text(t.label, has(t.id))! } : {}) })) };
    case "items":
      return {
        ...head, kind: "items", icon: board.icon,
        groups: board.groups.map((g) => ({ id: g.id, count: val(g.count, has(g.id)), ...(g.label !== undefined ? { label: text(g.label, has(g.id))! } : {}), ...(g.crossed && nums.has(g.crossed) ? { crossed: val(g.crossed, has(g.id)) } : {}) })),
      };
    case "sentence": return { ...head, kind: "sentence", text: board.text, spans: board.spans.map((x) => ({ ...x })) };
    case "flow": return { ...head, kind: "flow", layout: board.layout, nodes: board.nodes.map((n) => ({ ...n, text: see.fill(n.text, has(n.id)) })) };
    case "table":
      return { ...head, kind: "table", cols: board.cols.map((c) => see.fill(c)), rows: board.rows.map((r) => ({ id: r.id, cells: r.cells.map((c) => (has(r.id) ? see.fill(c) : "?")) })) };
  }
}
type Ref = Id;

export const helpModes = (st: Step): HelpMode[] => ["again", ...(st.help.split?.length ? ["split" as const] : []), ...(st.help.example?.length ? ["example" as const] : []), ...(st.help.draw ? ["draw" as const] : [])];

/** Câu trả lời đúng để viết vào chỗ trống: số (không kèm đơn vị), nhãn lựa chọn, hoặc các mã phần cần chạm. */
export function gotText(st: Step, see: Sight): string | undefined {
  const a = st.ask;
  if (!a) return undefined;
  if (a.kind === "number") return see.show(a.answer, false);
  if (a.kind === "choice") return see.fill(a.options.find((o) => o.id === a.answer)!.label);
  return a.answer.join(",");
}

export function view(s: State): LessonView {
  const l = s.lesson, see = sight(s), at = pendingIndex(s), open = revealed(s);
  const used = new Set<Id>();
  const steps = l.steps.slice(0, at + 1).map((st, i): StepView => {
    const done = i < at ? (st.ask ? s.results[st.id].done! : "read") : undefined;
    if (st.board) used.add(st.board.use);
    const a = st.ask;
    let ask: AskView | undefined;
    if (a?.kind === "number") {
      const unit = l.nums.find((n) => n.id === a.answer)?.unit;
      ask = { kind: "number", prompt: see.fill(a.prompt), ...(unit ? { unit } : {}) };
    } else if (a?.kind === "choice") ask = { kind: "choice", prompt: see.fill(a.prompt), options: a.options.map((o) => ({ id: o.id, label: see.fill(o.label) })) };
    else if (a) { used.add(a.use); ask = { kind: "tap", prompt: see.fill(a.prompt), use: a.use, targets: a.targets, need: a.answer.length }; }
    const after = done ? st.after : undefined;
    if (after?.board) used.add(after.board.use);
    return {
      id: st.id, title: see.fill(st.title), say: see.fill(st.say),
      ...(st.write !== undefined ? { write: see.fill(st.write) } : {}), ...(st.board ? { board: st.board } : {}),
      ...(ask ? { ask } : {}), ...(done ? { done } : {}), ...(done && a ? { got: gotText(st, see)! } : {}),
      ...(after ? { after: { ...(after.say !== undefined ? { say: see.fill(after.say) } : {}), ...(after.write !== undefined ? { write: see.fill(after.write) } : {}), ...(after.board ? { board: after.board } : {}) } } : {}),
      can: helpModes(st),
    };
  });
  const asks = l.steps.filter((x) => x.ask);
  return {
    id: s.id, kind: l.kind, source: l.source, subject: l.subject, title: see.fill(l.title), problem: l.problem,
    given: (l.given ?? []).map((g) => see.fill(g)), ...(l.wants !== undefined ? { wants: see.fill(l.wants) } : {}),
    vouch: l.source === "solver" ? "code" : l.source === "pack" ? "content" : "ai",
    total: l.steps.length, steps,
    boards: l.boards.filter((b) => used.has(b.id)).map((b) => boardView(b, l, see, open.get(b.id) ?? new Set())),
    ...(at === l.steps.length ? { end: { recap: see.fill(l.recap), ...(l.twin ? { twin: l.twin } : {}), alone: asks.filter((x) => s.results[x.id]?.done === "alone").length, asks: asks.length } } : {}),
  };
}
