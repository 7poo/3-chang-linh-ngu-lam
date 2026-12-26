"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { isLocalHost } from "@/lib/onboarding";
import a from "../phA.module.css";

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
