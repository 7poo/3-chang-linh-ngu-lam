// Kho tệp ảnh trên đĩa, ngoài public/. Chọn đĩa thay vì BLOB sqlite vì: (1) khớp ADR-003 (lớp che để đổi sang S3),
// (2) không làm phình tệp DB/WAL, (3) xóa và kiểm "không còn tệp sau hạn" được bằng hệ thống tệp.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SAFE_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function mediaDir(): string {
  const env = process.env.LAC_MEDIA_DIR?.trim();
  if (env) return env;
  const cwd = process.cwd();
  const base = !existsSync(join(cwd, "package.json")) && existsSync(join(cwd, "web", "package.json")) ? join(cwd, "web") : cwd;
  return join(/* turbopackIgnore: true */ base, ".data", "media");
}

function pathOf(name: string): string {
  if (!SAFE_NAME.test(name)) throw new Error("invalid_media_name");
  return join(/* turbopackIgnore: true */ mediaDir(), name);
}

export function writeMedia(name: string, bytes: Uint8Array): void {
  mkdirSync(/* turbopackIgnore: true */ mediaDir(), { recursive: true });
  writeFileSync(/* turbopackIgnore: true */ pathOf(name), bytes, { flag: "wx", mode: 0o600 });
}

export function readMedia(name: string): Buffer | null {
  try { return readFileSync(/* turbopackIgnore: true */ pathOf(name)); } catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return null; throw e; }
}

/** Xóa tệp; không có tệp cũng coi là đã xóa (idempotent). Lỗi khác thì ném để bên gọi báo lỗi, không nuốt. */
export function removeMedia(name: string): void {
  try { unlinkSync(/* turbopackIgnore: true */ pathOf(name)); } catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
}

/** Tuổi tệp theo mili giây (null nếu tệp không còn). Dùng để không quét nhầm tệp vừa ghi chưa kịp có dòng DB (M-03). */
export function mediaAgeMs(name: string, at: number = Date.now()): number | null {
  try { return at - statSync(/* turbopackIgnore: true */ pathOf(name)).mtimeMs; } catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return null; throw e; }
}

export function listMedia(): string[] {
  try { return readdirSync(/* turbopackIgnore: true */ mediaDir()).filter((n) => SAFE_NAME.test(n)); } catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return []; throw e; }
}
