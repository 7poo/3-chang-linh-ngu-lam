"use client";
import { clearTalks } from "@/lib/lac/talk-store";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";

/** Nút “Trả máy” ở đầu Nhà. Dùng lại thao tác chuyển phiên của store; lỗi thì báo và giữ nguyên vai bé. Không vào thẳng trang quản trị: khu ba mẹ yêu cầu xác thực lại. */
export function HandBack({ onError }: { onError: (message: string) => void }) {
  const { child, mode, switchToParent } = useStore();
  const router = useRouter();
  const label = `Trả máy cho ba mẹ. Đang là ${child.nickname}. Ba mẹ sẽ nhập lại mã PIN.`;
  if (mode === "demo") {
    return <Link href="/phu-huynh/dang-nhap" onClick={clearTalks} className="handback" aria-label={`Trả máy cho ba mẹ (demo, có mã). Đang là ${child.nickname}`}><Icon name="lock" size={20} />Trả máy</Link>;
  }
  return (
    <button type="button" className="handback" aria-label={label}
      onClick={async () => { onError(""); const failed = await switchToParent(); if (failed) onError(failed); else router.push("/phu-huynh/dang-nhap"); }}>
      <Icon name="lock" size={20} />Trả máy
    </button>
  );
}
