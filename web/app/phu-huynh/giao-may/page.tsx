"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Icon } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Skeleton } from "@/components/ui";
import { useStore } from "@/lib/store";
import { HandOver } from "../_components/HandOver";
import { ChildAccountPanel } from "../_components/ChildAccountPanel";
import { DeviceWayCards } from "../_components/DeviceWay";
import { saveWay, type Way } from "@/lib/onboarding";
import a from "../phA.module.css";

/**
 * Giao máy: chọn một trong hai cách bằng thẻ có hình (radio), rồi một nút tiếp tục. Chọn không tự chuyển vai.
 * "Dùng chung": một máy cho cả nhà; ba mẹ quay lại bằng PIN. "Máy riêng": bé có tài khoản riêng, đăng nhập ở /vao trên máy của bé.
 * Đường dẫn cũ ?cach=chung | rieng vào thẳng bước sau.
 */
export default function HandOverPage() {
  return <Suspense fallback={<Skeleton label="Đang mở…" rows={3} />}><Ways /></Suspense>;
}

function Ways() {
  const { ready, children, activeChildId, setActiveChild, mode } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [choice, setChoice] = useState<Way | null>(null);
  const way: Way | null = params.get("cach") === "chung" ? "chung" : params.get("cach") === "rieng" ? "rieng" : null;
  if (!ready) return <Skeleton label="Đang mở…" rows={3} />;
  if (mode === "demo") return <p className="note">Chế độ demo: <Link href="/">về màn hình của con</Link>.</p>;
  if (!children.length) return (
    <div className={a.wayPage}>
      <Head title="Giao máy" back="/phu-huynh/ho-so" />
      <Link className={`btn primary ${a.cta}`} href="/phu-huynh/bat-dau">Tạo hồ sơ</Link>
    </div>
  );
  const id = activeChildId ?? children[0].id;
  const kid = children.find((c) => c.id === id) ?? children[0];
  const pill = children.length < 2 ? null : (
    <span className={a.kidPill}>
      <Lac pose="avatar" size={32} />
      {children.length > 1
        ? <select value={id} onChange={(e) => setActiveChild(e.target.value)} aria-label="Con nào dùng máy?">{children.map((c) => <option key={c.id} value={c.id} data-user-text="">{c.nickname}</option>)}</select>
        : <span data-user-text="">{kid.nickname}</span>}
    </span>
  );

  if (way) {
    return (
      <div className={a.wayPage}>
        <Head title={way === "chung" ? "Giao máy" : "Tài khoản con"} back="/phu-huynh/giao-may" />
        {pill}
        <section className={a.sub} aria-label={way === "chung" ? `Dùng chung máy với ${kid.nickname}` : `Máy riêng của ${kid.nickname}`}>
          {way === "chung" ? <HandOver key={id} childId={id} /> : <ChildAccountPanel key={`a-${id}`} childId={id} />}
        </section>
      </div>
    );
  }

  return (
    <div className={a.wayPage}>
      <Head title="Giao máy" back="/phu-huynh/ho-so" />
      {pill}
      <DeviceWayCards choice={choice} onChoose={setChoice} />
      <button type="button" className={`btn primary ${a.cta}`} disabled={!choice} onClick={() => { if (!choice) return; saveWay(kid.id, choice); router.replace(`/phu-huynh/giao-may?cach=${choice}`, { scroll: false }); }}>
        {choice === "chung" ? "Giao máy" : choice === "rieng" ? "Tài khoản" : "Tiếp tục"}
      </button>
    </div>
  );
}

function Head({ title, back }: { title: string; back: string }) {
  return (
    <header className={a.wayHead}>
      <Link href={back} className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
      <h1>{title}</h1>
    </header>
  );
}
