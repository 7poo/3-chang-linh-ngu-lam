# Dọn sổ riêng của trẻ

Prototype giới hạn mỗi mục ở 30 ngày và tối đa 200 mục mỗi trẻ. API không trả mục hết hạn và dọn các mục hết hạn khi có truy cập sổ riêng. Thu hồi `growth_journal` và xóa hồ sơ xóa ngay các dòng thuộc trẻ qua bước journal.

Để xóa mục hết hạn kể cả khi không ai mở sổ, môi trường vận hành phải lên lịch chạy `node scripts/purge-private-diary.ts` trong thư mục `web`, với `LAC_DB` trỏ vào đúng cơ sở dữ liệu. Repo chưa cấu hình lịch tự động; cho đến khi lịch chạy được triển khai và giám sát, thời điểm xóa vật lý sau hạn không được bảo đảm. Sao lưu và bản sao cơ sở dữ liệu cần chính sách xóa riêng.

Đây là thời hạn kỹ thuật cho dữ liệu giả của prototype, chưa phải quyết định retention được phê duyệt cho trẻ thật.
