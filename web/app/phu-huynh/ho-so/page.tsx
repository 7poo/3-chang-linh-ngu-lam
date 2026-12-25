"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { Lac } from "@/components/Lac";
import { Skeleton } from "@/components/ui";
import { useStore, type Child } from "@/lib/store";
import { CompanionAiConsent, CompanionConsent, ConsentToggles, JournalConsent, TOGGLES, TutorAiConsent } from "../_components/consent";
import a from "../phA.module.css";

/** Một hàng cài đặt cao >= 60px: biểu tượng, nhãn ngắn, mũi tên. */
function NavRow({ icon, label, href, onClick }: { icon: IconName; label: string; href?: string; onClick?: () => void }) {
  const body = <><span className={a.navIcon}><Icon name={icon} size={22} /></span><span className={a.navLabel}>{label}</span><Icon name="chevron" size={18} /></>;
  return href ? <Link href={href} className={a.navRow}>{body}</Link> : <button type="button" className={a.navRow} onClick={onClick}>{body}</button>;
}

export default function ParentProfile() {
  const { child, consent, updateChild, setConsent, ready, mode, busy, children: kids, activeChildId, logout, api } = useStore();
  const router = useRouter();
  const demo = mode === "demo";
  const activeKid = kids.find((k) => k.id === activeChildId);
  const [status, setStatus] = useState("");
  const [outErr, setOutErr] = useState("");
  const [aiOn, setAiOn] = useState(false);
  useEffect(() => {
    if (demo || !activeChildId) return;
    api.consentState(activeChildId).then((r) => setAiOn(!!r.ai_available), () => setAiOn(false));
  }, [api, demo, activeChildId]);
  if (!ready) return <Skeleton label="Đang mở…" rows={3} />;

  const name = child.nickname;
  const age = activeKid?.age;
  return (
    <div className={a.famPage}>
      <h1>Gia đình</h1>

      {demo ? (
        <ChildForm key={JSON.stringify(child)} child={child} onSave={(next) => { updateChild(next); setStatus("Đã lưu."); }} />
      ) : (
        <div className={a.kidRow}>
          <span className={a.kidAvatar} aria-hidden="true"><Lac pose="avatar" size={46} /></span>
          <p className={a.kidText}><strong className={a.kidName2} data-user-text="">{name}</strong>{age ? <span className={a.age}>{age} tuổi</span> : null}</p>
          <Link className={a.addKidLink} href="/phu-huynh/bat-dau?them=1"><Icon name="plus" size={18} />Thêm bé</Link>
        </div>
      )}

      {!demo && (
        <>
          <h2 className={a.groupTitle}>Thiết bị</h2>
          <div className={a.list}>
            <NavRow icon="device" label="Giao máy" href="/phu-huynh/giao-may" />
            <NavRow icon="lock" label="Tài khoản con" href="/phu-huynh/giao-may?cach=rieng" />
          </div>
        </>
      )}

      <h2 className={a.groupTitle} id="quyen-rieng-tu">Quyền riêng tư</h2>
      <ConsentToggles className={a.permCard} name={name} value={consent} disabled={busy} onChange={async (k, v) => {
        const failed = await setConsent({ [k]: v });
        const label = TOGGLES.find((t) => t.key === k)?.label ?? "";
        setStatus(failed ?? `Đã ${v ? "bật" : "tắt"} ${label}.${demo || v ? "" : " Giao máy lại cho con."}`);
      }}>
        <JournalConsent name={name} on={!!consent.growthJournal} disabled={busy} onChange={async (v) => {
          const failed = await setConsent({ growthJournal: v });
          setStatus(failed ?? (v ? "Đã bật Sổ lớn lên." : "Đã tắt Sổ lớn lên và xóa chuyện đã ghi."));
        }} />
        <CompanionConsent name={name} on={!!consent.companion} disabled={busy} onChange={async (v) => {
          const failed = await setConsent({ companion: v });
          setStatus(failed ?? (v ? "Đã bật Nhớ khi chơi. Giao máy lại cho con." : "Đã tắt và xóa điều Lạc nhớ. Giao máy lại cho con."));
        }} />
        {aiOn && <CompanionAiConsent on={!!consent.companionAi} disabled={busy} onChange={async (v) => {
          const failed = await setConsent({ companionAi: v });
          setStatus(failed ?? `Đã ${v ? "bật" : "tắt"} AI khi chơi. Giao máy lại cho con.`);
        }} />}
        {aiOn && <TutorAiConsent on={!!consent.tutorAi} disabled={busy} onChange={async (v) => {
          const failed = await setConsent({ tutorAi: v });
          setStatus(failed ?? `Đã ${v ? "bật" : "tắt"} AI giảng bài. Giao máy lại cho con.`);
        }} />}
      </ConsentToggles>
      <p role="status" className={a.status}>{status}</p>
      <div className={a.pairList}>
        <NavRow icon="trash" label="Dữ liệu" href="/phu-huynh/ho-so/du-lieu" />
        {!demo && <NavRow icon="logout" label="Đăng xuất" onClick={async () => { setOutErr(""); const failed = await logout(); if (failed) setOutErr(failed); else router.replace("/phu-huynh/dang-nhap"); }} />}
      </div>
      {outErr && <p className="error" role="alert">{outErr}</p>}
    </div>
  );
}

function ChildForm({ child, onSave }: { child: Child; onSave(next: Child): void }) {
  const [form, setForm] = useState(child);
  const [error, setError] = useState("");
  return (
    <form className="stack" noValidate onSubmit={(e) => {
      e.preventDefault();
      const nickname = form.nickname.trim();
      if (!nickname) return setError("Cần nhập biệt danh.");
      setError("");
      onSave({ ...form, nickname, preference: form.preference.trim() });
    }}>
      <label className="field">
        Biệt danh
        <input className="input" maxLength={20} value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} />
      </label>
      <label className="field">
        Nhóm tuổi
        <select className="input" value={form.ageBand} onChange={(e) => setForm({ ...form, ageBand: e.target.value as Child["ageBand"] })}>
          <option value="8–9">8–9 tuổi</option>
          <option value="10–12">10–12 tuổi</option>
        </select>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <div><button type="submit" className="btn">Lưu</button></div>
    </form>
  );
}
