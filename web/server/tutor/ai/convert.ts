// Đầu ra phẳng của mô hình → Lesson theo hợp đồng. Chỉ nhặt trường được phép; sai là ném Bad kèm lý do để mô hình sửa.
import { FLOW_ICONS, ITEM_ICONS, type Ask, type Board, type FlowIcon, type ItemIcon, type Lesson, type Mini, type Num, type Step } from "../../../lib/tutor/contract.ts";
import { BOARD_KINDS, SUBJECTS } from "./schema.ts";
import { unsafeText } from "./text.ts";

export class Bad extends Error {}
type Raw = Record<string, unknown>;
const bad = (why: string): never => { throw new Bad(why); };
const rec = (v: unknown, where: string): Raw => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Raw) : bad(`${where}: không phải object`));
const arr = (v: unknown, max: number, where: string): unknown[] => (Array.isArray(v) && v.length <= max ? v : bad(`${where}: danh sách sai hoặc dài quá ${max}`));
/** Chuỗi đã chuẩn hóa; "" là không dùng. */
function text(v: unknown, where: string, max = 300): string {
  if (typeof v !== "string" || v.length > max) return bad(`${where}: thiếu chữ hoặc dài quá`);
  const s = v.normalize("NFC").replace(/\s+/g, " ").trim();
  const why = s && unsafeText(s);
  return why ? bad(`${where}: ${why}`) : s;
}
const need = (v: unknown, where: string, max?: number): string => text(v, where, max) || bad(`${where}: đang trống`);
const ids = (v: unknown, where: string): string[] => arr(v, 40, where).map((x) => need(x, where, 40));
const oneOf = <T extends string>(v: unknown, all: readonly T[], where: string): T => (all.includes(v as T) ? (v as T) : bad(`${where}: "${String(v).slice(0, 40)}" không được phép`));
const opt = <K extends string, V>(k: K, v: V): { [p in K]?: V } => (v === "" || v === undefined || (Array.isArray(v) && !v.length) ? {} : ({ [k]: v } as { [p in K]: V }));

const DIMS = ["a", "b", "c", "h", "m", "n", "r", "d", "deg"] as const;
const SHAPES = ["rectangle", "square", "triangle", "trapezium", "parallelogram", "rhombus", "circle", "angle", "segment"] as const;

function board(raw: unknown): Board {
  const o = rec(raw, "boards");
  const id = need(o.id, "boards.id", 40), where = `hình ${id}`, kind = oneOf(o.kind, BOARD_KINDS, where);
  const style = text(o.style, where, 40), alt = need(o.alt, `${where}.alt`), body = text(o.text, `${where}.text`, 200);
  const cols = arr(o.cols, 10, where).map((c) => text(c, `${where}.cols`, 40));
  const items = arr(o.items, 40, where).map((x) => {
    const i = rec(x, where);
    const f = (k: string) => text(i[k], `${where}.${k}`, 120);
    return { id: need(i.id, `${where}.items.id`, 40), group: f("group"), label: f("label"), a: f("a"), b: f("b"), c: f("c"), cells: arr(i.cells, 10, where).map((c) => text(c, `${where}.cells`, 80)) };
  });
  const head = { id, alt };
  const ref = (v: string, what: string) => v || bad(`${where}: thiếu mã số ${what}`);
  switch (kind) {
    case "bars": {
      const rows: Extract<Board, { kind: "bars" }>["rows"] = [];
      const braces: { id: string; over: string[]; tag: string }[] = [];
      for (const i of items) {
        if (i.group === "brace") { braces.push({ id: i.id, over: i.cells.filter(Boolean), tag: i.label }); continue; }
        const rid = i.group || bad(`${where}: đoạn ${i.id} thiếu group (mã hàng)`);
        let row = rows.find((r) => r.id === rid);
        if (!row) rows.push((row = { id: rid, label: "", segs: [] }));
        row.label ||= i.label;
        row.segs.push({ id: i.id, size: ref(i.a, "size"), ...opt("tag", i.b), ...(i.c === "dashed" ? { dashed: true } : {}) });
      }
      if (!rows.length) bad(`${where}: không có đoạn nào`);
      return { ...head, kind, rows, ...opt("braces", braces) };
    }
    case "shape": {
      const dims = Object.fromEntries(items.map((i) => [oneOf(i.id, DIMS, `${where}.dims`), ref(i.a, i.id)]));
      if (body && !/^[A-Z]( ?[A-Z]){0,7}$/.test(body)) bad(`${where}: tên đỉnh sai`);
      return { ...head, kind, shape: oneOf(style, SHAPES, where), dims, ...opt("names", body) };
    }
    case "line": {
      const end = (g: string) => ref(items.find((i) => i.group === g)?.a ?? "", g);
      return {
        ...head, kind, from: end("from"), to: end("to"), tick: end("tick"),
        ...opt("marks", items.filter((i) => i.group === "mark").map((i) => ({ id: i.id, at: ref(i.a, "at"), ...opt("label", i.label) }))),
        ...opt("jumps", items.filter((i) => i.group === "jump").map((i) => ({ id: i.id, from: ref(i.a, "from"), to: ref(i.b, "to"), ...opt("label", i.label) }))),
      };
    }
    case "places": return { ...head, kind, cols, rows: items.map((i) => ({ id: i.id, ...opt("label", i.label), cells: i.cells })) };
    case "fraction":
      if (body.length > 3) bad(`${where}: dấu quá dài`);
      return { ...head, kind, shape: oneOf(style, ["bar", "circle", "grid100"] as const, where), items: items.map((i) => ({ id: i.id, num: ref(i.a, "tử"), den: ref(i.b, "mẫu"), ...opt("label", i.label) })), ...opt("sign", body) };
    case "items":
      return { ...head, kind, icon: oneOf<ItemIcon>(style, ITEM_ICONS, where), groups: items.map((i) => ({ id: i.id, count: ref(i.a, "count"), ...opt("crossed", i.b), ...opt("label", i.label) })) };
    case "sentence":
      return { ...head, kind, text: body || bad(`${where}: thiếu câu`), spans: items.map((i) => ({ id: i.id, quote: i.label, role: i.b })) };
    case "flow":
      return {
        ...head, kind, layout: oneOf(style, ["chain", "cycle", "timeline", "web"] as const, where),
        nodes: items.map((i) => ({ id: i.id, text: i.label || bad(`${where}: nút ${i.id} trống`), ...((FLOW_ICONS as readonly string[]).includes(i.b) ? { icon: i.b as FlowIcon } : {}), ...opt("time", i.c) })),
      };
    case "table": return { ...head, kind, cols, rows: items.map((i) => ({ id: i.id, cells: i.cells })) };
  }
}

