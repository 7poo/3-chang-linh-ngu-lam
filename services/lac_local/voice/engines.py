"""Ba mô hình giọng nói, đều chạy CPU để GPU 4 GB dành cho máy đọc ảnh."""
from __future__ import annotations

import os

import numpy as np

from . import STT_DIR, VAD_FILE
from .wav import SR_IN

# Đề xuất của B ở V01, nhóm chưa chốt giọng của Lạc (docs/14): đổi bằng LAC_VOICE_NAME.
DEFAULT_VOICE = "Ngọc Linh"   # nữ, miền Bắc, phong cách kể chuyện
OUT_RATE = 24_000             # VieNeu ra 48 kHz; 24 kHz vẫn rõ lời mà tệp nhẹ một nửa


class VieneuTts:
    """VieNeu-TTS v3 Turbo, ONNX int8 khi CPU có VNNI (nhanh ~3 lần), không thì fp32. Không nhân bản giọng."""

    def __init__(self, threads: int = 6):
        from vieneu import Vieneu

        flags = open("/proc/cpuinfo").read() if os.path.exists("/proc/cpuinfo") else ""
        precision = os.environ.get("LAC_TTS_PRECISION") or ("int8" if "vnni" in flags else "fp32")
        self.tts = Vieneu(mode="v3turbo", backend="onnx", precision=precision, threads=threads)
        voices = [v for _, v in self.tts.list_preset_voices()]
        want = os.environ.get("LAC_VOICE_NAME", DEFAULT_VOICE)
        self.voice = want if want in voices else voices[0]
        self.name = f"VieNeu-TTS v3 Turbo ({precision}, {self.voice})"
        self.speak("Xin chào.")  # khởi động phiên ONNX

    def speak(self, text: str) -> tuple[np.ndarray, int]:
        import soxr

        wav = np.asarray(self.tts.infer(text, voice=self.voice), np.float32)
        return soxr.resample(wav, self.tts.sample_rate, OUT_RATE).astype(np.float32), OUT_RATE


class ZipformerStt:
    """Silero VAD cắt vùng có tiếng rồi mới đưa Zipformer-vi int8.

    Không có VAD, Zipformer ra chữ "ừ" ở 100% đoạn im lặng (đo ở MOMOcontest); có VAD thì 0%.
    """

    PAD = int(0.25 * SR_IN)       # giữ 0,25 s quanh vùng tiếng nói để không mất âm đầu
    MIN_SPEECH = int(0.15 * SR_IN)
    WINDOW = 512

    def __init__(self, threads: int = 2):
        import sherpa_onnx

        d = STT_DIR
        files = {"encoder": d / "encoder-epoch-12-avg-8.int8.onnx", "decoder": d / "decoder-epoch-12-avg-8.onnx",
                 "joiner": d / "joiner-epoch-12-avg-8.int8.onnx", "tokens": d / "tokens.txt"}
        for f in [*files.values(), VAD_FILE]:
            if not f.is_file():  # sherpa thoát cả tiến trình khi thiếu tệp: kiểm trước
                raise FileNotFoundError(f.name)
        self.rec = sherpa_onnx.OfflineRecognizer.from_transducer(
            num_threads=threads, sample_rate=SR_IN, feature_dim=80, decoding_method="greedy_search",
            **{k: str(v) for k, v in files.items()})
        cfg = sherpa_onnx.VadModelConfig()
        cfg.silero_vad.model = str(VAD_FILE)
        cfg.silero_vad.threshold = 0.5
        cfg.silero_vad.min_silence_duration = 0.35
        cfg.silero_vad.min_speech_duration = 0.15
        cfg.silero_vad.window_size = self.WINDOW
        cfg.sample_rate = SR_IN
        cfg.num_threads = 1
        self.vad = sherpa_onnx.VoiceActivityDetector(cfg, buffer_size_in_seconds=30)
        self.name = "Silero VAD + Zipformer-vi int8"

    def speech(self, x: np.ndarray) -> tuple[list[tuple[int, int]], int]:
        """Vùng có tiếng nói (đã nới PAD, gộp chồng nhau) và tổng số mẫu có tiếng trước khi nới."""
        peak = float(np.abs(x).max()) if len(x) else 0.0
        y = x * min(10.0, 0.9 / peak) if peak > 1e-4 else x  # nói nhỏ: nâng biên độ để VAD không bỏ sót đầu câu
        self.vad.reset()
        for i in range(0, len(y) - self.WINDOW + 1, self.WINDOW):
            self.vad.accept_waveform(y[i:i + self.WINDOW])
        self.vad.flush()
        spans: list[tuple[int, int]] = []
        voiced = 0
        while not self.vad.empty():
            seg = self.vad.front
            voiced += len(seg.samples)
            a, b = max(0, seg.start - self.PAD), min(len(x), seg.start + len(seg.samples) + self.PAD)
            if spans and a <= spans[-1][1]:
                spans[-1] = (spans[-1][0], b)
            else:
                spans.append((a, b))
            self.vad.pop()
        return spans, voiced

    def hear(self, x: np.ndarray) -> str:
        spans, voiced = self.speech(x)
        if voiced < self.MIN_SPEECH:
            return ""
        s = self.rec.create_stream()
        s.accept_waveform(SR_IN, np.concatenate([x[a:b] for a, b in spans]))
        self.rec.decode_stream(s)
        return s.result.text.strip().lower()
