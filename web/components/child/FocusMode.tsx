"use client";
// Chế độ tập trung (docs/32 6.0): còn gắn thì ẩn bốn tab dưới trên điện thoại (CSS ở globals.css).
import { useEffect } from "react";

let holders = 0; // đếm số chỗ đang giữ, để hai lần gắn (hoặc strict mode) không tắt nhầm của nhau

export function FocusMode() {
  useEffect(() => {
    holders++;
    document.documentElement.dataset.focus = "1";
    return () => { if (--holders === 0) delete document.documentElement.dataset.focus; };
  }, []);
  return null;
}
