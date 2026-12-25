// Dựng lại các trang của một truyện đã chơi xong, từ đường đã đi. Thuần; dùng cho Kệ truyện.
import { view } from "./engine.ts";
import type { RunState, Script } from "./types.ts";

export type Page = { who: string | null; say: string; scene: string | null; art: string | null; /** Chữ của bé có trong câu, để tô nhẹ. */ mine: string[] };

export function pagesOf(s: Script, st: RunState): Page[] {
  const nodes = new Map(s.nodes.map((n) => [n.id, n]));
  // Cờ bật trên đường đi; phần còn lại là cờ mang từ tập trước, có sẵn ngay từ trang đầu.
  const byStep = st.path.map((id, i) => {
    const n = nodes.get(id);
    return [...(n?.set ?? []), ...(n?.choices?.find((c) => c.to === st.path[i + 1])?.set ?? [])];
  });
  const made = new Set(byStep.flat());
  const flags = st.flags.filter((f) => !made.has(f));
  return st.path.map((id, i) => {
    const n = nodes.get(id)!;
    const v = view(s, { ...st, node: id, path: st.path.slice(0, i + 1), flags: [...flags, ...(n.set ?? [])] });
    flags.push(...byStep[i]);
    // Chỉ tô khi câu soạn thật sự chèn ô của bé: chữ trùng ngẫu nhiên (vd tên "Sóng" và tiếng sóng) không tính.
    const raw = [n.say, ...(n.alt?.map((a) => a.say) ?? [])].join(" ");
    return { who: v.who, say: v.say, scene: v.scene, art: n.art ?? null, mine: Object.entries(st.slots).filter(([k, w]) => w && raw.includes(`{${k}`) && v.say.includes(w)).map(([, w]) => w) };
  }).filter((p) => p.say);
}
