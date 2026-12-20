# 02 — Kiến trúc

## Sơ đồ tổng quát

```
                    ┌──────────────────────── F1: Soạn bài (offline) ────────────────────────┐
 Giáo viên ──► Yêu cầu bài ──► Orchestrator ──► Agent thầy cô ──► Lesson draft (JSON)
                                   │                                   │
                                   │                     Kiểm tra cứng + Hội đồng AI (≤3 vòng)
                                   │                                   │
                                   └──────── Màn hình giáo viên duyệt ◄┘
                                                       │ approved
                                                       ▼
                     TTS adapter ──► Alignment ──► Timeline ──► Clip generator (≤2) ──► Remotion render
                                                       │
                                     QA bank ──► TTS ──► audio QA  ──────────────┐
                    └────────────────────────────────────────────────────────────┼─────────┘
                                                                                 ▼
                    ┌──────────────── F2: Học sinh xem (online) ─────────────────────────────┐
 Học sinh ──► Player (video + giữ nút nói) ──► STT ──► lọc đầu vào (code)
                                                              │
                         lịch sử hỏi–đáp ◄──┬── LLM trả lời (1 lượt, ngữ cảnh bài + lịch sử)
                                            │                 │
                                            │      lọc đầu ra + kiểm phép tính (code)
                                            │                 │
                                            └──── TTS giọng cô giáo ──► phát → video tiếp tục
                         (lỗi/chặn → ngân hàng QA đã duyệt hoặc câu dự phòng)
                    └───────────────────────────────────────────────────────────────────────┘
```

## Stack đề xuất (chốt ở M0)

| Phần | Đề xuất | Lý do |
|---|---|---|
| Ngôn ngữ chính | **TypeScript (Node 20+)**, monorepo pnpm | Remotion là React/TS; dùng chung schema giữa server, UI, render |
| Schema | **Zod** → xuất JSON Schema cho LLM structured output | Một nguồn sự thật |
| Agent LLM | SDK nhà cung cấp qua **adapter `LlmClient`**; mặc định Claude (`claude-sonnet-5-5` cho soạn, `claude-opus-5-5` cho điều phối/phản biện khó, `claude-haiku-5-5` cho việc nhỏ). Khuyến nghị người duyệt dùng model khác họ (cấu hình được) | Không khóa vào một nhà cung cấp |
| Dựng video | **Remotion** (render CLI/Node API) | Slide = component React, khớp frame chính xác |
| Web app (giáo viên + player) | **Next.js** | Một app, hai khu vực `/teacher` và `/learn` |
| CSDL | **SQLite** (dev/demo) qua Drizzle; Postgres khi cần | Đơn giản cho demo |
| Lưu file | Thư mục `storage/` (dev); S3-compatible sau | Audio, ảnh, clip, mp4 |
| Hàng đợi job | Bảng `jobs` + worker Node đơn giản (dev); BullMQ khi cần | Render và TTS chạy lâu |
| TTS | **Adapter `TtsEngine`** gọi thư viện TTS tiếng Việt của chủ dự án (Python hoặc HTTP) | Xem 07 |
| Căn chỉnh từ | WhisperX hoặc Montreal Forced Aligner (Python, chạy như service phụ) nếu TTS không trả mốc từ | Xem 07 |
| STT | **Adapter `SttEngine`**; ứng viên PhoWhisper / Whisper large-v3 (local, faster-whisper) hoặc STT tiếng Việt trên cloud; benchmark trên giọng trẻ ở M4 | Xem 08 |
| LLM trả lời trực tiếp | `LlmClient`, model nhanh (mặc định `claude-haiku-5-5`), structured output streaming | Xem 08 |
| Tìm kiếm QA (dự phòng) | BM25 trên ngân hàng QA đã duyệt | Dùng khi LLM lỗi/chặn |
| Tạo đoạn động | **Adapter `ClipGenerator`** (image-to-video; ứng viên Veo 3.1 Lite/Fast, Kling) | Giá thay đổi, cần đổi nhà cung cấp |

## Cấu trúc thư mục

