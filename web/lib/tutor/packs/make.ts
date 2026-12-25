// Hàm dựng ngắn để các tệp bài soạn chỉ còn nội dung.
import type { Ask, Board, FlowIcon, Lesson, Mini, Step } from "../contract.ts";
import type { Pack } from "./all.ts";

type Hints = [string, string];
/** Câu chọn. Vị trí đáp án đổi theo câu để bé không bấm theo thói quen. Mỗi lựa chọn sai: [chữ, lời nói riêng]. */
export function choice(prompt: string, right: string, wrong: [string, string][], hints: Hints): Ask {
  const all: { label: string; say?: string; ok?: true }[] = wrong.map(([label, say]) => ({ label, say }));
  all.splice(prompt.length % (all.length + 1), 0, { label: right, ok: true });
  const options = all.map((o, i) => ({ id: `o${i}`, label: o.label, ...(o.say ? { say: o.say } : {}) }));
  return { kind: "choice", prompt, options, answer: `o${all.findIndex((o) => o.ok)}`, hints };
}
export const tap = (prompt: string, use: string, targets: string[], answer: string[], hints: Hints): Ask =>
  ({ kind: "tap", prompt, use, targets, answer, hints });

export const step = (id: string, title: string, say: string, again: string, more: Omit<Partial<Step>, "help"> & { help?: Omit<Step["help"], "again"> } = {}): Step => {
  const { help, ...rest } = more;
  return { id, title, say, ...rest, help: { again, ...help } };
};
export const mini = (...says: string[]): Mini[] => says.map((say) => ({ say }));
export const see = (use: string, reveal?: string[], focus?: string[]) => ({ use, ...(reveal ? { reveal } : {}), ...(focus ? { focus } : {}) });

/** Node: [mã, chữ, hình?, mốc?]. */
export const flow = (id: string, layout: "chain" | "cycle" | "timeline" | "web", alt: string, nodes: [string, string, FlowIcon?, string?][]): Board =>
  ({ id, alt, kind: "flow", layout, nodes: nodes.map(([nid, text, icon, time]) => ({ id: nid, text, ...(icon ? { icon } : {}), ...(time ? { time } : {}) })) });
/** Span: [mã, đoạn nguyên văn, vai]. Hình để bé chạm thì vai chỉ ghi "A", "B"… để khỏi lộ đáp án. */
export const sentence = (id: string, text: string, spans: [string, string, string][]): Board =>
  ({ id, alt: `Câu: ${text}`, kind: "sentence", text, spans: spans.map(([sid, quote, role]) => ({ id: sid, quote, role })) });
export const table = (id: string, alt: string, cols: string[], rows: [string, ...string[]][]): Board =>
  ({ id, alt, kind: "table", cols, rows: rows.map(([rid, ...cells]) => ({ id: rid, cells })) });

export function pack(
  id: string, subject: Lesson["subject"], title: string, ask: string[], words: string[][],
  body: { boards: Board[]; steps: Step[]; recap: string; twin?: string; not?: string[] },
): Pack {
  const { not, ...rest } = body;
  return { id, ask, words, ...(not ? { not } : {}), lesson: { v: 1, kind: id, source: "pack", subject, title, nums: [], ...rest } };
}
