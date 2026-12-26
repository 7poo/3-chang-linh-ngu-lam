"use client";
// Đăng ký: tên đăng nhập và PIN. Trả máy: chỉ PIN (tên đăng nhập nhớ trên máy này). Máy chủ vẫn kiểm cả hai và khóa khi sai nhiều.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { Loading } from "@/components/ui";
import { AuthStage, type Mood } from "@/components/welcome/AuthStage";
import { rememberLogin, savedLogin } from "@/lib/onboarding";
import { useStore } from "@/lib/store";
import m from "../me.module.css";

export default function ParentLogin() {
  return <Suspense fallback={<Loading>Đang mở…</Loading>}><Form /></Suspense>;
}

function Form() {
  const router = useRouter();
  const { login, register, busy, ready, authNotice, clearAuthNotice, auth, mode } = useStore();
  const [creating, setCreating] = useState(useSearchParams().get("mode") === "register");
  const [name, setName] = useState("");
  const [known, setKnown] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { setKnown(savedLogin()); }, []);
  // Đang đăng nhập sẵn thì đi tiếp luôn.
  useEffect(() => { if (mode === "demo" || (auth.status === "parent" && !busy)) router.replace("/phu-huynh"); }, [auth.status, mode, busy, router]);
  if (!ready && !busy) return <Loading>Đang kiểm tra phiên…</Loading>;

  const pinOnly = !creating && !!known;
  // Lạc phản ứng theo việc đang làm: chào, nghĩ khi gõ PIN hay chờ máy chủ, lắc đầu khi có lỗi, nhảy lên khi vào được.
  const mood: Mood = error ? "oops" : auth.status === "parent" ? "yay" : busy || pin ? "think" : "hi";
  async function submit(e: FormEvent) {
    e.preventDefault();
    clearAuthNotice();
    const who = pinOnly ? known : name.trim();
    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(who)) return setError("Tên đăng nhập gồm 3–40 ký tự: chữ không dấu, số, dấu chấm, gạch.");
    if (creating ? !/^\d{6,12}$/.test(pin) : !pin) return setError(creating ? "Mã PIN gồm 6–12 chữ số." : "Ba mẹ nhập mã PIN nhé.");
    setError("");
    const failed = creating ? await register(who, pin, "Nhà mình") : await login(who, pin);
    if (failed) { setError(failed); setPin(""); return; }
    rememberLogin(who);
    router.replace(creating ? "/phu-huynh/bat-dau" : "/phu-huynh");
  }

  return (
    <AuthStage mood={mood}>
      <h1>{creating ? "Ba mẹ tạo tài khoản" : "Ba mẹ nhập PIN"}</h1>
      {authNotice && <p className={m.warn} role="status">{authNotice}</p>}
      <form className={m.form} onSubmit={submit} noValidate>
        {pinOnly ? <p className={m.who} data-user-text="">{known}</p> : (
          <label>Tên đăng nhập
            <input className={m.input} autoComplete="username" autoCapitalize="none" value={name} maxLength={40} onChange={(e) => { setName(e.target.value); setError(""); }} />
          </label>
        )}
        <label>{creating ? "Mã PIN, 6 số trở lên" : "Mã PIN"}
          <input className={`${m.input} ${m.pin}`} type="password" inputMode="numeric" autoComplete={creating ? "new-password" : "current-password"} maxLength={12} value={pin} autoFocus={pinOnly}
            onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setError(""); }} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className={m.primary} disabled={busy}>{busy ? "Đang kiểm tra…" : creating ? "Tạo tài khoản" : "Vào"}</button>
      </form>
      {pinOnly && <button type="button" className={m.link} onClick={() => { setKnown(""); setError(""); }}>Tài khoản khác</button>}
      {!pinOnly && <button type="button" className={m.link} onClick={() => { setCreating(!creating); setError(""); setPin(""); }}>{creating ? "Đã có tài khoản" : "Tạo tài khoản mới"}</button>}
      <Link href="/" className={m.link}>Màn của con</Link>
    </AuthStage>
  );
}
