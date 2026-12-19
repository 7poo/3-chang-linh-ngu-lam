# 00 — Bản đồ tài liệu AI Companion

**Phiên bản đặc tả: 0.3 — 18/12/2026. Trạng thái: đề xuất để chốt với chủ sản phẩm, chưa chứng minh đã triển khai.**

Đây là đặc tả một trợ lý AI dành cho trẻ 8–12 tuổi và gia đình. Trẻ có thể chủ động nhờ hỗ trợ, phụ huynh có thể giao việc và phối hợp. Tính năng đầu tiên kiểm chứng giá trị là hỗ trợ bài tập qua chữ/ảnh; hồ sơ năng lực và tiến bộ phản ánh bằng chứng toán học trong phạm vi hỗ trợ; một số nhiệm vụ sinh hoạt giới hạn thể hiện khả năng đồng hành ngoài học tập.

## Cách sử dụng bộ tài liệu

| Tài liệu | Nội dung | Dùng khi |
| --- | --- | --- |
| [01 — Product Vision](01-product-vision.md) | Tầm nhìn, khách hàng, giả thuyết và định vị | Ra quyết định sản phẩm |
| [02 — PRD MVP](02-prd-mvp.md) | Phạm vi, yêu cầu có ID, nghiệp vụ và tiêu chí nghiệm thu | Chốt MVP, triển khai và review |
| [03 — User Experience](03-user-experience.md) | Luồng trẻ/phụ huynh, giao diện, ngoại lệ | Thiết kế prototype/frontend |
| [04 — Architecture](04-architecture.md) | Kiến trúc runtime, module, API và quyền | Thiết kế hệ thống |
| [05 — Data and Memory](05-data-and-memory.md) | Dữ liệu, memory, retention, sự kiện và xóa | Database, analytics, privacy |
| [06 — Safety and Privacy](06-safety-and-privacy.md) | Chính sách, kỹ thuật an toàn, quy trình thí điểm | Review an toàn, triển khai |
| [07 — Delivery Plan](07-delivery-plan.md) | Backlog, dependency, cổng kiểm tra và lộ trình | Lập kế hoạch engineering |
| [08 — Evaluation and Demo](08-evaluation-and-demo.md) | Benchmark, chỉ số, rubric, kịch bản demo | Chọn model và đánh giá |
| [09 — Decisions](09-decisions-and-open-questions.md) | Quyết định, câu hỏi còn mở, ADR | Chốt phạm vi và stack |
| [10 — Agent Harness](10-agent-harness.md) | Harness dành cho agent lập trình Codex/Claude | Engineering nội bộ |
| [11 — Harness Research](11-harness-research.md) | Nghiên cứu tham khảo cho coding agents | Engineering nội bộ |
| [12 — Codex Harness](12-codex-harness.md) | Tích hợp riêng với Codex | Engineering nội bộ |
| [13 — AI Pipeline Design](13-ai-pipeline-design.md) | Runtime AI: vision, reasoning, hướng dẫn, kiểm tra, fallback | Xây và đánh giá năng lực AI |
| [14 — Companion Design](14-companion-design.md) | Nhân vật, giọng điệu, tương tác, thiết kế cho trẻ | Product design |
| [15 — Learning Profile](15-learning-profile.md) | Hồ sơ năng lực học tập, bằng chứng và lịch sử tiến bộ | Thiết kế đánh giá và hồ sơ gia đình |
| [16 — Đánh giá mức sẵn sàng](16-readiness-review.md) | Điểm còn thiếu, thứ tự xử lý và điều kiện trước app thật/pilot | Chốt công việc trước xây sản phẩm |
| [17 — Phân loại và đánh giá Toán](17-math-assessment.md) | 11 dạng, độ khó theo đề và bước, rubric | Viết parser, validator và ngân hàng đề |
| [18 — Dữ liệu và API học tập](18-learning-data.md) | Bảng, khóa, quyền, giao dịch, xóa, HTTP | Viết migration, service và worker |
| [19 — Hồ sơ và bài ôn](19-practice-ranking.md) | Cách đếm, ưu tiên, lịch ôn, ví dụ tính lại và đánh giá | Viết hàm tổng hợp và xếp bài |
| [20 — AI và harness học tập](20-learning-harness.md) | Vai trò, hợp đồng, giới hạn gọi model và 16 ca kiểm thử | Viết orchestrator, replay và test tích hợp |
| [21 — Nguồn Toán 3 tập một](21-textbook-reference.md) | 44 bài, 7 chủ đề, số trang, dấu hiệu và ví dụ tự soạn | Đối chiếu dạng bài trước khi duyệt |

**Bổ sung thiết kế ngày 19/12/2026.** Khi code phần Toán, đọc 09 và F15 ở 02 rồi dùng 17–20 theo bảng. Lần theo ca ảnh B từ 17 đến 20. Đặc tả đề xuất này chi tiết hơn [bản thử B01](../prototype/index.html), vốn chỉ lưu trong tab. Không lấy thuật toán tạm trong bản thử làm quy tắc sản phẩm.


## Phân biệt hai hệ thống

- **AI Companion runtime**: các workflow trong ứng dụng phục vụ trẻ/phụ huynh, được mô tả tại 04 và 13.
- **Coding-agent harness**: công cụ quản lý nhiệm vụ, checkpoint và kiểm tra dành cho đội phát triển, mô tả tại 10–12. Ba tài liệu đó được giữ từ bộ tài liệu ban đầu, có ghi chú phạm vi áp dụng. ZIP chỉ chứa tài liệu, không có mã hay kết quả kiểm tra. Workspace này có coding-agent harness riêng; features.json đã đồng bộ B01–B17 theo backlog 0.3. Harness không phải application check và không chứng minh ứng dụng đã chạy.

## Nguồn sự thật và thứ tự đọc

01 xác định mục tiêu; 02 xác định yêu cầu. 03/04/05/06/13/14/15/17–20 cụ thể hóa cách đáp ứng. 07 phân chia công việc, 08 nêu cách kiểm chứng. 09 xác định quyết định nào đã được xác nhận, quyết định nào chưa. Không tự coi một mô tả kiến trúc là quyết định công nghệ đã duyệt.

Khi thay đổi yêu cầu, cập nhật các tài liệu bị ảnh hưởng cùng ID tương ứng. Giữ riêng quyết định, giả thuyết, kết quả đo và dữ liệu demo.

## Vòng lặp sản phẩm

```mermaid
flowchart TD
    A["Trẻ chủ động cần giúp"] --> C["Hỗ trợ theo ngữ cảnh"]
    B["Phụ huynh giao việc"] --> C
    C --> D["Trẻ thực hiện, phản hồi"]
    D --> E["Tiến độ và phối hợp gia đình"]
    E --> F["Điều chỉnh hỗ trợ lần sau"]
    F --> C
```

## Tài liệu này không phải bằng chứng phát hành

Chưa chọn model/provider, stack cố định, chưa có kết quả benchmark, thử nghiệm người dùng hoặc thí điểm. Mọi ngưỡng là mục tiêu đề xuất. Cần kiểm chứng với dữ liệu giả, rà soát xử lý dữ liệu và quy trình an toàn trước khi dùng dữ liệu trẻ thật.
