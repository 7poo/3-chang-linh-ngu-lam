# Giọng nói của Lạc (máy chủ tự chạy)

Đọc lời bài học và (khi bật) nghe tiếng Việt, ngay trên máy của mình. Chỉ nghe ở `127.0.0.1`, không gọi ra ngoài, không ghi chữ hay tiếng ra đĩa hoặc nhật ký.

## Cài và chạy

```
node voice/setup.mjs          # một lần: cài gói theo package-lock, tải 2 mô hình (~127 MB), kiểm sha256
node voice/server.mjs         # chỉ đọc; hoặc: cd web && npm run voice
```

Bật nghe qua máy chủ (tắt sẵn; cần ba mẹ đồng ý và duyệt pháp lý trước khi cho bé thật dùng):

```
# PowerShell, cửa sổ chạy máy giọng
$env:LAC_VOICE_STT="1"; node voice/server.mjs
# cửa sổ chạy web
$env:LAC_LISTEN="1"; cd web; npm run dev
```

Trên Chrome/Edge máy tính, bé nói được nghe ngay trong máy (không cần hai biến trên).

| Biến | Nghĩa |
|---|---|
| `LAC_VOICE_PORT` | cổng máy giọng, mặc định 3399 |
| `LAC_VOICE_STT=1` | máy giọng nạp mô hình nghe |
| `LAC_LISTEN=1` | web mở `/api/tutor/listen` |
| `LAC_VOICE_URL` | web tìm máy giọng ở đâu. Mặc định `http://127.0.0.1:3399` khi không phải production; production phải đặt. Chỉ nhận loopback hoặc https |

## Giao diện

- `GET /health` → `{ok, tts, stt}`
- `POST /tts {text, speed?}` → `audio/wav` 22,05 kHz một kênh. Tốc độ 0,6–1,4, mặc định 0,9. Tối đa 1600 ký tự (đường web nhận 400 ký tự chữ trên vở, đổi thành lời thì dài ra).
- `POST /stt` (WAV 16 kHz một kênh, tối đa 15 giây) → `{text}`

Máy giọng không có xác thực: nó từ chối mọi yêu cầu có `Origin` hoặc `Host` lạ, và chỉ nghe ở loopback. Đừng mở cổng này ra mạng.

## Nguồn tệp đã ghim

| Tệp | Nguồn | Cỡ (byte) | sha256 | Giấy phép |
|---|---|---|---|---|
| `vits-piper-vi_VN-vais1000-medium.tar.bz2` | https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-vi_VN-vais1000-medium.tar.bz2 | 67 154 040 | `fa1367710767d36ed5cf13b4a449e20c35ffd12791c2e47c2e64142bfa55551a` (khớp digest GitHub) | CC BY 4.0 |
| `sherpa-onnx-zipformer-vi-int8-2025-04-20.tar.bz2` | https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-zipformer-vi-int8-2025-04-20.tar.bz2 | 60 181 038 | `48d0fdc9b3515eb9b00c4dfec2883207ee5ebe5c95b1959e7afce87fc3391938` (tự tính lúc tải lần đầu, GitHub không công bố) | Apache-2.0 theo https://huggingface.co/zzasdf/viet_iter3_pseudo_label |
| `sherpa-onnx-node` 1.13.8 | npm (mã băm trong `package-lock.json`) | | | Apache-2.0, **kèm espeak-ng GPL-3.0 trong tệp nhị phân** |

**Ghi công bắt buộc (CC BY 4.0):** giọng đọc Piper `vi_VN-vais1000-medium`, huấn luyện trên bộ VAIS-1000 (https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus). Cần hiện câu này ở trang giới thiệu khi phát hành.

**Lưu ý GPL:** chạy trên máy chủ của mình thì không phân phối gì. Nếu đóng gói gửi cho người khác (bộ cài, image), phải tuân GPL-3.0 của espeak-ng. sherpa-onnx 2.x đã bỏ espeak-ng, nhưng khi thử với `lexicon-vi.txt` thì chữ ngoài từ điển (tiếng Anh, "Huỳnh") bị bỏ mất, nên đang giữ 1.13.8.

Không dùng tính năng nhái giọng nào.

## Đo được (Windows 11, 12 luồng, 25/12/2026)

44 câu bài học, đọc bằng máy rồi cho mô hình nghe chép lại (cùng bộ Zipformer ở trên, không phải tai người):

| | Sai từ | Câu đúng trọn | Thời gian đọc một câu |
|---|---|---|---|
| Piper vais1000, tốc độ 0,8 | 8,0% | 24/44 | ~130 ms |
| Piper vais1000, tốc độ 0,9 (đang dùng) | 5,6% | 28–29/44 | ~100–125 ms (p95 < 200) |
| Piper vais1000, tốc độ 1,0 | 5,9% | 28/44 | ~117 ms |
| VieNeu-TTS v3 Turbo 3.9.1, giọng "Ngọc Huyền" | 3,8% | 35/44 | ~1070 ms (p95 1600) |

- Số đọc ra đúng. Chỗ lệch liên quan số là máy nghe ghi "mươi" thành "mười", "tư" thành "tôi/từ".
- Chỗ hay sai: chữ cái trong công thức ("ét", "pê"), số pi, "độ xê" (nghe ra "độ c", đúng âm), "chu vi" nghe thành "chu vị/phi".
- Chữ tiếng Anh đọc theo âm Việt, nghe lơ lớ. Đây là giới hạn đã biết.
- VieNeu sai ít hơn một chút nhưng chậm gấp 10, cần Python và ~1,4 GB. Nếu nghe bằng tai thấy VieNeu hay hơn hẳn thì đáng cân nhắc lại. Mẫu để nghe: `voice/samples/` (không đưa lên git).

Chưa đo: giọng trẻ con thật, điện thoại thật, độ tự nhiên khi nghe bằng tai.
