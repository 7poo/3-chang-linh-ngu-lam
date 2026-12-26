"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { markWelcomeSeen, welcomeSeen } from "@/lib/onboarding";
import { ChildLoginForm } from "./ChildLoginForm";
import { Loading } from "./ui";
import { AuthStage, type Mood } from "./welcome/AuthStage";
import { Welcome } from "./welcome/Welcome";

/** Chế độ api: khu của con chỉ mở khi máy chủ xác nhận phiên của con. Mọi trường hợp khác có đường đi tiếp rõ ràng. */
export function ChildGate({ children }: { children: React.ReactNode }) {
  const { mode, auth, ready, authNotice, children: kids, loadError, reload } = useStore();
  const path = usePathname();
  // PH13: thiết bị đã có phiên (ba mẹ hoặc con) hoặc đã bấm qua trang chào thì không giới thiệu lại.
  const [seen, setSeen] = useState(() => welcomeSeen());
  useEffect(() => { if (auth.status === "parent" || auth.status === "child") markWelcomeSeen(); }, [auth.status]);
  const pass = () => { markWelcomeSeen(); setSeen(true); };
  if (mode === "demo" || auth.status === "child") return <>{children}</>;
  const box = (title: string, body: React.ReactNode, actions: React.ReactNode, mood: Mood = "hi") => (
    <main id="noi-dung" role="status">
      <AuthStage mood={mood}>
        <div className="gate stack center">
          <h1>{title}</h1>
          {body}
          <div className="stack gate-actions">{actions}</div>
        </div>
      </AuthStage>
    </main>
  );
  if (loadError && auth.status === "loading") return box("Chưa mở được Lạc", <p className="error" role="alert">{loadError}</p>, <button type="button" className="btn primary block" onClick={() => void reload()}>Thử lại</button>, "oops");
  if (!ready || auth.status === "loading") return <main id="noi-dung"><AuthStage mood="think"><Loading>Đang mở Lạc…</Loading></AuthStage></main>;
  if (auth.status === "changed") {
    // R4-01: không đưa đường vào khu ba mẹ. Muốn vào phải nhập lại PIN ở trang đăng nhập.
    return box("Phiên đã thay đổi",
      <p className="muted">Máy này vừa được đăng nhập ở một tab khác. Mình đã tạm khóa để giữ an toàn. Chỉ ba mẹ nhập lại mã PIN mới mở tiếp được.</p>,
      <>
        <Link className="btn primary block" href="/phu-huynh/dang-nhap">Ba mẹ nhập mã PIN</Link>
        {path !== "/" && <Link className="btn block" href="/">Về trang chủ</Link>}
      </>, "think");
  }
  if (auth.status === "parent") {
    return box("Máy đang ở phần của ba mẹ",
      <p className="muted">Ba mẹ bấm “Đưa máy cho con” là con vào được.</p>,
      <Link className="btn primary block" href={kids.length ? "/phu-huynh" : "/phu-huynh/bat-dau"}>Về khu ba mẹ</Link>);
  }
  if (!seen && !authNotice && auth.status === "anonymous" && path === "/") return <Welcome onPass={pass} onChild={pass} />;
  // Máy của bé (thiết bị riêng): đăng nhập bằng tài khoản của bé, khác hẳn tài khoản ba mẹ.
  return box(authNotice ? "Cần ba mẹ giúp một chút" : "Chào mừng đến với Lạc",
    <>
      {!authNotice && <p className="muted">Lạc là bạn đồng hành học tập. Con đăng nhập bằng tài khoản của con để vào.</p>}
      <ChildLoginForm notice={authNotice} />
    </>,
    <>
      <p className="muted small center">Dành cho ba mẹ</p>
      <Link className="btn block" href="/phu-huynh/dang-nhap">Ba mẹ đăng nhập</Link>
      <Link className="btn ghost block" href="/phu-huynh/dang-nhap?mode=register">Tạo tài khoản cho gia đình</Link>
      {!authNotice && path === "/" && <button type="button" className="btn ghost block" onClick={() => setSeen(false)}>Xem Lạc làm được gì</button>}
    </>);
}
