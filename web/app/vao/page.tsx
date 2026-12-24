"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lac } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { ChildLoginForm } from "@/components/ChildLoginForm";
import { useStore } from "@/lib/store";

/** Địa chỉ ngắn cho máy của con: /vao. Bé đăng nhập bằng tài khoản của bé. */
export default function Vao() {
  const router = useRouter();
  const { auth, ready, authNotice, mode } = useStore();
  useEffect(() => { if (auth.status === "child" || mode === "demo") router.replace("/"); }, [auth.status, mode, router]);
  if (!ready || auth.status === "loading" || auth.status === "child") return <main className="gate" id="noi-dung"><Loading>Đang mở Lạc…</Loading></main>;
  return (
    <main className="gate stack center" id="noi-dung">
      <Lac pose="welcome" size={110} />
      <h1>Vào Lạc</h1>
      {auth.status === "parent"
        ? <p className="note">Máy này là của ba mẹ. <Link href="/phu-huynh">Về khu ba mẹ</Link></p>
        : <ChildLoginForm notice={authNotice} />}
      <div className="stack gate-actions"><Link className="btn ghost block" href="/phu-huynh/dang-nhap">Ba mẹ đăng nhập</Link></div>
    </main>
  );
}
