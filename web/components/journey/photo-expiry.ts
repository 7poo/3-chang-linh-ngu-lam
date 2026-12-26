/** Hạn phía máy chủ tính từ lúc gửi yêu cầu: trừ toàn bộ thời gian truyền để không giữ ảnh quá hạn. */
export function photoDeadline(ttlHeader: string | null, requestedAt: number): number {
  const ttl = Number(ttlHeader);
  return ttlHeader && Number.isFinite(ttl) && ttl > 0 ? requestedAt + Math.min(ttl, 86_400_000) : requestedAt;
}

type Clock = { now: () => number; set: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>; clear: (id: ReturnType<typeof setTimeout>) => void };
export function schedulePhotoExpiry(deadline: number, expire: () => void, clock: Clock = { now: Date.now, set: setTimeout, clear: clearTimeout }) {
  let timer: ReturnType<typeof setTimeout> | undefined, stopped = false;
  const check = () => {
    if (stopped) return;
    if (timer !== undefined) clock.clear(timer);
    const left = deadline - clock.now();
    if (left <= 0) { stopped = true; expire(); }
    else timer = clock.set(check, left);
  };
  check();
  return { check, cancel: () => { stopped = true; if (timer !== undefined) clock.clear(timer); } };
}
