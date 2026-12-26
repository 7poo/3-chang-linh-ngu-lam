# 09 — Quyết định và câu hỏi còn mở

Cập nhật: 18/12/2026. Đây là nguồn trạng thái quyết định. Đặc tả 0.3 là đề xuất sau rà soát tài liệu, chưa tự động trở thành quyết định đã phê duyệt.

## Đã xác nhận theo hồ sơ ban đầu

| ID | Quyết định | Nguồn |
| --- | --- | --- |
| D01 | Tầm nhìn AI Companion kết nối trẻ và gia đình | Định hướng người khởi tạo |
| D02 | Nhóm tuổi mục tiêu đầu tiên 8–12 | Ghi nhận xác nhận ngày 17/12/2026; cohort thử có thể thu hẹp |
| D03 | Web dùng tốt trên điện thoại | Ghi nhận xác nhận ngày 17/12/2026 |
| D04 | MVP thể hiện học tập, việc nhà, kết nối phụ huynh | Phạm vi ban đầu; 0.3 đề xuất độ sâu khác nhau và hồ sơ Toán P0 giới hạn, cần chốt |
| D05 | Agent lập trình phục vụ phát triển repo là hệ thống riêng | Phân biệt theo tài liệu harness 10–12 |

## Đề xuất baseline 0.3

