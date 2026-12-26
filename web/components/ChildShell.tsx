"use client";
// docs/39: khu của con có bốn trang. Thanh dưới ở điện thoại, thanh bên ở máy tính. Xưởng và bài giảng mở bằng <dialog> nên tự che thanh.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ActArt, Scene, Tree } from "@/components/scene";
import { SystemBanners } from "./Banners";
import { HandBack } from "./HandBack";
import { Icon } from "./Icon";
import { AdultHelp } from "./lac/AdultHelp";
import s from "./lac/shell.module.css";

const TABS = [
  { href: "/", label: "Lạc", art: <img src="/lac/avatar.webp" alt="" aria-hidden="true" width={40} height={40} /> },
  { href: "/hom-nay", label: "Hôm nay", art: <Sun /> },
  { href: "/tro-cua-con", label: "Trò của con", art: <ActArt kind="tro" size={40} /> },
  { href: "/lon-len", label: "Lớn lên", art: <Tree skill="toan" stage={3} size={40} /> },
];

export function ChildShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const home = path === "/";
  const tab = TABS.some((t) => t.href === path);
  const [adult, setAdult] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className={`shell child-theme ${s.shell}`}>
      <main className={`${s.main} ${home ? s.bare : ""}`} id="noi-dung" tabIndex={-1}>
        {tab && <Scene variant="full" />}
        <SystemBanners />
        {home ? children : (
          <div className={s.page}>
            <header className={s.head}>
              {!tab && <Link href="/" className={s.back}><Icon name="back" size={20} />Về Lạc</Link>}
              <span className={s.grow} />
              <button type="button" className={s.round} aria-label="Tìm người lớn" title="Tìm người lớn" onClick={() => setAdult(true)}><Icon name="family" size={24} /></button>
              <HandBack onError={setError} />
            </header>
            {error && <p role="alert" className={s.alert}>{error}</p>}
            {children}
          </div>
        )}
      </main>
      <nav className={s.nav} aria-label="Các trang của con">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={s.tab} aria-current={path === t.href ? "page" : undefined}>
            <span aria-hidden="true">{t.art}</span>
            <b>{t.label}</b>
          </Link>
        ))}
      </nav>
      {adult && <AdultHelp onClose={() => setAdult(false)} />}
    </div>
  );
}

function Sun() {
  return (
    <svg viewBox="0 0 64 64" width="40" height="40" aria-hidden="true">
      <g stroke="#33170d" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 4v8M10 14l6 6M54 14l-6 6M2 34h8M54 34h8" fill="none" />
        <path d="M14 44a18 18 0 0 1 36 0Z" fill="#ffc53d" />
        <path d="M4 50q14-8 28 0t28 0v8H4Z" fill="#8cbc4c" />
      </g>
    </svg>
  );
}
