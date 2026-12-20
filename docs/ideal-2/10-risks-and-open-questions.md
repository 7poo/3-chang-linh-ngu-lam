# 10 — Rủi ro và câu hỏi chưa chốt

## Đánh giá khả năng hoàn thiện

| Phần | Khả thi | Ghi chú |
|---|---|---|
| Agent soạn kịch bản bám SGK | Cao | Có dữ liệu tra cứu Toán 3 sẵn |
| Vòng phản biện có giới hạn | Cao | Lợi ích giảm mạnh sau 2 vòng; số học phải kiểm bằng code |
| Slide + cô giáo 2D + khớp lời | Cao | Phụ thuộc chất lượng mốc thời gian (R1) |
| Đoạn động giữa bài | Trung bình | Chất lượng không đều; đã có dự phòng miễn phí |
| LLM trả lời trực tiếp + TTS | Cao | Câu ngắn, phạm vi hẹp; độ trễ 2.5–4.5s đạt được với model nhanh và TTS theo câu |
| STT giọng trẻ em tiếng Việt | Trung bình | Phát âm chưa chuẩn, phương ngữ, nhà ồn (R12); có bản chữ để bé xác nhận và ô gõ dự phòng |
| An toàn câu trả lời trực tiếp | Trung bình – cao | Lọc bằng code bắt được từ cấm và sai phép tính, nhưng không bắt được mọi câu "sai ý" (R13) |

## Rủi ro

| ID | Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|---|
| R1 | TTS không trả mốc từ và alignment tiếng Việt kém | Cue lệch lời | Thử ngay ở M1.3; dự phòng ước lượng theo âm tiết; cho phép giáo viên kéo chỉnh cue thủ công (mở rộng) |
| R2 | Chuẩn hóa số/ký hiệu đọc sai | Cô đọc sai phép tính | Bộ test chuẩn hóa lớn; HC12; nghe thử trong màn hình duyệt |
| R3 | Agent chép nguyên văn SGK hoặc vượt lớp | Bản quyền, sai chương trình | Prompt cấm, HC08, HC10, reviewer P1, giáo viên duyệt |
| R4 | Độ trễ STT + LLM + TTS vượt 4.5s | Bé mất kiên nhẫn | Model nhanh, streaming, TTS theo câu, câu đệm thu sẵn, đặt server gần người dùng |
| R5 | Chi phí hỏi đáp tăng theo số học sinh | Vượt ngân sách | Giới hạn lượt, trần chi phí ngày, kill switch, nút gợi ý dùng audio có sẵn |
| R6 | Giá/chính sách model video thay đổi | Vượt ngân sách | Adapter `ClipGenerator`, `ClipBudget`, thư viện clip dùng lại, dự phòng miễn phí |
| R7 | LLM chấm LLM bỏ sót cùng loại lỗi | Lỗi lọt qua | Reviewer khác nhà cung cấp; kiểm tra cứng; giáo viên là cổng cuối |
| R8 | Giọng TTS nhân bản từ người thật | Pháp lý | Có văn bản đồng ý của người cho giọng trước khi phát hành |
| R9 | Dữ liệu trẻ (giọng nói, lịch sử câu hỏi) | Quyền riêng tư, pháp lý | Đồng ý của phụ huynh/nhà trường; mặc định không lưu audio; che PII trước khi lưu và trước khi gửi LLM; thời hạn lưu 90 ngày; nút xóa; nhà cung cấp không lưu/không huấn luyện; đối chiếu Nghị định 13/2023/NĐ-CP |
| R10 | Giấy phép Remotion | Chi phí bất ngờ | Miễn phí cho cá nhân/nhóm nhỏ; kiểm điều khoản nếu tổ chức lớn hơn |
| R11 | Render chậm trên máy yếu | Giáo viên chờ lâu | Render tăng dần, 720p cho bản xem trước, chạy worker riêng |
| R12 | STT nhận sai giọng trẻ | Trả lời sai câu hỏi | Benchmark M4.3; gợi ý thuật ngữ cho STT; hiện bản chữ + "Nói lại"; confidence thấp → hỏi lại; ô gõ dự phòng |
| R13 | LLM trả lời sai ý hoặc vượt lớp mà bộ lọc code không phát hiện | Bé hiểu sai | Ngữ cảnh chặt (slide + QA đã duyệt làm ví dụ), nhiệt độ thấp, câu ngắn, kiểm phép tính bằng code, giáo viên đánh giá lịch sử và sửa prompt; có thể thêm model phân loại local sau M5 |
| R14 | Cờ khẩn (tự hại, bị bắt nạt) không được người lớn xem kịp | An toàn trẻ | Thông báo nổi bật cho giáo viên; quy trình xử lý do nhà trường quyết định; hệ thống không hứa ứng cứu |

## Câu hỏi chưa chốt (dùng mặc định cho tới khi chủ dự án trả lời)

| ID | Câu hỏi | Mặc định tạm |
|---|---|---|
| Q1 | Tên, cách gọi, khả năng của thư viện TTS tiếng Việt? | `FakeTtsEngine` tới khi có (07) |
| Q2 | Danh sách giọng: một cô giáo hay nhiều persona? | Một persona "Cô Mai" |
| Q3 | Thư viện nhạc nền/SFX nằm ở đâu, định dạng gì? | `assets/audio/` + `index.json` tự tạo |
| Q4 | Intro/outro mẫu đã có file chưa? | Dùng placeholder hoạt hình Remotion tới khi có |
| Q5 | Người duyệt là giáo viên ở trường hay phụ huynh? | Giáo viên |
| Q6 | Hạn nộp cuộc thi và số người trong nhóm? | Theo lộ trình 09 (~5–6 tuần) |
| Q7 | Nhà cung cấp LLM và model video được phép dùng? | Claude cho agent; một nhà cung cấp video rẻ (Veo Lite hoặc Kling) |
| Q8 | Có cần đăng nhập/nhiều lớp học trong demo không? | Không; một tài khoản giáo viên demo, link xem công khai trong mạng nội bộ |
| Q10 | STT chạy local (PhoWhisper, cần GPU) hay cloud (tốn phí, dữ liệu đi ra ngoài)? | Benchmark cả hai ở M4.3, ưu tiên local nếu WER tương đương |
| Q11 | Có cần lưu audio giọng bé không? | Không (chỉ lưu bản chữ) |
| Q9 | Liên hệ với repo `3-chang-linh-ngu-lam` (AI Companion): tích hợp hay dự án riêng? | Dự án riêng, chỉ dùng chung dữ liệu tra cứu SGK |
