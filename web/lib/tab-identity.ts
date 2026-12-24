// R5-03: danh tính của TAB (sessionStorage, không phải localStorage) để trạng thái "Phiên đã thay đổi" sống sót qua F5 / mở URL trực tiếp.
// Cookie là chung cho mọi tab; tab chỉ được nhận danh tính do chính nó đã xác thực. Cookie khác danh tính đã lưu => khóa và đòi nhập lại PIN.
export const TAB_KEY = "lac-tab-identity";

export type TabIdentity = { role: "parent" | "child"; familyId: string; childId: string; epoch: number };
type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const store = (s?: StorageLike): StorageLike | null => { if (s) return s; try { return typeof window === "undefined" ? null : window.sessionStorage; } catch { return null; } };

export function readTabIdentity(s?: StorageLike): TabIdentity | null {
  try {
    const raw = store(s)?.getItem(TAB_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<TabIdentity>;
    if ((v.role !== "parent" && v.role !== "child") || typeof v.familyId !== "string" || !v.familyId || typeof v.epoch !== "number") return null;
    if (v.role === "child" && (typeof v.childId !== "string" || !v.childId)) return null;
    return { role: v.role, familyId: v.familyId, childId: v.role === "child" ? (v.childId as string) : "", epoch: v.epoch };
  } catch { return null; }
}
export function writeTabIdentity(id: TabIdentity, s?: StorageLike): void { try { store(s)?.setItem(TAB_KEY, JSON.stringify(id)); } catch { /* không có storage */ } }
export function clearTabIdentity(s?: StorageLike): void { try { store(s)?.removeItem(TAB_KEY); } catch { /* không có storage */ } }

/**
 * Cookie hiện tại (từ /api/auth/me) có còn là danh tính tab đã xác thực?
 * Khác vai trò, gia đình hoặc trẻ => không khớp. Chỉ `epoch` (hạn phiên) khác trong cùng vai trò, gia đình, trẻ là cùng một người đăng nhập lại
 * nên được nhận (không nâng quyền); epoch mới được ghi lại.
 */
export function tabMatches(stored: TabIdentity | null, me: { role: string; familyId: string; childId?: string | null }): boolean {
  if (!stored) return true; // tab chưa từng có danh tính: được nhận danh tính từ cookie
  if (stored.role !== me.role || stored.familyId !== me.familyId) return false;
  return stored.role === "parent" || stored.childId === (me.childId ?? "");
}

/** Đường dẫn thuộc khu ba mẹ (cổng PIN/đăng nhập nằm trong đây). */
export const isParentPath = (path: string): boolean => path === "/phu-huynh" || path.startsWith("/phu-huynh/");

// R7-05/R8-05: cờ "tab này đã nhập PIN" (sessionStorage của TAB, không phải localStorage). Chỉ đặt sau khi đăng nhập/đăng ký PIN thành công trong chính tab này.
// R8-05: cờ GẮN VỚI DANH TÍNH: { familyId, epoch = hạn phiên ba mẹ lúc xác thực }. Giá trị "1" trần (cũ), gia đình khác hoặc cookie khác (hạn phiên khác) đều không khớp => lock.
export const PIN_KEY = "lac-tab-pin";
export type PinFlag = { familyId: string; epoch: number };
const readPinFlag = (s?: StorageLike): PinFlag | null => {
  try {
    const raw = store(s)?.getItem(PIN_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<PinFlag>;
    return typeof v.familyId === "string" && v.familyId && typeof v.epoch === "number" ? { familyId: v.familyId, epoch: v.epoch } : null;
  } catch { return null; }
};
/** Trả false khi không ghi được (storage bị chặn/đầy): bên gọi phải báo rõ cho người dùng thay vì để tab bị khóa lại một cách khó hiểu. */
export function markPinVerified(id: PinFlag, s?: StorageLike): boolean {
  try { store(s)?.setItem(PIN_KEY, JSON.stringify(id)); } catch { return false; }
  return hasPinVerified({ familyId: id.familyId, expiresAt: id.epoch }, s);
}
/** Cờ có tồn tại VÀ khớp đúng danh tính cookie hiện tại (gia đình và hạn phiên). */
export function hasPinVerified(me: { familyId: string; expiresAt: number }, s?: StorageLike): boolean {
  const f = readPinFlag(s);
  return !!f && f.familyId === me.familyId && f.epoch === me.expiresAt;
}
/** Tab này đã nhập PIN cho GIA ĐÌNH này (bất kể hạn phiên): dùng cho tab còn danh tính ba mẹ khi cùng ba mẹ đăng nhập lại ở nơi khác (R9-04). */
export function hasPinForFamily(familyId: string, s?: StorageLike): boolean { const f = readPinFlag(s); return !!f && f.familyId === familyId; }
/** Cùng ba mẹ gia hạn/đăng nhập lại ngay trong tab này: cờ đã có cho gia đình đó thì cập nhật hạn phiên. */
export function refreshPinEpoch(familyId: string, epoch: number, s?: StorageLike): void {
  const f = readPinFlag(s);
  if (f && f.familyId === familyId && f.epoch !== epoch) markPinVerified({ familyId, epoch }, s);
}
export function clearPinVerified(s?: StorageLike): void { try { store(s)?.removeItem(PIN_KEY); } catch { /* không có storage */ } }
/** sessionStorage dùng được (không bị chặn)? Dùng để chọn thông báo đúng khi tab bị khóa lại sau F5. */
export function storageUsable(s?: StorageLike): boolean {
  try { const st = store(s); if (!st) return false; st.setItem("lac-probe", "1"); const ok = st.getItem("lac-probe") === "1"; st.removeItem("lac-probe"); return ok; } catch { return false; }
}

/**
 * R6-06/R7-05: tab được nhận cookie hiện tại hay phải khóa (đòi nhập lại PIN)?
 * - Tab đã có danh tính: chỉ nhận cùng vai trò/gia đình/trẻ (epoch/hạn phiên khác trong cùng chủ thể = cùng người đăng nhập lại, không khóa).
 *   Ngoại lệ nhất quán với resync: trẻ -> trẻ khác CÙNG gia đình (ba mẹ giao máy cho con khác) được nhận, cả khi F5 lẫn khi đổi giữa chừng.
 * - Tab mới hoặc danh tính lưu bị mất: KHÔNG tự nhận cookie ba mẹ ở BẤT KỲ đường dẫn nào (kể cả mở thẳng /phu-huynh/...) nếu tab chưa từng nhập PIN
 *   trong phiên tab này (`pinVerified`). Cookie là chung cho mọi tab nên không chứng minh được người đang cầm tab là ba mẹ.
 */
export function adoptCookie(stored: TabIdentity | null, me: { role: string; familyId: string; childId?: string | null; expiresAt?: number }, path: string, pinVerified = false, pinForFamily = false): "adopt" | "lock" {
  if (stored && stored.role === "child" && me.role === "child" && stored.familyId === me.familyId) return "adopt";
  if (!tabMatches(stored, me)) return "lock";
  if (!stored && me.role === "parent" && (!pinVerified || !isParentPath(path))) return "lock"; // R6-06: ở khu của con, cờ PIN không đủ để mất danh tính rồi tự thành ba mẹ
  // R9-04: tab ĐÃ có danh tính ba mẹ nhưng cookie hiện tại là cookie KHÁC (hạn phiên khác: đăng nhập lại ở nơi khác rồi tab này tải lại). Tab chỉ được nhận khi
  // chính tab này đã nhập PIN cho GIA ĐÌNH đó (cờ PIN còn, đúng gia đình; hạn phiên có thể cũ vì cùng ba mẹ đăng nhập lại). Thiếu cờ (bị xóa/mất storage/giao máy)
  // hoặc cờ của gia đình khác => khóa và đòi PIN. Cùng cookie đã xác thực (F5 thường) thì nhận.
  if (stored && stored.role === "parent" && me.role === "parent" && me.expiresAt !== undefined && stored.epoch !== me.expiresAt && !pinVerified && !pinForFamily) return "lock";
  return "adopt";
}

/** Cùng một chủ thể (vai trò, gia đình, trẻ), có thể khác hạn phiên: đăng nhập lại cùng người, không phải đổi người. */
export function sameSubject(a: { role: string; familyId: string; childId?: string | null }, me: { role: string; familyId: string; childId?: string | null }): boolean {
  if (a.role !== me.role || a.familyId !== me.familyId) return false;
  return a.role === "parent" || (a.childId ?? "") === (me.childId ?? "");
}

/**
 * R10-03: quyết định cho đường ĐỒNG BỘ tab đang mở (focus/định kỳ -> resync). Cùng chủ thể nhưng cookie khác (hạn phiên đổi) chỉ được "refresh"
 * khi qua đúng quy tắc của `adoptCookie` (cờ PIN của chính gia đình...). Nếu không, tab phải khóa và đòi nhập lại PIN như khi tải lại trang.
 * Khác chủ thể thì không thuộc hàm này (bên gọi xử lý đổi trẻ/khóa riêng).
 */
export function refreshDecision(cur: TabIdentity, me: { role: string; familyId: string; childId?: string | null; expiresAt?: number }, path: string, pinVerified = false, pinForFamily = false): "refresh" | "lock" {
  if (!sameSubject(cur, me)) return "lock";
  return adoptCookie(cur, me, path, pinVerified, pinForFamily) === "adopt" ? "refresh" : "lock";
}
