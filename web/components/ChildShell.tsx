"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSlidingPill } from "@/lib/motion";
import { Icon, type IconName } from "./Icon";
import { SystemBanners } from "./Banners";
import r from "./child/rail.module.css";

// Năm mục, Chơi ở giữa (docs/33). Soạn cặp mở từ Nhà nên thuộc “Nhà”; lịch sử và Về Lạc thuộc “Của tớ”.
const nav: { href: string; icon: IconName; label: string; short: string; also: string[] }[] = [
  { href: "/", icon: "home", label: "Nhà, trang chính", short: "Nhà", also: ["/chuan-bi-cap"] },
  { href: "/hoi-bai", icon: "bookOpen", label: "Hỏi bài", short: "Hỏi bài", also: [] },
  { href: "/choi", icon: "smileStar", label: "Chơi với Lạc", short: "Chơi", also: [] },
  { href: "/viec-hom-nay", icon: "tasks", label: "Việc hôm nay", short: "Việc", also: [] },
  { href: "/tien-bo", icon: "bookHeart", label: "Của tớ", short: "Của tớ", also: ["/gioi-thieu"] },
];

export function ChildShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const railRef = useRef<HTMLElement>(null);
  const { ready, style } = useSlidingPill(railRef, 'a[aria-current="page"]', [path]);
  const [animatePill, setAnimatePill] = useState(false);

  // Enable sliding transitions only after the first measured position paints so the pill never flies from (0,0) on mount.
  useEffect(() => {
    if (!ready) {
      setAnimatePill(false);
      return;
    }
    const raf = window.requestAnimationFrame(() => setAnimatePill(true));
    return () => window.cancelAnimationFrame(raf);
  }, [ready]);

  return (
    <div className="shell child-theme">
      <nav ref={railRef} className={`rail ${r.rail} ${ready ? r.hasPill : ""}`} aria-label="Điều hướng">
        <span
          aria-hidden="true"
          className={`${r.pill} ${ready ? r.pillReady : ""} ${animatePill ? r.pillAnimate : ""}`}
          style={style}
        />
        {nav.map((n) => {
          const active = path === n.href || [...(n.href === "/" ? [] : [n.href]), ...n.also].some((h) => path === h || path.startsWith(h + "/"));
          return (
            <Link key={n.href} href={n.href} className={`navlink ${n.href === "/choi" ? "play" : ""} ${active ? "active" : ""}`} aria-label={n.label} title={n.label} aria-current={active ? "page" : undefined}>
              {n.href === "/choi" ? <span className="play-dot"><Icon name={n.icon} size={28} /></span> : <Icon name={n.icon} size={24} />}<span className="rail-label">{n.short}</span>
            </Link>
          );
        })}
      </nav>
      <main className="main" id="noi-dung" tabIndex={-1}>
        <SystemBanners />
        <div className="child-col">{children}</div>
      </main>
    </div>
  );
}
