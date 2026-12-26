"use client";
// Ba công tắc của ba mẹ (docs/38, docs/39). Trạng thái luôn đọc từ máy chủ; mặc định TẮT. Gửi gì, cho ai, ở đâu hiện sẵn dưới từng công tắc.
import { useCallback, useEffect, useRef, useState } from "react";
import { friendly, type Purpose } from "@/lib/api";
import { ActArt, Tree } from "@/components/scene";
import { Latest } from "@/lib/stale";
import { useStore } from "@/lib/store";
import m from "../me.module.css";

export const AI_GROUP: Purpose[] = ["companion_ai", "tutor_ai", "photo", "guidance"];
const AI_DATA: Purpose[] = ["companion_ai", "tutor_ai", "photo"];
export const COMPANY = {
  anthropic: "Anthropic (công ty Mỹ, máy chủ ở Mỹ)",
  deepseek: "DeepSeek (công ty Trung Quốc, máy chủ ở Trung Quốc)",
};
export type ConsentState = { ai_available?: boolean; ai_provider?: keyof typeof COMPANY | null; purposes: { purpose: Purpose; status: "granted" | "revoked"; needs_reconfirm?: boolean }[] };

export const effective = (s: ConsentState, p: Purpose) => s.purposes.some((x) => x.purpose === p && x.status === "granted" && !x.needs_reconfirm);
export const mustReconfirm = (s: ConsentState) => s.purposes.some((x) => x.needs_reconfirm);

export function useConsentState(childId: string | null) {
  const { api, mode, kickIfSession } = useStore();
  const [data, setData] = useState<{ id: string; state: ConsentState } | null>(null);
  const [error, setError] = useState("");
  const latest = useRef(new Latest());
  const load = useCallback(async () => {
    if (mode === "demo" || !childId) return;
    const token = latest.current.next();
    try {
      const state = await api.consentState(childId);
      if (latest.current.isCurrent(token)) { setData({ id: childId, state }); setError(""); }
    } catch (e) {
      if (latest.current.isCurrent(token) && !kickIfSession(e)) setError(friendly(e));
    }
  }, [api, childId, mode, kickIfSession]);
  useEffect(() => { void load(); }, [load]);
  return { state: data && data.id === childId ? data.state : null, error, reload: load };
}

function Switch({ art, label, on, disabled, onChange, children }: { art: React.ReactNode; label: string; on: boolean; disabled: boolean; onChange(next: boolean): void; children: React.ReactNode }) {
  return (
    <div className={m.switchBox}>
      <button type="button" role="switch" aria-checked={on} className={m.switch} disabled={disabled} onClick={() => onChange(!on)}>
        {art}
        <span>{label}</span>
        <i aria-hidden="true" />
        <b aria-hidden="true">{on ? "Bật" : "Tắt"}</b>
      </button>
      <div className={m.switchNote}>{children}</div>
    </div>
  );
}

export function Switches({ childId }: { childId: string }) {
  const { api, refreshFamily, kickIfSession } = useStore();
  const { state, error, reload } = useConsentState(childId);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [asking, setAsking] = useState(false);
  const [stopping, setStopping] = useState(false);

  async function set(purposes: Purpose[], on: boolean) {
    setBusy(true); setFailed("");
    try {
      // Bật kèm tên công ty đang hiện trên màn: máy chủ vừa đổi công ty thì từ chối thay vì ghi nhầm đồng ý.
      for (const p of purposes) await api.updateConsent(childId, p, on, on ? state?.ai_provider ?? undefined : undefined);
    } catch (e) {
      if (!kickIfSession(e)) setFailed(friendly(e));
    } finally {
      await Promise.all([reload(), refreshFamily()]);
      setBusy(false); setAsking(false); setStopping(false);
    }
  }

  if (!state) return <p className={m.empty} role={error ? "alert" : "status"}>{error || "Đang tải…"}</p>;
  const provider = state.ai_provider;
  const any = AI_DATA.some((p) => effective(state, p));
  const all = AI_GROUP.every((p) => effective(state, p));
  const games = effective(state, "companion");
  const journey = effective(state, "growth_journal");
  return (
    <div className={m.switches}>
      {mustReconfirm(state) && <p className={m.warn} role="status">Máy chủ đổi công ty AI. Đồng ý cũ không còn hiệu lực, ba mẹ đọc rồi bật lại nếu muốn.</p>}
      <Switch art={<ActArt kind="hoi" size={44} />} label="Cho con nói chuyện với AI" on={any} disabled={busy || (!provider && !any)} onChange={(next) => void set(AI_GROUP, next)}>
        {provider ? (
          <>
            <p>Gửi: lời con gõ hoặc nói, ảnh bài con chụp. Không gửi tên con.</p>
            <p>Cho: {COMPANY[provider]}.</p>
          </>
        ) : <p>Máy chủ này chưa bật AI.</p>}
        {provider === "deepseek" && <p className={m.trial}>Bản thử cho người lớn, chưa cho trẻ thật dùng.</p>}
        {any && !all && <button type="button" className={m.link} disabled={busy} onClick={() => void set(AI_GROUP, true)}>Đang bật một phần. Bật đủ</button>}
      </Switch>
      <Switch art={<ActArt kind="tro" size={44} />} label="Lưu trò con làm" on={games} disabled={busy} onChange={(next) => { if (next) void set(["companion"], true); else setAsking(true); }}>
        <p>Gửi: không gửi cho công ty nào.</p>
        <p>Lưu trên máy chủ Lạc của gia đình dùng, tối đa 12 trò. Ba mẹ chơi được.</p>
        {asking && (
          <div className={m.warn} role="group" aria-label="Tắt là xóa">
            <p>Tắt là xóa mọi trò con đã lưu.</p>
            <div className={m.row}>
              <button type="button" className={m.secondary} onClick={() => setAsking(false)}>Giữ lại</button>
              <button type="button" className={m.secondary} disabled={busy} onClick={() => void set(["companion"], false)}>Tắt và xóa</button>
            </div>
          </div>
        )}
      </Switch>
      <Switch art={<Tree skill="toan" stage={3} size={44} />} label="Ghi lại hành trình của con" on={journey} disabled={busy} onChange={(next) => { if (next) void set(["growth_journal"], true); else setStopping(true); }}>
        <p>Ghi: lĩnh vực con hỏi, bài và trò con làm (được hay chưa, tự làm hay có gợi ý), việc nhà, tâm trạng và lời con chọn “Kể cho ba mẹ”.</p>
        <p>Không ghi: câu con nói hay gõ với Lạc, chuyện buồn, giận, sợ hay riêng tư kể với Lạc.</p>
        <p>Không gửi cho công ty AI nào. Lưu trên máy chủ Lạc của gia đình dùng. Tắt là xóa.</p>
        {stopping && (
          <div className={m.warn} role="group" aria-label="Tắt là xóa hành trình">
            <p>Tắt là xóa hành trình đã ghi của con.</p>
            <div className={m.row}>
              <button type="button" className={m.secondary} onClick={() => setStopping(false)}>Giữ lại</button>
              <button type="button" className={m.secondary} disabled={busy} onClick={() => void set(["growth_journal"], false)}>Tắt và xóa</button>
            </div>
          </div>
        )}
      </Switch>
      {(failed || error) && <p className="error" role="alert">{failed || error}</p>}
    </div>
  );
}
