"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useParentSession } from "../_components/session";
import styles from "../parent.module.css";

const DEMO_CODE = "1234";

export default function ParentLogin() {
  const router = useRouter();
  const { unlock } = useParentSession();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  return (
    <main className={`stack ${styles.login}`}>
      <h1>Khu phụ huynh</h1>
      <p className="note">Xác thực <strong>mô phỏng</strong> cho bản thử. Mã thử: <strong>{DEMO_CODE}</strong>. Không nhập mật khẩu thật.</p>
      <form className="card stack" onSubmit={(e) => {
        e.preventDefault();
        if (code.trim() !== DEMO_CODE) return setError(`Mã chưa đúng. Mã thử là ${DEMO_CODE}.`);
        unlock();
        router.replace("/phu-huynh");
      }}>
        <label className="field">
          Mã phụ huynh
          <input className="input" inputMode="numeric" autoComplete="off" maxLength={4} value={code}
            aria-invalid={!!error} onChange={(e) => { setCode(e.target.value); setError(""); }} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn primary block">Mở khu phụ huynh</button>
      </form>
      <p className="muted small">Bản thật phải xác thực phụ huynh và kiểm quyền ở phía máy chủ, không dựa vào giao diện này.</p>
      <Link href="/" className="btn">Về màn hình của con</Link>
    </main>
  );
}
