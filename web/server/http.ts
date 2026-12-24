export class HttpError extends Error {
  status: number;
  code: string;
  /** Mã nguyên nhân chi tiết, tùy chọn (vd `not_gradable` kèm lý do không chấm được). */
  reason?: string;
  constructor(status: number, code: string, message: string, reason?: string) {
    super(message);
    this.status = status;
    this.code = code;
    if (reason !== undefined) this.reason = reason;
  }
}

export const errors = {
  badRequest: (code: string, message: string) => new HttpError(400, code, message),
  unauthenticated: (code = "unauthenticated", message = "Cần đăng nhập") => new HttpError(401, code, message),
  forbidden: (code = "forbidden", message = "Không đủ quyền") => new HttpError(403, code, message),
  notFound: (message = "Không tìm thấy") => new HttpError(404, "not_found", message),
  unprocessable: (code: string, message: string, reason?: string) => new HttpError(422, code, message, reason),
  conflict: (code: string, message: string) => new HttpError(409, code, message),
};

export function json(data: unknown, init: { status?: number; headers?: Record<string, string>; cookies?: string[] } = {}): Response {
  const headers = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...(init.headers ?? {}) });
  for (const c of init.cookies ?? []) headers.append("set-cookie", c);
  return new Response(JSON.stringify(data), { status: init.status ?? 200, headers });
}

export function errorResponse(e: unknown): Response {
  if (e instanceof HttpError) return json({ error: { code: e.code, message: e.message, ...(e.reason !== undefined ? { reason: e.reason } : {}) } }, { status: e.status });
  console.error("[lac] lỗi không xử lý:", e instanceof Error ? e.message : "unknown");
  return json({ error: { code: "internal", message: "Lỗi máy chủ" } }, { status: 500 });
}

/** Đọc body JSON có kiểm: content-type, kích thước, phải là object. */
export async function readJson(req: Request, maxBytes = 16 * 1024): Promise<Record<string, unknown>> {
  if (!(req.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
    throw new HttpError(415, "unsupported_media_type", "Cần content-type application/json");
  }
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > maxBytes) throw new HttpError(413, "payload_too_large", "Nội dung quá lớn");
  const reader = req.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (reader) {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new HttpError(413, "payload_too_large", "Nội dung quá lớn");
      }
      chunks.push(value);
    }
  }
  const text = Buffer.concat(chunks).toString("utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw errors.badRequest("invalid_json", "JSON không hợp lệ");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw errors.badRequest("invalid_body", "Body phải là object");
  return parsed as Record<string, unknown>;
}

export function str(body: Record<string, unknown>, key: string, o: { min?: number; max?: number; pattern?: RegExp } = {}): string {
  const v = body[key];
  if (typeof v !== "string") throw errors.badRequest("invalid_field", `Thiếu hoặc sai kiểu: ${key}`);
  const s = v.trim();
  if (s.length < (o.min ?? 1) || s.length > (o.max ?? 200) || (o.pattern && !o.pattern.test(s))) {
    throw errors.badRequest("invalid_field", `Giá trị không hợp lệ: ${key}`);
  }
  return s;
}

export function int(body: Record<string, unknown>, key: string, min: number, max: number): number {
  const v = body[key];
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max) throw errors.badRequest("invalid_field", `Giá trị không hợp lệ: ${key}`);
  return v;
}

/** Bọc route: bắt lỗi thành JSON {error:{code,message}}, chặn POST chéo nguồn. */
export function route<C = unknown>(handler: (req: Request, ctx: C) => Promise<Response> | Response) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        const origin = req.headers.get("origin");
        if (origin) {
          const host = req.headers.get("host") ?? new URL(req.url).host;
          let oh = "";
          try { oh = new URL(origin).host; } catch { /* sai định dạng */ }
          if (oh !== host) throw errors.forbidden("cross_origin", "Nguồn gốc không hợp lệ");
        }
      }
      return await handler(req, ctx);
    } catch (e) {
      return errorResponse(e);
    }
  };
}