| ID | Đề xuất | Tại sao | Khi xem lại |
| --- | --- | --- | --- |
| P01 | Hai lối vào, learning là tính năng chủ lực; một checklist sinh hoạt mẫu | Trẻ tự có nhu cầu, giữ vòng lặp gia đình; kiểm chứng rủi ro AI sớm | B01 prototype, B02 benchmark |
| P02 | Modular monolith + orchestration/workflows có giới hạn | Quyền/state kiểm soát được, giảm vận hành | Khi tải/nhóm/độ phức tạp có bằng chứng |
| P03 | Một tài khoản phụ huynh, nhiều child profiles, session scope | Giảm phức tạp đồng nuôi dạy | Có nhu cầu qua thí điểm |
| P04 | Text và ảnh trong P0, voice/notification nền P1 | Tập trung kiểm chứng pipeline và UX | Khi rào cản nhập liệu/nhắc việc rõ |
| P05 | Context phiên + profile khai báo + events; long-term inferred memory P1 | Giảm phức tạp dữ liệu và suy diễn, cá nhân hóa tối thiểu | Đo nhu cầu và giá trị so profile-only |
| P06 | Parent projection từ sự kiện/templates, không chat nguyên văn mặc định | Giảm hallucination, chi phí, theo dõi quá mức | Khi template không đáp ứng nhu cầu có căn cứ |
| P07 | Một nhân vật AI, giọng điệu/biểu cảm thống nhất | Dễ nhận biết, hỗ trợ làm việc | B01 kiểm chứng hiểu/thiết kế; nhiều nhân vật P1 |
| P08 | Không alert khẩn tự động, không hứa trực ứng cứu | Quy trình nhạy cảm và nguy cơ báo sai người | Chỉ khi chuyên gia/đội vận hành review riêng |
| P09 | Thuê bao gia đình là giả thuyết | Gắn giá trị/giá với chi phí và nhu cầu | Sau nghiên cứu chi trả và cost |
| P10 | Coding harness nội bộ, không phải P0 runtime | Tập trung app; tránh phát triển công cụ trước giá trị | Khi hiệu quả được đo, tính cần thiết rõ |
| P11 | Hồ sơ năng lực chỉ formative trong miền Toán được đánh giá; khung MOET để map nội dung, NRC Adding It Up làm lens nghiên cứu | Phụ huynh/trẻ muốn thấy tiến bộ có bằng chứng; tránh score toàn diện hoặc chẩn đoán | B17 review/rubric/task bank/pilot; nếu chưa đủ bằng chứng chỉ hiện lịch sử và trạng thái thiếu dữ liệu |
| P12 | Phân loại từng câu và chấm từng bước theo 17–18, dùng bằng chứng để xếp bài theo 19, kiểm bằng 20 | Phân biệt khó ở quan hệ, kiến thức hay thực hiện phép tính | ADR-007/008, đánh giá dữ liệu, consent, độ phủ ngân hàng và hiệu quả trước khi mở |
| P13 | Ba mẹ và bé là HAI tài khoản trên HAI thiết bị: bé có tên đăng nhập + PIN 4–6 số do ba mẹ tạo/đặt lại/tạm khóa/xóa, đăng nhập ở /vao với cookie riêng; "giao máy" chung một máy chỉ là dự phòng | Tránh đè cookie/phiên giữa ba mẹ và bé, bé không cần PIN ba mẹ, quyền vẫn do máy chủ suy ra, đồng ý vẫn do ba mẹ quản lý | ADR-009; pilot: bé 8–12 nhớ/nhập PIN có dễ không, nhà không có máy riêng thì sao, có cần bé tự đổi PIN hoặc đăng nhập bằng QR |
| P14 | Màn Tiến bộ nâng thành "Hành trình của con": giai đoạn 1 chỉ dùng dữ liệu hiện có (nỗ lực bằng sự kiện, mức hỗ trợ, sinh hoạt, có nguồn); "Hiểu con hơn" (trẻ tự chia sẻ, ghi nhận của ba mẹ) và bản đồ kiến thức là mở rộng phạm vi, CHƯA duyệt | Phụ huynh cần thấy quá trình, không chỉ đúng/sai, mà không gắn nhãn tính cách | Docs/25; quyết định mục đích/đồng ý/lưu-xóa cho dữ liệu tự khai; B17 duyệt tiêu chí; pilot ba mẹ hiểu số liệu **Cập nhật 23/12/2026:** chủ sản phẩm yêu cầu dựng hướng "hành trình lớn lên" gồm cảm nhận con tự chia sẻ và ghi nhận của ba mẹ, theo [28](28-hanh-trinh-lon-len.md). Phạm vi hiện tại là bản dựng bằng dữ liệu giả; dùng với trẻ thật vẫn chờ mục 7 của tài liệu 28. |
| P15 | Luồng của bé: kể chuyện theo sáu mảng, ba mẹ đáp bằng lời có sẵn, bé tự chọn việc từ thẻ không cần người lớn (tối đa 3 việc mở), "Của tớ" thành căn phòng | Bé cần được đáp lại và được tự chọn; ba mẹ cần nghe từ chính bé | [30](30-luong-cua-be.md). Chủ sản phẩm yêu cầu 24/12/2026, chỉ dựng bằng dữ liệu giả. Còn mở: bé có được giữ riêng một chuyện không, từ tuổi nào; chuyên gia duyệt nội dung |
| P16 | Hỏi bài thành bảng trắng: đọc hiểu đề trước, Lạc dẫn từng bước, con nhắn hoặc nói. Micro tắt với trẻ cho tới khi duyệt quyền và nhà cung cấp | Bé cần hiểu đề trước khi tính; máy nghe nhầm trẻ em nên phải hỏi lại | [31](31-bang-trang-va-can-cu.md). Chủ sản phẩm yêu cầu 24/12/2026, chỉ dựng bằng dữ liệu giả; phần C chưa duyệt |
| P17 | Thêm tab Chơi với sáu hoạt động có lượt qua lại; kịch bản soạn sẵn chạy bằng mã, AI chỉ là lớp thêm và tắt sẵn; tâm sự và tập nói không qua AI, không lưu | Trải nghiệm của bé quá nông: bấm vài lần là hết, hôm nay không ảnh hưởng ngày mai | [33](33-ban-dong-hanh.md). Chủ sản phẩm yêu cầu 25/12/2026, chỉ dựng bằng dữ liệu giả; các mục ở phần 9 của tài liệu 33 chưa duyệt |
| P18 | Việc, Của tớ và Hỏi bài thành "mặt bàn chung": bé làm trên cảnh vẽ, Lạc ở trong cảnh; diễn bằng hạt là hình trợ giúp khi bé cần, không phải bước bắt buộc | Bấm vào toàn chữ, dùng xong không có gì đổi | [34](34-lam-cung-lac.md). Chủ sản phẩm yêu cầu 25/12/2026, chỉ dựng bằng dữ liệu giả |
| P19 | Hỏi bài cho mọi môn: Lạc nói và viết từng bước lên bảng, chạm một bước để giảng lại, máy vẽ hình học theo mô tả của AI | Bộ đọc đề theo mẫu câu không mở rộng được | [35](35-hoi-bai-moi-mon.md). CHƯA duyệt phạm vi; chờ nhà cung cấp, bộ câu hỏi thử, pháp lý về dữ liệu trẻ |
| P20 | Hỏi bài thành "Lạc giảng bài": một ô hỏi, Lạc nói và viết từng bước, số quan trọng để bé điền, chạm bước để giảng lại, hình do code vẽ theo mô tả; không tạo ảnh. Phần cũ chuyển sang Luyện Toán | Bấm qua nhiều màn chọn, không có giọng, ảnh soạn tay không bao giờ đủ | [36](36-lac-giang-bai.md). Chủ sản phẩm yêu cầu 25/12/2026, chỉ dựng bằng dữ liệu giả; bật AI thật cho trẻ còn chờ mục 9 |
| P21 | Nội dung mới mỗi ngày từ bốn nguồn: ngày thật, kho dữ kiện tự sinh trò, sách tranh giấy phép mở, bé và gia đình tự làm; nối lại nội dung đang có trước khi thêm | Bé dùng 10 phút mỗi ngày hết cái mới sau 2–4 tuần (mô phỏng) | [37](37-moi-ngay-mot-khac.md). CHƯA duyệt; cần người duyệt nội dung |
| P22 | Từ ideal-2, nên mượn: hàng đợi duyệt cho người lớn (sửa từng câu, chỉ bản đã duyệt tới bé, có nhật ký), ghi nguồn gốc và phiên bản mỗi bài, vòng soạn–phản biện có trần. Không nhận: Veo qua Gemini API, lưu câu hỏi của trẻ 90 ngày, AI trả lời thẳng cho bé, đưa giọng trẻ lên đám mây | Người duyệt là nút cổ chai của P21; các ý không nhận trái 06, 36 hoặc điều khoản nhà cung cấp | [ideal-2](ideal-2/00-README.md). CHƯA duyệt; cần hỏi đồng đội đây là phần của app này hay dự án riêng cho giáo viên |
| P23 | Phía trẻ chỉ còn một màn Lạc và Xưởng trò chơi (trò phải nghĩ mới thắng). Phía ba mẹ còn một trang chính `/phu-huynh` và Cài đặt với hai công tắc, mặc định tắt. Đồng ý cho AI gắn với đúng nhà cung cấp: đổi nhà cung cấp thì hỏi lại. Xóa khu Chơi cũ, Của tớ, sổ, Soạn cặp, Luyện Toán cũ, màn Tiến bộ và giao việc nhiều bước; giữ bảng dữ liệu cũ và đường xóa | Bản cũ phải bấm liên tục, khó dùng cho cả con lẫn ba mẹ (đóng vai, không phải bằng chứng từ trẻ thật) | [38](38-lac-va-xuong-tro-choi.md). Chủ dự án yêu cầu 25/12/2026, bản thử bằng dữ liệu giả. DeepSeek chỉ cho người lớn thử, chưa cho trẻ thật dùng |
| P24 | Con có bốn trang (Lạc, Hôm nay, Trò của con, Lớn lên), ba mẹ có ba trang (Hôm nay, Hành trình, Gia đình), giao việc nhanh nằm ở Hôm nay. Hành trình tự ghi từ việc có thật, quyền `growth_journal` mặc định tắt; không ghi lời con nói, không đoán cảm xúc. Sửa P23 ở phần "một màn". Ngưỡng ba bậc mầm, cây, hoa là đề xuất, chưa được chuyên gia duyệt. Chi tiết: [39](39-dong-hanh-va-lon-len.md) |

