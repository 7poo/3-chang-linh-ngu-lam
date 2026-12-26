import { errors, HttpError, json } from "../http.ts";

/** Không ghi lỗi hay nội dung yêu cầu của sổ riêng vào log ứng dụng. */
export function privateRoute<C = unknown>(handler: (req: Request, ctx: C) => Response | Promise<Response>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        const origin = req.headers.get("origin");
        if (origin) {
          let host = "";
          try { host = new URL(origin).host; } catch { /* sai định dạng */ }
          if (host !== (req.headers.get("host") ?? new URL(req.url).host)) throw errors.forbidden("cross_origin", "Nguồn gốc không hợp lệ");
        }
      }
      return await handler(req, ctx);
    } catch (e) {
      return e instanceof HttpError
        ? json({ error: { code: e.code, message: e.message } }, { status: e.status })
        : json({ error: { code: "internal", message: "Lỗi máy chủ" } }, { status: 500 });
    }
  };
}
