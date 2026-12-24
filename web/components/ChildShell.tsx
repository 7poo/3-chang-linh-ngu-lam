"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";
import { SystemBanners } from "./Banners";

// Bốn mục (BE02). Chi tiết việc và soạn cặp thuộc “Việc”; lịch sử và Về Lạc thuộc “Của tớ”.
const nav: { href: string; icon: IconName; label: string; short: string; also: string[] }[] = [
  { href: "/", icon: "home", label: "Nhà, trang chính", short: "Nhà", also: [] },
  { href: "/hoi-bai", icon: "plus", label: "Hỏi bài", short: "Hỏi bài", also: [] },
  { href: "/viec-hom-nay", icon: "tasks", label: "Việc hôm nay", short: "Việc", also: ["/chuan-bi-cap"] },
  { href: "/tien-bo", icon: "bookHeart", label: "Của tớ", short: "Của tớ", also: ["/gioi-thieu"] },
];

export function ChildShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="shell child-theme">
      <nav className="rail" aria-label="Điều hướng">
        {nav.map((n) => {
          const active = n.href === "/" ? path === "/" : [n.href, ...n.also].some((h) => path === h || path.startsWith(h + "/"));
          return (
            <Link key={n.href} href={n.href} className={`navlink ${active ? "active" : ""}`} aria-label={n.label} title={n.label} aria-current={active ? "page" : undefined}>
              <Icon name={n.icon} size={24} /><span className="rail-label">{n.short}</span>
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