function step(raw: unknown): Step {
  const o = rec(raw, "steps");
  const id = need(o.id, "steps.id", 40), where = `bước ${id}`;
  const t = (k: string, max?: number) => text(o[k], `${where}.${k}`, max);
  const list = (k: string) => ids(o[k], `${where}.${k}`);
  const minis = (k: string): Mini[] => arr(o[k], 3, `${where}.${k}`).map((x) => { const m = rec(x, where); return { say: need(m.say, `${where}.${k}`), ...opt("write", text(m.write, `${where}.${k}`, 120)) }; });
  const use = t("board", 40), reveal = list("reveal"), focus = list("focus");
  const hints = (): [string, string] => [need(o.hint1, `${where}.hint1`), need(o.hint2, `${where}.hint2`)];
  let ask: Ask | undefined;
  const kind = oneOf(o.ask, ["", "number", "choice", "tap"] as const, where);
  if (kind === "number") {
    const traps = arr(o.traps, 3, where).map((x) => { const r = rec(x, where); return { calc: need(r.calc, `${where}.trap`, 80), say: need(r.say, `${where}.trap`) }; });
    ask = { kind, prompt: need(o.prompt, `${where}.prompt`), answer: need(o.answer, `${where}.answer`, 40), hints: hints(), ...opt("traps", traps) };
  } else if (kind === "choice") {
    const options = arr(o.options, 4, where).map((x) => { const r = rec(x, where); return { id: need(r.id, `${where}.option`, 40), label: need(r.label, `${where}.option`, 120), ...opt("say", text(r.say, `${where}.option`)) }; });
    ask = { kind, prompt: need(o.prompt, `${where}.prompt`), options, answer: need(o.answer, `${where}.answer`, 40), hints: hints() };
  } else if (kind === "tap") {
    ask = { kind, prompt: need(o.prompt, `${where}.prompt`), use: use || bad(`${where}: tap cần board`), targets: list("targets"), answer: list("correct"), hints: hints() };
  }
  const afterSay = t("after_say"), afterWrite = t("after_write", 120), afterReveal = list("after_reveal");
  const afterBoard = use && afterReveal.length ? { use, reveal: afterReveal } : undefined;
  const drawSay = t("draw_say"), drawBoard = t("draw_board", 40), drawReveal = list("draw_reveal");
  return {
    id, title: need(o.title, `${where}.title`, 80), say: need(o.say, `${where}.say`), ...opt("write", t("write", 120)),
    ...(use ? { board: { use, ...opt("reveal", reveal), ...opt("focus", focus) } } : {}),
    ...(ask ? { ask } : {}),
    ...(afterSay || afterWrite || afterBoard ? { after: { ...opt("say", afterSay), ...opt("write", afterWrite), ...(afterBoard ? { board: afterBoard } : {}) } } : {}),
    help: {
      again: need(o.again, `${where}.again`),
      ...opt("split", minis("split")), ...opt("example", minis("example")),
      ...(drawSay && drawBoard ? { draw: { say: drawSay, board: { use: drawBoard, ...opt("reveal", drawReveal), ...opt("focus", drawReveal) } } } : {}),
    },
  };
}

function num(raw: unknown): Num {
  const o = rec(raw, "nums");
  const id = need(o.id, "nums.id", 40), where = `số ${id}`;
  const t = (k: string) => text(o[k], `${where}.${k}`, 120);
  const unit = t("unit"), as = oneOf(o.as, ["decimal", "fraction", "mixed"] as const, where), calc = t("calc");
  if (unit.length > 12) bad(`${where}: đơn vị quá dài`);
  const head = { id, ...opt("unit", unit), ...(as === "decimal" ? {} : { as }) };
  return calc ? { ...head, calc } : { ...head, quote: need(o.quote, `${where}.quote`, 120), value: need(o.value, `${where}.value`, 40) };
}

export type Converted = { lesson: Lesson; final: string[] };
/** `problem` luôn là chữ của bé, không lấy từ mô hình. */
export function toLesson(raw: unknown, problem: string): Converted {
  const o = rec(raw, "bài");
  const given = arr(o.given, 4, "given").map((g) => need(g, "given", 120));
  const boards = arr(o.boards, 4, "boards").map(board);
  const steps = arr(o.steps, 10, "steps").map(step);
  return {
    final: ids(o.final, "final"),
    lesson: {
      v: 1, kind: "ai", source: "ai", subject: oneOf(o.subject, SUBJECTS, "subject"), title: need(o.title, "title", 80), problem,
      ...opt("given", given), ...opt("wants", text(o.wants, "wants", 160)),
      nums: arr(o.nums, 30, "nums").map(num), boards, steps, recap: need(o.recap, "recap"), ...opt("twin", text(o.twin, "twin", 300)),
    },
  };
}
