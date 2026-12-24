"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";
import { StepDots } from "@/components/visual/StepDots";
import { friendly, newKey, type ApiChild, type DeletionRequest, type DeletionScope } from "@/lib/api";
import { describeDeletion, latestPerScope, nameMatches, stepRows, unfinishedRequests } from "@/lib/deletion";
import { useStore } from "@/lib/store";
import a from "../phA.module.css";

type Scoped = Extract<DeletionScope, "learning_profile" | "media">;
const OPTIONS: { scope: Scoped; icon: IconName; label: string; aria: string; confirm: string; what: string }[] = [
  { scope: "learning_profile", icon: "sprout", label: "Tiến bộ", aria: "Xóa hồ sơ tiến bộ", confirm: "Xác nhận xóa hồ sơ tiến bộ",
    what: "Xóa bằng chứng tiến bộ và các mục đã báo chưa đúng của con trên máy chủ." },
  { scope: "media", icon: "image", label: "Ảnh và đề", aria: "Xóa ảnh và đề đã tải", confirm: "Xác nhận xóa ảnh và đề",
    what: "Xóa ảnh bài tập và đề đã lưu của con trên máy chủ." },
];

/**
 * Xóa dữ liệu thật trên máy chủ (không chỉ trong tab). Có trạng thái, lỗi và thử lại. Việc đã giao và lựa chọn đồng ý được giữ.
 * Mặc định chỉ có ba biểu tượng; xác nhận hiện đúng tên bé và phạm vi, nút đỏ chỉ nằm trong khung xác nhận.
 */
