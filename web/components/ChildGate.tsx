"use client";
import { readerReady } from "@/lib/reader";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { markWelcomeSeen, welcomeSeen } from "@/lib/onboarding";
import { Icon, type IconName } from "./Icon";
import { Lac } from "./Lac";
import { ChildLoginForm } from "./ChildLoginForm";
import { Loading } from "./ui";

/** Chế độ api: khu của con chỉ mở khi máy chủ xác nhận phiên của con. Mọi trường hợp khác có đường đi tiếp rõ ràng. */
export function ChildGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { mode, auth, ready, authNotice, children: kids, loadError, reload } = useStore();
  const path = usePathname();
  // PH13: thiết bị đã có phiên (ba mẹ hoặc con) hoặc đã bấm qua trang chào thì không giới thiệu lại.
  const [seen, setSeen] = useState(() => welcomeSeen());
  useEffect(() => { if (auth.status === "parent" || auth.status === "child") markWelcomeSeen(); }, [auth.status]);
  const pass = () => { markWelcomeSeen(); setSeen(true); };
  // Checklist chuẩn bị cặp là nội dung cục bộ, không dữ liệu cá nhân: luôn mở được, kể cả khi API lỗi hoặc chưa đăng nhập.
  if (mode === "demo" || auth.status === "child" || path.startsWith("/chuan-bi-cap")) return <>{children}</>;
  const box = (title: string, body: React.ReactNode, actions: React.ReactNode) => (
    <main className="gate stack center" id="noi-dung" role="status">
      <Lac pose="welcome" size={110} />
      <h1>{title}</h1>
      {body}
      <div className="stack gate-actions">{actions}</div>
    </main>
  );
  if (loadError && auth.status === "loading") return box("Chưa mở được Lạc", <p className="error" role="alert">{loadError}</p>, <button type="button" className="btn primary block" onClick={() => void reload()}>Thử lại</button>);
  if (!ready || auth.status === "loading") return <main className="gate" id="noi-dung"><Loading>Đang mở Lạc…</Loading></main>;
  if (auth.status === "changed") {
    // R4-01: không đưa đường vào khu ba mẹ. Muốn vào phải nhập lại PIN ở trang đăng nhập.
    return box("Phiên đã thay đổi",
      <p className="muted">Máy này vừa được đăng nhập ở một tab khác. Mình đã tạm khóa để giữ an toàn. Chỉ ba mẹ nhập lại mã PIN mới mở tiếp được.</p>,
      <>
        <Link className="btn primary block" href="/phu-huynh/dang-nhap">Ba mẹ nhập mã PIN</Link>
        {path !== "/" && <Link className="btn block" href="/">Về trang chủ</Link>}
      </>);
  }
  if (auth.status === "parent") {
    return box("Đang ở tài khoản ba mẹ",
      <p className="muted">Con có tài khoản riêng và đăng nhập trên máy của con, không cần ba mẹ đăng xuất. Ba mẹ tạo tài khoản cho con ở mục “Tài khoản của con”. Nếu chỉ có một máy thì ba mẹ giao máy cho con.</p>,
      <>
        <button type="button" className="btn primary block" onClick={() => router.push(kids.length ? "/phu-huynh/giao-may" : "/phu-huynh/bat-dau")}>{kids.length ? "Tài khoản của con" : "Tạo hồ sơ cho con"}</button>
        <Link className="btn block" href="/phu-huynh">Về khu ba mẹ</Link>
      </>);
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
    </>);
}

// Chưa có Reader (đọc ảnh) thì không quảng bá chụp bài: câu trung tính. Khi Reader bật (NEXT_PUBLIC_LAC_READER=1) thì như cũ.
const VALUES: { icon: IconName; text: string }[] = [
  readerReady("api") ? { icon: "camera", text: "Con chụp bài, Lạc cùng con tìm cách" } : { icon: "bulb", text: "Con hỏi bài, Lạc cùng con tìm cách" },
  { icon: "tasks", text: "Con tự làm từng việc nhỏ" },
  { icon: "hand", text: "Ba mẹ biết khi nào con cần giúp" },
];

/** PH13: trang chào cho thiết bị mới. Ba giá trị ngắn, một nút chính cho ba mẹ, lối vào cho con. */
function Welcome({ onPass, onChild }: { onPass(): void; onChild(): void }) {
  return (
    <main className="gate stack center" id="noi-dung">
      <Lac pose="welcome" size={96} />
      <h1>Lạc giúp con học và tự lập</h1>
      <ul className="stack" style={{ listStyle: "none", margin: 0, padding: 0, width: "100%", gap: 8 }} aria-label="Lạc giúp gì">
        {VALUES.map((v) => (
          <li key={v.text} style={{ display: "flex", alignItems: "center", gap: 10, textAlign: "left" }}><Icon name={v.icon} size={28} /><span>{v.text}</span></li>
        ))}
      </ul>
      <div className="stack gate-actions">
        <Link className="btn primary block" href="/phu-huynh/dang-nhap?mode=register" onClick={onPass}>Bắt đầu cho gia đình</Link>
        <Link className="btn block" href="/phu-huynh/dang-nhap" onClick={onPass}>Đã có tài khoản? Đăng nhập</Link>
        <button type="button" className="btn ghost block" onClick={onChild}>Con vào Lạc</button>
      </div>
    </main>
  );
}
