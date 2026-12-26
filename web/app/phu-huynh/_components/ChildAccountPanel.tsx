"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { StatusChip } from "@/components/visual/StatusChip";
import { InfoButton } from "@/components/visual/InfoSheet";
import { friendly, isSessionError, type ChildAccountStatus } from "@/lib/api";
import { Latest } from "@/lib/stale";
import { useStore } from "@/lib/store";
import { ConfirmAct } from "./ConfirmAct";
import { DeviceGuide } from "./DeviceWay";
import a from "../phA.module.css";

const DURATIONS = [{ min: 15, label: "15 phút", short: "15p" }, { min: 30, label: "30 phút", short: "30p" }, { min: 60, label: "1 giờ", short: "1h" }, { min: 120, label: "2 giờ", short: "2h" }];
const mmss = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

/**
 * Tài khoản riêng của bé. Ba mẹ tạo ở đây (phiên ba mẹ không đổi); bé đăng nhập trên MÁY CỦA BÉ tại địa chỉ đầy đủ (DeviceGuide).
 * PIN chỉ hiện một lần lúc tạo hoặc đặt lại, Lạc không lưu PIN rõ nên không xem lại được.
 */
export function ChildAccountPanel({ childId, onStatus }: { childId: string; onStatus?: (exists: boolean) => void }) {
  const { children, api } = useStore();
  const kid = children.find((c) => c.id === childId);
  const [status, setStatus] = useState<ChildAccountStatus | null>(null);
  const [secret, setSecret] = useState<{ login: string; pin: string; what: string } | null>(null);
  const [login, setLogin] = useState("");
  const [pin, setPin] = useState("");
  const [minutes, setMinutes] = useState(30);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [working, setWorking] = useState(false);
  const [tick, setTick] = useState(() => Date.now());
  const latest = useRef(new Latest());

  const refresh = useCallback(async () => {
    const tok = latest.current.next();
    try {
      const s = await api.childAccount(childId);
      if (latest.current.isCurrent(tok)) setStatus(s);
    } catch (e) { if (latest.current.isCurrent(tok) && !isSessionError(e)) setError(friendly(e)); }
  }, [api, childId]);

  useEffect(() => { setSecret(null); setStatus(null); setError(""); setInfo(""); setLogin(""); setPin(""); void refresh(); }, [childId, refresh]);
  useEffect(() => {
    const t = setInterval(() => setTick(Date.now()), 1000);
    const p = setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 4000);
    return () => { clearInterval(t); clearInterval(p); };
  }, [refresh]);

  const exists = status ? status.exists : null;
  useEffect(() => { if (exists !== null) onStatus?.(exists); }, [exists, onStatus]);

  if (!kid) return null;
  const name = kid.nickname;
  async function act(fn: () => Promise<void>) {
    setError(""); setInfo(""); setWorking(true);
    try { await fn(); await refresh(); } catch (e) { setError(friendly(e)); } finally { setWorking(false); }
  }
  const create = () => {
    if (pin && !/^\d{4,6}$/.test(pin)) { setError("PIN gồm 4 đến 6 chữ số."); return Promise.resolve(); }
    return act(createNow);
  };
  const createNow = async () => {
    const r = await api.createChildAccount(childId, { ...(login.trim() ? { login: login.trim() } : {}), ...(pin ? { pin } : {}), sessionMinutes: minutes });
    setSecret({ login: r.login, pin: r.pin, what: "Đã tạo tài khoản" }); setLogin(""); setPin("");
  };
  const minutesPicker = (value: number, onPick: (m: number) => void) => (
    <>
    <p className={a.minTitle} id="min-title">Thời gian dùng mỗi lần</p>
    <div role="group" aria-labelledby="min-title" className={a.minutes}>
      {DURATIONS.map((d) => <button key={d.min} type="button" className={a.minBtn} aria-label={d.label} aria-pressed={value === d.min} disabled={working} onClick={() => onPick(d.min)}>{d.short}</button>)}
    </div>
    </>
  );
  const device = status && status.exists ? status.devices[0] : undefined;

  return (
    <div className="stack">
      {/* Chỉ hướng dẫn đăng nhập khi tài khoản đã tồn tại; chưa tạo thì chưa có gì để đăng nhập. */}
      {status?.exists && <DeviceGuide name={name} />}
      {!status && <p className="muted" role="status">Đang tải…</p>}

      {status?.exists && (
        <>
          <p className={a.kv}><Icon name="lock" size={24} /><span className={a.big} data-user-text="">{status.login}</span></p>
          <p className={a.kv} role="status">
            {device
              ? <><StatusChip status="working" label="Đang vào" /><span>Còn {mmss(device.expiresAt - tick)}</span></>
              : <StatusChip status="idle" label="Chưa vào" />}
            {status.disabled && <StatusChip status="paused" label="Đang khóa" />}
            {status.locked && <StatusChip status="help" label="Sai PIN" />}
          </p>
          {minutesPicker(status.sessionMinutes, (m) => void act(async () => { await api.updateChildAccount(childId, { sessionMinutes: m }); setInfo("Đã đổi thời lượng."); }))}
          <div className={a.iconActions}>
            <ConfirmAct icon="refresh" label="Đặt lại PIN" confirmLabel="Đặt lại PIN" disabled={working}
              question={`Đặt lại PIN của ${name}? PIN cũ hết dùng, máy của ${name} thoát ngay. PIN mới chỉ hiện một lần.`}
              onConfirm={() => void act(async () => { const r = await api.resetChildPin(childId); setSecret({ login: r.login, pin: r.pin, what: "Đã đặt lại PIN" }); })} />
            <button type="button" className={a.iconAct} disabled={working} onClick={() => void act(async () => { await api.updateChildAccount(childId, { disabled: !status.disabled }); setInfo(status.disabled ? "Đã mở khóa." : `Đã khóa. Máy của ${name} đã thoát.`); })}>
              <Icon name={status.disabled ? "play" : "pause"} size={28} /><span>{status.disabled ? "Mở khóa" : "Khóa"}</span>
            </button>
            {device && (
              <ConfirmAct icon="logout" label="Đăng xuất máy" ariaLabel={`Đăng xuất máy của ${name}`} confirmLabel="Đăng xuất máy" disabled={working}
                question={`Đăng xuất máy của ${name}? ${name} đăng nhập lại bằng PIN được.`}
                onConfirm={() => void act(async () => { await api.revokeChildSessions(childId); setInfo("Đã đăng xuất máy."); })} />
            )}
            <ConfirmAct icon="trash" label="Xóa" ariaLabel={`Xóa tài khoản của ${name}`} confirmLabel="Xóa tài khoản" danger disabled={working}
              question={`Xóa tài khoản đăng nhập của ${name}? Hồ sơ và việc vẫn còn.`}
              onConfirm={() => void act(async () => { await api.deleteChildAccount(childId); setSecret(null); setInfo("Đã xóa tài khoản."); })} />
          </div>
        </>
      )}

      {secret && (
        <div className="secret-box" role="status" aria-live="polite">
          <p className={a.secretNote}>{secret.what}. PIN chỉ hiện một lần.</p>
          <div className={a.secretGrid}>
            <Icon name="user" size={22} /><span className="secret" data-user-text="">{secret.login}</span>
            <Icon name="lock" size={22} /><span className="secret">{secret.pin}</span>
          </div>
          <button type="button" className="btn" onClick={() => setSecret(null)}>Đã ghi lại</button>
        </div>
      )}
      {info && <p className="note" role="status">{info}</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {status && !status.exists && (
        <form className="stack" aria-label={`Tạo tài khoản cho ${name}`} onSubmit={(e) => { e.preventDefault(); void create(); }} noValidate>
          <div className={a.field}>
            <div className={a.fieldIcon}>
              <label htmlFor="tk-login" className={a.fieldIcon}><Icon name="user" size={22} />Tên đăng nhập</label>
              <InfoButton title="Tên đăng nhập"><p>Để trống thì Lạc tự đặt. Đừng dùng tên thật hay trường lớp. Chỉ chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang.</p></InfoButton>
            </div>
            <input id="tk-login" className="input" value={login} maxLength={30} autoComplete="off" autoCapitalize="none" placeholder="Tự tạo" onChange={(e) => setLogin(e.target.value)} />
          </div>
          <div className={a.field}>
            <div className={a.fieldIcon}>
              <label htmlFor="tk-pin" className={a.fieldIcon}><Icon name="lock" size={22} />PIN của bé</label>
              <InfoButton title="PIN của bé"><p>4 đến 6 chữ số. Để trống thì Lạc tạo 6 số. Mục {name} dùng được theo đồng ý hiện có; {name} không tự đổi được.</p></InfoButton>
            </div>
            <input id="tk-pin" className={`input ${a.pinBox}`} inputMode="numeric" pattern="[0-9]*" value={pin} maxLength={6} autoComplete="off" placeholder="Tự tạo" onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
          </div>
          {minutesPicker(minutes, setMinutes)}
          <button type="submit" className={`btn primary ${a.cta}`} disabled={working} aria-label={`Tạo tài khoản cho ${name}`}>{working ? "Đang tạo…" : "Tạo tài khoản"}</button>
        </form>
      )}
    </div>
  );
}
