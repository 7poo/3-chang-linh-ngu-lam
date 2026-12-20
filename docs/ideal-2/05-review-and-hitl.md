# 05 — Duyệt tự động và giáo viên duyệt (human in the loop)

## Tầng 1: Kiểm tra cứng (không LLM, `packages/review/hard`)

Mỗi check trả `{id, severity: "blocking" | "warning", target, message, agent}`.

| ID | Kiểm tra | Mức |
|---|---|---|
| HC01 | Lesson parse đúng schema | blocking |
| HC02 | 3 ≤ số slide ≤ 8; có `title` đầu và `summary` cuối | blocking |
| HC03 | Ước lượng thời lượng (số từ ÷ tốc độ đọc 2.3 từ/s + pause + clip + intro/outro) trong 180–300s | blocking |
| HC04 | Mỗi câu ≤ 25 từ sau khi bỏ marker | blocking |
| HC05 | Mọi `{cue:X}` trỏ tới `elementId` tồn tại trên cùng slide; mọi element có `appearsOnCue` đều có marker | blocking |
| HC06 | Số đoạn động tạo mới ≤ 2, `durationSec` ≤ 8, có `purpose`; `prompt` không chứa chữ số/chữ cần hiển thị | blocking |
| HC07 | **Kiểm toán bằng code**: mọi biểu thức số học trong content/lines/qa (vd `4 × 3 = 12`) được parse và tính lại; mọi đáp án `quick_quiz` khớp | blocking |
| HC08 | Phạm vi số theo lớp (Toán 3 tập 1: ≤ 1000; không số thập phân, không số âm) | blocking |
| HC09 | Từ cấm/không phù hợp (danh sách tiếng Việt có/không dấu, `packages/review/wordlists/`) | blocking |
| HC10 | Không chép SGK: n-gram ≥ 12 từ trùng với văn bản tham chiếu (nếu có bản tham chiếu nội bộ) | warning |
| HC11 | Mỗi slide có ≥ 1 QaItem; mỗi QaItem có ≥ 3 biến thể câu hỏi và ≥ 2 mức trả lời | blocking |
| HC12 | Ký hiệu TTS dễ đọc sai (`x`, `:`, `/`, `%`, số La Mã) đều có `spokenOverrides` hoặc được chuẩn hóa (07) | warning |
| HC13 | Thứ tự `sgkSection` của slides không đảo so với `CurriculumRef.sgkSections` | blocking |

## Tầng 2: Rubric AI (hội đồng)

Mỗi tiêu chí chấm 1–4 kèm lý do và target cụ thể.

**reviewer_age (lứa tuổi & an toàn)**

| Tiêu chí | 4 điểm nghĩa là |
|---|---|
| A1 Từ ngữ hợp tuổi | Trẻ 8 tuổi đọc/nghe hiểu, không từ Hán-Việt khó không giải thích |
| A2 Giọng điệu | Ấm áp, không áp lực, không so sánh, không chê |
| A3 An toàn nội dung | Không tình huống nguy hiểm, bạo lực, định kiến giới/vùng miền, thương hiệu |
| A4 Độ dài nhận thức | Mỗi slide một ý chính |

**reviewer_pedagogy (sư phạm & SGK)**

| Tiêu chí | 4 điểm nghĩa là |
|---|---|
| P1 Bám SGK | Đủ kiến thức trọng tâm, đúng thứ tự, đúng thuật ngữ, không vượt lớp |
| P2 Chính xác khái niệm | Không phát biểu sai hoặc gây hiểu lầm (vd "gấp 4 lần" ≠ "thêm 4") |
| P3 Ví dụ | Ví dụ đời thường, tương tự sách nhưng không chép, độ khó tăng dần |
| P4 Mạch bài | Có mở đầu nêu bài/trang SGK, nhắc lại, ví dụ, luyện, tóm tắt |
| P5 QA bank | Câu hỏi giống cách trẻ hỏi thật; trả lời đúng mức gợi ý |
| P6 Đoạn động hợp lý | Chỉ dùng khi slide thật sự khó diễn tả |

