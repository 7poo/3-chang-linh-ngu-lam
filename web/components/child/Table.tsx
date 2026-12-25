"use client";
// Mặt bàn chung (docs/34 mục 3): đầu trang, cảnh co giãn lấp chỗ trống, câu của Lạc, chỗ thao tác, nút chính sát đáy.
// Màn rộng thì cảnh bên trái, phần còn lại bên phải. Trang chỉ có MỘT Table.
import type { ReactNode, Ref } from "react";
import { useVoiceActivity } from "@/lib/motion";
import c from "./table.module.css";

export function Table({ head, scene, say, sayRef, children, dock, sceneLabel, tall, className = "", stepKey, sayKey, speaking }: {
  head: ReactNode;
  /** Vẽ kín khung (width/height 100%). Không có cảnh thì phần thao tác tự giãn. */
  scene?: ReactNode;
  /** Một câu của Lạc. */
  say?: ReactNode;
  sayRef?: Ref<HTMLParagraphElement>;
  children?: ReactNode;
  /** Nút chính và tối đa một hàng nút phụ, luôn ở đáy. */
  dock?: ReactNode;
  /** Có thì cảnh là vùng thao tác có tên; không thì cảnh chỉ để trang trí. */
  sceneLabel?: string;
  /** Cảnh là nơi bé thao tác nên được ưu tiên chỗ. */
  tall?: boolean;
  className?: string;
  /** Đổi khi chuyển bước để phần nội dung bên trong hiện mượt mà không giật khung. */
  stepKey?: string;
  /** Đổi khi câu của Lạc cập nhật để chữ vào mượt mà. */
  sayKey?: string | number;
  /** Khi truyền sẽ ghi đè trạng thái đang đọc từ VoiceActivityContext. */
  speaking?: boolean;
}) {
  const voiceActivity = useVoiceActivity();
  const isSpeaking = speaking ?? (voiceActivity === "speaking");
  const isListening = !isSpeaking && voiceActivity === "listening";
  const sceneContent = stepKey !== undefined ? <div key={stepKey} className={c.sceneInner}>{scene}</div> : scene;
  const bodyContent = stepKey !== undefined ? <div key={stepKey} className={c.bodyInner}>{children}</div> : children;
  const sayContent = sayKey !== undefined ? <span key={sayKey} className={c.sayInner}>{say}</span> : say;

  return (
    <div className={`${c.table} ${scene ? "" : c.bare} ${tall ? c.tall : ""} ${className}`} data-table="">
      <div className={c.head}>{head}</div>
      {scene && (sceneLabel
        ? <section className={c.scene} aria-label={sceneLabel} data-table-scene="">{sceneContent}</section>
        : <div className={c.scene} aria-hidden="true" data-table-scene="">{sceneContent}</div>)}
      <div className={c.side}>
        {say && (
          <p className={`${c.say} ${isSpeaking ? c.saySpeaking : isListening ? c.sayListening : ""}`} ref={sayRef} tabIndex={-1} role="status">
            {sayContent}
          </p>
        )}
        {children && <div className={c.body}>{bodyContent}</div>}
        {dock && <div className={c.dock} data-dock="">{dock}</div>}
      </div>
    </div>
  );
}
