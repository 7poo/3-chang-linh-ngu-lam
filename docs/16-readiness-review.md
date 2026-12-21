# 16 — Đánh giá mức sẵn sàng trước khi xây sản phẩm

**Ngày rà soát: 18/12/2026. Phạm vi: đối chiếu AI_Companion_docs_v0.3.zip với tài liệu trong repo và rà soát nguồn pháp lý chính thức được nêu ở dưới. Đây là review tài liệu, không phải kiểm toán bảo mật, tư vấn pháp lý, benchmark, thử nghiệm người dùng hay kiểm tra ứng dụng.**

## Cập nhật ngày 21/12/2026

Đã có [web B01](../web/README.md) chạy bằng dữ liệu giả và [minh chứng trước đây](../.harness/evidence/B01.json) cho một số kiểm tra giao diện. Chưa chốt phạm vi, chưa có quan sát với người dùng thật, DB, AI thực hoặc kết quả thí điểm. Các mục bên dưới ghi nhận thời điểm rà soát ban đầu. Theo dõi việc tiếp theo ở [07](07-delivery-plan.md).

## Kết luận

Đặc tả đủ chi tiết để tiếp tục prototype và benchmark bằng dữ liệu giả. Repo chưa sẵn sàng cho một MVP vận hành với trẻ thật: chưa có quyết định phạm vi cuối, chưa có ứng dụng hoặc kiểm thử ứng dụng, chưa benchmark provider, chưa quan sát trẻ/phụ huynh dùng prototype và chưa có biên bản rà soát pháp lý, an toàn hay vận hành.

Giữ phạm vi trong 0.3 ở trạng thái đề xuất. Có thể làm nghiên cứu, prototype và benchmark giả lập; chưa dùng dữ liệu trẻ thật, chưa chọn provider/stack cho production và chưa gọi lịch 6–8 tuần trong tài liệu 07 là cam kết.

## Việc cần chốt trước từng giai đoạn

| Ưu tiên | Điểm cần giải quyết | Việc cần có trước khi đi tiếp |
| --- | --- | --- |
| P0 | Phạm vi khác với định hướng đã ghi nhận | Chủ sản phẩm quyết định ADR-001: ba luồng ngang hàng hay hỏi bài Toán làm luồng chính; hồ sơ năng lực F15 là P0 có điều kiện, chỉ là lịch sử quan sát, hay để P1. Giữ quyết định D04 và giả thuyết P01/P11 riêng cho tới khi chốt. |
| P0 | Cohort và nội dung Toán còn rộng | B01 xác định lớp/nhóm tuổi, dạng bài và giới hạn mà trẻ có thể dùng; người review nội dung duyệt ví dụ, rubric và điều kiện từ chối. Không quảng bá hỗ trợ mọi môn. |
| P0 | Chưa có bằng chứng dùng được | Tạo prototype mobile cho hai lối vào, checklist mẫu, nhân vật và phản hồi phụ huynh; quan sát thao tác thật với quy trình đồng ý phù hợp, ghi cả điểm khó và người điều phối phải trợ giúp. Mẫu 5–8 gia đình trong tài liệu 01 chỉ là đề xuất khám phá, không chứng minh hiệu quả. |
| P0 | Chưa biết chất lượng, chi phí hoặc điều kiện provider | B02 chạy cùng bộ dữ liệu giả/versioned qua các phương án text/vision/OCR; báo lỗi từng stage, độ đúng, coverage, latency, cost, model/version và điều khoản lưu/xóa/chuyển dữ liệu. Không gửi nội dung trẻ thật. |
| P0 | Hồ sơ năng lực có thể bị hiểu thành xếp loại | Trước khi hiển thị kết luận, cần chuyên gia Toán và đo lường review task bank, rubric, ngưỡng bằng chứng, tính nhất quán, sai lệch OCR/độ tuổi và copy. Nếu chưa đạt, chỉ hiển thị lịch sử hoạt động cùng trạng thái “chưa đủ dữ liệu”; không tạo điểm tổng hoặc so sánh trẻ. |
| P0 | Pháp lý và vận hành trẻ em chưa được kết luận | Trước pilot phải có owner và biên bản chuyên môn về phạm vi áp dụng, đồng ý/thông báo, quyền trẻ/người đại diện, provider và vị trí dữ liệu, hồ sơ đánh giá cần lập, AI transparency, xóa, sự cố và người chịu trách nhiệm. |
| P0 | Chưa có nền tảng kỹ thuật để xác nhận giả định | Sau B02, ADR-003/004/005 chốt stack, auth/session, storage, deployment, retention, backup/restore, data deletion và cách thay provider. Sau đó mới dựng app/staging và kiểm tra phân quyền phía server. |
| P1 | Kế hoạch thời gian chưa có căn cứ nguồn lực | Ước lượng lại sau prototype và benchmark khi đã biết số người, ngân sách, thời gian chuyên gia, scope và chất lượng provider; không coi 6–8 tuần là lịch đã duyệt. |

