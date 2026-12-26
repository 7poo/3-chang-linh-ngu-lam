"""Khung HTTP dùng chung cho máy đọc ảnh và máy giọng nói.

- Chỉ nghe ở 127.0.0.1. Từ chối mọi yêu cầu có `Origin` hoặc `Host` lạ (chặn trang web lạ và DNS rebinding):
  chỉ máy chủ Lạc gọi vào, và nó không gửi Origin.
- Không in nội dung yêu cầu hay lỗi: đó có thể là ảnh vở hoặc tiếng nói của trẻ.
- Mỗi lúc chỉ một việc nặng trên mô hình; hàng chờ có giới hạn, đầy thì trả 429 để web lùi về đường chữ.
"""
from __future__ import annotations

import json
import re
import threading
from collections.abc import Callable
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LOOPBACK_HOST = re.compile(r"^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$")


class HttpError(Exception):
    def __init__(self, status: int, code: str):
        super().__init__(code)
        self.status, self.code = status, code


class Reply:
    __slots__ = ("status", "type", "data")

    def __init__(self, status: int, type_: str, data: bytes):
        self.status, self.type, self.data = status, type_, data

    @classmethod
    def json(cls, obj: object, status: int = 200) -> Reply:
        return cls(status, "application/json; charset=utf-8", json.dumps(obj, ensure_ascii=False).encode())


class Request:
    __slots__ = ("type", "body")

    def __init__(self, type_: str, body: bytes):
        self.type, self.body = type_, body

    def json(self) -> dict:
        if not self.type.startswith("application/json"):
            raise HttpError(415, "need_json")
        try:
            o = json.loads(self.body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            raise HttpError(400, "bad_json") from None
        if not isinstance(o, dict):
            raise HttpError(400, "bad_json")
        return o


class OneAtATime:
    """Chạy lần lượt từng việc. Mô hình đã tự chia luồng, chạy chồng chỉ làm mọi người cùng chậm."""

    def __init__(self, max_waiting: int):
        self.max_waiting, self.waiting = max_waiting, 0
        self._work, self._count = threading.Lock(), threading.Lock()

    def run(self, job: Callable[[], object]):
        with self._count:
            if self.waiting >= self.max_waiting:
                raise HttpError(429, "busy")
            self.waiting += 1
        try:
            with self._work:
                return job()
        finally:
            with self._count:
                self.waiting -= 1


Route = Callable[[Request], Reply]


def make_server(port: int, routes: dict[tuple[str, str], Route], max_body: int, host: str = "127.0.0.1",
                timeout_s: float = 30.0) -> ThreadingHTTPServer:
    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"
        timeout = timeout_s

        def log_message(self, *_):  # không ghi nhật ký yêu cầu
            pass

        def _send(self, r: Reply) -> None:
            self.send_response(r.status)
            self.send_header("content-type", r.type)
            self.send_header("content-length", str(len(r.data)))
            self.send_header("cache-control", "no-store")
            self.end_headers()
            self.wfile.write(r.data)

        def _handle(self, method: str) -> None:
            try:
                if not LOOPBACK_HOST.match(self.headers.get("host", "")) or self.headers.get("origin"):
                    raise HttpError(403, "forbidden")
                route = routes.get((method, self.path))
                if route is None:
                    raise HttpError(404, "not_found")
                body = b""
                if method == "POST":
                    if self.headers.get("transfer-encoding"):
                        raise HttpError(411, "need_length")
                    try:
                        n = int(self.headers.get("content-length", ""))
                    except ValueError:
                        raise HttpError(411, "need_length") from None
                    if n < 0 or n > max_body:
                        raise HttpError(413, "too_large")
                    body = self.rfile.read(n)
                    if len(body) != n:
                        raise HttpError(400, "short_body")
                self._send(route(Request(self.headers.get("content-type", ""), body)))
            except HttpError as e:
                self.close_connection = e.status in (411, 413, 400)
                self._send(Reply.json({"error": e.code}, e.status))
            except Exception:  # noqa: BLE001 — không in chi tiết: có thể chứa chữ đang xử lý
                self.close_connection = True
                self._send(Reply.json({"error": "failed"}, 500))

        def do_GET(self):  # noqa: N802
            self._handle("GET")

        def do_POST(self):  # noqa: N802
            self._handle("POST")

    srv = ThreadingHTTPServer((host, port), Handler)
    srv.daemon_threads = True
    return srv
