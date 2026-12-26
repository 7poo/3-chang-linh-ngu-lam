// Cuộc trò chuyện chỉ sống trong sessionStorage của thẻ này, theo từng bé: tải lại thì còn, đóng thẻ, Trả máy hay đăng xuất thì mất.
const PREFIX = "lac.talk.";
const KEEP = 30;

export function loadTalk<T>(childId: string): T[] {
  try {
    const v = JSON.parse(window.sessionStorage.getItem(PREFIX + childId) ?? "[]") as unknown;
    return Array.isArray(v) ? (v as T[]) : [];
  } catch { return []; }
}

/** Ảnh chụp chỉ là địa chỉ tạm trong bộ nhớ nên bỏ. Đầy chỗ thì giữ ít lượt hơn. */
export function saveTalk(childId: string, items: object[]): void {
  const slim = items.map((x) => ("photo" in x && x.photo ? { ...x, photo: "" } : x));
  for (let n = KEEP; n > 0; n = Math.floor(n / 2)) {
    try { window.sessionStorage.setItem(PREFIX + childId, JSON.stringify(slim.slice(-n))); return; } catch { /* thử lại với ít hơn */ }
  }
}

export function clearTalks(): void {
  try {
    for (const k of Object.keys(window.sessionStorage)) if (k.startsWith(PREFIX)) window.sessionStorage.removeItem(k);
  } catch { /* không có storage */ }
}