Các P chưa chốt. Code prototype có thể dùng giả định đã ghi; trước phần tích hợp sản phẩm có dependency cần ADR/đồng ý phạm vi liên quan.

## Đề xuất trải nghiệm ngày 21/12/2026

[22](22-hanh-trinh-kham-pha.md) gom X1–X6 thành phương án thử. Ưu tiên minh họa, Dạy Lạc, Dấu chân và gợi ý cho gia đình. PO và giáo viên chốt nhánh thử với B01a/h, UX và QA ghi phần chưa kiểm chứng. Trước tích hợp, ghi phạm vi vào ADR-001, duyệt nội dung và cách đo theo ADR-007, xét dùng lịch sử theo ADR-008. Chưa tự nâng thành P0, chưa thay đổi D04 hoặc tiêu chí của harness. [23](23-chia-task.md) tách phiếu T thử nghiệm và V01–V04 cho Voice khỏi nhóm nghiệm thu. Voice vẫn ở P1 đề xuất.

## Cần chốt trước từng phần code

| Câu hỏi | Người phụ trách đề xuất | Mốc | Có thể làm trước |
| --- | --- | --- | --- |
| Cohort thử tuổi/lớp và môn/bài toán nào? | Chủ sản phẩm + người review nội dung | B01/B02 | Thu mẫu giả, prototype |
| Tên/nhân vật, style, cách xưng hô? | Chủ sản phẩm/thiết kế | B01 trước visual cuối | Một nhân vật tạm với persona 14 |
| Nguồn lực, ngân sách, deadline? | Chủ sản phẩm/tech lead | Trước cam kết lịch | Mốc dựa đầu ra |
| Vision trực tiếp, OCR riêng, hay hybrid? | Tech lead | B02/B03 | Benchmark cùng dataset |
| Provider/model, structured output, budget, kiểm dữ liệu? | Tech lead + người review dữ liệu | B02/B03 | Mock provider, dữ liệu giả |
| Stack web/backend, auth, DB, deploy, job runner? | Tech lead | B03/B04 | Prototype, schema logic |
| Xác minh phụ huynh, cấp phiên trẻ/thiết bị chung, re-auth? | Tech lead + thiết kế + privacy reviewer | B03/B05 | Threat model, flow |
| Chính xác consent purposes, retention và provider deletion? | Kỹ thuật + người review dữ liệu/pháp lý | B03/B05, trước media thật | Mock lifecycle, quyền và data minimization |
| Rubric bài học, scope validator, ngưỡng benchmark? | Tech lead + người review nội dung | B02 trước holdout | Bộ mẫu, reference solution |
| Khung skill, task bank, ngưỡng và cách diễn giải profile? | Tech lead + chuyên gia Toán/đánh giá | B17 trước khi bật kết luận | Dùng trạng thái “chưa đủ dữ liệu”, lưu evidence; chưa score/so sánh |

