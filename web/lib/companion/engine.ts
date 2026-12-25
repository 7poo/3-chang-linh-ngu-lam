// docs/33: máy chơi kịch bản. Tất định và thuần: cùng kịch bản, cùng nước đi thì cùng kết quả. AI không quyết định đường đi.
import type { Move, RunState, Script, ScriptNode, Slots, View } from "./types.ts";

export const SLOT_MAX = 60;
/** Câu bé tự nghĩ: một dòng, bỏ ký tự điều khiển và dấu dùng để chèn ô, cắt đúng độ dài. */
export const cleanSlot = (s: string, max = SLOT_MAX): string =>
  Array.from(s.normalize("NFC").replace(/[\p{Cc}\p{Cf}{}<>]/gu, " ").replace(/\s+/g, " ").trim()).slice(0, max).join("");

const nodeOf = (s: Script, id: string): ScriptNode | undefined => s.nodes.find((n) => n.id === id);
const add = (flags: string[], more: string[] | undefined): string[] => (more?.length ? [...new Set([...flags, ...more])] : flags);

function enter(s: Script, st: RunState, id: string): RunState {
  const n = nodeOf(s, id);
  if (!n) throw new Error(`Kịch bản ${s.id} thiếu nút ${id}`);
  return { ...st, node: id, path: [...st.path, id], flags: add(st.flags, n.set), done: !!n.end };
}

export function begin(s: Script, base: { slots?: Slots; flags?: string[] } = {}): RunState {
  return enter(s, { script: s.id, node: s.start, slots: { ...base.slots }, flags: [...(base.flags ?? [])], path: [], acts: 0, done: false }, s.start);
}

/** Đi một bước. Nước đi không hợp với nút hiện tại thì giữ nguyên trạng thái (trả đúng đối tượng cũ). */
export function step(s: Script, st: RunState, m: Move): RunState {
  const n = nodeOf(s, st.node);
  if (!n || st.done) return st;
  if (m.type === "choose") {
    const c = n.choices?.find((x) => x.id === m.id && (!x.if || st.flags.includes(x.if)));
    return c ? enter(s, { ...st, acts: st.acts + 1, flags: add(st.flags, c.set) }, c.to) : st;
  }
  if (m.type === "say") {
    if (!n.ask) return st;
    const text = cleanSlot(m.text, n.ask.max);
    return text ? enter(s, { ...st, acts: st.acts + 1, slots: { ...st.slots, [n.ask.slot]: text } }, n.ask.to) : st;
  }
  if (m.type === "tool") return n.tool ? enter(s, { ...st, acts: st.acts + (m.skipped ? 0 : 1) }, (m.skipped && n.tool.skip) || n.tool.to) : st;
  return n.next ? enter(s, st, n.next) : st;
}

/** Chèn ô nhớ: {ten}. Ô chưa có thì dùng chữ dự phòng sau dấu |, vd {ban|bạn nhỏ}. */
export const fill = (text: string, slots: Slots): string =>
  text.replace(/\{([\p{L}\p{N}_]+)(?:\|([^{}]*))?\}/gu, (_, k: string, d: string | undefined) => slots[k] ?? d ?? "").replace(/ +/g, " ").trim();

export function view(s: Script, st: RunState): View {
  const n = nodeOf(s, st.node);
  if (!n) throw new Error(`Kịch bản ${s.id} thiếu nút ${st.node}`);
  const said = n.alt?.find((a) => st.flags.includes(a.if))?.say ?? n.say;
  let scene: string | null = null;
  for (let i = st.path.length - 1; i >= 0 && !scene; i--) scene = nodeOf(s, st.path[i])?.scene ?? null;
  return {
    node: n, who: n.who ? fill(n.who, st.slots) : null, say: fill(said, st.slots), scene,
    choices: (n.choices ?? []).filter((c) => !c.if || st.flags.includes(c.if)),
    end: n.end ? { ...n.end, title: fill(n.end.title, st.slots), offscreen: n.end.offscreen && fill(n.end.offscreen, st.slots), tease: n.end.tease && fill(n.end.tease, st.slots) } : null,
  };
}

/** Phần mang sang tập sau: chỉ các cờ và ô có tên trong `carry`. */
export function carryOf(s: Script, st: RunState): { slots: Slots; flags: string[] } {
  const keep = new Set(s.series?.carry ?? []);
  return { slots: Object.fromEntries(Object.entries(st.slots).filter(([k]) => keep.has(k))), flags: st.flags.filter((f) => keep.has(f)) };
}

/** Khôi phục trạng thái đã lưu: dữ liệu ngoài không tin được, sai gì thì trả null để bắt đầu lại. */
export function restore(s: Script, raw: unknown): RunState | null {
  if (typeof raw !== "object" || raw === null) return null;
  const o = raw as Record<string, unknown>;
  const strs = (v: unknown, max: number): v is string[] => Array.isArray(v) && v.length <= max && v.every((x) => typeof x === "string" && x.length <= 80);
  if (o.script !== s.id || typeof o.node !== "string" || !nodeOf(s, o.node)) return null;
  if (!strs(o.flags, 60) || !strs(o.path, 200) || !o.path.length || o.path.at(-1) !== o.node || !o.path.every((id) => nodeOf(s, id))) return null;
  if (typeof o.slots !== "object" || o.slots === null || Array.isArray(o.slots)) return null;
  const slots: Slots = {};
  for (const [k, v] of Object.entries(o.slots as Record<string, unknown>).slice(0, 30)) { if (typeof v !== "string" || !/^[\p{L}\p{N}_]{1,30}$/u.test(k)) return null; slots[k] = cleanSlot(v, 120); }
  const acts = typeof o.acts === "number" && Number.isInteger(o.acts) && o.acts >= 0 && o.acts <= 200 ? o.acts : 0;
  return { script: s.id, node: o.node, slots, flags: [...o.flags], path: [...o.path], acts, done: !!nodeOf(s, o.node)!.end };
}
