// Bỏ qua phản hồi muộn của yêu cầu cũ (đổi trẻ, giao máy, đăng xuất khi mạng chậm). Thuần, không import React.

/** Mỗi lần bắt đầu một lượt tải gọi next(); khi đổi danh tính gọi bump(). Chỉ phản hồi của lượt mới nhất được dùng. */
export class Latest {
  private n = 0;
  next(): number { return ++this.n; }
  /** Số hiện tại, không đổi. */
  get token(): number { return this.n; }
  bump(): void { this.n++; }
  isCurrent(token: number): boolean { return token === this.n; }
}

/**
 * Chạy một thao tác bất đồng bộ và chỉ áp kết quả (hoặc lỗi) nếu danh tính chưa đổi trong lúc chờ (N-07).
 * Trả false khi phản hồi đã lỗi thời: không gọi apply/fail, người gọi không được ghi state hay hiện lỗi nữa.
 */
export async function guarded<T>(latest: Latest, run: () => Promise<T>, apply: (v: T) => void, fail?: (e: unknown) => void): Promise<boolean> {
  const tok = latest.token;
  let value: T;
  try { value = await run(); } catch (e) {
    if (!latest.isCurrent(tok)) return false;
    fail?.(e);
    return true;
  }
  if (!latest.isCurrent(tok)) return false;
  apply(value);
  return true;
}

/** Cho phép tự chạy một việc tối đa `max` lần; sau đó chỉ chạy khi người dùng bấm tay. Chặn vòng lặp tự thử lại vô hạn. */
export class AutoGate {
  private used = 0;
  private max: number;
  constructor(max = 1) { this.max = max; }
  take(): boolean { if (this.used >= this.max) return false; this.used++; return true; }
}
