"use client";
import Link from "next/link";
import { useState } from "react";
import { Empty, PageHeader } from "@/components/ui";
import { findItem, levels, observationStatus, skills } from "@/lib/math";
import { useStore } from "@/lib/store";
import { ConfirmButton } from "../_components/ConfirmButton";
import styles from "../parent.module.css";

const unobserved = ["Hiểu đề", "Biểu diễn tình huống", "Giải thích và kiểm tra"];

export default function ParentProgress() {
  const { child, consent, observations, disputed, disputeObservation } = useStore();
  const [status, setStatus] = useState("");

  if (!consent.learningProfile) {
    return (
      <div className="stack narrow">
        <PageHeader title="Tiến bộ" back="/phu-huynh" />
        <Empty>
          Ba mẹ đã tắt hồ sơ tiến bộ, nên không ghi thêm và không hiển thị bằng chứng.{" "}
          <Link href="/phu-huynh/ho-so">Xem cài đặt đồng ý hoặc xóa dữ liệu</Link>
        </Empty>
      </div>
    );
  }

  return (
    <div className="stack narrow">
      <PageHeader title={`${child.nickname} đang luyện gì?`} back="/phu-huynh"
        sub="Toán, bản thử với dữ liệu giả. Đây là việc con đã làm trong từng bài, không phải đánh giá năng lực." />
      <p role="status" className="muted">{status}</p>

      {skills.map((name, skill) => {
        // Giữ chỉ số gốc để báo chưa đúng đúng bằng chứng; mới ghi nhất đứng trước.
        const evidence = observations.map((o, index) => ({ o, index })).filter((x) => x.o.skill === skill).reverse();
        const distinct = new Set(evidence.map((x) => x.o.task.id)).size;
        return (
          <section key={name} className="card stack" aria-label={name}>
            <div className="row between">
              <h2>{name}</h2>
              <span className="chip">{distinct < 2 ? "Chưa đủ dữ liệu" : `${distinct} bài để cùng xem`}</span>
            </div>
            {distinct < 2 && <p className="muted small">Chưa đủ lần thử để kết luận.</p>}
            {evidence.map(({ o, index }) => (
              <div key={`${index}-${o.task.id}`} className={styles.item}>
                <p>{o.task.question}</p>
                <span className="muted small">{o.task.knowledge} · {o.task.topic} · {levels[o.task.level]}</span>
                <span className="row">
                  <span className={`chip ${o.independent ? "ok" : "gold"}`}>{observationStatus(o)}</span>
                  <span className="chip">{o.independent ? "Không cần gợi ý" : "Có dùng gợi ý"}</span>
                </span>
                <span className="small">Con trả lời lần đầu: {o.first}{o.retry !== null && `; sau gợi ý: ${o.retry}`}</span>
                <ConfirmButton label="Báo chưa đúng" confirmLabel="Loại bằng chứng này"
                  question="Bằng chứng này sẽ không còn được dùng trong hồ sơ. Bản thử chưa hoàn tác được."
                  onConfirm={() => { disputeObservation(index); setStatus("Đã ghi nhận và loại bằng chứng khỏi hồ sơ."); }} />
              </div>
            ))}
          </section>
        );
      })}

      <section className="card stack" aria-labelledby="chua-quan-sat">
        <h2 id="chua-quan-sat">Kỹ năng khác</h2>
        <ul className="list">
          {unobserved.map((name) => (
            <li key={name} className="row between"><span>{name}</span><span className="chip">Chưa đủ dữ liệu</span></li>
          ))}
        </ul>
        <p className="muted small">Bản thử chưa quan sát các kỹ năng này.</p>
      </section>

      {disputed.length > 0 && (
        <section className="card stack" aria-labelledby="da-bao">
          <h2 id="da-bao">Đã báo chưa đúng</h2>
          <ul>
            {disputed.map((key, i) => {
              const [taskId, skill] = key.split(":");
              return <li key={`${key}-${i}`} className={styles.wrap}>{skills[Number(skill)]}: {findItem(taskId)?.question ?? "Bài không còn trong danh sách"}</li>;
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
