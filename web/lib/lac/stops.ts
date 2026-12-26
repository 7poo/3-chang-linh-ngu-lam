// Gộp các việc trong một ngày thành trạm của "Đường hôm nay" (tách khỏi giao diện để kiểm được).
import type { Act } from "./journey.ts";

export type Stop = { act: Act; n: number; built?: boolean };

export function stops(acts: Act[]): Stop[] {
  const out: Stop[] = [];
  for (const act of acts) {
    // Dựng trò rồi chơi chính trò đó trong ngày là một trạm, không phải hai trạm giống hệt.
    const own = act.kind === "van" || act.kind === "tro" ? out.find((x) => (x.built || x.act.kind === "tro") && x.act.label === act.label && x.act.day === act.day) : undefined;
    if (own) {
      if (act.kind !== "van") continue;
      const before = own.act;
      own.n = before.kind === "van" ? own.n + 1 : 1;
      own.built = true;
      // Trạm ghi mức cao nhất đã qua.
      if (before.kind !== "van" || (act.ok && (!before.ok || (act.level ?? 1) >= (before.level ?? 1)))) own.act = act;
      continue;
    }
    const last = out.at(-1);
    if (last && last.act.kind === act.kind && last.act.label === act.label && last.act.day === act.day && act.kind !== "tam_trang") { last.act = act; last.n++; }
    else out.push({ act, n: 1 });
  }
  return out;
}
