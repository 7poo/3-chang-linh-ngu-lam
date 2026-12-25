// Registry xóa lan truyền. Gọi tuần tự từng bước; mỗi module xuất purgeChild(db,{childId,familyId}):{deleted:number}.
import type { Db } from "../db/index.ts";
import { purgeChild as purgeMedia } from "../media/purge.ts";
import { purgeChild as purgeContext } from "../context/purge.ts";
import { purgeChild as purgeJournal } from "../journal/purge.ts";
import { purgeChild as purgeCompanion } from "../companion/purge.ts";

export type PurgeArgs = { childId: string; familyId: string };
export type PurgeResult = { deleted: number } | { unconfirmed: true };
export type PurgeFn = (db: Db, a: PurgeArgs) => PurgeResult | Promise<PurgeResult>;
export type Registry = Record<string, PurgeFn>;

export class ModuleMissing extends Error {}

/** Nạp động module của agent khác. Chưa có tệp thì ném ModuleMissing (bước được ghi là lỗi, KHÔNG coi là đã xóa). */
function lazy(spec: string, load: () => Promise<{ purgeChild?: unknown }>): PurgeFn {
  return async (db, a) => {
    let mod: { purgeChild?: unknown };
    try { mod = await load(); } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if (code === "ERR_MODULE_NOT_FOUND" || code === "MODULE_NOT_FOUND" || /Cannot find module|Module not found/i.test(String((e as Error).message))) throw new ModuleMissing(spec);
      throw e;
    }
    if (typeof mod.purgeChild !== "function") throw new ModuleMissing(spec);
    return (mod.purgeChild as (d: Db, x: PurgeArgs) => { deleted: number })(db, a);
  };
}

/** Nhà cung cấp AI: MVP dùng mock và không gửi định danh, nên không có gì để xác nhận xóa. Ghi "không xác nhận được", không giả vờ đã xóa. */
const provider: PurgeFn = () => ({ unconfirmed: true });

export function defaultRegistry(): Registry {
  return {
    media: purgeMedia,
    context: purgeContext,
    // docs/33: trí nhớ khi chơi đi cùng bước journal (cùng là điều con kể ra), để không thêm bước mới vào yêu cầu xóa.
    journal: (db, a) => ({ deleted: purgeJournal(db, a).deleted + purgeCompanion(db, a).deleted }),
    tasks: lazy("../tasks/purge.ts", () => import("../tasks/purge.ts")),
    learning: lazy("../learning/purge.ts", () => import("../learning/purge.ts")),
    provider,
  };
}

export const SCOPE_STEPS = {
  child_all: ["media", "context", "journal", "tasks", "learning", "provider"],
  media: ["media", "provider"],
  learning_profile: ["learning", "provider"],
} as const;
export type DeletionScope = keyof typeof SCOPE_STEPS;