export function DeletionPanel({ kid }: { kid: ApiChild }) {
  const { api, kickIfSession, reload } = useStore();
  const router = useRouter();
  const [ask, setAsk] = useState<Scoped | null>(null);
  const [stage, setStage] = useState<"idle" | "review" | "confirm">("idle");
  const [typed, setTyped] = useState("");
  const [leaving, setLeaving] = useState(false);
  const keys = useRef(new Map<DeletionScope, string>());
  const [reqs, setReqs] = useState<Partial<Record<DeletionScope, DeletionRequest>>>({});
  const [errors, setErrors] = useState<Partial<Record<DeletionScope, string>>>({});
  const [working, setWorking] = useState<DeletionScope | null>(null);
  // L-02: Esc đóng khung xác nhận; đóng xong thì focus về nút mở.
  const lastOpener = useRef<string>("");
  const box = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const open = ask !== null || stage !== "idle";
  useEffect(() => { if (wasOpen.current && !open) box.current?.querySelector<HTMLElement>(`[data-opener="${lastOpener.current}"]`)?.focus(); wasOpen.current = open; }, [open]);
  const cancelAll = () => { setAsk(null); setStage("idle"); setTyped(""); };

  // N-06: tải lại trang vẫn thấy yêu cầu dang dở của trẻ này (lấy từ máy chủ) để Thử lại / Kiểm tra lại.
  useEffect(() => {
    let alive = true;
    api.listDeletionRequests().then((r) => {
      if (!alive) return;
      const mine = latestPerScope(unfinishedRequests(r.items), kid.id);
      setReqs((x) => ({ ...mine, ...x }));
    }, (e) => { if (alive) kickIfSession(e); });
    return () => { alive = false; };
  }, [api, kid.id, kickIfSession]);

  async function run(scope: DeletionScope, fn: () => Promise<DeletionRequest>) {
    setWorking(scope);
    setErrors((e) => ({ ...e, [scope]: "" }));
    try {
      const r = await fn();
      setReqs((x) => ({ ...x, [scope]: r }));
      if (r.status === "done") keys.current.delete(scope);
    } catch (e) {
      kickIfSession(e);
      setErrors((x) => ({ ...x, [scope]: friendly(e) }));
    }
    setWorking(null);
  }
  const start = (scope: DeletionScope) => {
    const key = keys.current.get(scope) ?? newKey();
    keys.current.set(scope, key); // bấm lại sau lỗi mạng dùng cùng khóa nên không tạo yêu cầu thứ hai
    void run(scope, () => api.requestDeletion(kid.id, scope, key));
  };

  /** Sau khi xóa xong: nạp lại danh sách con rồi về màn tạo hồ sơ (hết con) hoặc màn chung để chọn con còn lại. */
  async function leave() {
    setLeaving(true);
    try {
      const fam = await api.family();
      await reload();
      router.replace(fam.children.length ? "/phu-huynh" : "/phu-huynh/bat-dau");
    } catch (e) { kickIfSession(e); setErrors((x) => ({ ...x, child_all: friendly(e) })); setLeaving(false); }
  }
  const all = reqs.child_all;
  const allBusy = working === "child_all";
  const picked = OPTIONS.find((o) => o.scope === ask);

  /** Trạng thái một yêu cầu: câu báo của máy chủ, lỗi, Thử lại / Kiểm tra lại. */
  const statusOf = (scope: DeletionScope, r: DeletionRequest | undefined) => {
    const view = r ? describeDeletion(r) : null;
    return (
      <div role="status" aria-live="polite" className={a.delStatus}>
        {working === scope && <p className="muted">Đang gửi yêu cầu xóa…</p>}
        {errors[scope] && <p className="error" role="alert">{errors[scope]} <button type="button" className="btn" onClick={() => start(scope)}>Thử lại</button></p>}
        {view && r && (
          <p className={view.tone === "fail" ? "error" : "note"}>{view.text}
            {view.canRetry && <> <button type="button" className="btn" disabled={working === scope} onClick={() => void run(scope, () => api.retryDeletion(r.id))}>Thử lại</button></>}
            {view.tone === "wait" && <> <button type="button" className="btn" disabled={working === scope} onClick={() => void run(scope, () => api.deletionStatus(r.id))}>Kiểm tra lại</button></>}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="stack" ref={box} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); cancelAll(); } }}>
      <p className={a.kv}><Icon name="user" size={24} /><span className={a.big} data-user-text="">{kid.nickname}</span></p>

      {!open && !all && (
        <div className={a.list}>
          {OPTIONS.map((o) => (
            <button key={o.scope} type="button" data-opener={o.scope} className={a.navRow} aria-label={o.aria} onClick={() => { lastOpener.current = o.scope; setAsk(o.scope); }}>
              <span className={a.navIcon}><Icon name={o.icon} size={22} /></span><span className={a.navLabel}>{o.label}</span><Icon name="trash" size={20} />
            </button>
          ))}
          <button type="button" data-opener="all" className={`${a.navRow} ${a.dangerRow}`} aria-label={`Xóa toàn bộ hồ sơ của ${kid.nickname}`} onClick={() => { lastOpener.current = "all"; setStage("review"); }}>
            <span className={a.navIcon}><Icon name="trash" size={22} /></span><span className={a.navLabel}>Toàn bộ hồ sơ</span><Icon name="chevron" size={18} />
          </button>
        </div>
      )}

      {picked && (
        <div className={a.confirmBox} role="group" aria-label={picked.aria}>
          <p>{picked.what} Không hoàn tác được. Phiên đang mở của con sẽ kết thúc, ba mẹ giao máy lại để con tiếp tục.</p>
          <div className={a.confirmBtns}>
            <button type="button" className="btn" autoFocus onClick={cancelAll}>Không, giữ nguyên</button>
            <button type="button" className="btn primary danger" onClick={() => { const s = picked.scope; setAsk(null); start(s); }}>{picked.confirm}</button>
          </div>
        </div>
      )}
      {OPTIONS.map((o) => <div key={o.scope}>{reqs[o.scope] || working === o.scope || errors[o.scope] ? statusOf(o.scope, reqs[o.scope]) : null}</div>)}

      {!all && stage === "review" && (
        <div className={a.confirmBox} role="group" aria-labelledby="xoa-het">
          <h3 id="xoa-het" style={{ margin: 0 }}>Xóa hồ sơ của <span data-user-text="">{kid.nickname}</span></h3>
          <p className={a.kv} style={{ margin: 0 }}><StepDots total={2} completed={0} size="sm" label="Bước 1 trên 2" /><span>Bước 1 trên 2</span></p>
          <ul className={a.stepList}>
            <li><Icon name="image" size={20} />Ảnh, đề, việc và tiến bộ của <span data-user-text="">{kid.nickname}</span></li>
            <li><Icon name="lock" size={20} />Phiên đang mở của con kết thúc ngay</li>
            <li><Icon name="alert" size={20} /><strong>Không hoàn tác được</strong></li>
            <li><Icon name="family" size={20} />Ba mẹ và các con khác được giữ</li>
          </ul>
          <div className={a.confirmBtns}>
            <button type="button" className="btn" autoFocus onClick={cancelAll}>Không, giữ nguyên</button>
            <button type="button" className="btn primary" onClick={() => setStage("confirm")}>Tôi hiểu, sang bước 2</button>
          </div>
        </div>
      )}
      {!all && stage === "confirm" && (
        <form className={a.confirmBox} onSubmit={(e) => { e.preventDefault(); if (!nameMatches(typed, kid.nickname) || allBusy) return; setStage("idle"); setTyped(""); start("child_all"); }}>
          <p className={a.kv} style={{ margin: 0 }}><StepDots total={2} completed={1} size="sm" label="Bước 2 trên 2" /><span>Bước 2 trên 2</span></p>
          <label>Biệt danh của con
            <input className={a.typed} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoFocus aria-describedby="xoa-het" placeholder={kid.nickname} />
          </label>
          <div className={a.confirmBtns}>
            <button type="button" className="btn" onClick={cancelAll}>Không, giữ nguyên</button>
            <button type="submit" className="btn primary danger" disabled={!nameMatches(typed, kid.nickname) || allBusy}>Xóa vĩnh viễn hồ sơ của <span data-user-text="">{kid.nickname}</span></button>
          </div>
        </form>
      )}

      <div role="status" aria-live="polite" className={a.delStatus}>
        {allBusy && <p className="muted">Đang gửi yêu cầu xóa…</p>}
        {errors.child_all && <p className="error" role="alert">{errors.child_all} {!all && !leaving && <button type="button" className="btn" onClick={() => start("child_all")}>Thử lại</button>}</p>}
        {all && (() => {
          const view = describeDeletion(all);
          return (
            <>
              <p className={view.tone === "fail" ? "error" : "note"}>{view.text}
                {view.canRetry && <> <button type="button" className="btn" disabled={allBusy} onClick={() => void run("child_all", () => api.retryDeletion(all.id))}>Thử lại</button></>}
                {view.tone === "wait" && <> <button type="button" className="btn" disabled={allBusy} onClick={() => void run("child_all", () => api.deletionStatus(all.id))}>Kiểm tra lại</button></>}
              </p>
              <ul className={a.stepList} aria-label="Từng bước xóa">
                {stepRows(all).map((r) => <li key={r.step} className={r.tone === "fail" ? "error" : undefined}><Icon name={r.tone === "ok" ? "check" : r.tone === "fail" ? "alert" : "clock"} size={18} />{r.label}: {r.text}</li>)}
              </ul>
              {all.status === "done" && (
                <div><button type="button" className="btn primary" disabled={leaving} onClick={() => void leave()}>{leaving ? "Đang chuyển…" : "Xong"}</button></div>
              )}
            </>
          );
        })()}
      </div>
    </div>
  );
}
