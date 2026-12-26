# 00 — Bản đồ tài liệu AI Companion

**Đặc tả 0.3 · Cập nhật hướng dẫn ngày 21/12/2026.** Phạm vi đang đề xuất, xem quyết định ở 09.

Đây là đặc tả một trợ lý AI dành cho trẻ 8–12 tuổi và gia đình. Trẻ có thể chủ động nhờ hỗ trợ, phụ huynh có thể giao việc và phối hợp. Tính năng đầu tiên kiểm chứng giá trị là hỗ trợ bài tập qua chữ/ảnh; hồ sơ năng lực và tiến bộ phản ánh bằng chứng toán học trong phạm vi hỗ trợ; một số nhiệm vụ sinh hoạt giới hạn thể hiện khả năng đồng hành ngoài học tập.

**[Mở checklist 23 để nhận việc và cập nhật tiến độ nhóm](23-chia-task.md)** · [Lọc theo A/B/C](lac.html#viec)

## Đọc bản gộp theo công việc

**[Mở sổ tay Lạc ngoại tuyến](lac.html)** · [Dữ liệu](lac.html#db) · [Agent](lac.html#ai) · [Đánh dấu việc theo vai trò](lac.html#viec). Mở file bằng trình duyệt. Bản gộp 21/12/2026 là ảnh chụp tài liệu, khi có thay đổi đọc file nguồn bên dưới.

| Cần quyết định gì? | Nơi sửa chính | Phần chi tiết giữ riêng |
|---|---|---|
| Vì sao làm, ưu tiên ai, đánh giá bằng gì? | [02 · Bài toán và yêu cầu](02-prd-mvp.md) | 01 tầm nhìn, 09 quyết định, 16 mức sẵn sàng |
| Người dùng chạm vào đâu? | [03 · Luồng sản phẩm](03-user-experience.md) | 14 nhân vật, [22 · X1–X6 đề xuất](22-hanh-trinh-kham-pha.md) |
| API ghi gì và DB cần bảng nào? | [04 · API](04-architecture.md) và [05 · Sơ đồ dữ liệu](05-data-and-memory.md) | 06 quyền, [18 · Khóa và giao dịch F15](18-learning-data.md) |
| Agent được làm gì? | [13 · Vai trò AI](13-ai-pipeline-design.md) | 20 hợp đồng và test, 17 rubric, 19 chọn bài, 15 diễn giải, 21 dữ liệu nháp |
| Ai làm, bàn giao cho ai, demo thế nào? | [07 · Phiếu việc](07-delivery-plan.md) và [08 · Kiểm chứng](08-evaluation-and-demo.md) | 10–12 chỉ dành cho công cụ lập trình |

Web hiện có giao diện dùng dữ liệu giả. B01 còn thiếu chốt nhóm thử, bộ mẫu và quan sát thực tế. Các sơ đồ mô tả thiết kế đích. Giữ nguyên đường dẫn 00–22 để các tiêu chí trong harness và bảng giao việc tiếp tục trỏ đúng tài liệu.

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
| [22 — Hành trình khám phá](22-hanh-trinh-kham-pha.md) | Minh họa, Dạy Lạc, Dấu chân và gia đình | Chọn thử nghiệm X1–X6 |
| [23 — Phân công](23-chia-task.md) | Checklist A/B/C, việc chờ, giờ và người kiểm | Giao việc và đánh dấu tiến độ chung |
| [24 — Kế hoạch Người A](24-ke-hoach-nguoi-a.md) | Quy ước dựng khung `web/` + `node:sqlite` và hợp đồng module | Tra cứu quy ước code trong `web/` |
| [25 — Hành trình của con](25-hanh-trinh-cua-con.md) | Đề xuất nâng cấp màn Tiến bộ từ sự kiện nguồn | Rà soát và kiểm màn Tiến bộ |
| [26 — Đề nghị chỉnh sửa FE/BE](26-de-nghi-chinh-sua-fe-be.md) | Rà soát tổng thể, đóng băng/cắt giảm và phiếu `FIX-BE`/`FIX-FE` | Giao Claude Code & Codex thực thi sửa FE/BE |
| [27 — Tiến bộ dễ hiểu và giao việc đa dạng](27-tien-bo-va-giao-viec.md) | Đánh giá màn Tiến bộ, bốn góc nhìn một đứa trẻ, chín loại việc và gợi ý từng bước | Rà soát Tiến bộ và Giao việc |
| [28 — Hành trình lớn lên của con](28-hanh-trinh-lon-len.md) | Theo dõi con theo ngày, tháng, năm ở sáu mảng: học tập, tâm tư, kĩ năng, sở thích, bạn bè và gia đình, sức khỏe | Dựng và rà soát màn Tiến bộ |
| [29 — Giao diện Hành trình lớn lên](29-giao-dien-hanh-trinh.md) | Mô tả hình thức từng màn: bản đồ năm, lịch tháng, nhật ký ngày, sáu trang mảng | Dựng giao diện theo 28 |
| [30 — Luồng của bé](30-luong-cua-be.md) | Đánh giá luồng của bé và cách sắp xếp lại: kể chuyện, ba mẹ đáp, tự chọn việc, căn phòng của tớ | Dựng hoặc xem lại màn của bé |
| [31 — Bảng trắng và căn cứ](31-bang-trang-va-can-cu.md) | Hỏi bài bằng bảng trắng và trò chuyện; nghiên cứu và đề xuất cho từng màn của bé | Làm Hỏi bài, hoặc chọn việc tiếp theo cho màn của bé |
| [32 — Đơn giản hóa cho bé](32-don-gian-hoa-cho-be.md) | Vì sao bé thấy rối, nghiên cứu, app cùng loại, tám luật và thiết kế mới cho từng màn của bé | Sửa bất kỳ màn nào của bé. **Phía trẻ đã thay bằng [38](38-lac-va-xuong-tro-choi.md).** |
| [33 — Bạn đồng hành](33-ban-dong-hanh.md) | Vì sao trải nghiệm của bé nông, nghiên cứu app AI cho trẻ, mười kịch bản giả lập, tab Chơi với sáu hoạt động, vai trò AI và hàng rào | Làm tab Chơi, thêm kịch bản, bật AI hoặc sửa trí nhớ khi chơi. **Phía trẻ đã thay bằng [38](38-lac-va-xuong-tro-choi.md).** |
| [34 — Làm cùng Lạc](34-lam-cung-lac.md) | Vì sao Việc, Của tớ, Hỏi bài dở dang; nghiên cứu; mặt bàn chung; đặc tả từng khu | Sửa ba khu này. **Phía trẻ đã thay bằng [38](38-lac-va-xuong-tro-choi.md).** |
| [35 — Hỏi bài mọi môn](35-hoi-bai-moi-mon.md) | Đề xuất chưa duyệt: bảng từng bước, giảng lại, vẽ hình, giọng nói, điều kiện nhà cung cấp | Trước khi bật AI cho Hỏi bài. **Phía trẻ đã thay bằng [38](38-lac-va-xuong-tro-choi.md).** |
| [36 — Lạc giảng bài](36-lac-giang-bai.md) | Hỏi như ChatGPT, Lạc vừa nói vừa viết từng bước, hình do code vẽ; nghiên cứu, luật, chia việc | Sửa Hỏi bài. **Phía trẻ đã thay bằng [38](38-lac-va-xuong-tro-choi.md).** |
| [37 — Mỗi ngày một khác](37-moi-ngay-mot-khac.md) | Đề xuất chưa duyệt: vì sao app nhanh chán, bốn nguồn nội dung mới, bốn đợt làm, cách đo | Thêm nội dung hoặc sửa đạo diễn. **Phía trẻ đã thay bằng [38](38-lac-va-xuong-tro-choi.md).** |
| [38 — Một màn trò chuyện và Xưởng trò chơi](38-lac-va-xuong-tro-choi.md) | Phía trẻ còn một màn Lạc và xưởng trò chơi; phía ba mẹ còn một trang chính và Cài đặt; đồng ý AI gắn với nhà cung cấp | Sửa bất kỳ màn nào hiện nay. Bản thử, chỉ dữ liệu giả |
| [39 — Đồng hành và lớn lên](39-dong-hanh-va-lon-len.md) | Con và ba mẹ có lại nhiều trang; hôm nay làm gì, năng lực, cảm xúc, cột mốc tự ghi từ việc có thật | Sửa trang Hôm nay, Lớn lên, Hành trình, hoặc thứ gì được ghi về con. **Sửa quyết định 1 và 5 của 38.** |
| [40 — Làm lại Hôm nay, Hành trình](40-lam-lai-hom-nay-hanh-trinh.md) | Trang ba mẹ và bé dễ nhìn hơn, Lạc dẫn làm việc nhà từng màn, trang nhật ký, nói chuyện với Lạc | Sửa các trang này hoặc giọng nói |
| [ideal-2 — Xưởng bài giảng AI](ideal-2/00-README.md) | Đề xuất của đồng đội, chưa duyệt: nhiều agent soạn bài, giáo viên duyệt, video, hỏi đáp giọng nói | Làm màn duyệt nội dung hoặc xưởng soạn bài |

**Bổ sung thiết kế ngày 19/12/2026.** Khi code phần Toán, đọc 09 và F15 ở 02 rồi dùng 17–20 theo bảng. Lần theo ca ảnh B từ 17 đến 20. Đặc tả đề xuất này chi tiết hơn [bản thử B01](../prototype/index.html), vốn chỉ lưu trong tab. Không lấy thuật toán tạm trong bản thử làm quy tắc sản phẩm.


## Phân biệt hai hệ thống

- **AI Companion runtime**: các workflow trong ứng dụng phục vụ trẻ/phụ huynh, được mô tả tại 04 và 13.
- **Coding-agent harness**: công cụ quản lý nhiệm vụ, checkpoint và kiểm tra dành cho đội phát triển, mô tả tại 10–12. Ba tài liệu đó được giữ từ bộ tài liệu ban đầu, có ghi chú phạm vi áp dụng. ZIP chỉ chứa tài liệu, không có mã hay kết quả kiểm tra. Workspace này có coding-agent harness riêng; features.json đã đồng bộ B01–B17 theo backlog 0.3. Harness không phải application check và không chứng minh ứng dụng đã chạy.

## Nguồn sự thật và thứ tự đọc

01 xác định mục tiêu; 02 xác định yêu cầu. 03/04/05/06/13/14/15/17–20 cụ thể hóa cách đáp ứng. 07 nêu mốc và 23 phân công theo người, 08 nêu cách kiểm chứng. 09 xác định quyết định nào đã được xác nhận, quyết định nào chưa. Không tự coi một mô tả kiến trúc là quyết định công nghệ đã duyệt.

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

## Khi cần tạo lại sổ tay HTML

Chỉ mở `lac.html` thì không cần cài gì. Để cập nhật nội dung, sửa Markdown nguồn và phần chọn mục trong [script dựng sổ tay](../scripts/build_handbook.py). Script đọc các khối phiếu bốn dòng của 23, dùng CSV cũ để bổ sung tham chiếu và không sao chép ghi chú minh chứng. Giữ nguyên định dạng bốn dòng khi sửa. Kiểm lại ngày bản gộp, tên mục, số phiếu, số sơ đồ và các mã trước khi dựng. Chỉ dùng đầu vào nội bộ đã rà soát vì script kết xuất Markdown thành HTML.

Trên máy có Edge, Python với Playwright, openpyxl và npm, chạy ở gốc repo bằng PowerShell. Thư viện dựng trang ở ngoài ứng dụng.

```powershell
$env:LAC_DOC_TOOLS = Join-Path $env:TEMP 'lac-docs-1221'
npm.cmd install --prefix $env:LAC_DOC_TOOLS --ignore-scripts --no-audit --no-fund marked@15.0.12 mermaid@11.6.0
python scripts/build_handbook.py
```

Sau khi dựng, mở ngoại tuyến cả năm mục. Mở [Excel mới](23-phan-cong.xlsx) và so số phiếu từng người với 23. Thử lọc A, BE và nhóm Thử nghiệm, đánh dấu T05, tải lại và tải CSV. Bỏ đánh dấu thử nếu dùng hồ sơ cá nhân.

## Tài liệu này không phải bằng chứng phát hành

Chưa chọn model/provider, stack cố định, chưa có kết quả benchmark, thử nghiệm người dùng hoặc thí điểm. Mọi ngưỡng là mục tiêu đề xuất. Cần kiểm chứng với dữ liệu giả, rà soát xử lý dữ liệu và quy trình an toàn trước khi dùng dữ liệu trẻ thật.
