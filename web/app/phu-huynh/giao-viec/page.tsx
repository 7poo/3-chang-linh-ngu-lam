"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/ui";
import { today, useStore } from "@/lib/store";
import { bagSteps, type Task } from "@/lib/tasks";
import { kindLabel } from "../_components/format";
import styles from "../parent.module.css";

const bagLabels = bagSteps().map((s) => s.label);
const bagTitle = "Chuẩn bị cặp cho ngày mai";
const MAX_STEPS = 7;

export default function AssignTask() {
  const router = useRouter();
  const { createTask, child } = useStore();
  const [kind, setKind] = useState<Task["kind"]>("hoc");
  const [title, setTitle] = useState("");
  const [studySteps, setStudySteps] = useState<string[]>([]);
  const [bagList, setBagList] = useState<string[]>(bagLabels);
  const [dueDate, setDueDate] = useState(today);
  const [errors, setErrors] = useState<string[]>([]);

  const steps = kind === "cap" ? bagList : studySteps;
  const setSteps = kind === "cap" ? setBagList : setStudySteps;

  function choose(next: Task["kind"]) {
    setKind(next);
    setErrors([]);
    if (next === "cap" && !title.trim()) setTitle(bagTitle);
    if (next === "hoc" && title === bagTitle) setTitle("");
  }

  function save(draft: boolean) {
    const labels = steps.map((s) => s.trim());
    const found: string[] = [];
    if (!title.trim()) found.push("Cần nhập tiêu đề.");
    if (kind === "cap" && (labels.length < 3 || labels.length > MAX_STEPS)) found.push("Việc chuẩn bị cặp cần từ 3 đến 7 bước.");
    if (labels.some((s) => !s)) found.push("Có bước còn trống. Hãy nhập nội dung hoặc bỏ bước đó.");
    if (!dueDate) found.push("Cần chọn ngày.");
    else if (dueDate < today()) found.push("Ngày dự kiến không được ở trong quá khứ.");
    setErrors(found);
    if (found.length) return;
    // Giữ gợi ý riêng của mẫu khi danh sách cặp không bị sửa.
    const isTemplate = kind === "cap" && labels.join("\n") === bagLabels.join("\n");
    const id = createTask({ title: title.trim(), kind, dueDate, draft, stepLabels: isTemplate ? undefined : labels });
    router.push(`/phu-huynh/viec/${id}`);
  }

  return (
    <div className="stack narrow">
      <PageHeader title="Giao việc" sub={`Cho ${child.nickname}. Con thấy việc khi mở ứng dụng.`} back="/phu-huynh" />
      <form className="card stack" noValidate onSubmit={(e) => { e.preventDefault(); save(false); }}>
        <fieldset className={styles.fieldset}>
          <legend>Loại việc</legend>
          <div className="grid">
            {(["hoc", "cap"] as const).map((k) => (
              <button key={k} type="button" className="option" aria-pressed={kind === k} onClick={() => choose(k)}>
                <Icon name={k === "hoc" ? "math" : "bag"} />{kindLabel[k]}{kind === k && <Icon name="check" size={18} />}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="field">
          Tiêu đề
          <input className="input" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} />
        </label>

        <fieldset className={styles.fieldset}>
          <legend>{kind === "cap" ? "Các bước (3–7 bước)" : "Các bước (không bắt buộc, tối đa 7)"}</legend>
          <div className="stack">
            {steps.map((step, i) => (
              <div key={i} className="row">
                <label className="grow">
                  <span className="sr-only">Bước {i + 1}</span>
                  <input className="input" value={step} maxLength={100} placeholder={`Bước ${i + 1}`}
                    onChange={(e) => setSteps(steps.map((s, j) => (j === i ? e.target.value : s)))} />
                </label>
                <button type="button" className="icon-btn" aria-label={`Bỏ bước ${i + 1}`} onClick={() => setSteps(steps.filter((_, j) => j !== i))}>
                  <Icon name="trash" size={20} />
                </button>
              </div>
            ))}
            <div>
              <button type="button" className="btn" disabled={steps.length >= MAX_STEPS} onClick={() => setSteps([...steps, ""])}>
                <Icon name="plus" size={18} />Thêm bước
              </button>
            </div>
          </div>
        </fieldset>

        <label className="field">
          Ngày dự kiến
          <input className="input" type="date" min={today()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </label>

        {errors.length > 0 && <div className="error" role="alert">{errors.map((e) => <p key={e}>{e}</p>)}</div>}
        <div className="row">
          <button type="submit" className="btn primary">Giao cho con</button>
          <button type="button" className="btn" onClick={() => save(true)}>Lưu nháp</button>
        </div>
      </form>
    </div>
  );
}
