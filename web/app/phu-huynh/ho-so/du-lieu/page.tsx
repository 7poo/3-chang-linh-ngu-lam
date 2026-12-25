"use client";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { Skeleton } from "@/components/ui";
import { useStore } from "@/lib/store";
import { ConfirmAct } from "../../_components/ConfirmAct";
import { DeletionPanel } from "../../_components/DeletionPanel";
import a from "../../phA.module.css";

/** Màn riêng cho xóa dữ liệu: mặc định chỉ có biểu tượng; nút đỏ chỉ xuất hiện trong khung xác nhận nêu đúng tên bé và phạm vi. */
export default function DataPage() {
  const { ready, mode, children: kids, activeChildId, wipeLearningData, reset } = useStore();
  const [status, setStatus] = useState("");
  if (!ready) return <Skeleton label="Đang mở…" rows={3} />;
  const demo = mode === "demo";
  const kid = kids.find((k) => k.id === activeChildId);
  return (
    <div className={a.delPage}>
      <div className={a.wayHead}>
        <Link href="/phu-huynh/ho-so" className="icon-btn" aria-label="Quay lại"><Icon name="back" /></Link>
        <h1>Dữ liệu</h1>
      </div>
      {demo ? (
        <div className={a.iconActions}>
          <ConfirmAct icon="sprout" label="Học tập" ariaLabel="Xóa dữ liệu học tập" confirmLabel="Xác nhận xóa" danger
            question="Xóa dữ liệu học tập trong tab này? Không hoàn tác được." onConfirm={() => { wipeLearningData(); setStatus("Đã xóa dữ liệu học tập trong tab này."); }} />
          <ConfirmAct icon="refresh" label="Đặt lại" ariaLabel="Đặt lại dữ liệu giả" confirmLabel="Xác nhận đặt lại" danger
            question="Đặt lại toàn bộ dữ liệu giả trong tab này? Thay đổi sẽ mất." onConfirm={() => { reset(); setStatus("Đã đặt lại dữ liệu giả."); }} />
        </div>
      ) : kid ? (
        <DeletionPanel key={kid.id} kid={kid} />
      ) : (
        <p className="muted">Chọn hoặc tạo hồ sơ của con trước.</p>
      )}
      <p role="status" className={a.status}>{status}</p>
      {/* Ghi công bắt buộc của giọng đọc (CC BY 4.0), xem voice/README.md. */}
      <p className="muted"><small>Giọng Lạc: Piper vi_VN-vais1000 (<a href="https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus" target="_blank" rel="noreferrer">VAIS-1000</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.vi" target="_blank" rel="noreferrer">CC BY 4.0</a>)</small></p>
    </div>
  );
}
