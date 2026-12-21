"use client";
import { useState } from "react";
import { PageHeader } from "@/components/ui";
import { useStore, type Child, type Consent } from "@/lib/store";
import { ConfirmButton } from "../_components/ConfirmButton";
import styles from "../parent.module.css";

const purposes: { key: keyof Consent; title: string; use: string }[] = [
  { key: "guidance", title: "Hướng dẫn hỏi bài và việc",
    use: "Dùng câu con nhập và bước đang làm để đưa gợi ý trong phiên. Khi tắt, không xử lý câu hỏi mới." },
  { key: "photo", title: "Đọc ảnh đề bài",
    use: "Dùng ảnh con chủ động gửi để đọc đề; con xác nhận đề trước khi làm. Khi tắt, con vẫn nhập đề bằng chữ được." },
  { key: "learningProfile", title: "Hồ sơ tiến bộ Toán",
    use: "Lưu bước con thử và gợi ý con đã xem để con và ba mẹ xem lại. Khi tắt, không ghi thêm và không hiển thị hồ sơ." },
];

export default function ParentProfile() {
  const { child, consent, updateChild, setConsent, wipeLearningData, reset } = useStore();
  const [status, setStatus] = useState("");

  return (
    <div className="stack narrow">
      <PageHeader title="Hồ sơ và dữ liệu" back="/phu-huynh" sub="Bản thử: chỉ dùng dữ liệu giả, lưu trong tab này." />
      <p role="status" className="muted">{status}</p>

      {/* key: nạp lại biểu mẫu khi hồ sơ đổi (ví dụ sau khi đặt lại). */}
      <ChildForm key={JSON.stringify(child)} child={child} onSave={(next) => { updateChild(next); setStatus("Đã lưu hồ sơ."); }} />

      <section className="card stack" aria-labelledby="dong-y">
        <h2 id="dong-y">Đồng ý theo từng mục đích</h2>
        {purposes.map((p) => (
          <label key={p.key} className={styles.check}>
            <input type="checkbox" checked={consent[p.key]} onChange={(e) => {
              setConsent({ [p.key]: e.target.checked });
              setStatus(`Đã ${e.target.checked ? "đồng ý" : "thu hồi"} mục “${p.title}”.`);
            }} />
            <span>
              <strong>{p.title}</strong> <span className="chip">{consent[p.key] ? "Đang đồng ý" : "Đã tắt"}</span>
              <br />
              <span className="muted small">{p.use}</span>
            </span>
          </label>
        ))}
        <p className="muted small">Bản thật phải lưu lịch sử đồng ý kèm phiên bản chính sách và chặn xử lý ở máy chủ ngay khi thu hồi.</p>
      </section>

      <section className="card stack" aria-labelledby="xoa">
        <h2 id="xoa">Xóa và đặt lại</h2>
        <p>Xóa dữ liệu học tập gồm bằng chứng tiến bộ, mục đã báo chưa đúng và lịch sử phiên hướng dẫn. Việc đã giao, hồ sơ và lựa chọn đồng ý được giữ.</p>
        <ConfirmButton label="Xóa dữ liệu học tập" confirmLabel="Xác nhận xóa"
          question="Xóa dữ liệu học tập trong tab này? Không hoàn tác được."
          onConfirm={() => { wipeLearningData(); setStatus("Đã xóa dữ liệu học tập trong tab này."); }} />
        <p>Đặt lại đưa mọi thứ về dữ liệu giả ban đầu, kể cả việc, hồ sơ và đồng ý.</p>
        <ConfirmButton label="Đặt lại dữ liệu giả" confirmLabel="Xác nhận đặt lại"
          question="Đặt lại toàn bộ dữ liệu trong tab này? Thay đổi của ba mẹ và con sẽ mất."
          onConfirm={() => { reset(); setStatus("Đã đặt lại dữ liệu giả."); }} />
        <p className="muted small">Bản thử chỉ xóa dữ liệu trong tab này. Không có máy chủ, bản sao lưu hay dịch vụ ngoài nào được xử lý.</p>
      </section>
    </div>
  );
}

function ChildForm({ child, onSave }: { child: Child; onSave(next: Child): void }) {
  const [form, setForm] = useState(child);
  const [error, setError] = useState("");
  return (
    <form className="card stack" noValidate onSubmit={(e) => {
      e.preventDefault();
      const nickname = form.nickname.trim();
      if (!nickname) return setError("Cần nhập biệt danh.");
      setError("");
      onSave({ ...form, nickname, preference: form.preference.trim() });
    }}>
      <h2>Hồ sơ của con</h2>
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
      <label className="field">
        Cách con muốn nhận gợi ý (không bắt buộc)
        <input className="input" maxLength={100} value={form.preference} onChange={(e) => setForm({ ...form, preference: e.target.value })} />
      </label>
      <p className="muted small">Không cần nhập tên thật, trường, địa chỉ hay ngày sinh.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <div><button type="submit" className="btn primary">Lưu hồ sơ</button></div>
    </form>
  );
}
