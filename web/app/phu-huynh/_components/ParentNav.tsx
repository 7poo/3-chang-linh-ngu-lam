"use client";
// Ba mục của khu ba mẹ (docs/39) và nút đưa máy, luôn thấy ở mọi trang.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/Icon";
import { TaskArt, Tree } from "@/components/scene";
import { plainName } from "@/components/journey/parent/name";
import { useStore } from "@/lib/store";
import m from "../me.module.css";
import { useHandOver } from "./handOver";

const Sun = () => (
  <svg width="32" height="32" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M32 3v10M32 51v10M3 32h10M51 32h10M11 11l8 8M45 45l8 8M53 11l-8 8M19 45l-8 8" stroke="#e8912c" strokeWidth="6" strokeLinecap="round" />
    <circle cx="32" cy="32" r="16" fill="#ffc94a" stroke="#33170d" strokeWidth="3.5" />
  </svg>
);

const ITEMS: { href: string; label: string; art: React.ReactNode }[] = [
  { href: "/phu-huynh", label: "Hôm nay", art: <Sun /> },
  { href: "/phu-huynh/hanh-trinh", label: "Hành trình", art: <Tree skill="toan" stage={3} size={32} /> },
  { href: "/phu-huynh/cai-dat", label: "Gia đình", art: <TaskArt category="gia_dinh" size={32} /> },
];

export function ParentNav() {
  const path = usePathname();
  const { child, activeChildId, children: kids, mode } = useStore();
  const hand = useHandOver();
  return (
    <nav className={m.nav} aria-label="Khu của ba mẹ">
      <span className={m.navBrand} aria-hidden="true"><img src="/lac/avatar.webp" alt="" />Lạc</span>
      {ITEMS.map((i) => (
        <Link key={i.href} href={i.href} className={m.navItem} aria-current={path === i.href || (i.href !== "/phu-huynh" && path.startsWith(`${i.href}/`)) ? "page" : undefined}>{i.art}<span>{i.label}</span></Link>
      ))}
      {(mode === "demo" || kids.length > 0) && (
        <button type="button" className={m.navHand} disabled={hand.busy} onClick={() => void hand.give(activeChildId)} aria-label={`Đưa máy cho ${plainName(child.nickname)}`}>
          <i aria-hidden="true"><Icon name="play" size={24} strokeWidth={2.6} /></i>
          <span className={m.navHandShort} aria-hidden="true">Đưa máy</span>
          <span className={m.navHandFull} aria-hidden="true">Đưa máy cho <span data-user-text="">{plainName(child.nickname)}</span></span>
        </button>
      )}
      {hand.error && <p className={`error ${m.navError}`} role="alert">{hand.error}</p>}
    </nav>
  );
}