## Cần chốt trước pilot/dự thi

| Câu hỏi | Điều kiện hoàn thành |
| --- | --- |
| Quy định tại nơi triển khai, người giám hộ, điều kiện trẻ đồng ý/hiểu? | Luật sư/người phụ trách rà soát văn bản hiện hành, phạm vi, provider và cách thực hiện; không tuyên bố tuân thủ từ tài liệu |
| Ai chịu trách nhiệm an toàn, sự cố, tình huống trẻ bị hại? | Có owner, quy trình đã review bởi người phù hợp, kênh báo cáo và kill switch |
| Gia đình hiểu chia sẻ, retention, AI limitations? | Prototype và thử hiểu với đúng nhóm tuổi, sửa trước pilot |
| Chi phí, giới hạn gia đình/paywall tương lai? | Cost thực đo, ngân sách, quota, không hứa mô hình giá chưa chốt |
| Cuộc thi nào, deadline, tiêu chí và yêu cầu demo? | Đối chiếu nguồn chính thức và checklist; chưa giả định |
| Voice hoặc phần cứng có cần trong demo? | Chỉ bổ sung nếu thể lệ/nhu cầu chứng minh và review rủi ro |

## ADR cần tạo

ADR-001: phạm vi sản phẩm/curriculum và cohort; ADR-002: provider/pipeline (text, vision, OCR); ADR-003: stack/deploy; ADR-004: auth/child sessions/consent; ADR-005: storage/data lifecycle/provider; ADR-006: evaluation và budget; ADR-007: framework, rubric, task bank và profile evidence. ADR-008: quyền cá nhân hóa, chọn bài, lịch ôn và kiểm chứng hiệu quả. Các mã này là đề xuất, chưa phải ADR accepted.

### Nguồn pháp lý cần rà soát trước triển khai tại Việt Nam

