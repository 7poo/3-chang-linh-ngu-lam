"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { Loading } from "@/components/ui";
import { InfoSheet } from "@/components/visual/InfoSheet";
import { abilityLines, findUnfinishedTwin, photoCardLine, clearPermsAnswered, consentPatch, markPermsAnswered, saveWay, savedWay, stepFor, grantedOf, unsavedKeys, type OnboardStep, type Way } from "@/lib/onboarding";
import { readerReady } from "@/lib/reader";
import { useStore, type Consent } from "@/lib/store";
import { ChildAccountPanel } from "../_components/ChildAccountPanel";
import { PURPOSES } from "../_components/consent";
import { DeviceWayCards } from "../_components/DeviceWay";
import a from "../phA.module.css";

/**
 * Thiết lập lần đầu (bước 2–4 trên 4): hồ sơ bé, quyền, thiết bị. Luồng riêng: layout ẩn thanh điều hướng.
 * Tải lại giữa chừng: bước được khôi phục từ máy chủ (có hồ sơ bé, có quyền, có tài khoản bé); ?con=<id> giữ đúng hồ sơ đang thiết lập.
 * ?them=1: thêm bé khác (luôn bắt đầu ở bước hồ sơ).
 */
export default function Onboarding() {
  return <Suspense fallback={<Loading>Đang mở…</Loading>}><Flow /></Suspense>;
}

const CARDS: { key: keyof Consent; icon: IconName; title: string; line: string }[] = [
  { key: "guidance", icon: "bulb", title: "Hướng dẫn học từng bước", line: "Lạc gợi ý từng bước khi bé làm bài." },
  { key: "photo", icon: "camera", title: "Hỏi bài bằng ảnh", line: "Bé tự chụp đề và xác nhận trước khi làm." },
  { key: "learningProfile", icon: "sprout", title: "Ghi lại tiến bộ", line: "Lưu các bước Toán bé đã làm để ba mẹ xem." },
];

