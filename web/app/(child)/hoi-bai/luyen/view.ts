// Một màn của Hỏi bài là một mảnh cho mặt bàn chung (components/child/Table.tsx).
import type { ReactNode } from "react";

export type View = {
  scene?: ReactNode;
  sceneLabel?: string;
  say?: ReactNode;
  body?: ReactNode;
  dock?: ReactNode;
  /** Cảnh chứa chữ hoặc nút: cao theo nội dung, không bao giờ cắt. Không đặt thì hình vẽ kín khung. */
  grow?: boolean;
  tall?: boolean;
  /** Bước tính: thu gọn để bàn phím số vừa màn thấp. */
  calc?: boolean;
};
