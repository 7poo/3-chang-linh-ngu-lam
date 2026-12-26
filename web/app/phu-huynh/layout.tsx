"use client";
// Khu ba mẹ (docs/39): ba mục Hôm nay, Hành trình, Gia đình; thanh dưới ở điện thoại, thanh bên ở máy tính; nút đưa máy luôn thấy.
// Đăng ký, đăng nhập và thiết lập là các màn riêng, không có thanh mục.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SystemBanners } from "@/components/Banners";
import { Loading } from "@/components/ui";
import { AuthStage } from "@/components/welcome/AuthStage";
import { useStore } from "@/lib/store";
import { ParentNav } from "./_components/ParentNav";
import { PendingDeletions } from "./_components/PendingDeletions";
import m from "./me.module.css";

const HOME = "/phu-huynh";
const LOGIN = "/phu-huynh/dang-nhap";
const START = "/phu-huynh/bat-dau";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { mode, auth, ready, children: kids, switchToParent } = useStore();
  const [error, setError] = useState("");
  const demo = mode === "demo";
  const isLogin = path === LOGIN;
  // Chưa đăng nhập hoặc tab chưa nhập PIN (R4-01): vào thẳng ô đăng nhập, không chặn thêm màn nào.
  const locked = !demo && (auth.status === "changed" || (ready && auth.status === "anonymous"));
  const needsChild = !demo && auth.status === "parent" && ready && kids.length === 0 && path === HOME;
  useEffect(() => { if (locked && !isLogin) router.replace(LOGIN); }, [locked, isLogin, router]);
  useEffect(() => { if (needsChild) router.replace(START); }, [needsChild, router]);

  // Đăng nhập, thiết lập và các màn chặn dùng sân khấu toàn màn; các trang chính là nền kem phẳng (docs/40).
  const frame = (body: React.ReactNode, staged = false) => (
    <div className={`parent-theme ${m.me} ${staged ? "" : m.withNav}`}>
      {!staged && <ParentNav />}
      <main className={staged ? m.staged : m.page} id="noi-dung" tabIndex={-1}>{body}</main>
    </div>
  );
  if (isLogin) return frame(children, true);

  if (!demo && auth.status === "child") {
    // Máy đang là của con: phải kết thúc phiên của con rồi mới tới ô PIN.
    return frame(
      <AuthStage mood="think">
        <h1>Khu này của ba mẹ</h1>
        <button type="button" className={m.primary} onClick={async () => { const failed = await switchToParent(); if (failed) setError(failed); else router.replace(LOGIN); }}>Ba mẹ nhập mã PIN</button>
        {error && <p className="error" role="alert">{error}</p>}
        <Link className={m.link} href="/">Quay lại màn hình của con</Link>
      </AuthStage>, true,
    );
  }
  // Đổi con thì việc tải lại (ready tạm false): giữ khung, từng khối tự hiện khung chờ.
  const keep = !demo && auth.status === "parent" && kids.length > 0;
  if (locked || needsChild || (!ready && !keep)) {
    return frame(<div role="status"><AuthStage mood="think"><Loading>Đang mở…</Loading></AuthStage></div>, true);
  }
  return frame(
    <>
      <SystemBanners hideLoadError={path === HOME} />
      {!demo && <PendingDeletions />}
      {children}
    </>,
    path === START,
  );
}
