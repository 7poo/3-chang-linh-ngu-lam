# AI Companion cho trẻ em và gia đình

**Đặc tả 0.3, cập nhật 18/12/2026. Trạng thái: bản đề xuất để chốt, chưa triển khai.**

Đã xác nhận: nhóm tuổi mục tiêu 8–12, web dùng tốt trên điện thoại, nội dung tiếng Việt. Đặc tả 0.3 đề xuất ưu tiên hỏi bài Toán, giữ một checklist sinh hoạt mẫu và thêm hồ sơ tiến bộ Toán có giới hạn. Đây là thay đổi độ sâu so với định hướng ban đầu; xem [nhật ký quyết định](docs/09-decisions-and-open-questions.md) trước khi coi là phạm vi được duyệt.

## Bắt đầu tại đây

[Bản đồ tài liệu 00](docs/00-readme.md) liệt kê đặc tả 01–16 và phân biệt AI runtime với coding-agent harness. [Đánh giá mức sẵn sàng 16](docs/16-readiness-review.md) ghi các điểm cần giải quyết trước khi xây ứng dụng thật hoặc thử với trẻ.

## Trạng thái dự án

Repo hiện có đặc tả và coding-agent harness; chưa có ứng dụng, benchmark provider, kiểm thử ứng dụng hay kết quả thử nghiệm người dùng. Có thể tiếp tục prototype và benchmark bằng dữ liệu giả. Chưa dùng dữ liệu trẻ thật hoặc tuyên bố sản phẩm sẵn sàng phát hành khi các cổng trong tài liệu 06–08 chưa có bằng chứng.

## Harness phát triển

Tại terminal trong thư mục repo, chạy `python scripts/harness.py context` và `python scripts/harness.py status`. Đọc [AGENTS.md](AGENTS.md) và [hướng dẫn harness](docs/10-agent-harness.md) trước khi nhận task. Harness quản lý công việc phát triển; nó không phải AI chạy trong ứng dụng và các kiểm tra harness không xác nhận hành vi sản phẩm.

P0 và P1, các ngưỡng chất lượng, thời hạn và kiến trúc trong tài liệu là đề xuất cho đến khi có quyết định và bằng chứng tương ứng. Không coi nội dung trong ZIP hoặc sơ đồ kiến trúc là bằng chứng đã chọn công nghệ, đã triển khai hay đã đạt tuân thủ.
