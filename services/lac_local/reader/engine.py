"""SenOCR-Vi (VietAlphaLabs, bf16 trên GPU) chép chữ, kèm các số mà mô hình không chắc.

Không chắc = có token chứa chữ số mà xác suất mô hình chọn nó dưới ngưỡng. Web để trống những số này
cho bé tự nhập thay vì tin số đoán (docs/36: "Không tự điền số").
"""
from __future__ import annotations

import os
import re
import time
from dataclasses import dataclass, field

import numpy as np

MODEL_ID = "VietAlphaLabs/SenOCR-Vi"
MAX_PIXELS = 1280 * 28 * 28   # mặc định model card cho tác vụ "ocr"
MAX_NEW_TOKENS = 1024
UNSURE_BELOW = float(os.environ.get("LAC_READER_UNSURE_BELOW", "0.6"))
DIGITS = re.compile(r"\d+")


@dataclass
class Ocr:
    text: str
    unsure: list[tuple[int, int]] = field(default_factory=list)  # [đầu, cuối) theo code point của `text`
    ms: float = 0.0


def unsure_spans(text: str, pieces: list[tuple[int, int]], probs: list[float], below: float = UNSURE_BELOW
                 ) -> list[tuple[int, int]]:
    """Trải từ token không chắc ra cả cụm chữ số chứa nó. `pieces` là vị trí từng token trong `text`."""
    weak = [(a, b) for (a, b), p in zip(pieces, probs) if p < below and b > a and any(c.isdigit() for c in text[a:b])]
    out: list[tuple[int, int]] = []
    for m in DIGITS.finditer(text):
        if any(a < m.end() and m.start() < b for a, b in weak):
            out.append((m.start(), m.end()))
    return out


class SenOcr:
    def __init__(self, model_id: str = MODEL_ID):
        import torch
        from transformers import AutoModelForImageTextToText, AutoProcessor, LogitsProcessor

        os.environ.setdefault("USE_HUB_KERNELS", "0")  # transformers 5 chạy offline
        # Nạp thẳng lên GPU: đỉnh RAM 2,5 GB thay vì 5,2 GB khi nạp CPU rồi .to("cuda").
        self.model = AutoModelForImageTextToText.from_pretrained(model_id, dtype=torch.bfloat16, device_map="cuda").eval()
        self.processor = AutoProcessor.from_pretrained(model_id)
        self.torch = torch

        class Confidence(LogitsProcessor):
            """Giải mã tham lam chọn token lớn nhất, nên xác suất token được chọn = max softmax. Giữ trên GPU."""

            def __init__(self):
                self.steps: list = []

            def __call__(self, input_ids, scores):
                self.steps.append(torch.softmax(scores[0].float(), -1).max())
                return scores

        self.Confidence = Confidence
        self.read(np.full((256, 256, 3), 255, np.uint8))  # khởi động CUDA

    def read(self, bgr: np.ndarray) -> Ocr:
        from PIL import Image
        from transformers import LogitsProcessorList

        t = time.perf_counter()
        image = Image.fromarray(bgr[..., ::-1].copy())
        proc = self.processor
        inputs = proc.apply_chat_template(
            [{"role": "user", "content": [{"type": "image", "image": image}, {"type": "text", "text": "OCR:"}]}],
            add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt",
            images_kwargs={"size": {"shortest_edge": proc.image_processor.size.get("shortest_edge", 112896), "longest_edge": MAX_PIXELS}},
        ).to(self.model.device)
        conf = self.Confidence()
        with self.torch.inference_mode():
            # generation_config của SenOCR-Vi đặt use_cache=false: bật lại thì 19 s → 2,8 s một ảnh.
            out = self.model.generate(**inputs, max_new_tokens=MAX_NEW_TOKENS, do_sample=False, use_cache=True,
                                      max_time=60, logits_processor=LogitsProcessorList([conf]))
        ids = out[0][inputs["input_ids"].shape[-1]:].tolist()
        probs = self.torch.stack(conf.steps).tolist()[: len(ids)] if conf.steps else []
        tok = proc.tokenizer
        # Vị trí từng token trong chữ cuối: giải mã các tiền tố một lượt (bộ tách từ Rust, nhanh).
        ends = [len(s) for s in tok.batch_decode([ids[: i + 1] for i in range(len(ids))], skip_special_tokens=True)]
        text = tok.decode(ids, skip_special_tokens=True)
        pieces = [(a, b) for a, b in zip([0, *ends[:-1]], ends)]
        # Bỏ khoảng trắng đầu/cuối mà vẫn giữ đúng vị trí.
        lead = len(text) - len(text.lstrip())
        stripped = text.strip()
        spans = [(a - lead, b - lead) for a, b in unsure_spans(text, pieces, probs) if a >= lead and b - lead <= len(stripped)]
        return Ocr(stripped, spans, round((time.perf_counter() - t) * 1000, 1))
