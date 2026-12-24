"use client";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useStore } from "@/lib/store";

/** Máy của bé: đăng nhập bằng tài khoản riêng của bé (tên đăng nhập + PIN 4–6 số do ba mẹ tạo). Không dùng tài khoản ba mẹ. */
export function ChildLoginForm({ notice }: { notice?: string | null }) {
  const { childLogin, busy } = useStore();
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Con gõ tên đăng nhập của con nhé, ví dụ “be-4821”.");
    if (!/^\d{4,6}$/.test(pin)) return setError("PIN của con gồm 4 đến 6 chữ số.");
    setError("");
    const failed = await childLogin(name, pin);
    if (failed) { setError(failed); setPin(""); }
  }

  return (
    <form className="stack child-login" onSubmit={submit} noValidate>
      {notice && <p className="note" role="alert">{notice}</p>}
      <label className="field">
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="user" size={22} />Tên của con</span>
        <input className="input big-input" value={name} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={40}
          placeholder="be-4821" onChange={(e) => { setName(e.target.value); setError(""); }} />
      </label>
      <label className="field">
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}><Icon name="lock" size={22} />PIN</span>
        <input className="input big-input pin-input" type="password" inputMode="numeric" pattern="[0-9]*" autoComplete="current-password" maxLength={6}
          value={pin} placeholder="••••" aria-describedby={error ? "child-login-error" : undefined}
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} />
      </label>
      {error && <p className="error" id="child-login-error" role="alert">{error}</p>}
      <button type="submit" className="btn primary block" disabled={busy}>{busy ? "Đang vào…" : "Vào Lạc"}</button>
    </form>
  );
}
