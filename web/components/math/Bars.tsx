// Số lớn: không diễn từng hạt, chỉ thanh dài có nhãn và một thao tác. Chỉ in số có trong đề.
import type { LessonPicture } from "@/lib/api";
import c from "./act.module.css";

/** Độ rộng phần nhỏ theo tỉ lệ, giữ đủ chỗ cho nhãn. */
const pct = (x: number, whole: number) => Math.min(72, Math.max(28, (x / Math.max(1, whole)) * 100));

export function Bars({ p, done }: { p: LessonPicture; done: boolean }) {
  const cells = (n: number, text: string) => (
    <div className={c.cells}>
      {Array.from({ length: Math.min(n, 6) }, (_, i) => <span key={i} className={`${c.seg} ${c.segBlue}`}>{n > 6 && i === 4 ? "…" : text}</span>)}
    </div>
  );
  const head = (text: string) => <span className={c.barTag}>{text}</span>;
  let body;
  if (p.kind === "join") {
    const w = pct(p.parts[0], p.parts[0] + p.parts[1]);
    body = <>{head(done ? "Tất cả: ?" : "Hai phần")}<div className={`${c.bar} ${done ? c.joined : ""}`}><span className={`${c.seg} ${c.segBlue}`} style={{ flexBasis: `${w}%` }}>{p.parts[0]}</span><span className={`${c.seg} ${c.segOrange}`} style={{ flexBasis: `${100 - w}%` }}>{p.parts[1]}</span></div></>;
  } else if (p.kind === "rest") {
    const w = pct(p.part, p.whole);
    body = <>{head(`Có ${p.whole}`)}<div className={c.bar}><span className={`${c.seg} ${c.segBlue}`} style={{ flexBasis: `${100 - w}%` }}>{done ? "?" : ""}</span><span className={`${c.seg} ${c.segOrange} ${done ? c.dropped : ""}`} style={{ flexBasis: `${w}%` }}>{p.part}</span></div></>;
  } else if (p.kind === "more" || p.kind === "less") {
    const whole = p.kind === "more" ? p.base + p.diff : p.base, w = pct(p.diff, whole);
    const same = <span className={`${c.seg} ${c.segBlue}`} style={{ flexBasis: `${100 - w}%` }} />;
    const extra = (cls: string) => <span className={`${c.seg} ${cls} ${done ? c.raised : ""}`} style={{ flexBasis: `${w}%` }}>{p.diff}</span>;
    body = p.kind === "more"
      ? <>{head(`${p.base}`)}<div className={c.bar} style={{ width: `${100 - w}%` }}><span className={`${c.seg} ${c.segBlue}`} style={{ flexBasis: "100%" }}>{p.base}</span></div><div className={c.bar}>{same}{extra(c.segOrange)}</div>{head("?")}</>
      : <>{head(`${p.base}`)}<div className={c.bar}>{same}{extra(c.segBlue)}</div><div className={c.bar} style={{ width: `${100 - w}%` }}><span className={`${c.seg} ${c.segOrange}`} style={{ flexBasis: "100%" }}>?</span></div></>;
  } else if (p.kind === "groups") body = <>{head("Tất cả: ?")}{done ? cells(p.groups, String(p.each)) : <><div className={c.cells}><span className={`${c.seg} ${c.segBlue}`}>{p.each}</span></div>{head(`${p.groups} nhóm`)}</>}</>;
  else {
    const whole = head(`Có ${p.whole}`);
    body = !done ? <>{whole}<div className={c.bar}><span className={`${c.seg} ${c.segBlue}`} style={{ flexBasis: "100%" }}>{p.whole}</span></div>{head(p.kind === "share" ? `${p.parts} phần bằng nhau` : `Mỗi phần ${p.each}`)}</>
      : p.kind === "share" ? <>{whole}{cells(p.parts, "?")}{head(`${p.parts} phần`)}</>
        : <>{whole}<div className={c.cells}><span className={`${c.seg} ${c.segBlue}`}>{p.each}</span><span className={`${c.seg} ${c.segBlue}`}>{p.each}</span><span className={`${c.seg} ${c.segBlue}`}>…</span></div>{head("? phần")}</>;
  }
  return <div className={c.bars} aria-hidden="true">{body}</div>;
}
