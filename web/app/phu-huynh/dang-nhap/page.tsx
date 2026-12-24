"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { InfoButton } from "@/components/visual/InfoSheet";
import { useStore } from "@/lib/store";
import { useParentSession } from "../_components/session";
import styles from "../parent.module.css";
import a from "../phA.module.css";

const DEMO_CODE = "1234";

export default function ParentLogin() {
  return <Suspense fallback={<main className={`stack ${styles.login}`} id="noi-dung"><Loading>Đang mở…</Loading></main>}><Choose /></Suspense>;
}

function Choose() {
  const { mode, ready } = useStore();
  if (mode === "demo") return <DemoLogin />;
  if (!ready) return <main className={`stack ${styles.login}`} id="noi-dung"><Loading>Đang kiểm tra phiên…</Loading></main>;
  return <ApiLogin />;
}

function ApiLogin() {
  const router = useRouter();
  const { login, register, busy, authNotice, clearAuthNotice, auth, children } = useStore();
  // PH06: ?mode=register mở thẳng form tạo mới; còn lại mở form đăng nhập.
  const [tab, setTab] = useState<"vao" | "moi">(useSearchParams().get("mode") === "register" ? "moi" : "vao");
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [family, setFamily] = useState("");
  const [error, setError] = useState("");

  // Đã đăng nhập: không bắt nhập lại, đưa tới việc kế tiếp.
  if (auth.status === "parent") {
    return (
      <main className={`stack ${styles.login}`} id="noi-dung">
        <h1>Ba mẹ đã đăng nhập</h1>
        <Link className="btn primary block" href={children.length ? "/phu-huynh" : "/phu-huynh/bat-dau"}>{children.length ? "Vào khu ba mẹ" : "Tạo hồ sơ cho con"}</Link>
      </main>
    );
  }
  const creating = tab === "moi";
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    clearAuthNotice();
    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(name.trim())) return setError("Tên đăng nhập gồm 3–40 ký tự: chữ không dấu, số, dấu chấm, gạch dưới hoặc gạch ngang.");
    if (creating) {
      if (!/^\d{6,12}$/.test(pin)) return setError("Mã PIN gồm 6–12 chữ số.");
      if (!family.trim()) return setError("Hãy nhập tên gia đình, ví dụ “Nhà Mai”.");
    } else if (!pin) return setError("Hãy nhập mã PIN.");
    setError("");
    const failed = creating ? await register(name, pin, family) : await login(name, pin);
    if (failed) { setError(failed); return; }
    router.replace(creating ? "/phu-huynh/bat-dau" : "/phu-huynh");
  }

  return (
    <main className={`stack ${styles.login}`} id="noi-dung">
      <div className={a.loginHead}>
        <Lac pose="welcome" size={88} />
        <h1>{creating ? "Tạo tài khoản" : "Ba mẹ đăng nhập"}</h1>
      </div>
      {authNotice && <p className="note" role="status">{authNotice}</p>}
      {auth.status === "changed" && <p className="note" role="status">{auth.storage ? "Trình duyệt chặn lưu tạm. Nhập lại PIN để vào." : auth.fresh ? "Tab mới. Nhập PIN một lần để vào." : "Phiên trên máy này vừa thay đổi. Nhập lại PIN để vào."}</p>}
      <div className={a.seg} role="group" aria-label="Đăng nhập hoặc tạo mới">
        <button type="button" aria-pressed={!creating} onClick={() => { setTab("vao"); setError(""); }}>Đăng nhập</button>
        <button type="button" aria-pressed={creating} onClick={() => { setTab("moi"); setError(""); }}>Tạo mới</button>
      </div>
      <form className="stack" onSubmit={submit} noValidate>
        <label className={a.field}>
          <span className={a.fieldIcon}><Icon name="user" size={22} />Tên đăng nhập</span>
          <input className="input" autoComplete="username" autoCapitalize="none" value={name} maxLength={40} onChange={(e) => { setName(e.target.value); setError(""); }} />
        </label>
        <div className={a.field}>
          <div className={a.fieldIcon}>
            <label htmlFor="ph-pin" className={a.fieldIcon}><Icon name="lock" size={22} />Mã PIN</label>
            {creating && <InfoButton title="Mã PIN"><p>6–12 chữ số. PIN chỉ để mở khu ba mẹ trên máy này. Đừng dùng mật khẩu thật ở nơi khác.</p></InfoButton>}
          </div>
          <input id="ph-pin" className={`input ${a.pinBox}`} type="password" inputMode="numeric" autoComplete={creating ? "new-password" : "current-password"} maxLength={12}
            value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setError(""); }} />
        </div>
        {creating && (
          <label className={a.field}>
            <span className={a.fieldIcon}><Icon name="family" size={22} />Tên gia đình</span>
            <input className="input" value={family} maxLength={60} placeholder="Nhà Mai" onChange={(e) => { setFamily(e.target.value); setError(""); }} />
          </label>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className={`btn primary ${a.cta}`} disabled={busy}>{busy ? "Đang kiểm tra…" : creating ? "Tạo tài khoản" : "Đăng nhập"}</button>
      </form>
      <Link href="/" className="btn ghost">Màn của con</Link>
    </main>
  );
}

function DemoLogin() {
  const router = useRouter();
  const { unlock } = useParentSession();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  return (
    <main className={`stack ${styles.login}`} id="noi-dung">
      <div className={a.loginHead}><Lac pose="welcome" size={88} /><h1>Khu ba mẹ</h1></div>
      <p className="note">Demo. Mã thử: <strong>{DEMO_CODE}</strong></p>
      <form className="stack" onSubmit={(e) => {
        e.preventDefault();
        if (code.trim() !== DEMO_CODE) return setError(`Mã chưa đúng. Mã thử là ${DEMO_CODE}.`);
        unlock();
        router.replace("/phu-huynh");
      }}>
        <label className={a.field}>
          <span className={a.fieldIcon}><Icon name="lock" size={22} />Mã</span>
          <input className={`input ${a.pinBox}`} inputMode="numeric" autoComplete="off" maxLength={4} value={code}
            aria-invalid={!!error} onChange={(e) => { setCode(e.target.value); setError(""); }} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className={`btn primary ${a.cta}`}>Mở</button>
      </form>
      <Link href="/" className="btn ghost">Màn của con</Link>
    </main>
  );
}