function Flow() {
  const router = useRouter();
  const params = useSearchParams();
  const { ready, createChild, hasCreateKey, refreshFamily, setConsent, setActiveChild, api, busy, children, activeChildId, mode } = useStore();
  const [step, setStep] = useState<OnboardStep | null>(null);
  const [childId, setChildId] = useState<string | null>(null);
  const [nick, setNick] = useState("");
  const [age, setAge] = useState<number | null>(null); // không chọn sẵn: ba mẹ phải chọn chủ động
  const [consent, setLocal] = useState<Consent>({ guidance: false, photo: false, learningProfile: false });
  const [error, setError] = useState("");
  const [twin, setTwin] = useState<{ id: string; nickname: string } | null>(null); // hồ sơ giống hệt chưa thiết lập xong: hỏi dùng lại
  const [editing, setEditing] = useState<string | null>(null); // sửa biệt danh tại chỗ (chỉ biệt danh; tuổi chính xác không sửa được)
  const [info, setInfo] = useState<keyof Consent | null>(null);
  const [way, setWay] = useState<Way | null>(null);
  const [hasAcct, setHasAcct] = useState<boolean | null>(null);
  const creating = useRef(false);
  const saving = useRef(false); // khóa đồng bộ của savePerms (state chỉ để vẽ lại)
  const [saving_, setSaving] = useState(false);
  const [pressed, setPressed] = useState<"save" | "off" | null>(null); // nút nào đang lưu (để chỉ nút đó đổi nhãn)
  const headRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef<OnboardStep | null>(null);
  const readerOk = readerReady("api");
  const them = params.get("them") === "1";
  const conParam = params.get("con");

  // Khôi phục bước đúng từ dữ liệu máy chủ, một lần sau khi tải xong. Không tạo hồ sơ mới khi đã có.
  useEffect(() => {
    if (!ready || mode === "demo" || step !== null) return;
    const byParam = conParam ? children.find((c) => c.id === conParam) : undefined;
    const kid = byParam ?? (them || conParam ? undefined : children.find((c) => c.id === activeChildId) ?? children[0]);
    if (!kid) { setStep(2); return; }
    if (kid.id !== activeChildId) setActiveChild(kid.id);
    setChildId(kid.id);
    setWay(savedWay(kid.id));
    setLocal(grantedOf(kid));
    setStep(stepFor(kid));
  }, [ready, mode, step, conParam, them, children, activeChildId, setActiveChild]);

  // Đổi bước: chuyển focus về tiêu đề bước mới (bàn phím và đọc màn hình không bị bỏ lại ở nút cũ).
  useEffect(() => {
    if (step === null) return;
    const first = shownStep.current === null;
    shownStep.current = step;
    if (!first) headRef.current?.querySelector<HTMLElement>("h1")?.focus();
  }, [step]);

  if (mode === "demo") return <p className="note">Chế độ demo không cần bước này. <Link href="/phu-huynh/ho-so">Mở hồ sơ</Link></p>;
  if (!ready || step === null) return <Loading>Đang mở…</Loading>;
  const kid = children.find((c) => c.id === childId);
  const name = kid?.nickname ?? nick.trim();
  const who = <span data-user-text="">{name}</span>;
  const leave = children.length ? "/phu-huynh" : "/phu-huynh/ho-so";
  const back = step === 2 ? { href: "/phu-huynh/ho-so", label: "Quay lại" } : null;

  async function makeProfile(e: React.FormEvent) {
    e.preventDefault();
    if (creating.current || childId) return; // đã có hồ sơ: không tạo trùng
    if (!nick.trim()) return setError("Hãy nhập biệt danh của bé, ví dụ “An”.");
    if (age === null) return setError("Hãy chọn tuổi của bé.");
    setError(""); setTwin(null);
    creating.current = true;
    try {
      // Mất khóa chống trùng (storage bị chặn/mất) thì không chắc lần tạo trước đã tới máy chủ chưa: đối chiếu hồ sơ thật và HỎI trước khi tạo lại.
      if (!hasCreateKey(nick, age)) {
        // Không đối chiếu được (mạng lỗi) thì KHÔNG đoán và KHÔNG tạo: có thể lần trước đã tạo xong, tạo nữa sẽ sinh hồ sơ trùng.
        let fam: Awaited<ReturnType<typeof api.family>>;
        try { fam = await api.family(); } catch { return setError("Chưa kiểm tra được hồ sơ đã có. Thử lại."); }
        const t = findUnfinishedTwin(fam.children, nick, age);
        if (t) { setTwin({ id: t.id, nickname: t.nickname }); return; }
      }
      const r = await createChild(nick, age);
      if (!r.ok) return setError(r.error);
      setChildId(r.id);
      router.replace(`/phu-huynh/bat-dau?con=${encodeURIComponent(r.id)}`, { scroll: false });
      setStep(3);
    } finally { creating.current = false; }
  }

  /** Ba mẹ chọn "Dùng hồ sơ đã có": mở lại đúng hồ sơ đó, không tạo thêm. */
  async function useTwin() {
    if (!twin || creating.current) return;
    creating.current = true;
    try {
      // Hồ sơ tìm được từ lần đọc mới có thể chưa nằm trong danh sách cục bộ (không tải lại trang): đồng bộ store trước khi sang bước quyền.
      const list = await refreshFamily();
      if (!list) return setError("Chưa mở được hồ sơ đã có. Thử lại.");
      if (!list.some((c) => c.id === twin.id)) { setTwin(null); return setError("Hồ sơ đó không còn nữa. Bấm “Tạo hồ sơ” để tạo lại."); }
    } finally { creating.current = false; }
    setError("");
    setActiveChild(twin.id); setChildId(twin.id); setTwin(null);
    router.replace(`/phu-huynh/bat-dau?con=${encodeURIComponent(twin.id)}`, { scroll: false });
    setStep(3);
  }

  /** Ba mẹ chọn "Tạo hồ sơ mới" dù có hồ sơ giống: tạo thật (hai bé trùng tên là hợp lệ). */
  async function forceCreate() {
    if (creating.current || age === null) return;
    setTwin(null); setError(""); creating.current = true;
    try {
      const r = await createChild(nick, age);
      if (!r.ok) return setError(r.error);
      setChildId(r.id);
      router.replace(`/phu-huynh/bat-dau?con=${encodeURIComponent(r.id)}`, { scroll: false });
      setStep(3);
    } finally { creating.current = false; }
  }

  /**
   * Ghi cả bật lẫn TẮT lên máy chủ (thu hồi qua cùng đường updateConsent có sổ cái), rồi mới đánh dấu đã trả lời.
   * KHÓA ĐỒNG BỘ ngay khi bắt đầu (kể cả lúc chờ lần đọc đầu tiên): trong lúc lưu, công tắc và cả hai nút đều bị khóa,
   * lần bấm lặp bị bỏ qua (không xếp hàng ngầm). Ba mẹ muốn đổi thì bấm lại SAU khi lưu xong. Trạng thái cuối = lựa chọn của lần bấm được nhận.
   */
  async function savePerms(want: Consent, from: "save" | "off") {
    if (!childId || saving.current) return;
    saving.current = true; setSaving(true); setPressed(from); setLocal(want); // công tắc hiện ngay lựa chọn đang lưu
    try {
      const ok = await saveOnce(childId, want);
      // Lưu lỗi: hiện ĐÚNG lựa chọn người dùng vừa muốn (không để công tắc cũ), để bấm "Lưu lựa chọn" thử lại không cấp lại quyền vừa thu hồi.
      setLocal(want);
      if (ok) { markPermsAnswered(childId); setStep(4); }
    } finally { saving.current = false; setSaving(false); setPressed(null); }
  }

  /** Một lần lưu. Trả true khi máy chủ đã khớp lựa chọn; false (đã hiện lỗi) nếu không. */
  async function saveOnce(childId: string, want: Consent): Promise<boolean> {
    setError("");
    // Bắt đầu sửa quyền: bỏ cờ "đã trả lời" ngay, để lưu dở dang rồi tải lại vẫn về bước quyền.
    clearPermsAnswered(childId);
    // Không tin dữ liệu cục bộ cũ: đọc trạng thái thật từ máy chủ. Đọc lỗi (không chắc) thì gửi tường minh cả ba giá trị.
    let have: Consent | null = null;
    try { const row = (await api.family()).children.find((c) => c.id === childId); if (row) have = grantedOf(row); } catch { have = null; }
    const changed = consentPatch(want, have);
    const keys = Object.keys(changed) as (keyof Consent)[];
    if (keys.length) {
      const failed = await setConsent(changed, childId);
      if (failed) {
        // Nói đúng quyền nào đã khớp lựa chọn: hỏi lại máy chủ. Nếu cũng không hỏi được thì nói rõ là chưa xác định, không đoán.
        const label = (k: keyof Consent) => CARDS.find((c) => c.key === k)!.title;
        const fam = await api.family().catch(() => null);
        const row = fam?.children.find((c) => c.id === childId);
        // PATCH báo lỗi/mất phản hồi nhưng máy chủ đã khớp đủ lựa chọn: coi là đã lưu, không báo lỗi giả.
        if (row && !unsavedKeys(keys, want, grantedOf(row)).length) { await refreshFamily(); return true; }
        if (!row) { setError(`${failed} Chưa xác định được quyền nào đã lưu. Bấm lại để thử lại, Lạc sẽ ghi lại cả ba lựa chọn.`); return false; }
        const got = grantedOf(row);
        const done = keys.filter((k) => got[k] === want[k]).map(label), todo = unsavedKeys(keys, want, got).map(label);
        setError(`${failed} ${done.length ? `Đã lưu: ${done.join(", ")}.` : "Chưa lưu thay đổi nào."} Chưa lưu: ${todo.join(", ")}. Bấm lại để thử lại.`);
        return false;
      }
    }
    return true;
  }

  /** Sửa biệt danh tại chỗ qua PATCH /api/family/children/:id (đã có). Tuổi chính xác không sửa ở đây. */
  async function renameKid(e: React.FormEvent, id: string) {
    e.preventDefault();
    const n = (editing ?? "").trim();
    if (!n) return setError("Hãy nhập biệt danh của bé, ví dụ “An”.");
    try { await api.renameChild(id, n); } catch { return setError("Chưa đổi được biệt danh. Thử lại."); }
    await refreshFamily();
    setEditing(null); setError("");
  }

  function chooseWay(w: Way) { setWay(w); if (childId) saveWay(childId, w); }

  return (
    <div className={a.obPage} ref={headRef}>
      <header className={a.obTop}>
        {back ? <Link href={back.href} className="icon-btn" aria-label={back.label}><Icon name="back" /></Link>
          : step === 3 ? <button type="button" className="icon-btn" aria-label="Quay lại hồ sơ của bé" disabled={saving_} onClick={() => { setError(""); setStep(2); }}><Icon name="back" /></button>
          : step === 4 ? <button type="button" className="icon-btn" aria-label="Quay lại bước quyền" disabled={saving_} onClick={() => { setError(""); if (childId) clearPermsAnswered(childId); setStep(3); }}><Icon name="back" /></button>
            : <span style={{ width: 44 }} aria-hidden="true" />}
        <div className={a.obDots} role="group" aria-label={`Bước ${step} trên 4`}>
          {[1, 2, 3, 4].map((i) => <i key={i} className={`${i <= step ? a.on : ""} ${i === step ? a.cur : ""}`} aria-hidden="true" />)}
        </div>
        {saving_
          ? <button type="button" className="btn ghost" style={{ minHeight: 44 }} aria-label="Thoát thiết lập" disabled>Thoát</button>
          : <Link href={leave} className="btn ghost" style={{ minHeight: 44 }} aria-label="Thoát thiết lập">Thoát</Link>}
      </header>

      {step === 2 && kid && (
        <div className="stack">
          <h1 tabIndex={-1}>Hồ sơ của {who}</h1>
          <p className="muted">{kid.age} tuổi. Hồ sơ đã được tạo. Ba mẹ có thể đổi tên hoặc xóa ở mục Hồ sơ.</p>
          {editing === null ? (
            <button type="button" className="btn ghost block" onClick={() => { setEditing(kid.nickname); setError(""); }}>Sửa biệt danh</button>
          ) : (
            <form className="stack" noValidate onSubmit={(e) => void renameKid(e, kid.id)}>
              <label className="field">
                Biệt danh mới
                <input className="input" maxLength={30} value={editing} autoComplete="off" onChange={(e) => { setEditing(e.target.value); setError(""); }} />
              </label>
              <button type="submit" className="btn block" disabled={busy}>Lưu biệt danh</button>
              <button type="button" className="btn ghost block" onClick={() => { setEditing(null); setError(""); }}>Hủy</button>
            </form>
          )}
          {error && <p className="error" role="alert">{error}</p>}
          <button type="button" className="btn primary block" onClick={() => setStep(3)}>Tiếp tục</button>
          <Link className="btn block" href="/phu-huynh/ho-so">Mở mục Hồ sơ</Link>
        </div>
      )}

      {step === 2 && !kid && (
        <form className="stack" noValidate onSubmit={(e) => void makeProfile(e)}>
          <h1 tabIndex={-1}>Bé tên gì?</h1>
          <p className="muted">Chỉ cần biệt danh và tuổi. Không nhập tên thật, trường hay địa chỉ.</p>
          <label className="field">
            Biệt danh của bé
            <input className="input" maxLength={30} value={nick} autoComplete="off" onChange={(e) => { setNick(e.target.value); setError(""); setTwin(null); }} />
          </label>
          <label className="field">
            Tuổi của bé
            <select className="input" value={age ?? ""} onChange={(e) => { setAge(e.target.value ? Number(e.target.value) : null); setTwin(null); }}>
              <option value="">Chọn tuổi</option>
              {[8, 9, 10, 11, 12].map((x) => <option key={x} value={x}>{x} tuổi</option>)}
            </select>
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          {twin && (
            <div className="note" role="alert">
              <p style={{ margin: 0 }}>Đã có hồ sơ <span data-user-text="">{twin.nickname}</span> ({age} tuổi) chưa thiết lập xong. Dùng hồ sơ này?</p>
              <button type="button" className="btn primary block" disabled={busy} onClick={() => void useTwin()}>Dùng hồ sơ {twin.nickname} đã có</button>
              <button type="button" className="btn ghost block" onClick={() => void forceCreate()}>Không, tạo hồ sơ mới</button>
            </div>
          )}
          {!twin && <button type="submit" className="btn primary block" disabled={busy || age === null} aria-describedby={age === null ? "can-tuoi" : undefined}>{busy ? "Đang tạo…" : "Tạo hồ sơ"}</button>}
          {!twin && age === null && <p id="can-tuoi" className="muted small" style={{ margin: 0 }}>Chọn tuổi của bé để tiếp tục.</p>}
        </form>
      )}

      {step === 3 && kid && (
        <div className="stack">
          <h1 tabIndex={-1}>Ba mẹ muốn Lạc hỗ trợ {who} điều gì?</h1>
          <div className="stack" role="group" aria-label={`Quyền của ${name}`} style={{ gap: 8 }}>
            {CARDS.map((c) => (
              <div key={c.key} className={`${a.permCardOb} ${consent[c.key] ? a.on : ""}`}>
                <Icon name={c.icon} size={26} />
                <div className="grow">
                  <strong>{c.title}</strong>
                  <span className="small">{c.key === "photo" ? photoCardLine(consent.guidance, readerOk, c.line) : c.line}</span>
                  <button type="button" className={a.linkBtn} onClick={() => setInfo(c.key)}>Tìm hiểu thêm<span className="sr-only">: {c.title}</span></button>
                </div>
                <button type="button" role="switch" aria-checked={consent[c.key]} aria-label={c.title} className={a.sw} disabled={busy || saving_}
                  onClick={() => { setError(""); setLocal({ ...consent, [c.key]: !consent[c.key] }); }}>{consent[c.key] ? "Bật" : "Tắt"}</button>
              </div>
            ))}
          </div>
          <div className={a.canBox} role="status" aria-label="Quyền hiện tại">
            <p>Với lựa chọn hiện tại, {who} có thể:</p>
            <ul>
              {abilityLines(consent, readerOk).map((l) => <li key={l.text}><span aria-hidden="true">{l.ok ? "✓" : "○"}</span>{l.text}</li>)}
            </ul>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="button" className="btn primary block" disabled={busy || saving_} onClick={() => void savePerms(consent, "save")}>{busy || pressed === "save" ? "Đang lưu…" : "Lưu lựa chọn"}</button>
          <button type="button" className="btn block" disabled={busy || saving_} onClick={() => void savePerms({ guidance: false, photo: false, learningProfile: false }, "off")}>{pressed === "off" ? "Đang lưu…" : "Để tất cả tắt"}</button>
          <InfoSheet title={info ? CARDS.find((c) => c.key === info)!.title : ""} open={!!info} onClose={() => setInfo(null)}>
            {info && <>
              <p>{PURPOSES.find((p) => p.key === info)!.use}</p>
              <p className="muted">{PURPOSES.find((p) => p.key === info)!.off}</p>
              <p className="muted">Mặc định tắt. Ba mẹ đổi lại lúc nào cũng được ở mục Gia đình.</p>
            </>}
          </InfoSheet>
        </div>
      )}

      {step === 4 && kid && (
        <div className="stack">
          <h1 tabIndex={-1}>{who} sẽ dùng Lạc ở đâu?</h1>
          <DeviceWayCards choice={way} onChoose={chooseWay}
            titles={{ chung: "Dùng chung điện thoại", rieng: "Có thiết bị riêng" }} texts={{ chung: "Ba mẹ quay lại bằng PIN", rieng: "Tài khoản riêng cho bé" }} />
          {way === "chung" && (
            <p className="note">Không cần tạo tài khoản cho bé. Khi giao máy, ba mẹ nhập lại PIN để quay lại. Ba mẹ có thể giao việc trước.</p>
          )}
          {way === "rieng" && <ChildAccountPanel childId={kid.id} onStatus={setHasAcct} />}
          {/* Một nút chính. Máy riêng mà chưa có tài khoản: "Tạo tài khoản" (trong khung trên) là việc chính; giao việc và vào Hôm nay hạ xuống ghost
              để ba mẹ không tưởng đã thiết lập xong máy riêng. */}
          {way ? <Link className={`btn block ${way === "rieng" && hasAcct !== true ? "ghost" : "primary"}`} href="/phu-huynh/giao-viec">Giao việc đầu tiên</Link> : null}
          <button type="button" className={`btn block ${way ? "ghost" : ""}`} onClick={() => router.push("/phu-huynh")}>{way ? "Vào Hôm nay" : "Thiết lập sau"}</button>
        </div>
      )}
    </div>
  );
}
