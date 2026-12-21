"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useStore, type Session } from "@/lib/store";
import { Icon, type IconName } from "./Icon";
import { Lac } from "./Lac";

const nav: { href: string; icon: IconName; label: string }[] = [
  { href: "/", icon: "home", label: "Trang chính" },
  { href: "/hoi-bai", icon: "plus", label: "Hỏi bài mới" },
  { href: "/viec-hom-nay", icon: "tasks", label: "Việc hôm nay" },
  { href: "/tien-bo", icon: "chart", label: "Tiến bộ của con" },
  { href: "/gioi-thieu", icon: "shield", label: "Lạc là ai, ba mẹ thấy gì" },
];

function group(s: Session) {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(s.startedAt).setHours(0, 0, 0, 0)) / 86400000);
  return days <= 0 ? "Hôm nay" : days === 1 ? "Hôm qua" : "Trước đó";
}

export function ChildShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { sessions, child } = useStore();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const found = sessions.filter((s) => s.title.toLocaleLowerCase("vi").includes(query.trim().toLocaleLowerCase("vi")));

  return (
    <div className="shell">
      <nav className="rail" aria-label="Điều hướng">
        {nav.map((n) => {
          const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} className={`icon-btn ${active ? "active" : ""}`} aria-label={n.label} title={n.label} aria-current={active ? "page" : undefined}>
              <Icon name={n.icon} />
            </Link>
          );
        })}
        <button type="button" className="icon-btn panel-toggle" aria-label="Lịch sử" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name="history" />
        </button>
        <span className="spacer" />
        <Link href="/phu-huynh/dang-nhap" className="avatar-dot" aria-label={`Hồ sơ của ${child.nickname}. Vào khu phụ huynh`} title="Khu phụ huynh">
          {child.nickname.charAt(0).toUpperCase()}
        </Link>
      </nav>

      <main className="main" id="noi-dung">{children}</main>

      <aside className={`panel ${open ? "open" : ""}`} aria-label="Lịch sử của con">
        <div className="row between">
          <h2>Lịch sử</h2>
          {open && <button type="button" className="icon-btn" aria-label="Đóng lịch sử" onClick={() => setOpen(false)}><Icon name="close" /></button>}
        </div>
        <label>
          <span className="sr-only">Tìm trong lịch sử</span>
          <input className="input" placeholder="Tìm kiếm" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="panel-scroll">
          {found.length === 0 && <p className="muted small">Chưa có mục nào.</p>}
          {["Hôm nay", "Hôm qua", "Trước đó"].map((g) => {
            const items = found.filter((s) => group(s) === g);
            if (!items.length) return null;
            return (
              <section key={g} className="stack" style={{ gap: 8 }}>
                <h2>{g}</h2>
                {items.map((s) => (
                  <div key={s.id} className="history-item">
                    <span>{s.title}</span>
                    <span className="muted" title={s.kind === "cap" ? "Chuẩn bị cặp" : "Hỏi bài"}>
                      <Icon name={s.kind === "cap" ? "bag" : "math"} size={16} />
                    </span>
                  </div>
                ))}
              </section>
            );
          })}
        </div>
        <Lac pose="welcome" size={140} className="panel-lac" />
      </aside>
    </div>
  );
}
