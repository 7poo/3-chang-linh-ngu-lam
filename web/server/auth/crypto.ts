import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";

const N = 16384, R = 8, P = 1, KEYLEN = 32;

function scrypt(pin: string, salt: Buffer, n = N): Promise<Buffer> {
  return new Promise((res, rej) => scryptCb(pin, salt, KEYLEN, { N: n, r: R, p: P }, (e, k) => (e ? rej(e) : res(k))));
}

export async function hashPin(pin: string, salt: Buffer = randomBytes(16)): Promise<string> {
  const key = await scrypt(pin, salt);
  return `scrypt$${N}$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPin(pin: string, stored: string): Promise<boolean> {
  const [alg, n, salt, key] = stored.split("$");
  if (alg !== "scrypt" || !n || !salt || !key) return false;
  const expected = Buffer.from(key, "base64");
  const actual = await scrypt(pin, Buffer.from(salt, "base64"), Number(n));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

let warned = false;
function secret(): string {
  const s = process.env.LAC_SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") throw new Error("Cần LAC_SESSION_SECRET (>= 32 ký tự) khi chạy production");
  if (!warned) {
    warned = true;
    console.warn("[lac] CẢNH BÁO: dùng bí mật phiên mặc định cho dev. Đặt LAC_SESSION_SECRET trước khi triển khai.");
  }
  return "dev-only-insecure-session-secret-do-not-use";
}

const b64u = (b: Buffer | string) => Buffer.from(b).toString("base64url");

export interface TokenPayload { r: "parent" | "child"; sid: string; exp: number }

export function signToken(p: TokenPayload): string {
  const body = b64u(JSON.stringify(p));
  return `${body}.${b64u(createHmac("sha256", secret()).update(body).digest())}`;
}

export function verifyToken(token: string): TokenPayload | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", secret()).update(body).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if ((p.r === "parent" || p.r === "child") && typeof p.sid === "string" && typeof p.exp === "number") return p as TokenPayload;
  } catch { /* hỏng */ }
  return null;
}

export const SESSION_COOKIE = "lac_session";

/**
 * Công tắc CHỈ cho thử nghiệm mạng nội bộ (http://IP-LAN không giữ được phiên khi cookie có Secure). Mặc định tắt: production luôn Secure.
 * Khi triển khai thật hãy dùng HTTPS, không bật công tắc này.
 */
export const insecureCookiesEnabled = (): boolean => process.env.LAC_INSECURE_COOKIES === "1";

export function sessionCookie(token: string, maxAgeSec: number): string {
  const secure = process.env.NODE_ENV === "production" && !insecureCookiesEnabled() ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.max(0, Math.floor(maxAgeSec))}${secure}`;
}
export const clearSessionCookie = (): string => sessionCookie("", 0);
