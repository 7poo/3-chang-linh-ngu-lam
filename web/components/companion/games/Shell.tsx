"use client";
// Khung chung của bốn trò (docs/33): tải trí nhớ, đầu trang, Tìm người lớn mở tại chỗ, màn an toàn, màn hết ván.
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FocusMode } from "@/components/child/FocusMode";
import { KidHeader } from "@/components/child/KidHeader";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { propSrc } from "@/lib/companion/arts";
import { useCompanion } from "@/lib/companion/client";
import type { GameId, GameState } from "@/lib/companion/contract";
import { addSeen, pick, rng, type Level, type Rand } from "@/lib/companion/games/common";
import { LINES, type LineKind } from "@/lib/companion/games/lines";
import { markPlayed } from "@/lib/companion/session";
import type { Pose } from "@/lib/companion/types";
import { useStore } from "@/lib/store";
import { AdultSheet, SafetyStop } from "../SafetyStop";
import { SayInput } from "../SayInput";
import c from "./games.module.css";

export type Api = {
  /** Trí nhớ lúc mở trò; đọc bản mới nhất qua `memory()`. */
  memory(): GameState;
  save(change: { level?: Level; seen?: string[]; round?: boolean }): void;
  rand: Rand;
  line(kind: LineKind): string;
  danger(): void;
  head(say: string, onExit?: () => void): ReactNode;
  leave(): void;
};

export function GameShell({ game, title, children }: { game: GameId; title: string; children: (api: Api) => ReactNode }) {
  const { mode, ready } = useStore();
  const companion = useCompanion(mode, ready);
  const [danger, setDanger] = useState(false);
  const [adult, setAdult] = useState(false);
  const [rand] = useState(() => rng(Date.now()));
  const mem = useRef<GameState | null>(null);
  const loaded = !!companion.view || companion.failed;
  if (loaded && !mem.current) mem.current = companion.view?.games[game] ?? { level: 1, seen: [], rounds: 0 };
  const exit = useRef<HTMLAnchorElement>(null);

  const api: Api = {
    memory: () => mem.current!,
    save({ level, seen, round }) {
      const m = mem.current!;
      mem.current = { level: level ?? m.level, seen: seen ? addSeen(m.seen, seen) : m.seen, rounds: m.rounds + (round ? 1 : 0) };
      companion.saveGame(game, mem.current);
    },
    rand,
    line: (kind) => pick(LINES[kind], rand),
    danger: () => setDanger(true),
    leave: () => exit.current?.click(),
    head: (say, onExit) => (
      <KidHeader title={title} onExit={onExit ?? (() => exit.current?.click())} say={say} adult={false}>
        <button type="button" className={`icon-btn ${c.hand}`} aria-label="Tìm người lớn" title="Tìm người lớn" onClick={() => setAdult(true)}><Icon name="hand" size={26} /></button>
      </KidHeader>
    ),
  };

  return (
    <>
      <FocusMode />
      <Link ref={exit} href="/choi/do-vui" hidden aria-hidden="true" tabIndex={-1}>Đố vui</Link>
      {adult && <AdultSheet onClose={() => setAdult(false)} />}
      {danger && <SafetyStop onBack={() => setDanger(false)} />}
      <div className={c.game} hidden={danger} data-game={game}>
        {loaded ? children(api) : <Loading>Đang bày trò…</Loading>}
      </div>
    </>
  );
}

/** Ô gõ chung, nới lên 56px cho trò chơi. */
export const Say = (props: React.ComponentProps<typeof SayInput>) => <div className={c.say}><SayInput {...props} /></div>;

/** Lạc và lời thoại. Đổi câu thì Lạc nhún một cái. */
export function Talk({ pose, children, id }: { pose: Pose; children: ReactNode; id?: string | number }) {
  return (
    <div className={c.talk}>
      <span key={`${pose}-${id}`} className={c.hop}><Lac pose={pose} size={96} /></span>
      <div key={id} className={c.bubble} role="status">{children}</div>
    </div>
  );
}

/** Hình của một món; thiếu hình thì hiện tên bằng chữ to. */
export function Picture({ art, name, big }: { art: string; name: string; big?: boolean }) {
  const [bad, setBad] = useState(false);
  if (!art || bad) return <span className={big ? c.wordBig : c.word}>{name}</span>;
  return (
    <span className={big ? c.picBig : c.pic}>
      <img src={propSrc(art)} alt="" aria-hidden="true" onError={() => setBad(true)} ref={(el) => { if (el?.complete && !el.naturalWidth) setBad(true); }} />
      <span>{name}</span>
    </span>
  );
}

export function RoundEnd({ api, say, again, children }: { api: Api; say: string; again(): void; children?: ReactNode }) {
  const head = useRef<HTMLParagraphElement>(null);
  const [bye] = useState(() => api.line("roundEnd"));
  useEffect(() => { markPlayed(); head.current?.focus(); }, []);
  return (
    <div className={c.stack} data-end="">
      {api.head(`${say} ${bye}`)}
      <div className={c.cheer}>
        <Lac pose="success" size={130} />
        <p ref={head} tabIndex={-1} className={c.cheerLine}>{say}</p>
        <p className={c.soft}>{bye}</p>
      </div>
      {children}
      <button type="button" className={c.primary} onClick={again}><Icon name="refresh" size={24} />Chơi ván nữa</button>
      <div className={c.pair}>
        <Link className={c.second} href="/choi/do-vui">Trò khác</Link>
        <Link className={c.second} href="/">Nghỉ ở đây</Link>
      </div>
    </div>
  );
}

/** Chấm tiến trình trong ván: đã qua và đang ở. */
export function Dots({ at, of, label }: { at: number; of: number; label: string }) {
  return (
    <div className={c.dots} role="img" aria-label={`${label} ${at + 1} trên ${of}`}>
      {Array.from({ length: of }, (_, i) => <i key={i} data-on={i <= at || undefined} />)}
    </div>
  );
}
