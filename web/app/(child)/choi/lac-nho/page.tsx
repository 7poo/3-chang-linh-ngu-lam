"use client";
// "Lạc nhớ gì?" (docs/33 mục 6): bé xem, điền, sửa, xóa từng điều. Danh sách đóng; không có ô nào cho tâm sự.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { KidHeader } from "@/components/child/KidHeader";
import { SafetyStop } from "@/components/companion/SafetyStop";
import { SayInput } from "@/components/companion/SayInput";
import { Loading } from "@/components/ui";
import { propSrc } from "@/lib/companion/arts";
import { useCompanion } from "@/lib/companion/client";
import { loadPack } from "@/lib/companion/content";
import { fill } from "@/lib/companion/engine";
import { MEMORY_KEYS, MEMORY_LABEL, MEMORY_MAX, type MemoryKey } from "@/lib/companion/memory";
import type { Script } from "@/lib/companion/types";
import { useStore } from "@/lib/store";
import css from "./nho.module.css";

const ASK: Record<MemoryKey, { art: string; ideas: string[] }> = {
  con_vat: { art: "con-meo", ideas: ["Mèo", "Chó", "Cá heo"] },
  mau: { art: "palette", ideas: ["Xanh dương", "Vàng", "Tím"] },
  mon_an: { art: "banh-pizza", ideas: ["Phở", "Bánh mì", "Xoài"] },
  tro_choi: { art: "ball", ideas: ["Trốn tìm", "Đá cầu", "Xếp hình"] },
  ten_nhan_vat: { art: "sao-tre", ideas: ["Bông", "Tí Hon", "Sấm"] },
};
const NEVER = "Chuyện con kể ở Nói với Lạc và Tập nói, mình không nhớ.";

export default function Memory() {
  const { mode, ready } = useStore();
  const companion = useCompanion(mode, ready);
  const [scripts, setScripts] = useState<Script[]>([]);
  const [editing, setEditing] = useState<MemoryKey | null>(null);
  const [wiping, setWiping] = useState(false);
  const [danger, setDanger] = useState(false);
  useEffect(() => {
    void Promise.all((["phieu-luu", "vi-sao", "day-lac"] as const).map((a) => loadPack(a).catch(() => []))).then((p) => setScripts(p.flat()));
  }, []);
  const view = companion.view;
  const value = (k: MemoryKey) => view?.memory.find((m) => m.key === k)?.value;
  const titles = (view?.runs ?? []).flatMap((r) => {
    const s = scripts.find((x) => x.id === r.script);
    return s ? [{ id: s.id, title: fill(s.title, r.state.slots) }] : [];
  });
  const saveError = companion.saveError && <p className="error" role="alert">Chưa lưu được. Con thử lại sau nhé.</p>;

  if (danger) return <SafetyStop onBack={() => { setDanger(false); setEditing(null); }} />;
  if (editing) {
    return (
      <div className={css.page}>
        <KidHeader title={MEMORY_LABEL[editing]} onBack={() => setEditing(null)} say={`${MEMORY_LABEL[editing]} là gì?`} />
        <img className={css.big} src={propSrc(ASK[editing].art)} alt="" aria-hidden="true" />
        <SayInput placeholder="Con nghĩ ra…" ideas={ASK[editing].ideas} max={MEMORY_MAX} onDanger={() => setDanger(true)}
          onSay={(t) => { companion.remember(editing, t); setEditing(null); }} />
      </div>
    );
  }
  if (wiping) {
    return (
      <div className={css.page}>
        <KidHeader title="Quên hết?" onBack={() => setWiping(false)} say="Quên hết nhé? Truyện trên kệ cũng mất." />
        <p className={css.confirm}>Quên hết nhé? Truyện trên kệ cũng mất.</p>
        <button type="button" className="btn primary block" onClick={() => setWiping(false)}>Giữ lại</button>
        <button type="button" className="btn block" onClick={() => void companion.forgetAll().then(() => setWiping(false))}><Icon name="trash" />Quên hết</button>
      </div>
    );
  }

  return (
    <div className={css.page}>
      <KidHeader title="Lạc nhớ gì?" back="/choi" say={view && !view.remember ? "Ba mẹ chưa bật cho Lạc nhớ. Con vẫn chơi được." : NEVER} />
      {companion.failed ? <button type="button" className="btn block" onClick={() => void companion.reload()}><Icon name="refresh" />Thử lại</button>
        : !view ? <Loading>Đang mở…</Loading>
        : !view.remember ? (
          <div className={css.off}>
            <img src="/lac/welcome.webp" alt="" aria-hidden="true" />
            <p>Ba mẹ chưa bật cho Lạc nhớ. Con vẫn chơi được.</p>
            <Link className="btn primary block" href="/choi">Chơi thôi</Link>
          </div>
        ) : (
          <>
            {saveError}
            <ul className={css.list}>
              {MEMORY_KEYS.map((k) => (
                <li key={k} data-memory={k}>
                  <img src={propSrc(ASK[k].art)} alt="" aria-hidden="true" />
                  <button type="button" className={css.fact} onClick={() => setEditing(k)} aria-label={`${value(k) ? "Sửa" : "Điền"}: ${MEMORY_LABEL[k]}`}>
                    <span>{MEMORY_LABEL[k]}</span>
                    {value(k) ? <b data-user-text="">{value(k)}</b> : <em>Kể mình nghe nhé</em>}
                  </button>
                  {value(k) && <button type="button" className={css.drop} aria-label={`Quên: ${MEMORY_LABEL[k]}`} onClick={() => companion.remember(k, null)}><Icon name="trash" /></button>}
                </li>
              ))}
            </ul>
            {titles.length > 0 && (
              <section className={css.stories} aria-labelledby="truyen-nho">
                <h2 id="truyen-nho">Truyện mình nhớ</h2>
                <ul>{titles.map((t) => <li key={t.id} data-user-text="">{t.title}</li>)}</ul>
                <Link className="btn" href="/choi/ke">Mở kệ truyện</Link>
              </section>
            )}
            <p className={css.never}>{NEVER}</p>
            <button type="button" className={`btn ${css.wipe}`} onClick={() => setWiping(true)}><Icon name="trash" />Quên hết</button>
          </>
        )}
    </div>
  );
}
