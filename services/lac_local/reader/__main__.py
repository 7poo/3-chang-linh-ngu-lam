"""Máy đọc ảnh đề của Lạc: `uv run --extra reader python -m lac_local.reader`.

GET  /health → {ok, ocr, model}
POST /ocr    (image/jpeg | image/png | image/webp, ≤ 12 MB) → {text, unsure: [[đầu, cuối], …], page_found, ms}
             `unsure` tính theo code point của `text`. Ảnh chỉ nằm trong RAM, không ghi ra đĩa.
"""
from __future__ import annotations

import os
import time

from ..http import HttpError, OneAtATime, Reply, Request, make_server
from . import preprocess

MAX_IMAGE = 12 * 1024 * 1024
IMAGE_TYPES = ("image/jpeg", "image/png", "image/webp")


def build(engine, port: int):
    queue = OneAtATime(max_waiting=4)  # một ảnh ~3 s: chờ quá 4 ảnh thì web tự hỏi bé gõ đề

    def health(_: Request) -> Reply:
        return Reply.json({"ok": True, "ocr": engine is not None, "model": getattr(engine, "name", "SenOCR-Vi")})

    def ocr(req: Request) -> Reply:
        if req.type.split(";")[0].strip() not in IMAGE_TYPES:
            raise HttpError(415, "need_image")
        t = time.perf_counter()
        try:
            img = preprocess.decode(req.body)
        except preprocess.BadImage:
            raise HttpError(400, "bad_image") from None
        img, info = preprocess.p1(img)
        out = queue.run(lambda: engine.read(img))
        return Reply.json({"text": out.text, "unsure": [list(s) for s in out.unsure], "page_found": info["page_found"],
                           "ms": round((time.perf_counter() - t) * 1000, 1)})

    return make_server(port, {("GET", "/health"): health, ("POST", "/ocr"): ocr}, max_body=MAX_IMAGE, timeout_s=90)


def main() -> None:
    from .engine import SenOcr

    port = int(os.environ.get("LAC_READER_PORT", "3398"))
    t = time.perf_counter()
    engine = SenOcr()
    srv = build(engine, port)
    print(f"[reader] http://127.0.0.1:{port} (SenOCR-Vi + OpenCV P1, nạp {time.perf_counter() - t:.1f} s)", flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()
