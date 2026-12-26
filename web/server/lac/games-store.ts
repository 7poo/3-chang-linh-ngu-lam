// docs/38: kệ trò của con. Bé ghi và đọc trò của mình; ba mẹ chỉ đọc trò của con trong nhà mình. Dữ liệu gửi lên không tin được.
import { randomUUID } from "node:crypto";
import { all, get, run, tx, type Db } from "../db/index.ts";
import { errors } from "../http.ts";
import { now } from "../clock.ts";
import type { Principal } from "../auth/principal.ts";
import { assertSessionLive, checkAccess } from "../auth/guard.ts";
import { assertChildInFamily } from "../auth/service.ts";
import type { SavedGame, Sprites } from "../../lib/lac/contract.ts";
import { cleanSpec, cleanText, spriteSlots } from "../../lib/xuong/spec.ts";
import { cleanSvg } from "./svg.ts";
import { noteGame } from "./journey.ts";

export const MAX_GAMES = 12;
export const MAX_SPRITES_BYTES = 200_000;

function childOnly(p: Principal): string {
  if (p.role !== "child" || !p.childId) throw errors.forbidden("forbidden_role", "Chỉ phiên của con");
  return p.childId;
}

type Row = { id: string; spec: string; sprites: string; best: number; plays: number; updated_at: number };
function read(db: Db, familyId: string, childId: string): SavedGame[] {
  return all<Row>(db, "SELECT id, spec, sprites, best, plays, updated_at FROM lac_games WHERE family_id = ? AND child_id = ? ORDER BY updated_at DESC, rowid DESC LIMIT ?", familyId, childId, MAX_GAMES)
    .flatMap((r) => {
      const spec = cleanSpec(JSON.parse(r.spec));
      return spec ? [{ id: r.id, spec, sprites: JSON.parse(r.sprites) as Sprites, best: r.best, plays: r.plays, updatedAt: r.updated_at }] : [];
    });
}

/** `childId` chỉ dùng cho ba mẹ: phải là con trong đúng nhà của phiên. Phiên con luôn đọc trò của chính nó. */
export function listGames(db: Db, p: Principal, childId?: string | null): { games: SavedGame[] } {
  if (p.role === "parent") {
    if (!childId) throw errors.badRequest("invalid_field", "Thiếu: child");
    assertChildInFamily(db, p.familyId, childId);
    return { games: read(db, p.familyId, childId) };
  }
  const own = childOnly(p);
  return { games: p.purposes.includes("companion") ? read(db, p.familyId, own) : [] };
}

export function saveGameSpec(db: Db, p: Principal, o: { id?: unknown; spec?: unknown; sprites?: unknown; best?: unknown; played?: unknown }): { id: string; title: string } {
  const childId = childOnly(p);
  const spec = cleanSpec(o.spec);
  if (!spec) throw errors.unprocessable("validation_failed", "spec không hợp lệ");
  // Đề bé ra mang tên bé; tên lấy từ hồ sơ trong nhà, không lấy từ trình duyệt.
  if (spec.custom || spec.title === "Đề của con") {
    const child = get<{ nickname: string }>(db, "SELECT nickname FROM children WHERE id = ? AND family_id = ?", childId, p.familyId);
    spec.title = cleanText(`Đề của ${child?.nickname ?? "con"}`, 40) || "Đề của con";
  }
  const raw = (typeof o.sprites === "object" && o.sprites !== null ? o.sprites : {}) as Record<string, unknown>;
  const sprites: Sprites = {};
  // Chỉ nhận đúng các khóa của trò này, và làm sạch lại từng hình.
  for (const { key } of spriteSlots(spec)) {
    const svg = Object.hasOwn(raw, key) ? cleanSvg(raw[key]) : null;
    if (svg) sprites[key] = svg;
  }
  const specText = JSON.stringify(spec), spriteText = JSON.stringify(sprites);
  if (specText.length > 8000 || spriteText.length > MAX_SPRITES_BYTES) throw errors.unprocessable("too_large", "Trò này to quá, chưa cất được");
  const best = typeof o.best === "number" && Number.isFinite(o.best) ? Math.min(1_000_000, Math.max(0, Math.floor(o.best))) : 0;
  const saved = tx(db, () => {
    assertSessionLive(db, p);
    checkAccess(db, p, { purpose: "companion" }, "before_write");
    const t = now();
    const id = typeof o.id === "string" && o.id.length <= 80 ? o.id : "";
    const old = id ? get<{ id: string }>(db, "SELECT id FROM lac_games WHERE id = ? AND family_id = ? AND child_id = ?", id, p.familyId, childId) : undefined;
    if (old) {
      run(db, "UPDATE lac_games SET spec = ?, sprites = ?, best = ?, plays = plays + ?, updated_at = ? WHERE id = ? AND family_id = ? AND child_id = ?",
        specText, spriteText, best, o.played === true ? 1 : 0, t, old.id, p.familyId, childId);
      return { id: old.id, fresh: false };
    }
    // Mã do máy chủ sinh: mã lạ hay của bé khác gửi lên chỉ thành một trò mới của chính bé này.
    const fresh = "tro_" + randomUUID();
    run(db, "INSERT INTO lac_games (id, family_id, child_id, spec, sprites, best, plays, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", fresh, p.familyId, childId, specText, spriteText, best, o.played === true ? 1 : 0, t);
    run(db, "DELETE FROM lac_games WHERE family_id = ? AND child_id = ? AND id NOT IN (SELECT id FROM lac_games WHERE family_id = ? AND child_id = ? ORDER BY updated_at DESC, rowid DESC LIMIT ?)",
      p.familyId, childId, p.familyId, childId, MAX_GAMES);
    return { id: fresh, fresh: true };
  });
  noteGame(db, p, { ...saved, spec }); // docs/39: trò mới hoặc đề con tự ra thì vào Hành trình
  return { id: saved.id, title: spec.title };
}

export function dropGame(db: Db, p: Principal, id: unknown): { ok: true } {
  const childId = childOnly(p);
  if (typeof id !== "string" || !id || id.length > 80) throw errors.unprocessable("validation_failed", "id không hợp lệ");
  return tx(db, () => {
    assertSessionLive(db, p);
    checkAccess(db, p, { purpose: "companion" }, "before_write");
    run(db, "DELETE FROM lac_games WHERE id = ? AND family_id = ? AND child_id = ?", id, p.familyId, childId);
    return { ok: true };
  });
}
