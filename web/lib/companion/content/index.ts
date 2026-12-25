// docs/33: mục lục nội dung. Trình duyệt nạp từng gói khi cần; máy chủ và bộ kiểm dùng ./all.ts.
import type { ActivityId, Script } from "../types.ts";

export type ScriptActivity = Exclude<ActivityId, "do-vui">;
const PACKS: Record<ScriptActivity, () => Promise<{ scripts: Script[] }>> = {
  "phieu-luu": () => import("./phieu-luu.ts"),
  "noi-voi-lac": () => import("./noi-voi-lac.ts"),
  "tap-noi": () => import("./tap-noi.ts"),
  "vi-sao": () => import("./vi-sao.ts"),
  "day-lac": () => import("./day-lac.ts"),
};
export const loadPack = async (a: ScriptActivity): Promise<Script[]> => (await PACKS[a]()).scripts;