Tính đến ngày 18/12/2026, các văn bản chính thức dưới đây đã có hiệu lực theo Cổng thông tin Chính phủ. Đây là danh sách đầu vào cho việc rà soát, không phải kết luận văn bản nào áp dụng thế nào cho sản phẩm:

- [Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15](https://vanban.chinhphu.vn/?docid=214590&pageid=27160), hiệu lực 01/01/2026.
- [Nghị định 356/2025/NĐ-CP](https://vanban.chinhphu.vn/?docid=216387&pageid=27160), hiệu lực 01/01/2026.
- [Luật Trí tuệ nhân tạo 134/2025/QH15](https://vanban.chinhphu.vn/?docid=216334&pageid=27160), hiệu lực 01/03/2026.
- [Nghị định 142/2026/NĐ-CP](https://vanban.chinhphu.vn/?classid=1&docid=218029&orggroupid=2&pageid=27160), hiệu lực 01/05/2026.

Người rà soát phù hợp cần xác định phạm vi áp dụng, vai trò của sản phẩm/provider, thông báo và đồng ý theo mục đích, quyền của trẻ/người đại diện, đánh giá tác động và chuyển dữ liệu nếu có, yêu cầu AI minh bạch/an toàn, lưu trữ/xóa và quy trình sự cố. Kiểm tra lại văn bản sửa đổi/hướng dẫn tại thời điểm pilot.

Mẫu:
```text
ID / Ngày / Người quyết định:
Trạng thái: proposed | accepted | superseded
Vấn đề và ràng buộc:
Phương án:
Lựa chọn, vì sao:
Hệ quả về UX / chất lượng / quyền / dữ liệu / chi phí / vận hành:
Bằng chứng:
Điều kiện xem lại:
Tài liệu/ID yêu cầu chịu ảnh hưởng:
```

## Quyết định cần ghi cho phần học tập ngày 19/12/2026

Yêu cầu thiết kế gồm phân loại đề chụp, lưu bằng chứng cá nhân và gợi ý theo kỹ năng, kiến thức, chủ đề. [17](17-math-assessment.md)–[20](20-learning-harness.md) là phương án để code và thử bằng dữ liệu giả. Chưa chốt lớp 3, 11 mẫu, cách gán D, ngưỡng trạng thái, lịch 1/3/7, thời hạn dữ liệu, model hoặc phát hành nhánh này. Không thay đổi D04.

| ADR | Chủ trì và đầu ra cần có | Mặc định trước khi duyệt |
|---|---|---|
| 004/005 | Chủ sản phẩm và người phụ trách dữ liệu xác định grant, quyền xem, nguồn phụ thuộc, TTL và cách xóa | Không lưu hồ sơ thật |
| 007 | Chuyên gia Toán và đo lường ký mapping lớp, ma trận mẫu, đáp án, track, rubric, kiểm định và phạm vi hiển thị | Chỉ dùng fixture, tắt nhãn và xu hướng |
| 008 | Chủ sản phẩm và phụ trách đánh giá chốt luật chọn bài, độ phủ tối thiểu, baseline, thước đo, ngưỡng dừng và kế hoạch rollback | Chạy replay giả lập, tắt cá nhân hóa thật |

## Đồng bộ coding harness

Tài liệu 10–12 mô tả coding-agent harness, không phải AI runtime. Trong workspace này, .harness/features.json đã được đồng bộ với backlog 0.3, gồm B17 và các dependency mới. Trạng thái H00/H01 vẫn là task harness; chúng không phải bằng chứng ứng dụng đã triển khai. Đọc state.json trước khi nhận việc và cập nhật criteria/docs cùng nhau nếu chủ sản phẩm đổi phạm vi. Task đã complete theo tiêu chí cũ không tự nghiệm thu tiêu chí mới; tạo việc revalidation phù hợp. Khi có ứng dụng, đăng ký application checks thật cho từng task cần thiết; không coi harness checks là kiểm tra sản phẩm.
## Quy tắc cập nhật

Giữ ID yêu cầu để truy vết, bổ sung biên bản quyết định và thay đổi PRD/UX/API/data/safety/plan/eval cùng nhau. Kết quả đo phải ghi version và phạm vi, khác với dự kiến. Không tự coi giả định công nghệ trong hình là quyết định đã chốt.
