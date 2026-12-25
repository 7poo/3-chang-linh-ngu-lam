# Kế hoạch: Studio bài giảng ôn tập AI (thanh-code)

> **ĐỀ XUẤT của đồng đội (20/12/2026), chưa phải quyết định của repo này.** Mục "đã chốt" bên dưới là của riêng đề xuất. Chỗ nào trái [06](../06-safety-and-privacy.md), [36](../36-lac-giang-bai.md) hoặc [37](../37-moi-ngay-mot-khac.md) thì theo ba tài liệu đó. Kết quả review: dòng P22 ở [09](../09-decisions-and-open-questions.md).

> **Đối tượng đọc:** Claude Code (coding agent) và người phát triển triển khai dự án.
> **Trạng thái:** kế hoạch v0.1 — 20/12/2026. Chưa có mã nguồn. Mọi lựa chọn công nghệ là đề xuất, chốt ở milestone M0.

## Tóm tắt một đoạn

Hệ thống dùng **nhiều agent AI đóng vai các thầy cô** để soạn **video bài giảng ôn tập** bám sát sách giáo khoa (SGK) cho học sinh tiểu học (8–12 tuổi, ưu tiên Toán 3 – Kết nối tri thức). Một **hội đồng duyệt tự động** phản biện bài giảng trong số vòng giới hạn, sau đó **giáo viên người thật duyệt** trước khi dựng video. Video là **studio cô giáo 2D giảng bên cạnh slide**, xen tối đa 2 đoạn video động tạo bằng AI cho phần khó minh họa, cộng đoạn mở đầu/kết bài mẫu có sẵn. Trong lúc xem, học sinh có thể **bấm dừng và hỏi bằng giọng nói**: model STT chuyển câu hỏi thành chữ, **LLM trả lời** theo ngữ cảnh bài và lịch sử câu hỏi của bé, TTS đọc bằng **chính giọng cô giáo đang giảng**, xong thì video tự tiếp tục. Mọi lượt hỏi–đáp được **lưu lịch sử**.

## Hai tính năng chính

| # | Tính năng | Tài liệu |
|---|---|---|
| F1 | Tạo video bài giảng ôn tập hỗ trợ giáo viên (bám SGK, có giáo viên can thiệp) | 03, 04, 05, 06, 07 |
| F2 | Học sinh hỏi trong lúc xem, dừng video và nghe trả lời ngay | 08 |

## Thứ tự đọc

| File | Nội dung |
|---|---|
| [01-product-scope.md](01-product-scope.md) | Mục tiêu, phạm vi, không làm gì, ràng buộc cứng |
| [02-architecture.md](02-architecture.md) | Thành phần, stack đề xuất, cấu trúc thư mục, luồng dữ liệu |
| [03-lesson-schema.md](03-lesson-schema.md) | Định dạng dữ liệu: Lesson, Slide, Line, Cue, Clip, QA bank |
| [04-agent-pipeline.md](04-agent-pipeline.md) | Các agent thầy cô, điều phối, vòng phản biện, ngân sách |
| [05-review-and-hitl.md](05-review-and-hitl.md) | Kiểm tra cứng, rubric AI, màn hình giáo viên duyệt |
| [06-video-rendering.md](06-video-rendering.md) | Remotion, mẫu slide, cô giáo 2D, đoạn động, âm thanh |
| [07-tts-and-alignment.md](07-tts-and-alignment.md) | Adapter TTS tiếng Việt, mốc thời gian từng từ, đồng bộ |
| [08-live-qa.md](08-live-qa.md) | Trình phát, hỏi bằng giọng nói (STT → LLM → TTS), lọc an toàn, lịch sử hỏi–đáp |
| [09-milestones.md](09-milestones.md) | Lộ trình M0–M5, task và tiêu chí nghiệm thu |
| [10-risks-and-open-questions.md](10-risks-and-open-questions.md) | Rủi ro, câu hỏi chưa chốt |

## Quyết định đã chốt (không tự thay đổi)

1. **Không dựng video riêng cho từng học sinh.** Mỗi bài SGK có một video chung, giáo viên duyệt.
2. **Trả lời học sinh thời gian thực bằng STT → LLM → TTS** (một lượt gọi LLM mỗi câu hỏi), có **lọc đầu vào và đầu ra bằng code** (không dùng LLM để kiểm LLM), kiểm phép tính bằng code, và **lưu lịch sử hỏi–đáp**. Ngân hàng QA đã duyệt dùng làm nút gợi ý và phương án dự phòng (xem 08).
3. **Video chủ yếu là slide + cô giáo**, không dùng model video để sinh cả bài.
4. **Tối đa 3 đoạn động mỗi video tính cả mẫu**: mở đầu mẫu + kết bài mẫu (thư viện có sẵn) + **tối đa 2** đoạn tạo mới giữa bài. Giới hạn này được ép bằng code.
5. **Âm thanh là đồng hồ gốc.** Mọi hiển thị trên slide căn theo mốc thời gian của lời thoại.
6. **Giọng nói dùng thư viện TTS tiếng Việt của chủ dự án** (xem 07 — tên thư viện chưa được ghi vào tài liệu, dùng adapter).
7. **Bám SGK, sáng tạo vừa phải**: giữ kiến thức, thứ tự, cách giải, thuật ngữ; chỉ sáng tạo ở lời dẫn, ví dụ tương tự, số liệu ví dụ.
8. **Không chép nguyên văn chữ hoặc hình của SGK.** Chỉ tham chiếu số bài, trang, kiến thức.
9. **Vòng phản biện tự động có giới hạn** (mặc định 2, tối đa 3). Hết vòng chưa đạt → chuyển giáo viên.
10. **Chỉ bài đã được giáo viên duyệt mới được dựng và phát cho học sinh.**

## Mặc định khi chưa có chỉ dẫn

- Cô giáo trong studio: **phương án A — nhân vật 2D**, khẩu hình chạy theo biên độ/viseme âm thanh. Phương án B (lip-sync người ảo) là mở rộng sau.
- Môn/lớp thí điểm: **Toán 3, tập một, Kết nối tri thức**. Dữ liệu tra cứu có sẵn ở `../3-chang-linh-ngu-lam/docs/data/toan3-kntt-t1-*.{json,csv}`.
- Ngôn ngữ giao diện và nội dung: tiếng Việt. Định danh trong code: tiếng Anh.

## Quy ước cho Claude Code

- Làm theo milestone trong [09](09-milestones.md); mỗi task có tiêu chí nghiệm thu, đừng nhảy milestone.
- Mọi đầu ra của agent LLM phải là **JSON hợp lệ theo schema ở 03**, được validate bằng code (Zod/JSON Schema) trước khi dùng.
- Không hardcode khóa API, giá, tên model; đặt trong config.
- Khi gặp điểm chưa chốt trong [10](10-risks-and-open-questions.md), dùng mặc định ghi ở đó và ghi chú trong PR/commit, không tự quyết định ngoài phạm vi.
- Dữ liệu thử: chỉ dữ liệu giả. Không dùng dữ liệu trẻ thật.
