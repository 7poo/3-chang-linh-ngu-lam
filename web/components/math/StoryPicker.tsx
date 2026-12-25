"use client";
// "Chuyện này giống hình nào?" Bé tự chọn, không ô nào được đánh dấu là đúng.
import { useEffect, useRef, useState } from "react";
import { STORIES, type StoryKind } from "@/lib/math-act";
import { StoryArt } from "./art";
import c from "./story.module.css";

const NAME: Record<StoryKind, string> = { join: "Gộp lại", rest: "Bớt đi", groups: "Nhiều nhóm bằng nhau", share: "Chia đều", fit: "Chia đều", more: "Nhiều hơn", less: "Ít hơn" };
const ASK: [StoryKind, string][] = [["share", "Chia cho mấy phần"], ["fit", "Mỗi phần mấy cái"]];

function Tile({ kind, label, onClick }: { kind: StoryKind; label: string; onClick: () => void }) {
  const [play, setPlay] = useState(0);
  const again = () => setPlay((n) => n + 1);
  return (
    <button type="button" className={c.tile} onClick={() => { again(); onClick(); }} onPointerEnter={(e) => { if (e.pointerType === "mouse") again(); }} onFocus={(e) => { if (e.target.matches(":focus-visible")) again(); }}>
      <StoryArt kind={kind} play={play} />
      <span>{label}</span>
    </button>
  );
}

export function StoryPicker({ onPick }: { onPick: (kind: StoryKind) => void }) {
  const [split, setSplit] = useState(false);
  const ask = useRef<HTMLParagraphElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const was = useRef(false);
  useEffect(() => {
    if (split) ask.current?.focus();
    else if (was.current) grid.current?.querySelectorAll("button")[STORIES.indexOf("share")]?.focus();
    was.current = split;
  }, [split]);
  return (
    <div className={c.wrap} data-story-picker="">
      {split ? (
        <>
          <p className={c.ask} ref={ask} tabIndex={-1}>Con biết gì?</p>
          <div className={`${c.tiles} ${c.two}`}>{ASK.map(([k, label]) => <Tile key={k} kind={k} label={label} onClick={() => onPick(k)} />)}</div>
          <button type="button" className={c.back} onClick={() => setSplit(false)}>Chọn hình khác</button>
        </>
      ) : (
        <div className={c.tiles} ref={grid}>{STORIES.map((k) => <Tile key={k} kind={k} label={NAME[k]} onClick={() => (k === "share" ? setSplit(true) : onPick(k))} />)}</div>
      )}
    </div>
  );
}
