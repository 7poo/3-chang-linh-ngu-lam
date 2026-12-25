// Phần thuần của màn chơi (docs/33): đi lại một đường đã qua. Không sửa máy chơi, chỉ gọi nó.
import { begin, step } from "../../lib/companion/engine.ts";
import type { Ask, Move, RunState, Script, Slots } from "../../lib/companion/types.ts";

export type Base = { slots: Slots; flags: string[] };

/** Nước đi đã đưa từ nút `from` sang `to`, suy từ cờ và ô nhớ của trạng thái cuối. */
function moveTo(s: Script, from: string, to: string, last: RunState): Move | null {
  const n = s.nodes.find((x) => x.id === from);
  if (!n) return null;
  if (n.next === to) return { type: "next" };
  if (n.ask?.to === to) return { type: "say", text: last.slots[n.ask.slot] ?? n.ask.ideas[0] };
  if (n.tool && (n.tool.to === to || n.tool.skip === to)) return { type: "tool", skipped: n.tool.to !== to };
  // Nhiều lựa chọn cùng đích: lấy cái có cờ khớp nhiều nhất.
  const c = (n.choices ?? [])
    .filter((x) => x.to === to && (x.set ?? []).every((f) => last.flags.includes(f)))
    .sort((a, b) => (b.set?.length ?? 0) - (a.set?.length ?? 0))[0];
  return c ? { type: "choose", id: c.id } : null;
}

/** Trạng thái sau `length` nút đầu của đường đã đi; không dựng lại được thì null. */
export function replay(s: Script, base: Partial<Base>, last: RunState, length: number): RunState | null {
  if (length < 1 || length > last.path.length) return null;
  let st = begin(s, base);
  for (let i = 1; i < length; i++) {
    const m = moveTo(s, st.node, last.path[i], last);
    if (!m) return null;
    st = step(s, st, m);
    if (st.node !== last.path[i]) return null;
  }
  return st;
}

/** Ba gợi ý của ô tự nghĩ. Bé từng kể Lạc món mình thích thì gợi ý đầu dựng từ món đó. */
export function ideasOf(ask: Ask, memory: { key: string; value: string }[]): string[] {
  const liked = ask.like && memory.find((m) => m.key === ask.like!.key)?.value;
  if (!liked) return ask.ideas;
  const idea = ask.like!.idea.replace("{}", () => ask.like!.idea.startsWith("{}") ? liked : liked.toLowerCase());
  return [idea.charAt(0).toUpperCase() + idea.slice(1), ...ask.ideas.slice(0, 2)];
}

/** Hai hoạt động riêng tư: không lưu, không gọi AI. */
export const isPrivate = (activity: string): boolean => activity === "noi-voi-lac" || activity === "tap-noi";
