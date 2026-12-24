"use client";
import { useSyncExternalStore } from "react";
import { useStore } from "@/lib/store";

const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => { window.removeEventListener("online", cb); window.removeEventListener("offline", cb); };
};
export const useOnline = () => useSyncExternalStore(subscribe, () => navigator.onLine, () => true);

/** Báo mất mạng và lỗi lưu/đọc dữ liệu, ở mọi màn hình. Không chặn việc đang làm. */
export function SystemBanners({ hideLoadError = false }: { hideLoadError?: boolean } = {}) {
  const online = useOnline();
  const { storageError, dismissStorageError, loadError, reload, mode, busy } = useStore();
  return (
    <div className="banners">
      {!online && (
        <p className="note" role="status">
          {mode === "demo"
            ? "Máy đang mất mạng. Bản thử vẫn dùng được vì dữ liệu nằm trên máy này."
            : "Máy đang mất mạng. Con và ba mẹ chưa thấy cập nhật mới. Khi có mạng lại, bấm Thử lại nếu thao tác chưa gửi được."}
        </p>
      )}
      {loadError && !hideLoadError && (
        <div className="error stack" role="alert">
          <p>{loadError}</p>
          <div><button type="button" className="btn primary" disabled={busy} onClick={() => void reload()}>Thử lại</button></div>
        </div>
      )}
      {storageError && (
        <div className="error row between" role="alert">
          <span className="grow">{storageError}</span>
          <button type="button" className="btn" onClick={dismissStorageError}>Đã hiểu</button>
        </div>
      )}
    </div>
  );
}
