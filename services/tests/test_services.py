"""Máy đọc ảnh và máy giọng nói với mô hình GIẢ: chỉ kiểm khung HTTP, tiền xử lý và hợp đồng. Dữ liệu tổng hợp."""
from __future__ import annotations

import http.client
import io
import json
import struct
import threading

import cv2
import numpy as np
import pytest
from PIL import Image

from lac_local.reader import preprocess
from lac_local.reader.__main__ import build as build_reader
from lac_local.reader.engine import Ocr, unsure_spans
from lac_local.voice import wav
from lac_local.voice.__main__ import build as build_voice


def serve(srv):
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_address[1]


def call(port, method, path, body=b"", headers=None):
    c = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
    c.request(method, path, body=body, headers=headers or {})
    r = c.getresponse()
    data = r.read()
    c.close()
    return r.status, r.getheader("content-type"), data


def page_photo(angle=12.0) -> bytes:
    """Trang giấy trắng có dòng chữ đen, xoay và đặt trên nền tối: như ảnh chụp vở."""
    page = np.full((700, 500, 3), 245, np.uint8)
    for i in range(8):
        cv2.putText(page, f"Bai {i + 1}: 42 - 16 = ?", (30, 70 + i * 75), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (20, 20, 20), 2)
    bg = np.full((1100, 1100, 3), 60, np.uint8)
    bg[200:900, 300:800] = page
    M = cv2.getRotationMatrix2D((550, 550), angle, 1.0)
    out = cv2.warpAffine(bg, M, (1100, 1100), borderValue=(60, 60, 60))
    ok, enc = cv2.imencode(".jpg", out)
    return enc.tobytes()


class FakeOcr:
    name = "giả"

    def __init__(self):
        self.shapes = []

    def read(self, img):
        self.shapes.append(img.shape)
        return Ocr("Có 3 hộp, mỗi hộp 8 cái kẹo.", [(16, 17)], 1.0)


@pytest.fixture()
def reader():
    eng = FakeOcr()
    srv = build_reader(eng, 0)
    yield serve(srv), eng
    srv.shutdown()


def test_unsure_spans_cover_whole_number():
    text = "Có 125 quả và 3 rổ"
    pieces = [(0, 3), (3, 5), (5, 6), (6, 13), (13, 15), (15, 18)]   # " 1", "25" tách token
    probs = [0.99, 0.99, 0.3, 0.99, 0.2, 0.99]
    # token "5" (vị trí 5–6) yếu → cả "125"; token " 3" yếu → "3"; token chữ yếu thì bỏ qua
    assert unsure_spans(text, pieces, probs) == [(3, 6), (14, 15)]
    assert unsure_spans(text, pieces, [1.0] * 6) == []


def test_preprocess_finds_and_straightens_page():
    img = preprocess.decode(page_photo())
    out, info = preprocess.p1(img)
    assert info["page_found"] is True
    h, w = out.shape[:2]
    assert 1.2 < h / w < 1.6  # đã nắn về đúng tỉ lệ trang 700×500 (cộng lề)


def test_decode_rejects_garbage_and_shrinks_big_photos():
    with pytest.raises(preprocess.BadImage):
        preprocess.decode(b"not an image")
    buf = io.BytesIO()
    Image.new("RGB", (4000, 3000), "white").save(buf, "PNG")
    assert max(preprocess.decode(buf.getvalue()).shape[:2]) == preprocess.MAX_SIDE


def test_reader_http(reader):
    port, eng = reader
    s, _, d = call(port, "GET", "/health")
    assert s == 200 and json.loads(d)["ocr"] is True
    s, _, d = call(port, "POST", "/ocr", page_photo(), {"content-type": "image/jpeg"})
    o = json.loads(d)
    assert s == 200 and o["text"].startswith("Có 3 hộp") and o["unsure"] == [[16, 17]] and o["page_found"] is True
    assert call(port, "POST", "/ocr", b"xx", {"content-type": "image/jpeg"})[0] == 400
    assert call(port, "POST", "/ocr", b"{}", {"content-type": "application/json"})[0] == 415
    # Quá cỡ: bị từ chối ngay từ tiêu đề, không đọc thân.
    c = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
    c.putrequest("POST", "/ocr")
    c.putheader("content-type", "image/png")
    c.putheader("content-length", str(12 * 1024 * 1024 + 1))
    c.endheaders()
    assert c.getresponse().status == 413
    c.close()
    assert len(eng.shapes) == 1  # ảnh hỏng không tới mô hình


def test_loopback_guard(reader):
    port, _ = reader
    assert call(port, "GET", "/health", headers={"origin": "http://evil.example"})[0] == 403
    assert call(port, "GET", "/health", headers={"host": "evil.example"})[0] == 403
    assert call(port, "GET", "/nope")[0] == 404


class FakeTts:
    def speak(self, text):
        self.last = text
        return np.full(2400, 0.1, np.float32), 24000


class FakeStt:
    def hear(self, x):
        return "mười ba" if np.abs(x).max() > 0.05 else ""


def tone(seconds, amp=0.3):
    t = np.arange(int(seconds * 16000)) / 16000
    return (amp * np.sin(2 * np.pi * 220 * t)).astype(np.float32)


def test_wav_roundtrip_and_limits():
    b = wav.encode(tone(1.0), 16000)
    x = wav.decode16k(b, 15)
    assert x is not None and len(x) == 16000 and abs(float(x.max()) - 0.3) < 1e-3
    assert wav.decode16k(wav.encode(tone(1.0), 22050), 15) is None   # sai tần số mẫu
    assert wav.decode16k(wav.encode(tone(16.0), 16000), 15) is None  # quá 15 giây
    assert wav.decode16k(b"RIFF....WAVE", 15) is None


def test_voice_http_contract():
    tts = FakeTts()
    srv = build_voice(tts, FakeStt(), 0)
    port = serve(srv)
    try:
        assert json.loads(call(port, "GET", "/health")[2]) == {"ok": True, "tts": True, "stt": True}
        s, ct, d = call(port, "POST", "/tts", json.dumps({"text": "bốn mươi hai trừ mười sáu"}).encode(),
                        {"content-type": "application/json"})
        assert s == 200 and ct == "audio/wav" and d[:4] == b"RIFF"
        assert struct.unpack_from("<I", d, 24)[0] == 24000 and tts.last.endswith(".")
        assert call(port, "POST", "/tts", b'{"text":""}', {"content-type": "application/json"})[0] == 400
        assert call(port, "POST", "/tts", b"hi", {"content-type": "text/plain"})[0] == 415
        s, _, d = call(port, "POST", "/stt", wav.encode(tone(1.0), 16000), {"content-type": "audio/wav"})
        assert s == 200 and json.loads(d) == {"text": "mười ba", "speech": True}
        s, _, d = call(port, "POST", "/stt", wav.encode(np.zeros(16000, np.float32), 16000), {"content-type": "audio/wav"})
        assert json.loads(d) == {"text": "", "speech": False}
        assert call(port, "POST", "/stt", b"junk", {"content-type": "audio/wav"})[0] == 400
    finally:
        srv.shutdown()


def test_stt_off_by_default():
    srv = build_voice(FakeTts(), None, 0)
    port = serve(srv)
    try:
        assert json.loads(call(port, "GET", "/health")[2])["stt"] is False
        assert call(port, "POST", "/stt", wav.encode(tone(1.0), 16000), {"content-type": "audio/wav"})[0] == 404
    finally:
        srv.shutdown()
