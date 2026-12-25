"use client";
import { useState, type ReactNode } from "react";
import type { IconName } from "@/components/Icon";
import { IconToggle } from "@/components/visual/IconToggle";
import type { Consent } from "@/lib/store";
import j from "./journalConsent.module.css";

export const PURPOSES: { key: keyof Consent; title: string; use: string; off: string }[] = [
  { key: "guidance", title: "Hướng dẫn hỏi bài và làm việc",
    use: "Lạc dùng câu con nhập và bước con đang làm để gợi ý từng bước.",
    off: "Khi tắt: con vẫn xem việc ba mẹ giao, nhưng Lạc không hướng dẫn hỏi bài." },
  { key: "photo", title: "Đọc ảnh đề bài",
    use: "Chỉ ảnh con chủ động chụp hoặc chọn. Con xác nhận đề trước khi làm.",
    off: "Khi tắt: con nhập đề bằng chữ, không gửi ảnh được." },
  { key: "learningProfile", title: "Hồ sơ tiến bộ Toán",
    use: "Lưu bước con đã thử và gợi ý con đã xem, để ba mẹ xem lại.",
    off: "Khi tắt: không ghi thêm và không hiển thị hồ sơ." },
];

/** Ô chọn quyền, dùng ở bước tạo hồ sơ và ở trang Hồ sơ và dữ liệu. Mỗi quyền một ô, có giải thích ngắn. */
export function ConsentChoices({ value, onChange, disabled, name }: { value: Consent; onChange(key: keyof Consent, next: boolean): void; disabled?: boolean; name?: string }) {
  return (
    <div className="stack" role="group" aria-label={name ? `Quyền của ${name} theo từng mục đích` : "Quyền cho từng mục đích"}>
      {PURPOSES.map((p) => (
        <label key={p.key} className="choice">
          <input type="checkbox" checked={!!value[p.key]} disabled={disabled} onChange={(e) => onChange(p.key, e.target.checked)} />
          <span className="grow">
            <strong>{p.title}</strong> <span className={`chip ${value[p.key] ? "ok" : ""}`}>{value[p.key] ? "Đang bật" : "Đang tắt"}</span>
            <span className="small block"><b>Khi bật:</b> {p.use}</span>
            <span className="small block"><b>Khi tắt:</b> {((t) => t.charAt(0).toUpperCase() + t.slice(1))(p.off.replace(/^Khi tắt:\s*/, ""))}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

/** Nhãn ngắn, biểu tượng và nội dung ⓘ cho từng quyền (màn Gia đình). Nghĩa đồng ý giữ nguyên trong PURPOSES; ⓘ nêu cả hậu quả khi tắt. */
export const TOGGLES: { key: keyof Consent; label: string; icon: IconName; info: string; off: string }[] = [
  { key: "guidance", label: "Hướng dẫn", icon: "bulb", info: "Lạc dùng đề để hướng dẫn từng bước.", off: "Khi tắt: con vẫn xem việc được giao, nhưng Lạc không hướng dẫn hỏi bài." },
  { key: "photo", label: "Đọc ảnh", icon: "camera", info: "Con tự chọn ảnh và xác nhận đề.", off: "Khi tắt: con nhập đề bằng chữ, không gửi ảnh." },
  { key: "learningProfile", label: "Lưu tiến bộ", icon: "sprout", info: "Lưu các bước Toán con đã thử.", off: "Khi tắt: không ghi thêm và không hiện hồ sơ tiến bộ." },
];

/** Ba công tắc quyền: bật/tắt do máy chủ quyết định; đang lưu thì khóa đúng công tắc đó. Mô tả nằm sau nút ⓘ. */
export function ConsentToggles({ value, onChange, disabled, name, className, children }: { value: Consent; onChange(key: keyof Consent, next: boolean): void | Promise<void>; disabled?: boolean; name?: string; className?: string; children?: ReactNode }) {
  const [pending, setPending] = useState<keyof Consent | null>(null);
  return (
    <div className={className} role="group" aria-label={name ? `Quyền của ${name}` : "Quyền riêng tư"}>
      {TOGGLES.map((t) => (
        <IconToggle key={t.key} icon={t.icon} label={t.label} checked={!!value[t.key]} pending={pending === t.key}
          onChange={async (next) => { if (disabled || pending) return; setPending(t.key); try { await onChange(t.key, next); } finally { setPending(null); } }}
          info={<><p>{t.info}</p><p className="muted">{t.off}</p></>} />
      ))}
      {children}
    </div>
  );
}

/** Quyền riêng cho sổ lớn lên (docs/28 mục 5): mặc định tắt, là hàng thứ tư của nhóm quyền. Tắt thì máy chủ xóa chuyện đã ghi, nên hỏi lại trước và nói thẳng. */
export function JournalConsent({ on, disabled, name, onChange }: { on: boolean; disabled?: boolean; name: string; onChange(next: boolean): void | Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async (next: boolean) => { setBusy(true); try { await onChange(next); } finally { setBusy(false); setAsking(false); } };
  return (
    <div id="so-lon-len" data-journal-consent="">
      <IconToggle icon="book" label="Sổ lớn lên" checked={on} pending={busy}
        onChange={(next) => { if (disabled || busy) return; if (next) void run(true); else setAsking(true); }}
        info={<>
          <p>Ba mẹ ghi điều đã thấy, con kể hôm nay thế nào nếu muốn, và cả nhà xem lại theo ngày, tháng, năm.</p>
          <p>Không gửi cho AI. Không chấm điểm. Con đọc được những gì ba mẹ chọn cho con cùng xem.</p>
          <p className="muted">Khi tắt: mọi chuyện trong sổ của {name} bị xóa.</p>
        </>} />
      {asking && (
        <div className={j.ask} role="group" aria-label="Tắt sổ lớn lên" onKeyDown={(e) => { if (e.key === "Escape") setAsking(false); }}>
          <p><strong>Tắt là xóa.</strong> Mọi chuyện ba mẹ đã ghi và con đã kể trong sổ sẽ bị xóa, không lấy lại được.</p>
          <div className="row">
            <button type="button" className="btn primary" autoFocus onClick={() => setAsking(false)}>Giữ sổ</button>
            <button type="button" className="btn danger" disabled={busy} onClick={() => void run(false)}>Tắt và xóa</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** docs/33 mục 6: "Lạc nhớ khi chơi". Mặc định tắt; tắt thì máy chủ xóa nên hỏi lại trước. AI chỉ hiện khi máy chủ bật. */
export function CompanionConsent({ on, disabled, name, onChange }: { on: boolean; disabled?: boolean; name: string; onChange(next: boolean): void | Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async (next: boolean) => { setBusy(true); try { await onChange(next); } finally { setBusy(false); setAsking(false); } };
  return (
    <div data-companion-consent="">
      <IconToggle icon="heart" label="Nhớ khi chơi" checked={on} pending={busy}
        onChange={(next) => { if (disabled || busy) return; if (next) void run(true); else setAsking(true); }}
        info={<>
          <p>Lạc nhớ truyện đang dở, câu đố đã gặp, vài điều con thích, cách bày phòng và tranh con vẽ. Không nhớ tâm sự.</p>
          <p>Ba mẹ không xem được phòng và tranh của con.</p>
          <p className="muted">Khi tắt: {name} vẫn chơi được, Lạc quên hết.</p>
        </>} />
      {asking && (
        <div className={j.ask} role="group" aria-label="Tắt nhớ khi chơi" onKeyDown={(e) => { if (e.key === "Escape") setAsking(false); }}>
          <p><strong>Tắt là xóa.</strong> Truyện đã chơi, phòng, tranh và điều Lạc nhớ về con sẽ mất.</p>
          <div className="row">
            <button type="button" className="btn primary" autoFocus onClick={() => setAsking(false)}>Giữ lại</button>
            <button type="button" className="btn danger" disabled={busy} onClick={() => void run(false)}>Tắt và xóa</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CompanionAiConsent({ on, disabled, onChange }: { on: boolean; disabled?: boolean; onChange(next: boolean): void | Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <IconToggle icon="message" label="AI khi chơi" checked={on} pending={busy}
      onChange={async (next) => { if (disabled || busy) return; setBusy(true); try { await onChange(next); } finally { setBusy(false); } }}
      info={<>
        <p>Câu con viết trong truyện và câu hỏi “vì sao” được gửi tới nhà cung cấp AI ở nước ngoài. Không gửi tâm sự.</p>
        <p className="muted">Khi tắt: Lạc dùng câu soạn sẵn.</p>
      </>} />
  );
}

/** docs/36 mục 9: gửi câu hỏi bài và ảnh đề cho công ty AI. Mục đích riêng, mặc định tắt; chỉ hiện khi máy chủ bật AI. */
export function TutorAiConsent({ on, disabled, onChange }: { on: boolean; disabled?: boolean; onChange(next: boolean): void | Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <IconToggle icon="bulb" label="AI giảng bài" checked={on} pending={busy}
      onChange={async (next) => { if (disabled || busy) return; setBusy(true); try { await onChange(next); } finally { setBusy(false); } }}
      info={<>
        <p>Câu hỏi bài và ảnh đề được gửi tới Claude của Anthropic, có thể ở nước ngoài. Không gửi tên con. AI là máy, có thể sai.</p>
        <p className="muted">Khi tắt: Lạc vẫn giảng các bài có sẵn.</p>
      </>} />
  );
}
