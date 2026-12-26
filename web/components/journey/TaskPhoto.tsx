"use client";
import { useEffect, useState } from "react";
import { expectHeader } from "../../lib/api.ts";
import { useStore } from "@/lib/store";
import { photoDeadline, schedulePhotoExpiry } from "./photo-expiry.ts";

const url = (id: string) => `/api/tasks/${encodeURIComponent(id)}/photo`;
const headers = (): Record<string, string> => { const who = expectHeader(); return who ? { "x-lac-expect": who } : {}; };

export const PHOTO_CLOSED = "Nhà mình chưa gửi ảnh được.";
export async function sendTaskPhoto(taskId: string, file: File): Promise<void> {
  if (file.size > 5 * 1024 * 1024 || !file.size) throw new Error("Chọn ảnh nhỏ hơn 5 MB nhé.");
  const response = await fetch(url(taskId), { method: "POST", credentials: "same-origin", cache: "no-store", headers: { ...headers(), "content-type": file.type || "application/octet-stream" }, body: file });
  // Máy chủ chỉ nhận ảnh của nhà giả (docs/40): nhà thật trả 404.
  if (response.status === 404) throw new Error(PHOTO_CLOSED);
  if (!response.ok) throw new Error("Chưa gửi được ảnh. Hãy kiểm tra quyền ảnh và thử lại nhé.");
}

export function TaskPhoto({ taskId }: { taskId: string }) {
  const [src, setSrc] = useState<string | null>(null);
  // Máy chủ cho biết việc này không có ảnh thì khỏi hỏi (đỡ một lỗi 404).
  const none = (useStore().tasks.find((t) => t.id === taskId) as { hasPhoto?: boolean } | undefined)?.hasPhoto === false;
  useEffect(() => {
    if (none) return;
    const controller = new AbortController();
    let objectUrl: string | undefined;
    let expiry: ReturnType<typeof schedulePhotoExpiry> | undefined;
    const clear = () => { if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = undefined; } setSrc(null); };
    const check = () => expiry?.check();
    const requestedAt = Date.now();
    setSrc(null);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    void fetch(url(taskId), { credentials: "same-origin", cache: "no-store", headers: headers(), signal: controller.signal })
      .then(async (r) => r.ok ? { deadline: photoDeadline(r.headers.get("x-photo-ttl-ms"), requestedAt), blob: await r.blob() } : null)
      .then((result) => {
        if (!result || controller.signal.aborted || result.deadline <= Date.now()) return;
        objectUrl = URL.createObjectURL(result.blob);
        setSrc(objectUrl);
        expiry = schedulePhotoExpiry(result.deadline, clear);
      })
      .catch(() => {});
    return () => { controller.abort(); expiry?.cancel(); document.removeEventListener("visibilitychange", check); window.removeEventListener("focus", check); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [taskId, none]);
  const [big, setBig] = useState(false);
  if (!src) return null;
  // docs/40: ảnh con gửi cao tối đa 120 px, chạm để phóng.
  return (
    <button type="button" aria-expanded={big} aria-label={big ? "Thu nhỏ ảnh con gửi" : "Phóng to ảnh con gửi"} onClick={() => setBig(!big)} style={{ display: "block", maxWidth: "100%", margin: "8px 0", padding: 0, border: 0, borderRadius: 12, background: "none", cursor: "pointer" }}>
      <img src={src} alt="Ảnh con gửi cho việc này" style={{ display: "block", maxWidth: "100%", maxHeight: big ? "70vh" : 120, borderRadius: 12 }} />
    </button>
  );
}
