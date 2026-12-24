"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { SystemBanners } from "@/components/Banners";
import { Lac } from "@/components/Lac";
import { Loading } from "@/components/ui";
import { useStore } from "@/lib/store";
import { ParentSession } from "./_components/session";
import { PendingDeletions } from "./_components/PendingDeletions";
import styles from "./parent.module.css";
import a from "./phA.module.css";

const LOGIN = "/phu-huynh/dang-nhap";
const START = "/phu-huynh/bat-dau";
// PH1: bốn mục có cả biểu tượng và chữ. "Tài khoản của con" và "Giao máy" nằm trong Gia đình (đường dẫn cũ giữ nguyên).
const nav: { href: string; icon: IconName; label: string; also?: string[] }[] = [
  { href: "/phu-huynh", icon: "calendar", label: "Hôm nay", also: ["/phu-huynh/viec"] },
  { href: "/phu-huynh/tien-bo", icon: "chart", label: "Tiến bộ" },
  { href: "/phu-huynh/giao-viec", icon: "plus", label: "Giao việc" },
  { href: "/phu-huynh/ho-so", icon: "family", label: "Gia đình", also: ["/phu-huynh/giao-may", "/phu-huynh/bat-dau"] },
];

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const store = useStore();
  const { mode, auth, ready, children: kids, activeChildId, setActiveChild, logout, switchToParent, child } = store;
  const [unlocked, setUnlocked] = useState(false);
  const [endError, setEndError] = useState("");
  // Chế độ demo: đang rời khu phụ huynh thì khóa nhưng không chuyển hướng về trang đăng nhập.
  const leaving = useRef(false);
  const isLogin = path === LOGIN;
  const demo = mode === "demo";
  const authed = demo ? unlocked : auth.status === "parent";
  const needsChild = !demo && authed && ready && kids.length === 0 && path !== START && path !== "/phu-huynh/ho-so";

  useEffect(() => {
    if (demo ? !unlocked && !isLogin && !leaving.current : ready && auth.status === "anonymous" && !isLogin) router.replace(LOGIN);
  }, [demo, unlocked, isLogin, router, ready, auth.status]);
  useEffect(() => { if (needsChild) router.replace(START); }, [needsChild, router]);

  const session = { unlock: () => { leaving.current = false; setUnlocked(true); } };
  if (isLogin) return <ParentSession.Provider value={session}><div className="parent-theme">{children}</div></ParentSession.Provider>;

  if (!demo && auth.status === "changed") {
    // R4-01: tab này vừa bị đổi danh tính từ tab khác. Không tự vào khu ba mẹ; phải xác thực lại bằng PIN.
    return (
      <div className="parent-theme"><main className="stack center login" id="noi-dung" role="alert" style={{ alignItems: "center" }}>
        <Lac pose="welcome" size={96} />
        <h1>{auth.fresh ? "Ba mẹ nhập mã PIN để vào" : "Phiên đã thay đổi"}</h1>
        <p className="muted" data-gate={auth.storage ? "storage" : auth.fresh ? "fresh" : "changed"}>{auth.storage ? "Trình duyệt chặn lưu tạm. Nhập lại PIN để vào." : auth.fresh ? "Tab mới. Con không tự vào khu ba mẹ được." : "Phiên vừa thay đổi. Nhập lại PIN để vào."}</p>
        <Link className="btn primary block" href={LOGIN}>Nhập mã PIN</Link>
        <Link className="btn block" href="/">Về trang chủ</Link>
      </main></div>
    );
  }
  if (!demo && auth.status === "child") {
    return (
      <div className="parent-theme"><main className="stack center login" id="noi-dung" style={{ alignItems: "center" }}>
        <Lac pose="welcome" size={96} />
        <h1>Khu này dành cho ba mẹ</h1>
        <p className="muted">Nhập lại PIN để vào.</p>
        <button type="button" className="btn primary block" onClick={async () => { const failed = await switchToParent(); if (failed) setEndError(failed); else router.replace(LOGIN); }}>Ba mẹ nhập mã PIN</button>
        {endError && <p className="error" role="alert">{endError}</p>}
        <Link className="btn block" href="/">Quay lại màn hình của con</Link>
      </main></div>
    );
  }
  // Đổi trẻ làm việc tải lại (ready tạm thời false): giữ nguyên khung (đầu trang, thanh dưới), từng trang tự hiện khung chờ.
  const keepShell = !demo && auth.status === "parent" && kids.length > 0;
  if (!authed || needsChild || (!ready && !keepShell)) {
    return (
      <div className="parent-theme"><div className="stack login" role="status">
        <Loading>{demo ? "Đang chuyển tới màn nhập mã…" : "Đang mở…"}</Loading>
        <Link className="btn" href="/">Về màn hình của con</Link>
      </div></div>
    );
  }
  // PH09: thiết lập lần đầu là luồng riêng, không thanh điều hướng, không menu, không tên con (trang tự có nút quay lại, chấm tiến độ, lối thoát).
  if (path === START && !demo) {
    return (
      <div className="parent-theme"><main className={`parent-main ${a.obMain}`} id="noi-dung" tabIndex={-1}>
        {endError && <p className="error" role="alert">{endError}</p>}
        {children}
      </main></div>
    );
  }
  const active = (n: (typeof nav)[number]) => {
    if (n.href === "/phu-huynh") return path === n.href || path.startsWith("/phu-huynh/viec/");
    return [n.href, ...(n.also ?? [])].some((h) => path === h || path.startsWith(h + "/"));
  };
  const kidName = child.nickname;

  return (
    <div className="parent">
      <nav className={`parent-nav ${styles.nav}`} aria-label="Khu phụ huynh">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={active(n) ? "page" : undefined}>
            <Icon name={n.icon} size={24} /><span>{n.label}</span>
          </Link>
        ))}
        {demo && (
          <button type="button" onClick={() => { leaving.current = true; setUnlocked(false); router.push("/"); }}>
            <Icon name="device" size={24} /><span>Màn của con</span>
          </button>
        )}
        <div className={`nav-extra stack ${styles.extra}`}><Lac pose="avatar" size={64} /></div>
      </nav>
      <main className="parent-main" id="noi-dung" tabIndex={-1}>
        <header className={a.top}>
          <span className={a.avatar}>
            <Lac pose="avatar" size={40} />
            <span className={a.shield} aria-hidden="true"><Icon name="shield" size={12} /></span>
          </span>
          <span className="sr-only">{demo ? "Khu ba mẹ (demo)" : "Khu ba mẹ"}</span>
          {!demo && kids.length > 1 ? (
            <span className={a.who}>
              <select className={a.kidSelect} value={activeChildId ?? ""} onChange={(e) => setActiveChild(e.target.value)} aria-label="Chọn con đang xem">
                {kids.map((k) => <option key={k.id} value={k.id} data-user-text="">{k.nickname}</option>)}
              </select>
              <span className={a.caret} aria-hidden="true"><Icon name="chevron" size={16} /></span>
            </span>
          ) : <strong className={a.kidName} data-user-text="">{kidName}</strong>}
          <span className="grow" />
          {demo && <span className="chip">Demo</span>}
          {!demo && <Link href="/phu-huynh/giao-may" className={a.iconBtn} aria-label="Giao máy"><Icon name="device" size={24} /></Link>}
          <HeaderMenu demo={demo} onLogout={async () => { setEndError(""); const failed = await logout(); if (failed) setEndError(failed); else router.replace(LOGIN); }} />
        </header>
        {endError && <p className="error" role="alert">{endError}</p>}
        <SystemBanners hideLoadError={path === "/phu-huynh"} />
        {!demo && <PendingDeletions />}
        {children}
      </main>
    </div>
  );
}

/** Menu ⋯ ở đầu trang: đăng xuất (và, ở chế độ demo, lời nhắc dữ liệu giả). Đóng bằng Esc hoặc chạm ra ngoài; trả tiêu điểm về nút mở. */
function HeaderMenu({ demo, onLogout }: { demo: boolean; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div className={a.menuWrap} ref={box}>
      <button type="button" ref={btn} className={a.iconBtn} aria-label="Menu" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>
      {open && (
        <div className={a.menu}>
          {demo
            ? <p className={a.menuNote}>Dữ liệu giả. Khóa lại khi tải lại trang.</p>
            : <button type="button" className={a.menuItem} onClick={() => { setOpen(false); onLogout(); }}><Icon name="logout" size={20} />Đăng xuất</button>}
        </div>
      )}
    </div>
  );
}