## Thứ tự khuyến nghị

1. Chốt quyết định sản phẩm và cohort ở B01; giữ prototype tách khỏi dữ liệu production.
2. Chạy B02 trên dữ liệu giả, chọn phương án có căn cứ hoặc thu hẹp phạm vi.
3. Ghi ADR cho product scope, provider, stack, xác thực, dữ liệu và ngân sách tại B03.
4. Xây từng lát cắt sau khi tiêu chí, quyền, consent và application checks đã được xác định.
5. Chỉ mở cổng pilot sau B15 khi có bằng chứng ứng dụng, an toàn, dữ liệu, vận hành, nghiên cứu người dùng và rà soát pháp lý phù hợp.

## Văn bản cần được chuyên môn rà soát

Các nguồn chính thức hiện hành cần đưa vào checklist cho triển khai tại Việt Nam:

- [Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15](https://vanban.chinhphu.vn/?docid=214590&pageid=27160), hiệu lực 01/01/2026.
- [Nghị định 356/2025/NĐ-CP](https://vanban.chinhphu.vn/?docid=216387&pageid=27160), hiệu lực 01/01/2026.
- [Luật Trí tuệ nhân tạo 134/2025/QH15](https://vanban.chinhphu.vn/?docid=216334&pageid=27160), hiệu lực 01/03/2026.
- [Nghị định 142/2026/NĐ-CP](https://vanban.chinhphu.vn/?classid=1&docid=218029&orggroupid=2&pageid=27160), hiệu lực 01/05/2026.

Ngày hiệu lực được đối chiếu trên Cổng thông tin Chính phủ. Danh sách này không phân tích áp dụng cho mô hình kinh doanh cụ thể và không thay thế tư vấn pháp lý; cần kiểm tra văn bản sửa đổi/hướng dẫn ngay trước pilot.

## Đồng bộ tài liệu và giới hạn review

Tài liệu 00–15 trong thư mục docs đã được đồng bộ từ ZIP v0.3. Các điểm làm rõ trong lần cập nhật này: README cũ ghi phiên bản 0.1; tài liệu 00 và 09 lệch số phiên bản; tài liệu 13–15 chưa có trong thư mục; backlog harness thiếu B17 và còn dependency/tiêu chí theo phạm vi cũ. Trạng thái H00/H01 được giữ nguyên vì chúng là task coding-agent harness, không phải bằng chứng ứng dụng AI Companion đã tồn tại.

Không có ứng dụng, benchmark runner/provider, ảnh hoặc hội thoại trẻ, kết quả phỏng vấn, kiểm thử quyền, kiểm toán bảo mật hay phê duyệt pháp lý nào được thực hiện trong review này. Mọi ngưỡng trong đặc tả vẫn là mục tiêu đề xuất cho tới khi được đo.

## Bổ sung ngày 19/12/2026

Đã có bản thử cục bộ B01 và check math-prototype. [17](17-math-assessment.md)–[20](20-learning-harness.md) bổ sung thiết kế logic, chưa có database ứng dụng, OCR thật, ngân hàng duyệt, kiểm định rubric, runner runtime hoặc bằng chứng tác động học tập. Giữ nguyên các cổng trước pilot.