```
thanh-code/
├── docs/plan/                 # tài liệu này
├── packages/
│   ├── schema/                # Zod schemas: Lesson, Slide, Line, Cue, Clip, QaBank, Review...
│   ├── curriculum/            # đọc dữ liệu SGK (index/templates), tra cứu theo mã bài
│   ├── agents/                # LlmClient, prompt templates, từng agent, orchestrator
│   ├── review/                # kiểm tra cứng + rubric AI + vòng phản biện
│   ├── tts/                   # TtsEngine adapter, cache audio theo hash câu
│   ├── align/                 # client gọi service căn chỉnh, chuẩn hóa mốc thời gian
│   ├── timeline/              # dựng Timeline từ Lesson + audio + alignment
│   ├── clips/                 # ClipGenerator adapter, ClipBudget, thư viện đoạn mẫu
│   ├── stt/                   # SttEngine adapter, VAD, chuẩn hóa audio
│   ├── qa/                    # lọc đầu vào/đầu ra, LLM trả lời, BM25 dự phòng, câu dự phòng, lịch sử
│   └── video/                 # Remotion project: compositions, slide templates, teacher 2D
├── apps/
│   ├── web/                   # Next.js: /teacher (soạn/duyệt), /learn (player + hỏi)
│   └── worker/                # chạy job: generate, tts, align, clip, render
├── services/
│   ├── align-py/              # (nếu cần) FastAPI bọc WhisperX/MFA; có thể bọc luôn TTS Python
│   └── speech-py/             # FastAPI/WebSocket bọc STT (có thể gộp với align-py)
├── assets/
│   ├── samples/               # intro/outro mẫu (mp4), nhạc nền, hiệu ứng âm thanh
│   ├── teacher/               # sprite nhân vật cô giáo 2D (các tư thế, khung miệng)
│   └── fonts/
├── fixtures/                  # bài mẫu, bộ câu hỏi thử 50 câu, dữ liệu giả
└── storage/                   # (gitignore) đầu ra runtime
```

## Luồng dữ liệu F1 (chi tiết)

1. `POST /api/lessons` với `{bookId, grade, volume, lessonNo, teacherNote?}` → tạo `Lesson(status=drafting)` và job `generate`.
2. Worker chạy **Orchestrator** (04): sinh `Lesson draft` + `QaBank draft`.
3. Chạy **review loop** (05): kiểm tra cứng → hội đồng AI → sửa → lặp (≤ N vòng). Kết quả: `status=awaiting_teacher` kèm `ReviewReport`.
4. Giáo viên duyệt trên `/teacher/lessons/:id`: sửa/duyệt từng slide, câu thoại, câu QA, chọn/loại đoạn động. Có thể bấm "Yêu cầu AI sửa" với ghi chú → quay lại bước 2 cho phần được chọn.
5. Giáo viên bấm **Duyệt** → `status=approved` → job `produce`:
   - TTS từng `Line` (cache theo hash nội dung + voice) → alignment → `Timeline`.
   - Tạo đoạn động (≤ 2) theo `ClipBudget`; lỗi → dự phòng slide động.
   - TTS toàn bộ QA bank.
   - Remotion render MP4 + xuất PDF slide.
6. `status=published` → học sinh xem được.

## Luồng dữ liệu F2

1. Player tải `PublishedLesson` (mp4 URL, timeline rút gọn: slideId theo khoảng thời gian, QA bank đã thu âm để làm nút gợi ý).
2. Học sinh bấm hỏi → player dừng, biết `slideId` và `t`.
3. Giữ nút nói → audio gửi qua WebSocket `/api/qa/live` → STT trả bản chữ (partial + final) → hiện cho bé.
4. Bản chữ final → lọc đầu vào → LLM (streaming) → từng câu: lọc đầu ra → TTS → server đẩy URL/chunk audio về player.
5. Player phát audio + phụ đề; hết câu trả lời → "Hiểu rồi" (hoặc 5s không thao tác) → video tiếp tục.
6. Ghi `QaTurn` vào lịch sử (03, 08).

## Trạng thái Lesson

```
drafting → reviewing → awaiting_teacher ⇄ revising → approved → producing → published
                                     ↘ rejected                     ↘ produce_failed (retry)
```

Chỉ `published` mới hiện ở `/learn`. Sửa một bài đã `published` tạo **phiên bản mới** (`version+1`), phiên bản cũ vẫn phát tới khi bản mới `published`.
