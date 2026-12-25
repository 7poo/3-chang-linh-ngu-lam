"""Một lệnh cài: `uv run --extra voice python -m lac_local.voice.setup`.

Tải Zipformer-vi và Silero VAD đã ghim từ GitHub release của sherpa-onnx (kiểm sha256 rồi mới dùng) vào
voice/models (chung với voice/setup.mjs, có sẵn thì bỏ qua), rồi tải VieNeu-TTS v3 Turbo vào cache Hugging Face.
"""
from __future__ import annotations

import hashlib
import shutil
import tarfile
import tempfile
import urllib.request
from pathlib import Path

from . import MODELS, STT_DIR, VAD_FILE

BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download"
ZIPFORMER = (f"{BASE}/asr-models/sherpa-onnx-zipformer-vi-int8-2025-04-20.tar.bz2",
             "48d0fdc9b3515eb9b00c4dfec2883207ee5ebe5c95b1959e7afce87fc3391938")
SILERO = (f"{BASE}/asr-models/silero_vad.onnx", "9e2449e1087496d8d4caba907f23e0bd3f78d91fa552479bb9c23ac09cbb1fd6")


def fetch(url: str, sha256: str, dest: Path) -> None:
    print(f"Tải {url}")
    with urllib.request.urlopen(url, timeout=60) as r, open(dest, "wb") as f:  # noqa: S310 — URL cố định
        shutil.copyfileobj(r, f)
    got = hashlib.sha256(dest.read_bytes()).hexdigest()
    if got != sha256:
        dest.unlink()
        raise SystemExit(f"sha256 không khớp ({got}). Không dùng tệp này.")


def main() -> None:
    MODELS.mkdir(parents=True, exist_ok=True)
    if not STT_DIR.exists():
        with tempfile.TemporaryDirectory(dir=MODELS) as tmp:
            archive = Path(tmp) / "a.tar.bz2"
            fetch(*ZIPFORMER, archive)
            with tarfile.open(archive) as t:
                t.extractall(tmp, filter="data")
            (Path(tmp) / STT_DIR.name).rename(STT_DIR)
    if not VAD_FILE.exists():
        fetch(*SILERO, VAD_FILE)
    from .engines import VieneuTts
    VieneuTts()  # lần đầu tải VieNeu (~0,9 GB) và bộ mã âm thanh vào ~/.cache/huggingface
    print("Xong. Chạy: uv run --extra voice python -m lac_local.voice  (thêm LAC_VOICE_STT=1 để bật nghe)")


if __name__ == "__main__":
    main()
