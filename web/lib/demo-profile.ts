// Chế độ demo: dựng các quan sát giả trong tab thành cùng dạng hồ sơ của máy chủ, để màn Tiến bộ dùng chung một đường hiển thị.
// Không gọi mạng. Quan sát đã báo sai (disputed) bị loại. Dữ liệu giả, không phải dữ liệu thật của ai.
import type { ApiProfile, ProfileHistory, ProfileTrack } from "./api.ts";
import type { PublicObservation } from "./bank-public.ts";

const OP = (knowledge: string) => (/cộng/i.test(knowledge) ? "ADD" : /trừ/i.test(knowledge) ? "SUB" : /chia/i.test(knowledge) ? "DIV" : "MUL");

export function demoProfile(observations: PublicObservation[], disputed: string[]): ApiProfile {
  const tracks = new Map<string, ProfileTrack>();
  observations.forEach((o, index) => {
    if (disputed.includes(`${o.task.id}:${o.skill}`)) return;
    const track_id = `${o.skill === 0 ? "PLAN" : "CALC"}.${OP(o.task.knowledge)}.D${o.task.level + 1}`;
    const t = tracks.get(track_id) ?? { track_id, status: "insufficient_evidence" as const, reason_code: "demo", counts: { n: 0, c: 0, r: 0, a: 0 }, distinct_items: 0, distinct_days: 0, due_day: null, open_disputes: 0, history: [], excluded: [] };
    const h: ProfileHistory = {
      observation_id: `demo-${index}`, local_day: o.at ? new Date(o.at).toLocaleDateString("en-CA") : new Date().toLocaleDateString("en-CA"),
      indicator: track_id, first_try: o.independent ? "correct" : "incorrect", after_help: o.independent ? "unobserved" : o.corrected ? "correct" : "incorrect",
      support_level: o.independent ? "none" : "concrete_hint", source: "valid_bank", counted: true, item_key: o.task.id,
    };
    t.history.push(h); t.counts.n += 1; if (o.independent) t.counts.c += 1;
    tracks.set(track_id, t);
  });
  return { child_id: "demo", domain: "math", as_of: Date.now(), rule: { version: "demo", enabled: false, approved: false }, tracks: [...tracks.values()], limitations: [] };
}
