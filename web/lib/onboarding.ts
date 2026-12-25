// Trạng thái thiết lập gia đình. Dữ liệu thật (có hồ sơ bé, quyền đã bật, tài khoản bé) lấy từ máy chủ;
// phần máy chủ không biết ("đã trả lời bước quyền kể cả để tắt hết", "chọn dùng chung") nhớ trong localStorage của máy này.
// Không chứa dữ liệu cá nhân của trẻ, chỉ id hồ sơ và cờ chữ.
import type { ApiChild } from "./api.ts";

export type Way = "chung" | "rieng";
export type OnboardStep = 2 | 3 | 4;

const get = (k: string): string | null => { try { return typeof window === "undefined" ? null : window.localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string): void => { try { window.localStorage.setItem(k, v); } catch { /* không có storage */ } };

const PERM = (id: string) => `lac-ob-quyen-${id}`;
const WAY = (id: string) => `lac-ob-may-${id}`;
export const markPermsAnswered = (id: string) => set(PERM(id), "1");
/** Bắt đầu sửa quyền (quay lại bước quyền, hoặc bắt đầu lưu): bỏ cờ đã trả lời, để tải lại giữa chừng về đúng bước quyền. */
export const clearPermsAnswered = (id: string) => { try { if (typeof window !== "undefined") window.localStorage.removeItem(PERM(id)); } catch { /* không có storage */ } };
export const savedWay = (id: string): Way | null => { const v = get(WAY(id)); return v === "chung" || v === "rieng" ? v : null; };
export const saveWay = (id: string, w: Way) => set(WAY(id), w);

/** Đã trả lời bước quyền (lưu đủ, hoặc "để tất cả tắt" đã thu hồi xong trên máy chủ) trên máy này? */
export const permsAnswered = (id: string): boolean => get(PERM(id)) === "1";

/**
 * Bước đúng của một hồ sơ bé đã có. Chỉ sang bước thiết bị khi đã trả lời bước quyền XONG (cờ chỉ đặt sau khi máy chủ ghi đủ).
 * Có quyền bật trên máy chủ nhưng chưa có cờ (lưu một phần bị gián đoạn, hoặc storage mất/bị chặn) -> về bước quyền, hiện đúng
 * trạng thái máy chủ để ba mẹ xác nhận lại; không bỏ qua và không tự đoán.
 */
export function stepFor(kid: ApiChild | undefined, answered?: boolean): OnboardStep {
  if (!kid) return 2;
  return (answered ?? permsAnswered(kid.id)) ? 4 : 3;
}

type Want = Record<"guidance" | "photo" | "learningProfile", boolean> & { growthJournal?: boolean; companion?: boolean; companionAi?: boolean; tutorAi?: boolean };// thiết lập lần đầu không hỏi nhật ký hay trí nhớ khi chơi (mặc định tắt)
/**
 * Thay đổi cần ghi lên máy chủ để trạng thái khớp lựa chọn: cả bật lẫn tắt.
 * `have` = null nghĩa là KHÔNG CHẮC trạng thái máy chủ (đọc lại lỗi): gửi tường minh cả ba giá trị mong muốn (idempotent),
 * không dựa vào dữ liệu cục bộ cũ để bỏ qua PATCH.
 */
export function consentPatch(want: Want, have: Want | null) {
  const out: Partial<Want> = {};
  for (const k of ["guidance", "photo", "learningProfile"] as const) if (have === null || want[k] !== have[k]) out[k] = want[k];
  return out;
}

/** Các quyền trong `keys` mà máy chủ (`got`) CHƯA khớp lựa chọn muốn. Rỗng = mọi quyền đã khớp, lưu coi như thành công kể cả khi PATCH báo lỗi/mất phản hồi. */
export function unsavedKeys(keys: (keyof Want)[], want: Want, got: Want): (keyof Want)[] {
  return keys.filter((k) => got[k] !== want[k]);
}

/**
 * Bé THỰC SỰ làm được gì với một tổ hợp quyền (khớp màn Hỏi bài: thiếu Hướng dẫn thì không hỏi bài được, kể cả gõ chữ;
 * ảnh cần cả quyền Ảnh lẫn Reader sẵn sàng). Dùng cho tóm tắt ở bước quyền; không hứa điều chưa dùng được.
 */
export function abilityLines(c: Want, readerOk: boolean): { ok: boolean; text: string }[] {
  const ask = c.guidance
    ? { ok: true, text: "Hỏi bài và được Lạc hướng dẫn từng bước" }
    : { ok: false, text: "Chưa hỏi bài được (cần bật Hướng dẫn)" };
  let photo: { ok: boolean; text: string };
  if (!readerOk) {
    // Reader chưa sẵn sàng: ảnh chưa dùng được dù quyền Ảnh bật hay tắt, và bật Hướng dẫn cũng không làm ảnh dùng được.
    if (!c.guidance) photo = { ok: false, text: c.photo ? "Chụp ảnh đề sắp có, chưa dùng được" : "Chưa gửi ảnh đề bài" };
    else photo = { ok: false, text: c.photo ? "Chụp ảnh đề sắp có, hiện con nhập đề bằng chữ" : "Chỉ nhập đề bằng chữ, chưa gửi ảnh" };
  } else if (!c.guidance) photo = { ok: false, text: c.photo ? "Đã cho phép ảnh, dùng được sau khi bật Hướng dẫn" : "Chưa gửi ảnh đề bài" };
  else if (!c.photo) photo = { ok: false, text: "Chỉ nhập đề bằng chữ, chưa gửi ảnh" };
  else photo = { ok: true, text: "Chụp ảnh đề bài" };
  const learn = c.learningProfile ? { ok: true, text: "Được ghi lại bước đã làm" } : { ok: false, text: "Chưa ghi lại tiến bộ" };
  return [{ ok: true, text: "Xem việc ba mẹ giao" }, ask, photo, learn];
}

/** Dòng phụ trên thẻ "Hỏi bài bằng ảnh". Không nói "bé gõ đề bằng chữ" khi Hướng dẫn tắt (lúc đó bé chưa hỏi bài được). */
export function photoCardLine(guidance: boolean, readerOk: boolean, base: string): string {
  if (readerOk) return base;
  return guidance ? "Sắp có. Hiện bé gõ đề bằng chữ." : "Sắp có. Chưa dùng được.";
}

/** Quyền nào của bé đã được máy chủ ghi nhận (đúng, sau một lần lưu lỗi giữa chừng). */
export const grantedOf = (kid: ApiChild | undefined): Want => ({
  guidance: !!kid?.consents.guidance?.granted, photo: !!kid?.consents.photo?.granted, learningProfile: !!kid?.consents.learning_profile?.granted,
});

const WELCOME = "lac-da-xem-gioi-thieu";
export const welcomeSeen = () => get(WELCOME) === "1";
export const markWelcomeSeen = () => set(WELCOME, "1");

/**
 * P1.2 vòng 30: khóa chống trùng có thể mất (storage bị chặn/mất tab) sau khi POST đã tới máy chủ mà phản hồi mất.
 * Trước khi tạo, tìm hồ sơ ĐÃ CÓ giống hệt (cùng biệt danh, cùng tuổi) mà chưa ai trả lời bước quyền (không quyền nào bật, chưa có cờ đã trả lời):
 * rất có thể là hồ sơ vừa tạo dở. Chỉ để HỎI người dùng "Dùng hồ sơ này?"; không tự quyết, không chặn nếu họ muốn tạo bé khác trùng tên.
 */
export function findUnfinishedTwin(kids: ApiChild[], nickname: string, age: number, answered: (id: string) => boolean = permsAnswered): ApiChild | undefined {
  const n = nickname.trim().toLowerCase();
  return kids.find((c) => c.nickname.trim().toLowerCase() === n && c.age === age && !answered(c.id) && !Object.values(c.consents).some((x) => x?.granted));
}

/** localhost, *.localhost, 127.x.x.x, ::1, 0.0.0.0 chỉ trỏ về chính máy đang mở, máy khác không vào được. */
export const isLocalHost = (h: string) => /^((.+\.)?localhost\.?|127(\.\d+){3}|0\.0\.0\.0|\[?::1?\]?)$/i.test(h.trim());
