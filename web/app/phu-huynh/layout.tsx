"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { ParentSession } from "./_components/session";
import styles from "./parent.module.css";

const LOGIN = "/phu-huynh/dang-nhap";
const nav: { href: string; icon: IconName; label: string }[] = [
  { href: "/phu-huynh", icon: "home", label: "Tổng quan" },
  { href: "/phu-huynh/giao-viec", icon: "plus", label: "Giao việc" },
  { href: "/phu-huynh/tien-bo", icon: "chart", label: "Tiến bộ" },
  { href: "/phu-huynh/ho-so", icon: "shield", label: "Hồ sơ và dữ liệu" },
];

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [unlocked, setUnlocked] = useState(false);
  // Đang rời khu phụ huynh: khóa nhưng không chuyển hướng về trang đăng nhập.
  const leaving = useRef(false);
  const isLogin = path === LOGIN;

  useEffect(() => {
    if (!unlocked && !isLogin && !leaving.current) router.replace(LOGIN);
  }, [unlocked, isLogin, router]);

  const session = { unlock: () => { leaving.current = false; setUnlocked(true); } };

  if (isLogin) return <ParentSession.Provider value={session}>{children}</ParentSession.Provider>;
  if (!unlocked) return <p className="center muted" role="status">Khu phụ huynh đang khóa.</p>;

  return (
    <div className="parent">
      <nav className={`parent-nav ${styles.nav}`} aria-label="Khu phụ huynh">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined}>
            <Icon name={n.icon} size={20} />{n.label}
          </Link>
        ))}
        <button type="button" onClick={() => { leaving.current = true; setUnlocked(false); router.push("/"); }}>
          <Icon name="lock" size={20} />Về màn hình của con
        </button>
        <div className={`nav-extra stack ${styles.extra}`}>
          <Lac pose="avatar" size={64} />
          <p className="muted small">Bản thử, dữ liệu giả. Khu này khóa lại khi ba mẹ rời đi hoặc tải lại trang.</p>
        </div>
      </nav>
      <main className="parent-main">{children}</main>
    </div>
  );
}
