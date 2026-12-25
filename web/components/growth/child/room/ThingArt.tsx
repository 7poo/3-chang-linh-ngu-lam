// Hình của một món. Mỗi loại một dáng: tranh trong khung, việc là huy hiệu, truyện là bìa sách, đồ chơi để trần.
import type { Thing } from "@/lib/companion/room";
import { DrawingView } from "../DrawingView";
import { propSrc } from "@/lib/companion/arts";
import r from "../room.module.css";

export function ThingArt({ thing, framed }: { thing: Thing; framed?: boolean }) {
  const img = <img src={propSrc(thing.art)} alt="" draggable={false} />;
  const inner = thing.kind === "tranh" ? <span className={r.paper}><DrawingView strokes={thing.strokes ?? []} /></span>
    : thing.kind === "viec" ? <span className={r.medal}>{img}</span>
    : thing.kind === "truyen" ? <span className={r.cover}>{img}</span>
    : thing.kind === "thu" ? <span className={r.cover} data-mail-art="">{img}</span>
    : img;
  return <span className={framed ? r.framed : r.standing} data-kind={thing.kind}>{inner}</span>;
}
