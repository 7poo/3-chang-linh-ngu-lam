"use client";
// "Lớn lên" của con (docs/39): một khu vườn. Chạm cây thấy đúng những lần con làm, và một nút làm tiếp.
// Sổ hành trình đang tắt thì vườn dựng từ những gì đang có: trò trên kệ, ván trong buổi này, việc mẹ đã xác nhận hôm nay.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/lac/Dialog";
import { artFor } from "@/components/scene";
import { Workshop } from "@/components/xuong";
import type { SavedGame } from "@/lib/lac/contract";
import { SAMPLES } from "@/lib/xuong/samples";
import { journeyViewOf, SELF_CARE, type Act } from "@/lib/lac/journey";
import { today as storeToday, useStore } from "@/lib/store";
import type { Task } from "@/lib/tasks";
import { useGames, useJourney } from "./data";
import { Garden, type Bed } from "./Garden";
import { Pairs } from "./Pairs";
import { leaveForLac, sessionActs } from "./session";
import type { JourneyView, Plant } from "./types";
import { addDays, todayKey } from "./words";
import c from "./child.module.css";
import s from "./shelf.module.css";

type Go = { idea: string } | { send: string } | { go: string };
const SEEDS: Record<Bed, Go> = {
  toan: { send: "Cho mình một bài Toán làm thử" },
  suy_luan: { idea: "Ai ăn trộm bánh mì? Mình cùng tra án theo manh mối" },
  ke_hoach: { idea: "Lập đường đi cho robot né bẫy tới kho báu" },
  quy_luat: { idea: "Đoán quy luật dãy số để mở cửa hang rồng" },
  sang_tao: { go: "/tro-cua-con" },
  tu_lap: { go: "/hom-nay" },
};

function localView(games: SavedGame[], tasks: Task[], today: string): JourneyView {
  const acts: Act[] = [
    ...sessionActs(),
    ...games.map((g): Act => ({ id: g.id, kind: "tro", at: g.updatedAt, day: today, skill: "lam.tro", label: g.spec.title, ok: true, alone: true, ref: g.id, by: "app" })),
    ...tasks.flatMap((t): Act[] => {
      const cat = artFor(t);
      return t.status === "parent_confirmed" && t.dueDate === storeToday() && SELF_CARE.includes(cat)
        ? [{ id: t.id, kind: "viec", at: Date.now(), day: today, skill: `tu_lap.${cat}`, label: t.title, ok: true, alone: true, by: "con" }] : [];
    }),
  ];
  // Không có lịch sử nên không dựng cột mốc hay "Hồi đó".
  return { ...journeyViewOf(acts, today, today), milestones: [], pairs: [] };
}

export function Grow() {
  const { auth, mode, consent, child, tasks } = useStore();
  const router = useRouter();
  const who = mode === "demo" ? "demo" : auth.status === "child" ? auth.childId : null;
  const on = mode === "demo" || !!consent.growthJournal;
  const today = todayKey();
  const real = useJourney(on ? who : null, addDays(today, -365), today);
  const games = useGames(mode === "demo" ? null : who);
  const [idea, setIdea] = useState<string | null>(null);
  const [local, setLocal] = useState<JourneyView | null>(null);
  useEffect(() => { if (!on) setLocal(localView(games.data ?? [], tasks, today)); }, [on, games.data, tasks, today, idea]);
  const data = on ? real.data : local;
  const [playing, setPlaying] = useState<{ saved: SavedGame; level?: number } | null>(null);

  function act(what: Go) {
    if ("idea" in what) return setIdea(what.idea);
    if ("go" in what) return router.push(what.go);
    leaveForLac({ send: what.send });
    router.push("/");
  }
  function next(p: Plant) {
    if (p.group === "tu_lap") return act({ go: "/hom-nay" });
    if (p.group === "sang_tao") return act({ go: "/tro-cua-con" });
    const o = p.next?.open;
    if (o?.kind === "idea") return setIdea(o.ref);
    if (o?.kind === "lesson") { leaveForLac({ problem: o.ref }); return router.push("/"); }
    if (o?.kind === "game") {
      const saved = games.data?.find((x) => x.id === o.ref) ?? SAMPLES.find((x) => x.id === o.ref);
      if (saved) return setPlaying({ saved, level: o.level });
    }
    if (p.group === "toan") return act({ send: `Cho mình một bài ${p.name.toLocaleLowerCase("vi")} nữa` });
    act(SEEDS[p.group as Bed]);
  }
  const close = () => { setIdea(null); setPlaying(null); real.reload(); games.reload(); };

  return (
    <div className={c.grow} data-testid="grow">
      <h1 className={c.title}>Vườn của <span data-user-text="">{child.nickname}</span></h1>
      {!on && <p className={s.none} data-testid="garden-temp">Vườn buổi này thôi, đóng lại là mất.</p>}
      {on && real.failed && <p className={c.error} role="alert">Chưa mở được vườn. <button type="button" className={c.textBtn} onClick={real.reload}>Thử lại</button></p>}
      {on && !data && !real.failed && <p className={s.none} role="status">Đang mở vườn…</p>}
      {on && data && data.plants.length === 0 && <p className={s.none}>Đất xới sẵn rồi. Gieo hạt đầu tiên nha!</p>}
      {data && <Garden view={data} games={games.data} voice="con" onNext={next} onSeed={(b) => act(SEEDS[b])} />}
      {data && data.pairs.length > 0 && <Pairs pairs={data.pairs} games={games.data} />}
      {idea !== null && (
        <Dialog label="Xưởng trò chơi" className={c.full} onClose={close}>
          <Workshop idea={idea} onClose={close} />
        </Dialog>
      )}
      {playing && (
        <Dialog label={`Chơi trò ${playing.saved.spec.title}`} className={c.full} onClose={close}>
          <Workshop idea="" saved={playing.saved} startLevel={playing.level} onClose={close} />
        </Dialog>
      )}
    </div>
  );
}
