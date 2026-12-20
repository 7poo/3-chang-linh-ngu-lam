# 09 — Lộ trình và tiêu chí nghiệm thu

Ước lượng cho 1–2 người + Claude Code, dữ liệu giả. Mỗi task kết thúc bằng test tự động (khi áp dụng) và một mục ghi chú trong `docs/plan/CHANGELOG.md`.

Bài thí điểm xuyên suốt: **Toán 3 KNTT tập 1, Bài 24 (gấp một số lên nhiều lần, trang 70)**. Bài thứ hai để kiểm tổng quát: **Bài 27 (giảm một số đi một số lần)**.

---

## M0 — Nền móng (2–3 ngày)

| Task | Nghiệm thu |
|---|---|
| M0.1 Monorepo pnpm, TS strict, ESLint, Vitest, cấu trúc thư mục như 02 | `pnpm test` và `pnpm lint` chạy xanh trên repo rỗng |
| M0.2 **Hỏi chủ dự án thông tin thư viện TTS**, điền bảng ở 07 | Bảng 07 đủ thông tin; nếu chưa có thì `FakeTtsEngine` |
| M0.3 `packages/schema`: toàn bộ Zod schema ở 03 + xuất JSON Schema | Test parse fixture hợp lệ/không hợp lệ |
| M0.4 `packages/curriculum`: đọc `toan3-kntt-t1-index.json`, `signals.json`, `templates.csv` (copy vào `fixtures/curriculum/`) → `CurriculumRef` theo mã bài | Lấy được Bài 24 với startPage = 70 |
| M0.5 Config (`config/default.json` + env): model, ngân sách, ngưỡng, đường dẫn | Không có hằng số nào trong code nghiệp vụ |

## M1 — Video đầu tiên từ kịch bản viết tay (1 tuần)

Mục tiêu: chứng minh **dựng hình + đồng bộ lời** trước khi có AI.

| Task | Nghiệm thu |
|---|---|
| M1.1 Viết tay `fixtures/lessons/kntt-3-1-24.json` (6 slide, có marker, 1 ClipRequest) | Parse qua schema + kiểm tra cứng (M2.1 có thể làm song song) |
| M1.2 `TtsEngine` thật + cache + chuẩn hóa văn bản (≥ 40 test chuẩn hóa) | Đọc đúng "một trăm linh năm", "ba nhân bốn bằng mười hai" |
| M1.3 Alignment (TTS words hoặc `services/align-py`) + fallback ước lượng | Test đồng bộ ở 07 đạt trên 10 câu mẫu |
| M1.4 `packages/timeline` | Test: không chồng audio, sửa 1 câu chỉ dịch segment sau |
| M1.5 Remotion: 6 template slide, theme, studio layout | Render still mỗi template đẹp, chữ tiếng Việt đủ dấu |
| M1.6 Cô giáo 2D: sprite tạm (placeholder), khẩu hình theo RMS, pose point | Miệng mở khi có tiếng, đóng khi im |
| M1.7 Intro/outro mẫu + nhạc nền duck + SFX từ thư viện âm thanh | Nghe thử: nhạc giảm khi cô nói |
| M1.8 Render MP4 hoàn chỉnh (clip dùng **dự phòng Ken Burns**) + `slides.pdf` | Video 3–5 phút, cue khớp lời khi xem tay |

**Điểm kiểm tra:** chủ dự án xem video M1 và chốt phong cách (màu, font, nhân vật) trước khi sang M2.

## M2 — Agent soạn bài + duyệt tự động (1–1.5 tuần)

| Task | Nghiệm thu |
|---|---|
| M2.1 Kiểm tra cứng HC01–HC13 | Mỗi check có test đạt/không đạt |
| M2.2 `LlmClient` adapter + structured output + log chi phí | Gọi được model cấu hình, parse bằng Zod, retry sửa định dạng 1 lần |
| M2.3 Prompt + agent `curriculum`, `lecturer`, `slide_designer`, `quiz` | Từ mã Bài 24 sinh Lesson qua schema |
| M2.4 Agent `director` (0–2 ClipRequest) | Không bao giờ > 2; luôn có `purpose` |
| M2.5 Agent `qa_author` | Mỗi slide ≥ 1 QaItem, ≥ 3 biến thể câu hỏi |
| M2.6 Reviewer `age`, `pedagogy` + `decide` + review loop + routeFixes + phát hiện dao động | Log đủ các vòng; dừng ở maxRounds |
| M2.7 Ngân sách LLM ép bằng code | Test: vượt ngân sách → escalate, giữ bản nháp |
| M2.8 Chạy cho Bài 24 và Bài 27 → render bằng pipeline M1 | Hai video hoàn chỉnh không sửa tay |

## M3 — Màn hình giáo viên (1 tuần)

