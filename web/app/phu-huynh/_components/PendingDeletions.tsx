"use client";
// N-06: yêu cầu xóa còn dang dở (pending/running/partial/failed) hiện ở mọi màn của khu ba mẹ, kể cả khi hồ sơ đã ẩn khỏi danh sách con.
// Danh sách lấy từ máy chủ nên tải lại trang vẫn thấy và vẫn Thử lại / Kiểm tra lại được.
import { useCallback, useEffect, useRef, useState } from "react";
import { friendly, type DeletionRequest } from "@/lib/api";
import { describeDeletion, SCOPE_TITLE, stepRows, unfinishedRequests } from "@/lib/deletion";
import { Latest } from "@/lib/stale";
import { Icon } from "@/components/Icon";
import { useStore } from "@/lib/store";
import a from "../phA.module.css";

export function PendingDeletions() {
  const { api, kickIfSession, children: kids, auth } = useStore();
  const [items, setItems] = useState<DeletionRequest[]>([]);
  const [error, setError] = useState("");
  const [working, setWorking] = useState("");
  const latest = useRef(new Latest());
  const parent = auth.status === "parent";

  const load = useCallback(async () => {
    const tok = latest.current.next();
    try {
      const r = await api.listDeletionRequests();
      if (!latest.current.isCurrent(tok)) return;
      setItems(unfinishedRequests(r.items)); setError("");
    } catch (e) {
      if (!latest.current.isCurrent(tok)) return;
      if (!kickIfSession(e)) setError(friendly(e));
    }
  }, [api, kickIfSession]);
  useEffect(() => { if (parent) void load(); return () => { latest.current.bump(); }; }, [parent, load, kids.length]);

  async function act(r: DeletionRequest, kind: "retry" | "status") {
    setWorking(r.id); setError("");
    try {
      const next = await (kind === "retry" ? api.retryDeletion(r.id) : api.deletionStatus(r.id));
      setItems((list) => unfinishedRequests(list.map((x) => (x.id === r.id ? { ...next, child_id: next.child_id ?? x.child_id } : x))));
    } catch (e) { if (!kickIfSession(e)) setError(friendly(e)); }
    setWorking("");
  }

  if (!parent || (items.length === 0 && !error)) return null;
  return (
    <section className="card stack" aria-labelledby="xoa-dang-do">
      <h2 id="xoa-dang-do" className={a.kv} style={{ margin: 0 }}><Icon name="trash" size={22} />Yêu cầu xóa chưa xong</h2>
      {error && <p className="error" role="alert">{error} <button type="button" className="btn" onClick={() => void load()}>Tải lại danh sách</button></p>}
      <ul className={a.list}>
        {items.map((r) => {
          const view = describeDeletion(r);
          const who = kids.find((k) => k.id === r.child_id)?.nickname ?? r.child_nickname;
          return (
            <li key={r.id} className={a.pendingItem}>
              <strong>{who ? `Hồ sơ của ${who}` : "Một hồ sơ đã ẩn"}: xóa {SCOPE_TITLE[r.scope]}</strong>
              <p className={view.tone === "fail" ? "error" : "note"}>{view.text}</p>
              {r.steps.length > 0 && <ul className={a.stepList} aria-label="Từng bước xóa">{stepRows(r).map((s) => <li key={s.step}><Icon name={s.tone === "ok" ? "check" : s.tone === "fail" ? "alert" : "clock"} size={18} />{s.label}: {s.text}</li>)}</ul>}
              <div className="row">
                {view.canRetry && <button type="button" className="btn primary" disabled={working === r.id} onClick={() => void act(r, "retry")}>Thử lại</button>}
                {view.tone === "wait" && <button type="button" className="btn" disabled={working === r.id} onClick={() => void act(r, "status")}>Kiểm tra lại</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
