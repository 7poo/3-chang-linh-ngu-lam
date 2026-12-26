"use client";
// Đầu trang của ba mẹ: nhãn dữ liệu mẫu, đổi con bằng một chạm, tên trang kèm tên con.
import { useStore } from "@/lib/store";
import { isSample, plainName } from "./name";
import s from "./parent.module.css";

export function KidBar({ title, sub, side, children }: { title: string; sub?: React.ReactNode; side?: React.ReactNode; children?: React.ReactNode }) {
  const { children: kids, activeChildId, setActiveChild, child, mode } = useStore();
  const sample = mode === "demo" || kids.some(isSample);
  return (
    <header className={s.head}>
      {(sample || kids.length > 1) && (
        <div className={s.kids}>
          {kids.length > 1 && (
            <div role="group" aria-label="Chọn con đang xem">
              {kids.map((k) => (
                <button key={k.id} type="button" aria-pressed={k.id === activeChildId} onClick={() => setActiveChild(k.id)} data-user-text="">{plainName(k.nickname)}</button>
              ))}
            </div>
          )}
          {sample && <p className={s.sample}>Dữ liệu mẫu</p>}
        </div>
      )}
      <div className={s.title}>
        <div>
          <h1>{title} của <span data-user-text="">{plainName(child.nickname)}</span></h1>
          {sub && <p className={s.muted}>{sub}</p>}
        </div>
        {side}
      </div>
      {children}
    </header>
  );
}

/** Tên con đang xem, để ghép vào câu. */
export function useKidName(): string {
  return plainName(useStore().child.nickname);
}
