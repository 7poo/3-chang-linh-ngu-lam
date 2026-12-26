"""Máy giọng nói của Lạc: VieNeu-TTS v3 Turbo (CPU ONNX int8) đọc, Silero VAD + Zipformer-vi nghe.

Cùng giao diện với voice/server.mjs (GET /health, POST /tts, POST /stt), nên web không phải đổi gì.
"""
from pathlib import Path

MODELS = Path(__file__).resolve().parents[3] / "voice" / "models"   # dùng chung thư mục với voice/setup.mjs
STT_DIR = MODELS / "sherpa-onnx-zipformer-vi-int8-2025-04-20"
VAD_FILE = MODELS / "silero_vad.onnx"
