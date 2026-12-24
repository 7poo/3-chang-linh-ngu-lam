"use client";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";

/** Quay về màn trước (việc, soạn cặp, Nhà) để không mất chỗ đang làm; vào thẳng thì về Nhà. */
export function BackButton() {
  const router = useRouter();
  return (
    <button type="button" className="btn primary block" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}>
      <Icon name="back" />Quay lại
    </button>
  );
}
