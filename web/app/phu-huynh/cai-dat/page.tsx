"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { forgetLogin, MINUTES, savedMinutes, saveMinutes } from "@/lib/onboarding";
import { useStore } from "@/lib/store";
import { ChildAccountPanel } from "../_components/ChildAccountPanel";
import { DeletionPanel } from "../_components/DeletionPanel";
import { Switches } from "../_components/Switches";
import { TimetableCard } from "../_components/TimetableCard";
import { isSample, plainName } from "@/components/journey/parent/name";
import m from "../me.module.css";

export default function Settings() {
  const router = useRouter();
  const { children: kids, activeChildId, setActiveChild, logout, mode } = useStore();
  const [minutes, setMinutes] = useState<number>(30);
  const [open, setOpen] = useState<"may" | "xoa" | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { setMinutes(savedMinutes()); }, []);
  const kid = kids.find((k) => k.id === activeChildId);

  return (
    <>
      <header className={m.top}>
        <h1>Gia đình</h1>
        {(mode === "demo" || kids.some(isSample)) && <p className={m.sample}>Dữ liệu mẫu</p>}
      </header>
      {mode === "demo" ? <p className={m.empty}>Chế độ demo: không có cài đặt trên máy chủ.</p> : kid && (
        <>
          <section className={m.kidsRow} aria-label="Các con">
            {kids.map((k) => (
              <button key={k.id} type="button" className={m.kidCard} aria-pressed={k.id === activeChildId} onClick={() => setActiveChild(k.id)}>
                <b aria-hidden="true" data-user-text="">{[...plainName(k.nickname)][0]?.toLocaleUpperCase("vi")}</b>
                <span data-user-text="">{plainName(k.nickname)}</span>
              </button>
            ))}
            <Link className={m.kidCard} href="/phu-huynh/bat-dau?them=1"><b aria-hidden="true"><Icon name="plus" size={22} /></b><span>Thêm con</span></Link>
          </section>
          <div className={m.cols}>
            <div className={m.col}>
              <section className={m.card} aria-label={`Thời khóa biểu của ${plainName(kid.nickname)}`}>
                <h2><span>Thời khóa biểu của <span data-user-text="">{plainName(kid.nickname)}</span></span></h2>
                <TimetableCard key={kid.id} childId={kid.id} />
              </section>
              <section className={m.card} aria-label={`Quyền của ${plainName(kid.nickname)}`}>
                <h2><Icon name="shield" size={24} /><span>Quyền của <span data-user-text="">{plainName(kid.nickname)}</span></span></h2>
                <Switches key={kid.id} childId={kid.id} />
              </section>
            </div>
            <div className={m.col}>
              <section className={m.card} aria-label="Máy của con">
                <h2><Icon name="device" size={24} />Máy của con</h2>
                <label className={m.line}>Mỗi lần đưa máy
                  <select className={m.kid} value={minutes} onChange={(e) => { const n = Number(e.target.value); setMinutes(n); saveMinutes(n); }}>
                    {MINUTES.map((n) => <option key={n} value={n}>{n} phút</option>)}
                  </select>
                </label>
                <button type="button" className={m.line} aria-expanded={open === "may"} onClick={() => setOpen(open === "may" ? null : "may")}>Con có máy riêng<Icon name="chevron" size={20} /></button>
                {open === "may" && <ChildAccountPanel key={kid.id} childId={kid.id} />}
              </section>
              <section className={m.card} aria-label="Dữ liệu">
                <h2><Icon name="lock" size={24} />Dữ liệu</h2>
                <button type="button" className={m.line} aria-expanded={open === "xoa"} onClick={() => setOpen(open === "xoa" ? null : "xoa")}>Xóa dữ liệu của con<Icon name="chevron" size={20} /></button>
                {open === "xoa" && <DeletionPanel key={kid.id} kid={kid} />}
              </section>
              {error && <p className="error" role="alert">{error}</p>}
              <button type="button" className={m.secondary} onClick={async () => { setError(""); const failed = await logout(); if (failed) setError(failed); else { forgetLogin(); router.replace("/phu-huynh/dang-nhap"); } }}>
                <Icon name="logout" size={20} />Đăng xuất
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
