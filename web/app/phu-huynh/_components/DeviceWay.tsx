"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { useStore } from "@/lib/store";
import { isLocalHost, savedWay, type Way } from "@/lib/onboarding";
import a from "../phA.module.css";

/** Hai thẻ có hình: Dùng chung / Máy riêng. Dùng ở bước thiết bị của thiết lập và ở trang Giao máy. Chọn không tự chuyển vai. */
export function DeviceWayCards({ choice, onChoose, titles, texts }: { choice: Way | null; onChoose(w: Way): void; titles?: Record<Way, string>; texts?: Record<Way, string> }) {
  const t = titles ?? { chung: "Dùng chung", rieng: "Máy riêng" };
  const x = texts ?? { chung: "Trở lại bằng PIN", rieng: "Tài khoản riêng" };
  const options: { w: Way; art: string }[] = [
    { w: "chung", art: "/illustrations/shared-device.svg" },
    { w: "rieng", art: "/illustrations/private-device.svg" },
  ];
  return (
    <fieldset className={a.waysRadio}>
      <legend className="sr-only">Cách cho con dùng Lạc</legend>
      {options.map((o) => (
        <label key={o.w} className={a.wayCard}>
          <input type="radio" name="cach" value={o.w} checked={choice === o.w} onChange={() => onChoose(o.w)} />
          <span className={a.wayArt}><img src={o.art} alt="" width={80} height={80} /></span>
          <span className={a.wayText}><strong>{t[o.w]}</strong><span>{x[o.w]}</span></span>
          <span className={a.radioMark} aria-hidden="true">{choice === o.w ? <Icon name="check" size={16} strokeWidth={3} /> : null}</span>
        </label>
      ))}
    </fieldset>
  );
}

/**
 * Máy của bé ở đâu: "rieng" nếu bé đã có tài khoản (máy chủ biết), "chung" nếu ba mẹ đã chọn dùng chung trên máy này, null nếu chưa thiết lập.
 * `error`: không tải được tài khoản (khác với "chưa có tài khoản"): đừng hướng dẫn tạo lại; hiện thông báo và cho thử lại bằng `retry`.
 */
export function useDeviceWay(childId: string | null | undefined): { way: Way | null; loaded: boolean; account: boolean; error: boolean; retry(): void } {
  const { api, mode } = useStore();
  const [state, setState] = useState<{ id: string | null; way: Way | null; loaded: boolean; account: boolean; error: boolean }>({ id: null, way: null, loaded: false, account: false, error: false });
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let alive = true;
    if (!childId || mode === "demo") { setState({ id: childId ?? null, way: null, loaded: true, account: false, error: false }); return; }
    setState({ id: childId, way: null, loaded: false, account: false, error: false });
    api.childAccount(childId).then(
      (s) => { if (alive) setState({ id: childId, way: savedWay(childId) ?? (s.exists ? "rieng" : null), loaded: true, account: s.exists, error: false }); },
      () => { if (alive) setState({ id: childId, way: savedWay(childId), loaded: true, account: false, error: true }); },
    );
    return () => { alive = false; };
  }, [api, childId, mode, tries]);
  const retry = () => setTries((n) => n + 1);
  return state.id === (childId ?? null) ? { way: state.way, loaded: state.loaded, account: state.account, error: state.error, retry } : { way: null, loaded: false, account: false, error: false, retry };
}


/** Hướng dẫn máy riêng: địa chỉ đầy đủ, dễ sao chép, và ba bước. Không dùng đường dẫn kỹ thuật trần. */
export function DeviceGuide({ name }: { name: string }) {
  const [url, setUrl] = useState("/vao");
  const [copied, setCopied] = useState("");
  const [local, setLocal] = useState(false);
  const [plainHttp, setPlainHttp] = useState(false);
  useEffect(() => { setUrl(`${window.location.origin}/vao`); const l = isLocalHost(window.location.hostname); setLocal(l); setPlainHttp(!l && window.location.protocol === "http:"); }, []);
  const port = typeof window === "undefined" ? "" : window.location.port;
  async function copy() {
    try { await navigator.clipboard.writeText(url); setCopied("Đã sao chép"); }
    catch { setCopied("Chọn địa chỉ rồi sao chép"); }
  }
  if (local) {
    // localhost: địa chỉ và các bước đăng nhập chưa dùng được. Chỉ cảnh báo và chỉ cách mở bằng địa chỉ mạng.
    return (
      <section className={a.guide} aria-label={`Cách ${name} đăng nhập`}>
        <p className="note" role="note">Địa chỉ này chỉ mở được trên chính máy này, máy của {name} sẽ không vào được. Hãy mở Lạc bằng địa chỉ mạng của máy này (dạng <span dir="ltr">http://192.168.x.x{port ? `:${port}` : ""}/vao</span>, xem trong phần Wi-Fi của máy), cả hai máy phải cùng một mạng Wi-Fi. Sau đó quay lại đây để xem địa chỉ và các bước đăng nhập.</p>
      </section>
    );
  }
  return (
    <section className={a.guide} aria-label={`Cách ${name} đăng nhập`}>
      <p className={a.kv}><Icon name="device" size={24} /><input className={`input ${a.addr}`} readOnly value={url} aria-label="Địa chỉ cho máy của bé" onFocus={(e) => e.currentTarget.select()} /></p>
      <button type="button" className="btn" onClick={() => void copy()}><Icon name="check" size={18} />Sao chép địa chỉ</button>
      {copied && <p className="note" role="status">{copied}</p>}
      <ol className={a.guideSteps}>
        <li>Mở địa chỉ trên máy của <span data-user-text="">{name}</span>{plainHttp ? " (cần HTTPS)" : ""}.</li>
        <li>Nhập tên đăng nhập và PIN của <span data-user-text="">{name}</span>.</li>
        <li>Bấm “Vào Lạc”.</li>
      </ol>
    </section>
  );
}
