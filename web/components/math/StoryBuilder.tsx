"use client";
// Dựng đề bằng hình (docs/34 mục 6.1): kiểu chuyện, món, hai số. Câu đề hiện dần ngay trên màn.
import { useEffect, useRef, useState } from "react";
import type { StoryKind } from "@/lib/math-act";
import { ITEMS, VARIANTS, fitNumbers, itemOf, ranges, readStory, startNumbers, storyText, type ItemId, type Range } from "@/lib/math-story";
import { ItemArt, StoryArt } from "./art";
import { StoryPicker } from "./StoryPicker";
import c from "./story.module.css";

const LABELS: Record<StoryKind, [string, string]> = {
  join: ["Bạn thứ nhất", "Bạn thứ hai"], rest: ["Có", "Cho đi"], groups: ["Số nhóm", "Mỗi nhóm"],
  share: ["Có tất cả", "Số bạn"], fit: ["Có tất cả", "Mỗi phần"], more: ["Bạn thứ nhất", "Nhiều hơn"], less: ["Bạn thứ nhất", "Ít hơn"],
};

export function StoryBuilder({ from, busy, onBuild }: { from?: string; busy?: boolean; onBuild: (text: string) => void }) {
  const [old] = useState(() => (from ? readStory(from) : null));
  const [kind, setKind] = useState<StoryKind | null>(old?.kind ?? null);
  const [item, setItem] = useState<ItemId | null>(old?.item ?? null);
  const [variant] = useState(() => old?.variant ?? Math.floor(Math.random() * VARIANTS));
  const [nums, setNums] = useState<[number, number]>(old ? [old.a, old.b] : [0, 0]);
  const title = useRef<HTMLHeadingElement>(null);
  const step = !kind ? "kind" : !item ? "item" : "numbers";
  const first = useRef(step);
  useEffect(() => {
    if (first.current === step) return;
    first.current = "";
    title.current?.focus();
  }, [step]);

  const [a, b] = nums;
  const text = kind && item ? storyText({ kind, item, a, b, variant }) : "";
  const pickKind = (k: StoryKind) => { setKind(k); setNums(startNumbers(k, variant)); };
  const set = (which: "a" | "b", n: number) => setNums(fitNumbers(kind!, which === "a" ? n : a, which === "b" ? n : b));

  return (
    <div className={c.wrap} data-story-builder="">
      {kind && (
        <div className={c.chosen}>
          <button type="button" className={c.chip} onClick={() => { setKind(null); setItem(null); }} aria-label="Đổi kiểu chuyện"><StoryArt kind={kind} /></button>
          {item && <button type="button" className={c.chip} onClick={() => setItem(null)} aria-label="Đổi món"><ItemArt id={item} /></button>}
        </div>
      )}
      <h2 className={c.ask} ref={title} tabIndex={-1}>{step === "kind" ? "Chuyện nào?" : step === "item" ? "Đếm món gì?" : "Con chọn hai số."}</h2>
      {!kind && <StoryPicker onPick={pickKind} />}
      {step === "item" && (
        <div className={c.items}>
          {ITEMS.map(({ id, word }) => (
            <button key={id} type="button" className={c.pick} onClick={() => setItem(id)}>
              <ItemArt id={id} />
              <span>{word.slice(word.indexOf(" ") + 1)}</span>
            </button>
          ))}
        </div>
      )}
      {step === "numbers" && kind && item && (
        <>
          <p className={c.story} data-story="">
            {text.split(/(\d+)/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}
          </p>
          <div className={c.dials}>
            {(["a", "b"] as const).map((which, i) => (
              <Dial key={which} label={LABELS[kind][i]} unit={(kind === "groups" && i === 0) ? itemOf(item).box : (kind === "share" && i === 1) ? "bạn" : itemOf(item).word}
                value={nums[i]} range={ranges(kind, a, b)[i]} onSet={(n) => set(which, n)} />
            ))}
          </div>
          <button type="button" className={c.go} disabled={busy} aria-busy={busy} onClick={() => onBuild(text)}>{busy ? "Đang mở đề..." : "Làm đề này"}</button>
        </>
      )}
    </div>
  );
}

/** Nút trừ, ô gõ, nút cộng. Gõ xong mới kéo về số hợp lệ để còn gõ được hai chữ số. */
function Dial({ label, unit, value, range, onSet }: { label: string; unit: string; value: number; range: Range; onSet: (n: number) => void }) {
  const [typed, setTyped] = useState<string | null>(null);
  const commit = () => {
    if (typed) onSet(Number(typed));
    setTyped(null);
  };
  return (
    <div className={c.dial} role="group" aria-label={label}>
      <span className={c.dialName}>{label}</span>
      <div className={c.dialRow}>
        <button type="button" className={c.turn} aria-label={`Bớt ${label.toLowerCase()}`} aria-disabled={value <= range.min} onClick={() => onSet(value - range.step)}>−</button>
        <input className={c.num} inputMode="numeric" pattern="[0-9]*" aria-label={`${label}, ${unit}`} value={typed ?? value} maxLength={4}
          onFocus={(e) => e.target.select()} onChange={(e) => setTyped(e.target.value.replace(/\D/g, ""))} onBlur={commit}
          onKeyDown={(e) => { if (e.key === "Enter") commit(); }} />
        <button type="button" className={c.turn} aria-label={`Thêm ${label.toLowerCase()}`} aria-disabled={value >= range.max} onClick={() => onSet(value + range.step)}>+</button>
      </div>
      <span className={c.unit}>{unit}</span>
    </div>
  );
}
