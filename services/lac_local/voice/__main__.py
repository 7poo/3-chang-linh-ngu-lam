"""Máy giọng nói của Lạc: `uv run --extra voice python -m lac_local.voice`.

Cùng giao diện với voice/server.mjs:
GET  /health            → {ok, tts, stt}
POST /tts {text, speed?} → audio/wav 24 kHz một kênh (VieNeu Turbo không có tốc độ: `speed` bị bỏ qua)
POST /stt (WAV PCM16 16 kHz một kênh, ≤ 15 s) → {text, speech}
Nghe (STT) chỉ nạp khi LAC_VOICE_STT=1. Không ghi chữ hay tiếng ra đĩa hoặc nhật ký.
"""
from __future__ import annotations

import os
import time

import numpy as np

from ..http import HttpError, OneAtATime, Reply, Request, make_server
from . import wav

MAX_TEXT, MAX_SECONDS = 1600, 15
MAX_BODY = 16_000 * 2 * MAX_SECONDS + 4096


def build(tts, stt, port: int):
    # Đọc và nghe chạy song song được (6 + 2 luồng CPU); mỗi loại một hàng chờ.
    say_q, hear_q = OneAtATime(max_waiting=8), OneAtATime(max_waiting=4)

    def health(_: Request) -> Reply:
        return Reply.json({"ok": True, "tts": tts is not None, "stt": stt is not None})

    def say(req: Request) -> Reply:
        o = req.json()
        text = o.get("text")
        if not isinstance(text, str) or not text.strip() or len(text) > MAX_TEXT:
            raise HttpError(400, "bad_text")
        text = text.strip()
        if text[-1] not in ".?!,:;":
            text += "."
        samples, rate = say_q.run(lambda: tts.speak(text))
        if not len(samples):
            raise HttpError(422, "no_audio")
        lead = np.zeros(rate // 10, np.float32)  # 0,1 s im lặng ở đầu: vài loa nuốt mất tiếng đầu tiên
        return Reply(200, "audio/wav", wav.encode(np.concatenate([lead, samples]), rate))

    def hear(req: Request) -> Reply:
        if stt is None:
            raise HttpError(404, "stt_off")
        x = wav.decode16k(req.body, MAX_SECONDS)
        if x is None:
            raise HttpError(400, "bad_wav")
        text = hear_q.run(lambda: stt.hear(x))
        return Reply.json({"text": text, "speech": bool(text)})

    routes = {("GET", "/health"): health, ("POST", "/tts"): say, ("POST", "/stt"): hear}
    return make_server(port, routes, max_body=MAX_BODY, timeout_s=20)


def main() -> None:
    os.environ.setdefault("HF_HUB_OFFLINE", "1")  # mô hình đã tải ở setup; lúc chạy không gọi ra ngoài
    from .engines import VieneuTts, ZipformerStt

    port = int(os.environ.get("LAC_VOICE_PORT", "3399"))
    t = time.perf_counter()
    tts = VieneuTts()
    stt = ZipformerStt() if os.environ.get("LAC_VOICE_STT") == "1" else None
    srv = build(tts, stt, port)
    print(f"[voice] http://127.0.0.1:{port} (đọc: {tts.name}; nghe: {stt.name if stt else 'tắt'}; "
          f"nạp {time.perf_counter() - t:.1f} s)", flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()