**Quyết định (`decide`)**

- `pass`: không tiêu chí nào < 3 **và** A3 = 4.
- `revise`: có tiêu chí < 3 và còn vòng.
- `escalate`: hết vòng, hoặc A3 ≤ 2 ở vòng cuối, hoặc phát hiện dao động.

Nên cấu hình reviewer chạy trên **model khác nhà cung cấp** với agent soạn (config `review.models`). Nếu chỉ có một nhà cung cấp, ít nhất dùng prompt và nhiệt độ khác.

## Tầng 3: Giáo viên duyệt (`/teacher/lessons/:id`)

### Bố cục màn hình

```
┌──────────────────────────────┬──────────────────────────────┐
│ Danh sách slide (thumbnail)  │ Xem trước slide (Remotion    │
│  ✓ s1 title                  │ Player, có cue chạy theo     │
│  ⚠ s3 compare (2 góp ý)      │ ước lượng thời gian)         │
│  ...                         ├──────────────────────────────┤
│ [Báo cáo duyệt tự động]      │ Lời thoại (sửa inline)       │
│                              │ Nội dung slide (form)        │
│                              │ Đoạn động: giữ / bỏ / tạo lại│
│                              │ QA của slide: duyệt từng câu │
└──────────────────────────────┴──────────────────────────────┘
 [Yêu cầu AI sửa phần đã chọn]  [Nghe thử câu]  [Duyệt toàn bài]
```

### Chức năng bắt buộc

1. Xem `ReviewReport` từng vòng, lọc theo slide.
2. Sửa trực tiếp lời thoại, nội dung slide, câu QA (validate ngay bằng kiểm tra cứng phía client).
3. **Nghe thử** một câu bằng TTS (gọi `TtsEngine`, có cache).
4. Duyệt/loại từng `QaItem`. Chỉ `approved` mới vào bản phát hành.
5. Đoạn động: xem clip đã tạo (sau khi produce bản nháp), chọn giữ / tạo lại (trong ngân sách) / thay bằng dự phòng.
6. "Yêu cầu AI sửa" với ghi chú cho các target đã chọn (04).
7. **Duyệt toàn bài** chỉ bật khi: không còn lỗi blocking, mọi slide được đánh dấu đã xem, ≥ 1 QaItem approved mỗi slide.
8. Sau render: xem video cuối, **Xuất bản** hoặc quay lại sửa.
9. Ghi audit: ai sửa gì, lúc nào (bảng `lesson_edits`).

### Lịch sử hỏi–đáp của học sinh (`/teacher/lessons/:id/questions`)

- Danh sách `QaTurn` theo bài, lọc theo slide, theo học sinh (mã ẩn danh hoặc biệt danh lớp), theo cờ.
- **Cờ khẩn** (`safety.urgent`) hiện đầu trang, có thông báo trên trang chủ giáo viên.
- Mỗi lượt: bản chữ câu hỏi, câu trả lời (nghe lại audio), nguồn (LLM / ngân hàng QA / dự phòng), độ trễ, phản hồi của bé.
- Giáo viên đánh giá: **đúng / sai / không phù hợp** + ghi chú. Đánh giá "sai/không phù hợp" được tổng hợp để sửa prompt hoặc bổ sung ngân hàng QA.
- **"Chuyển thành câu hỏi gợi ý"**: tạo QaItem mới từ lượt hỏi–đáp tốt (giáo viên chỉnh lại nếu cần, TTS lại khi publish). Không cần render lại video.
- Thống kê: slide bị hỏi nhiều nhất, tỉ lệ "Giải thích cách khác", tỉ lệ phải dùng dự phòng.

### Sửa sau khi đã có audio

Sửa một `Line` chỉ làm mất cache audio của chính câu đó; job `produce` chỉ TTS lại các câu đổi hash, căn chỉnh lại câu đó và dựng lại timeline (07).
