# Model đã chọn cho Reader và Voice (người B: B02b, B10b, V01, V02)

Thư mục này ghi lại **model đã chọn, số đo chứng minh** và **khung tích hợp tối thiểu** cho máy đọc ảnh đề và máy giọng nói tự chạy. Đây chưa phải luồng hoàn chỉnh: web chưa gọi `/ocr`, phần ghép web thuộc bước sau (B10c, V03).

| Việc | Model đã chọn | Nguồn | Giấy phép |
|---|---|---|---|
| Đọc ảnh đề (OCR) | **SenOCR-Vi** (bf16, GPU), ảnh vào qua **OpenCV P1** | [VietAlphaLabs/SenOCR-Vi](https://huggingface.co/VietAlphaLabs/SenOCR-Vi) | xem model card |
| Sau OCR | LLM của nhóm (`server/companion/ai/provider.ts`) dựng `PHOTO_SCHEMA` từ **chữ**, không gửi ảnh | | |
| Đọc (TTS) | **VieNeu-TTS v3 Turbo**, CPU ONNX int8 | [pnnbao-ump/VieNeu-TTS-v3-Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo), gói `vieneu==3.8.5` ([GitHub](https://github.com/pnnbao97/VieNeu-TTS)) | Apache-2.0 |
| Nghe (STT) | **Zipformer-vi int8 2025-04-20** (sherpa-onnx) | [release sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-zipformer-vi-int8-2025-04-20.tar.bz2) | Apache-2.0 |
| Cắt tiếng nói | **Silero VAD** (bắt buộc đi trước STT) | [silero_vad.onnx](https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/silero_vad.onnx) | MIT |

Không model nào được commit vào repo. Mã sha256 nằm trong `lac_local/voice/setup.py`.

## 1. Số đo OCR

**Bộ thử:** 120 ảnh tổng hợp chụp từ 30 trang đề Toán 3 tự soạn, 11 điều kiện chụp (nghiêng, bóng tay, tối, mờ, nén JPEG…) và 6 phông. Không có ảnh SGK hay ảnh trẻ. Ảnh và đáp án chuẩn không commit (để ở máy người B).
**Máy:** i5-11400H, 24 GB RAM, RTX 3050 Laptop 4 GB.
**Chỉ số chính:** EPN, tức % ảnh mà **mọi số** đọc ra khớp đáp án chuẩn. Với bài Toán, sai một số là sai cả bài.

| Model | Ảnh vào | EPN | Ghi chú |
|---|---|---|---|
| **SenOCR-Vi** | **P1** | **94,2%** (113/120) | số bịa 5%, CER 1,7%, lỗi dấu 1,3%, ~2,3 s/ảnh mô hình + ~0,6 s OpenCV, đỉnh 2,3 GB VRAM |
| SenOCR-Vi | P0 ảnh gốc | 75,0% | số bịa 16,7% |
| SenOCR-Vi | P2 = P1 + cân sáng | 91,7% | |
| SenOCR-Vi | P3 = P2 + làm nét, CLAHE | 83,3% | |
| PaddleOCR-VL 1.6 | P0 / P1 / P2 / P3 | 73,3% / 80,8% / 85,0% / 80,0% | cùng kiến trúc, kém SenOCR-Vi ở mọi biến thể |
| Chandra OCR 2 (4-bit) | P2 | 100% | ~27 s/ảnh: quá chậm để dùng hằng ngày; giấy phép OpenRAIL-M sửa đổi |
| DeepSeek-OCR 2 | P2 | 27,5% | không dùng được cho tiếng Việt trên GPU 4 GB |

**Kết luận:** chọn SenOCR-Vi với ảnh qua P1 (tìm trang → nắn phối cảnh → chỉnh nghiêng). Nắn hình là bước quan trọng nhất (+19 điểm EPN). Cân sáng và làm nét lại làm mô hình đọc sai nhiều hơn nên bỏ.

**Lỗi còn lại** là lỗi nội dung, không phải lỗi ảnh:
- "5 l" đọc thành "51".
- Tự điền đáp số vào phép tính để trống, ví dụ `242 + 14 = 355`.
- Thêm một ô thừa vào bảng.

Vì vậy cần LLM chuẩn hóa và **bắt bé xác nhận đề**. `engine.py` còn trả vị trí các số mô hình không chắc (xác suất token dưới `LAC_READER_UNSURE_BELOW`, mặc định 0,6), để web để trống cho bé nhập. Ngưỡng này **chưa hiệu chỉnh** trên bộ thử.

## 2. Số đo giọng nói

Đo trên cùng máy, ở dự án trước của người B. Lần này chưa đo lại.

| Model | Số đo |
|---|---|
| VieNeu-TTS v3 Turbo, CPU int8, 6 luồng | âm thanh đầu tiên câu ngắn p50 231 ms / p95 373 ms, RTF ~0,6, RAM ~3,2 GB |
| VieNeu-TTS v3 Turbo, GPU | âm thanh đầu tiên ~114 ms, ~1,5 GB VRAM (không dùng: GPU dành cho OCR) |
| Zipformer-vi int8, CPU 2 luồng | WER FLEURS 7,7% (sạch) / 8,5% (SNR 10 dB), câu ngắn p95 ~170 ms |
| Silero VAD | thiếu VAD, Zipformer ra chữ "ừ" ở 100% đoạn im lặng; có VAD thì 0% |

**Vì sao chọn VieNeu thay Piper `vi_VN-vais1000` (đang dùng ở `voice/server.mjs`):**
- 25 giọng có sẵn (Bắc/Trung/Nam), 48 kHz, Apache-2.0.
- Không kèm espeak-ng GPL-3.0.

Đổi lại, VieNeu nặng hơn (~3,2 GB RAM) và **không có tham số tốc độ**. Piper vẫn giữ làm phương án nhẹ.

**Chưa đo:**
- Giọng trẻ em thật, vì bị cấm thu ở giai đoạn này. Trẻ phải xác nhận chữ trước khi gửi (V03).
- Chất lượng nghe do người chấm.
- Chạy cả ba model cùng lúc. Ước tính khoảng 6 GB RAM và 2,3 GB VRAM, chưa đo.

Giọng mặc định "Ngọc Linh" (nữ, Bắc, kể chuyện) chỉ là đề xuất, vì nhóm chưa chốt giọng của Lạc (docs/14). Đổi bằng `LAC_VOICE_NAME`. Không nhân bản giọng.

## 3. Khung tích hợp

Hai máy chủ HTTP nhỏ dùng chung các quy tắc:
- Chỉ nghe ở `127.0.0.1`. Từ chối `Origin` hoặc `Host` lạ.
- Không ghi ảnh, chữ hay tiếng ra đĩa hoặc nhật ký.
- Mỗi lúc một việc. Hàng chờ đầy thì trả 429.

```
services/
  lac_local/http.py              # khung HTTP loopback dùng chung
  lac_local/reader/preprocess.py # OpenCV P1
  lac_local/reader/engine.py     # SenOCR-Vi + vị trí số không chắc
  lac_local/reader/__main__.py   # GET /health, POST /ocr
  lac_local/voice/engines.py     # VieNeu-TTS, Silero VAD + Zipformer
  lac_local/voice/__main__.py    # GET /health, POST /tts, POST /stt (cùng hợp đồng với voice/server.mjs)
  lac_local/voice/setup.py       # tải model đã ghim sha256 vào voice/models
  tests/test_services.py         # 8 test với model GIẢ
```

```
cd services
uv sync --extra reader --extra voice --group dev
uv run --group dev pytest -q                          # 8 passed (model giả, không cần GPU)

uv run --extra reader python -m lac_local.reader      # cổng 3398, cần GPU ~2,3 GB
uv run --extra voice python -m lac_local.voice.setup  # một lần: tải Zipformer, Silero, VieNeu
uv run --extra voice python -m lac_local.voice        # cổng 3399, thay cho node voice/server.mjs; LAC_VOICE_STT=1 để bật nghe
```

### Hợp đồng

- `POST /ocr`: nhận `image/jpeg|png|webp`, tối đa 12 MB. Trả `{text, unsure: [[đầu, cuối]…], page_found, ms}`. `unsure` tính theo code point của `text`.
- `POST /tts {text}`: trả `audio/wav` 24 kHz. Trường `speed` bị bỏ qua.
- `POST /stt`: nhận WAV PCM16 16 kHz một kênh, tối đa 15 giây. Trả `{text, speech}`.

### Tham số

| Biến | Mặc định | Nghĩa |
|---|---|---|
| `LAC_READER_PORT` | 3398 | cổng máy đọc ảnh |
| `LAC_READER_UNSURE_BELOW` | 0,6 | dưới ngưỡng này thì số bị đánh dấu không chắc |
| `LAC_VOICE_PORT` | 3399 | cổng máy giọng nói (trùng `voice/server.mjs`: chỉ chạy một trong hai) |
| `LAC_VOICE_STT` | tắt | `1` mới nạp bộ nghe |
| `LAC_VOICE_NAME` | Ngọc Linh | giọng preset VieNeu |
| `LAC_TTS_PRECISION` | int8 nếu CPU có VNNI, không thì fp32 | độ chính xác ONNX |

Tham số cố định trong code:
- SenOCR-Vi: prompt `OCR:`, `max_pixels` 1280×28×28, `max_new_tokens` 1024, `use_cache=True`. `generation_config` của model đặt `false`, làm 19 s/ảnh thay vì 2,8 s.
- Nạp bằng `device_map="cuda"`: đỉnh RAM 2,5 GB thay vì 5,2 GB.
- VAD: ngưỡng 0,5, im 0,35 s, tiếng nói tối thiểu 0,15 s, nới 0,25 s mỗi đầu.

## 4. Việc tiếp theo

- **B10c:** `web/server/media/reader-live.ts` gọi `/ocr` trước. LLM nhận chữ OCR (đã `scrub`) thay vì ảnh. Kiểm bằng code: số "chắc" mà LLM trả phải có trong chữ OCR. Số trong `unsure` thì `sure=false`.
- **B02:** giữ đường vision trực tiếp hiện có làm đối chứng.
- **V03:** chạy `lac_local.voice` thay cho `voice/server.mjs`, web không phải đổi.
- Hiệu chỉnh `LAC_READER_UNSURE_BELOW` trên bộ 120 ảnh.
