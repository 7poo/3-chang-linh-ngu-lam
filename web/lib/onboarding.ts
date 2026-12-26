// Việc nhớ trên máy ở bước đầu (không chứa dữ liệu của trẻ): đã xem trang chào, và số phút mỗi lần giao máy.
const get = (k: string): string | null => { try { return typeof window === "undefined" ? null : window.localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string): void => { try { window.localStorage.setItem(k, v); } catch { /* không có storage */ } };

const WELCOME = "lac-da-xem-gioi-thieu";
export const welcomeSeen = () => get(WELCOME) === "1";
export const markWelcomeSeen = () => set(WELCOME, "1");

export const MINUTES = [15, 30, 60, 120] as const;
export const DEFAULT_MINUTES = 30;
const MINUTES_KEY = "lac-phut";
/** Thời gian con dùng mỗi lần: chọn trong Cài đặt, không hỏi trên đường đưa máy. Giá trị lạ thì về mặc định. */
export const savedMinutes = (): number => { const n = Number(get(MINUTES_KEY)); return (MINUTES as readonly number[]).includes(n) ? n : DEFAULT_MINUTES; };
export const saveMinutes = (n: number) => set(MINUTES_KEY, String(n));

/** Tên đăng nhập của ba mẹ, để trả máy chỉ cần gõ PIN. Đăng xuất thì quên. */
const LOGIN_KEY = "lac-parent-login";
export const savedLogin = (): string => get(LOGIN_KEY) ?? "";
export const rememberLogin = (login: string) => set(LOGIN_KEY, login.trim());
export const forgetLogin = () => { try { window.localStorage.removeItem(LOGIN_KEY); } catch { /* không có storage */ } };

/** localhost, *.localhost, 127.x.x.x, ::1, 0.0.0.0 chỉ trỏ về chính máy đang mở, máy khác không vào được. */
export const isLocalHost = (h: string) => /^((.+\.)?localhost\.?|127(\.\d+){3}|0\.0\.0\.0|\[?::1?\]?)$/i.test(h.trim());
