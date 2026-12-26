"use client";
// Thiết lập ngắn (docs/38): tên gọi và tuổi của con, rồi ba mẹ tự bật (mặc định tắt) và đưa máy. ?them=1: thêm con khác.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Loading } from "@/components/ui";
import { AuthStage } from "@/components/welcome/AuthStage";
import { useStore } from "@/lib/store";
import { useHandOver } from "../_components/handOver";
import { Switches } from "../_components/Switches";
import m from "../me.module.css";

const AGES = [8, 9, 10, 11, 12];

export default function Onboarding() {
  return <Suspense fallback={<Loading>Đang mở…</Loading>}><Flow /></Suspense>;
}

function Flow() {
  const router = useRouter();
  const params = useSearchParams();
  const { createChild, busy, children: kids, mode } = useStore();
  const hand = useHandOver();
  const [name, setName] = useState("");
  const [age, setAge] = useState(0);
  const [error, setError] = useState("");
  // Tải lại giữa chừng: hồ sơ đã tạo (?con= hoặc con đầu tiên) thì vào thẳng bước công tắc.
  const wanted = params.get("con");
  const kid = params.get("them") === "1" ? undefined : kids.find((k) => k.id === wanted) ?? kids[0];
  if (mode === "demo") return <AuthStage><p className={m.empty}>Chế độ demo không cần bước này. <Link href="/phu-huynh">Về trang chính</Link></p></AuthStage>;

  if (kid) {
    return (
      <AuthStage mood="yay">
        <h1>Cho <span data-user-text="">{kid.nickname}</span> dùng gì?</h1>
        <p className={m.empty}>Đang tắt sẵn. Ba mẹ đọc rồi tự bật; đổi lại được ở mục Gia đình.</p>
        <Switches childId={kid.id} />
        <div className={m.dock}>
          {hand.error && <p className="error" role="alert">{hand.error}</p>}
          <button type="button" className={m.primary} disabled={hand.busy} onClick={() => void hand.give(kid.id)}>Đưa máy cho <span data-user-text="">{kid.nickname}</span></button>
          <Link href="/phu-huynh" className={m.link}>Để sau</Link>
        </div>
      </AuthStage>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Ba mẹ gõ tên gọi của con nhé.");
    if (!age) return setError("Ba mẹ chọn tuổi của con nhé.");
    setError("");
    const r = await createChild(name, age);
    if (!r.ok) return setError(r.error);
    router.replace(`/phu-huynh/bat-dau?con=${encodeURIComponent(r.id)}`, { scroll: false });
  }

  return (
    <AuthStage mood={error ? "oops" : age ? "yay" : name ? "think" : "hi"}>
    <form className={m.form} onSubmit={submit} noValidate>
      <h1>Con của ba mẹ</h1>
      <label>Tên gọi ở nhà
        <input className={m.input} value={name} maxLength={20} autoComplete="off" placeholder="Bin" onChange={(e) => { setName(e.target.value); setError(""); }} />
      </label>
      <div className={m.ages} role="group" aria-label="Tuổi của con">
        {AGES.map((a) => <button key={a} type="button" aria-pressed={age === a} aria-label={`${a} tuổi`} onClick={() => { setAge(a); setError(""); }}>{a}</button>)}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className={m.primary} disabled={busy}>Tiếp</button>
      {kids.length > 0 && <Link href="/phu-huynh" className={m.link}>Thôi</Link>}
    </form>
    </AuthStage>
  );
}
