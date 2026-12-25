// docs/33: hợp đồng giữa máy chủ (server/companion) và giao diện (lib/companion/client.ts). Đổi ở đây thì đổi cả docs/openapi/lac.yaml.
import type { RunState, Script } from "./types.ts";
import type { FollowUp, MemoryKey } from "./memory.ts";

export const GAMES = ["doan-vat", "cau-do", "noi-tu", "that-hay-bia"] as const;
export type GameId = (typeof GAMES)[number];
export const isGame = (v: unknown): v is GameId => typeof v === "string" && (GAMES as readonly string[]).includes(v);
/** Trí nhớ của một trò: nấc khó và mã câu đã gặp (mới nhất ở cuối, tối đa 200). */
export type GameState = { level: 1 | 2 | 3; seen: string[]; rounds: number };

export type SavedRun = { script: string; state: RunState; done: boolean; updatedAt: number };
export type CompanionView = {
  /** Ba mẹ đã bật quyền `companion`. false: mọi danh sách rỗng, mọi lệnh ghi trả 403. */
  remember: boolean;
  /** AI thật sự dùng được cho bé này (cờ máy chủ + khóa + quyền `companion_ai`). */
  ai: boolean;
  runs: SavedRun[];
  games: Partial<Record<GameId, GameState>>;
  memory: { key: MemoryKey; value: string }[];
  /** Lời hẹn đã tới hạn (từ ngày hôm sau theo giờ gia đình). */
  followUp: FollowUp | null;
};
export const EMPTY_COMPANION: CompanionView = { remember: false, ai: false, runs: [], games: {}, memory: [], followUp: null };

/*
  GET    /api/companion                      → CompanionView (phiên con; không cần quyền companion)
  PUT    /api/companion/runs                 { script, state }        → { done }        cần `companion`. 422 not_storable với noi-voi-lac và tap-noi
  DELETE /api/companion/runs?script=ID       → { ok }                 xóa một truyện
  PUT    /api/companion/games                { game, state }          → { ok }
  PUT    /api/companion/memory               { key, value | null }    → { ok }          null = quên
  DELETE /api/companion/memory               → { ok }                 "Quên hết": xóa runs, games, memory, lời hẹn
  PUT    /api/companion/follow-up            { code | null }          → { ok }          null = đã trả lời hoặc không hỏi nữa
  POST   /api/companion/agent                AgentRequest             → AgentReply      cần `companion_ai` và AI bật; ngược lại 200 { source:"none" }
*/
export type AgentRequest =
  | { agent: "react"; script: string; state: RunState }
  | { agent: "story"; hero: string; place: string; trouble: string }
  | { agent: "why"; question: string };
export type AgentReply = { source: "ai"; text?: string; script?: Script } | { source: "none" } | { source: "danger" };

/** Kết quả của useCompanion(mode, enabled) trong lib/companion/client.ts. Ghi hỏng thì báo qua saveError, không chặn bé chơi. */
export type Companion = {
  view: CompanionView | null;
  failed: boolean;
  saveError: boolean;
  reload(): Promise<void>;
  saveRun(state: RunState): void;
  dropRun(script: string): void;
  saveGame(game: GameId, state: GameState): void;
  remember(key: MemoryKey, value: string | null): void;
  forgetAll(): Promise<void>;
  promise(code: FollowUp | null): void;
  agent(req: AgentRequest): Promise<AgentReply>;
};
