"use client";
// Món đặt được: đồ chơi có sẵn, tranh của bé, dấu việc đã làm, truyện đã xong. Thư chỉ tra ra khi đã được đặt.
import { useEffect, useMemo, useState } from "react";
import { useCompanion } from "@/lib/companion/client";
import { loadPack } from "@/lib/companion/content";
import { TOYS, type Ref, type RoomBundle, type Thing, type Toy } from "@/lib/companion/room";
import { drawingThing, letterThing, STORY_PACKS, storyThing, taskThing, toyThing } from "@/lib/companion/room-things";
import type { Script } from "@/lib/companion/types";
import { useStore } from "@/lib/store";

const SAYS: Record<Toy, string[]> = {
  "khung-long": ["Gào! Khủng long chào con.", "Khủng long đang canh phòng đấy."],
  "meo-mun": ["Meo! Mèo mun đang buồn ngủ.", "Mèo mun thích chỗ này lắm."],
  "rai-ca": ["Rái cá rủ con đi bơi.", "Rái cá đang vẫy tay kìa."],
  "bach-tuoc": ["Bạch tuộc có tám cái tay.", "Tám cái tay ôm một lượt."],
  "den-long": ["Đèn lồng sáng ấm quá.", "Đèn này đi hội được đấy."],
  "cai-dieu": ["Diều chờ gió lên đấy.", "Vù vù, diều muốn bay."],
  "bong-bong": ["Bóp! Bong bóng vỡ rồi. Đùa đấy.", "Bong bóng lơ lửng nhẹ tênh."],
  "banh-may": ["Bánh mây mềm như gối.", "Mình chỉ ngửi thôi nhé."],
  ruong: ["Trong rương có gì nhỉ?", "Cọt kẹt, rương hé nắp."],
  "ban-do": ["Dấu X ở đâu ta?", "Mình đi tìm kho báu nhé."],
  ball: ["Bóng nảy tưng tưng.", "Sút nhẹ thôi, kẻo vỡ cửa."],
  blocks: ["Xếp cao nữa được không?", "Cộp cộp, tháp sắp cao."],
  music: ["Là lá la, con hát đi.", "Tình tang, vui tai quá."],
  globe: ["Quay một vòng quanh Trái Đất.", "Việt Nam ở đâu, con chỉ xem."],
};
/** Câu Lạc nói khi bé chạm một món. */
export function thingLine(t: Thing, turn: number): string {
  if (t.kind === "do") { const says = SAYS[t.art as Toy] ?? [`${t.title} chào con.`]; return says[turn % says.length]; }
  const day = t.day ? `, ngày ${+t.day.slice(8, 10)}/${+t.day.slice(5, 7)}` : "";
  return `${t.title}${day}.`;
}

export function useCatalog(data: RoomBundle | null) {
  const { ready, mode, tasks, childJournal, consent } = useStore();
  const companion = useCompanion(mode, ready);
  const [scripts, setScripts] = useState<Script[]>([]);
  useEffect(() => {
    let alive = true;
    Promise.all(STORY_PACKS.map(loadPack)).then((p) => { if (alive) setScripts(p.flat()); }, () => {});
    return () => { alive = false; };
  }, []);
  const runs = companion.view?.runs;
  return useMemo(() => {
    // Cùng luật tra món với máy chủ (room-things), để không bày ra món mà máy chủ sẽ từ chối.
    const some = (list: (Thing | null)[]) => list.filter((t): t is Thing => t !== null);
    const day = (at: number | string) => new Date(at).toLocaleDateString("en-CA");
    const toys = some(TOYS.map(toyThing));
    const drawings = (data?.drawings ?? []).map(drawingThing);
    const done = some(tasks.filter((t) => t.status === "child_reported_done" || t.status === "parent_confirmed")
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
      .map((t) => { const at = [...t.events].reverse().find((e) => e.type === "child_report_done")?.at; return taskThing(t, at ? day(at) : t.dueDate, consent.learningProfile); })).slice(0, 6);
    const stories = some([...(runs ?? [])].filter((r) => r.done).sort((a, b) => b.updatedAt - a.updatedAt)
      .map((r) => { const s = scripts.find((x) => x.id === r.script); return s ? storyThing(s, day(r.updatedAt)) : null; })).slice(0, 6);
    const letters = consent.growthJournal ? childJournal.entries.filter((e) => e.author === "parent").map((e) => letterThing(e.id, e.happenedOn)) : [];
    const marks = [...done, ...stories];
    const all: Partial<Record<Ref, Thing>> = {};
    for (const t of [...toys, ...drawings, ...marks, ...letters]) all[t.ref] = t;
    // Máy chủ tra được cả món cũ đã đặt từ lâu; tranh thì luôn lấy bản mới trong danh sách.
    return { find: (ref: Ref | undefined): Thing | null => (ref ? data?.things[ref] ?? all[ref] ?? null : null), tray: [...drawings, ...marks, ...toys], drawings };
  }, [data, tasks, runs, scripts, childJournal.entries, consent.learningProfile, consent.growthJournal]);
}
export type Catalog = ReturnType<typeof useCatalog>;
