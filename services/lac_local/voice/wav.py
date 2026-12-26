"""WAV PCM 16 bit một kênh: đọc (chỉ đúng 16 kHz) và ghi."""
from __future__ import annotations

import struct

import numpy as np

SR_IN = 16_000


def encode(samples: np.ndarray, rate: int) -> bytes:
    pcm = (np.clip(samples, -1.0, 1.0) * 32767).round().astype("<i2").tobytes()
    return b"".join([b"RIFF", struct.pack("<I", 36 + len(pcm)), b"WAVEfmt ",
                     struct.pack("<IHHIIHH", 16, 1, 1, rate, rate * 2, 2, 16), b"data", struct.pack("<I", len(pcm)), pcm])


def decode16k(b: bytes, max_seconds: float) -> np.ndarray | None:
    """Chỉ nhận PCM 16 bit, một kênh, 16 kHz, không quá `max_seconds`. Sai thì None."""
    if len(b) < 44 or b[:4] != b"RIFF" or b[8:12] != b"WAVE":
        return None
    ok, at = False, 12
    while at + 8 <= len(b):
        cid, size = b[at:at + 4], struct.unpack_from("<I", b, at + 4)[0]
        start = at + 8
        if cid == b"fmt " and start + 16 <= len(b):
            fmt, ch, rate = struct.unpack_from("<HHI", b, start)
            ok = fmt == 1 and ch == 1 and rate == SR_IN and struct.unpack_from("<H", b, start + 14)[0] == 16
        if cid == b"data":
            n = min(size, len(b) - start) // 2
            if not ok or not n or n > SR_IN * max_seconds:
                return None
            return np.frombuffer(b, "<i2", n, start).astype(np.float32) / 32768.0
        at = start + size + (size & 1)
    return None