| Task | Nghiệm thu |
|---|---|
| M3.1 Next.js app, SQLite/Drizzle, bảng lessons/versions/edits/jobs/qa_events | Migration chạy được |
| M3.2 Worker job: generate, produce (tts, align, clip, render) | Job có trạng thái, retry, log |
| M3.3 `/teacher/lessons/:id` theo 05: danh sách slide, xem trước Remotion Player, sửa inline, nghe thử câu, duyệt QA | Sửa 1 câu → nghe thử → lưu |
| M3.4 "Yêu cầu AI sửa" cho target đã chọn | Chỉ phần chọn thay đổi |
| M3.5 Duyệt toàn bài → produce → xem video → xuất bản; phiên bản | Bản cũ vẫn phát khi bản mới đang produce |
| M3.6 Dựng lại tăng dần sau khi sửa | Sửa 1 câu → video mới < 3 phút |

## M4 — Trình phát + hỏi đáp bằng giọng nói (1.5 tuần)

| Task | Nghiệm thu |
|---|---|
| M4.1 `/learn/:id` player, nút hỏi, map thời gian → slide | Dừng đúng slide, kể cả trong clip/intro/outro |
| M4.2 Câu hỏi gợi ý từ ngân hàng QA + phát audio + cô giáo 2D web + phụ đề | Bấm gợi ý → nghe trả lời < 1s |
| M4.3 **Benchmark STT**: ≥ 2 engine trên bộ ≥ 50 câu ghi âm giả lập giọng trẻ (`fixtures/stt-eval/`), đo WER và độ trễ | Bảng kết quả trong `docs/plan/metrics.md`, chọn engine |
| M4.4 `SttEngine` + `services/speech-py` + giữ-để-nói, VAD, hiện bản chữ, "Nói lại" | Câu rõ ràng ra bản chữ đúng; câu ồn/rỗng → FB_UNCLEAR |
| M4.5 Lọc đầu vào (chuẩn hóa, teencode, PII, từ cấm theo nhóm, cờ khẩn) | Bộ test ≥ 100 câu, 0 câu cấm tới LLM |
| M4.6 LLM trả lời: ngữ cảnh (08), structured output `LiveAnswer` streaming, timeout, 1 lượt/câu hỏi | Bộ 50 câu thử: ≥ 85% đúng ý và đúng phạm vi |
| M4.7 Lọc đầu ra + **kiểm phép tính bằng code** + phạm vi số | Bộ test câu trả lời "độc" và sai phép tính dựng sẵn: 0 câu lọt |
| M4.8 TTS theo câu bằng giọng persona, câu đệm, video tự tiếp tục | Thả nút → nghe cô: p50 ≈ 2.5s, p95 ≤ 4.5s |
| M4.9 Dự phòng: BM25 ngân hàng QA khi LLM lỗi/chặn; giới hạn lượt; kill switch | Tắt LLM trong config → vẫn hỏi được bằng gợi ý |
| M4.10 Lịch sử `QaTurn` + mục "Câu con đã hỏi" + màn hình giáo viên (05) + chuyển thành câu gợi ý | Mọi lượt có bản ghi đầy đủ; giáo viên đánh giá được |
| M4.11 Quyền riêng tư: cài đặt đồng ý micro/lưu lịch sử, che PII, xóa lịch sử, thời hạn lưu | Tắt đồng ý → nút micro ẩn, chỉ còn gõ chữ/gợi ý |

## M5 — Đoạn động thật + hoàn thiện demo (1 tuần)

| Task | Nghiệm thu |
|---|---|
| M5.1 `ClipGenerator` cho 1 nhà cung cấp (giá kiểm tại thời điểm làm) + `ClipBudget` | Test vượt giới hạn ném lỗi |
| M5.2 Render still `textless` làm ảnh nguồn, kiểm SSIM + OCR không chữ, retry, dự phòng | Clip lỗi → tự về Ken Burns |
| M5.3 Thư viện clip dùng lại | Clip đã duyệt tìm được theo tag |
| M5.4 Nhân vật cô giáo bản đẹp (sprite chính thức) | Chủ dự án duyệt |
| M5.5 Đo: thời gian tạo bài, chi phí/bài, độ trễ và chi phí mỗi câu hỏi (STT + LLM + TTS), WER STT, tỉ lệ pass vòng duyệt | Bảng số đo trong `docs/plan/metrics.md` |
| M5.6 Kịch bản demo 3 phút (giáo viên tạo → duyệt → học sinh xem → hỏi) | Chạy trọn không lỗi 3 lần liên tiếp |

---

## Sau M5 (chưa làm, chỉ ghi nhận)

- Cô giáo ngắt lời thông minh (bé nói chen không cần bấm nút) — cần VAD liên tục, rủi ro kích hoạt nhầm.
- Phương án B cô giáo (lip-sync người ảo).
- Môn/lớp khác; phụ huynh xem tóm tắt.
- Phân loại an toàn bằng model nhỏ chạy local (chỉ được thêm chặn, không mở chặn).
