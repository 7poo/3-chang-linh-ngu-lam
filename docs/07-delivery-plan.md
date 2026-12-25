# 07 — Backlog, kế hoạch và cổng phát hành

## Phân công cho ba người

**[23 · Checklist chung](23-chia-task.md)** là nguồn về người làm, người kiểm, số giờ và đầu vào từng phiếu. Xem [Excel theo A/B/C](23-phan-cong.xlsx). Mở [sổ tay](lac.html#viec) để lọc người làm, người kiểm hoặc nhóm, xem đầu ra và xuất CSV. Dấu tích của sổ tay lưu riêng trên trình duyệt. [Excel](phan-cong.xlsx) và [CSV ban đầu](phan-cong.csv) là bản tham khảo 64 phiếu trước khi chia lại. Không nhập tiến độ vào cả ba nơi.

| Khi cần bàn giao | Người chịu trách nhiệm | Người nhận và cách kiểm |
|---|---|---|
| Quyền, API, giao dịch và DB | A | B/C dùng mock B03g, thử sai quyền và gửi lặp |
| Trải nghiệm, nhập liệu, OCR, màn hình phụ huynh B11b/B12b | B | A ghép camera, C đối chiếu dữ kiện Reader |
| Pipeline AI, chấm và quy tắc hồ sơ | C | B kiểm phản hồi, A đối chiếu bộ sự kiện và tích hợp |
| Thử X1–X4 | B phụ trách màn hình và demo, C soạn logic Dạy Lạc, A dựng Dấu chân | T01–T07 → T14 → T10–T13. T08 và T09 là nhánh riêng |
| Nghiệm thu | Người kiểm của từng phiếu, người có thẩm quyền tại cổng B15 | Lưu minh chứng đã loại dữ liệu riêng. Harness chỉ nhận mã nhóm |

## Giao việc ngay

A chạy B01f trên [web B01](../web/README.md) và đối chiếu [bản cũ](../prototype/index.html). B làm B01a/c/e. C làm B01b/d/g. Dùng [44 mẫu nháp](21-textbook-reference.md) để chọn phạm vi. Chỉ sửa phần web còn thiếu.

- B01a + b + g → h → k. Chốt cách chấm và bộ đề giả.
- B01c + f → i và j. Kết hợp e, h, i, j để chạy B01l trên điện thoại.
- B01a + d + e → m. Cần l, m và đồng ý thực tế trước B01n. B01k và n hội tụ ở B01o để đối chiếu tiêu chí trước B02.

## Cách lập kế hoạch

Ưu tiên kiểm chứng AI và trải nghiệm trẻ trước khi đầu tư hệ thống đầy đủ. Làm theo lát cắt chạy xuyên suốt, giữ an toàn/dữ liệu từ đầu. Prototype dữ liệu giả được tách khỏi MVP dành cho trẻ thật.

Ước lượng trong 23 là giờ công theo từng vai trò. Chốt lịch sau khi đo tải thực tế ở B01, cộng thời gian kiểm, sửa và chờ duyệt. Thí điểm trẻ thật đề xuất thêm 2 tuần sau cổng phát hành. Nếu một người làm hoặc benchmark không đạt, ước lượng lại khi có lát cắt đầu tiên.

## Các mốc theo đầu ra

| Mốc | Công việc | Điều kiện qua mốc |
| --- | --- | --- |
| M0 — Khám phá | Phỏng vấn, prototype nhân vật, trẻ chủ động hỏi bài, phụ huynh giao việc | Có quan sát về hiểu/khó, phân khúc tuổi, phạm vi học và tiêu chí benchmark |
| M1 — AI spike | So text/vision/OCR, quality/safety, chi phí và latency trên dữ liệu giả | Kết quả theo stage; chọn ứng viên phù hợp hoặc điều chỉnh phạm vi, chưa tích hợp trẻ thật |
| M2 — Nền tảng và lát cắt học tập | ADR, app/DB, auth, consent/session, gateway, hỏi bài text → ảnh → xác nhận → hướng dẫn | Luồng learning hoạt động end-to-end với dữ liệu giả; lỗi/fallback và quyền đã kiểm |
| M3 — Vòng lặp gia đình | Task state, giao việc, checklist mẫu, tiến độ, phản hồi, parent projection | Luồng giao → làm → tự báo → phản hồi/xác nhận trên mobile; child-initiated vẫn dùng được |
| M4 — Hoàn thiện P0 | Hồ sơ/ngữ cảnh, retention/xóa, metrics/quotas, nhân vật, accessibility, review | Application checks, AI evaluation, an toàn, dữ liệu và trình diễn đạt cổng đã chốt |
| M5 — Quyết định phát hành | Demo dữ liệu giả; rà soát provider, quyền trẻ, quy trình và điều kiện vận hành | Go/no-go có ghi bằng chứng; no-go trẻ thật nếu thiếu cổng dù demo chạy |
| M6 — Thí điểm kín | Nhóm nhỏ, đo trải nghiệm/giá trị/chi phí, theo dõi sự cố | Kết quả có tử/mẫu số và hạn chế; quyết định P1, không kết luận nhân quả |

## Backlog P0

Giữ ID B01–B16 để truy vết với tài liệu cũ và bổ sung B17 cho hồ sơ năng lực. Phạm vi/tiêu chí một số ID thay đổi; nếu repo coding harness đang dùng features.json cũ, phải đồng bộ trước khi claim/complete task. Hai task có thể song hành sau khi đạt dependencies nếu đội tách checkout và phối hợp interfaces.

| ID | Đầu việc | Phụ thuộc | Yêu cầu / nghiệm thu |
| --- | --- | --- | --- |
| B01 | Phỏng vấn, prototype learning/việc mẫu, nhân vật | H00 đã xong | F13: bản mẫu mobile, quan sát, xác định phạm vi toán và nhóm tuổi thử, cập nhật PRD; dữ liệu giả cho B02 |
| B02 | So sánh vision trực tiếp và OCR kèm chuẩn hóa | B01 (bộ dữ liệu và phạm vi) | F05/F14: theo B02b trong [phân công](23-chia-task.md), dùng cùng bộ dữ liệu giả, báo kết quả từng bước, độ đúng, coverage, số lần gọi, lỗi, thời gian, chi phí và fallback; ghi điều kiện dữ liệu của provider. Lựa chọn cấu hình mặc định thuộc B03c. |
| B03 | ADR stack, auth, session/data, provider và deploy | B02 | Chốt stack theo năng lực, contract, quyền, storage/retention, rủi ro và phương án đổi; provider chỉ dùng trẻ thật sau cổng privacy |
| B04 | Khung app, CI, migration, môi trường | B03 | Staging dữ liệu giả, môi trường tách, secret server; app checks được đăng ký riêng |
| B05 | Auth phụ huynh, hồ sơ trẻ, phiên trẻ, consent cơ bản | B04 | F01/F02/F08/F09: server scope, expiry/re-auth, cross-family/role tests; consent enforcement trước xử lý media/AI |
| B06 | Task/service, state, step, idempotency, feedback | B05 | F03/F06/F07: transition table, reopen, version/idempotency, transaction/event và projection scope |
| B07 | Giao việc, Việc hôm nay, tiến độ và phản hồi | B06, B01 | F03/F06/F07/F10/F13: loop không AI trên mobile, trạng thái và thông tin tự báo/xác nhận rõ |
| B08 | Gateway, orchestrator, safety, schema, quota, trace | B02, B05 | F09/F14: timeout, budget, fallback, input/output evaluation, phiên & consent check, stage metadata |
| B09 | Checklist sinh hoạt mẫu và gợi ý theo bước | B07, B08 | F04/F13: chỉ chuẩn bị cặp trong phạm vi; checklist tĩnh chạy khi AI lỗi; help, pause, hoàn thành/phiên độc lập |
| B10 | Hỏi bài text/ảnh, xác nhận đề, hướng dẫn | B08, B05, B01 | F05/F13/F14: luồng text trước rồi ảnh; upload/quyền/TTL; version đề đã xác nhận, validator và hỏi lại; đáp án/hint kiểm theo scope |
| B11 | Parent Projection từ sự kiện task/session | B06, B10 | F07/F10: summary có nguồn, tự báo/xác nhận, không lộ chat/PII; template trước, quyền đúng |
| B12 | Context/profile khai báo, quản lý và lọc | B05, B08, B10 | F08: context tối thiểu, không dùng trẻ khác/consent thiếu; profile chỉnh/xóa có hiệu lực ở lượt mới; không triển khai inferred memory P0 |
| B13 | Lifecycle, xóa/thu hồi, audit và retention | B05, B06, B08, B10, B12 | F09: scope dữ liệu và job được đưa vào module liên quan từ đầu; kiểm revoke mid-flight, xóa/cache/backup, trạng thái retry, điều kiện provider |
| B14 | Event analytics, quota và dashboard vận hành | B06, B08, B10, B11 | F14: funnel, latency, chi phí và lỗi đúng định nghĩa; không raw content; kill switch |
| B15 | Đánh giá AI, phần mềm, bảo mật, UX/mobile và profile | B07, B09, B10, B11, B12, B13, B14, B17 (thực hiện dần) | F01–F10, F13–F15: cổng 06/08, review lỗi, evidence từng criterion; không bù lỗi nghiêm trọng bằng điểm trung bình |
| B16 | Seed demo, rehearsal, quyết định pilot | B15 | Demo hai lối vào, profile có evidence đủ điều kiện/chưa đủ dữ liệu, dữ liệu giả có nhãn, báo cáo kết quả; pilot thật chỉ sau điều kiện ngoài kỹ thuật |
| B17 | Hồ sơ năng lực Toán và lịch sử tiến bộ | B01, B02, B05, B10, B12, B13 | F15: expert-reviewed mapping/task bank/rubric aligned 2018 curriculum + NRC lens; observation rubric, support levels, insufficient-data state, child/parent views, provenance/retention; xác nhận ngưỡng/status/trend qua review trước khi bật; không score tổng |

B10 ưu tiên sau B08; B06/B07 có thể phát triển song song với B08/B10 nếu đủ người. Không cần chờ toàn bộ task/dashboard trước lát cắt learning độc lập. F11/F12 là P1, không gắn vào điều kiện complete P0. F15 thuộc P0 có giới hạn: chỉ bật kết luận profile khi B17 đạt gate kiểm định phù hợp; nếu chưa đạt, MVP hiển thị evidence history và “chưa đủ dữ liệu”.

## Lát cắt triển khai

1. **AI spike:** một đề toán giả bằng chữ và ảnh, runner đo extraction/answer/hint; không yêu cầu dữ liệu trẻ, không xây auth hoàn chỉnh ở thử nghiệm này.
2. **Learning vertical slice:** hồ sơ/phiên giả có scope thật → nhập đề ảnh → xác nhận → gợi ý → thử trả lời → kết thúc và event. Lồng input/output guard, timeout và kiểm tra phép tính ngay khi phát triển.
3. **Family vertical slice:** phụ huynh giao chuẩn bị cặp → trẻ nhận việc/checklist → cần giúp → tự báo xong → phụ huynh phản hồi/xác nhận; task state là nguồn sự thật.
4. **Kết nối:** parent projection có nguồn, một phiên học có thể gắn task; child-initiated vẫn không cần task; giám sát và lifecycle.

## Kiểm thử theo rủi ro

- Unit: transition table, duplicate request, profile/context filter, validator/normalization (không kiểm prompt bằng so câu chữ).
- Integration: quyền/consent, upload/TTL, transaction/event, revoke while processing, xóa cache/restore, fallback.
- E2E: onboarding + hai lối vào, task progress/feedback/reopen, ảnh sai/chưa xác nhận, connection/timeout, child/session boundary.
- AI eval có bộ mẫu/version/holdout, review bởi người lớn, chạy lại khi đổi model/prompt/schema/policy; xem 08/13.
- UX/mobile kiểm trên thiết bị mục tiêu, ảnh/chạm, keyboard, reduced motion và ngôn ngữ dễ hiểu.
- Các check ứng dụng độc lập với check coding harness. Nếu harness có feature đã done theo cũ, xem lại scope/criteria; không dùng hash hoặc self-report cũ để nghiệm thu yêu cầu mới.

## Cổng phát hành

| Cổng | Điều kiện go |
| --- | --- |
| Product | P0 đạt nghiệm thu; trẻ/phụ huynh hiểu lối vào, trạng thái và chia sẻ; không còn lỗi chặn luồng chính |
| AI | Scope và ngưỡng đã chốt ở B02; holdout, các ca critical, latency/cost được báo đúng |
| Security & data | Cách ly quyền đạt toàn bộ ca; consent/xóa/retention/backups/provider có bằng chứng; rà soát pháp lý hiện hành tại nơi triển khai có biên bản và owner |
| Safety operations | Quy trình tình huống nhạy cảm, owner, báo cáo, kill switch và fallback đã review |
| Reliability | Quota/giám sát, retry có giới hạn, rollback, phân định lỗi; không hứa SLA chưa có |
| Demo/pilot readiness | Seed dữ liệu giả, rehearsal, bằng chứng rõ; giao thức thí điểm và đồng ý đã chốt trước trẻ thật |

Nếu thiếu điều kiện an toàn/pháp lý/provider, quyết định no-go trẻ thật và dùng dữ liệu giả người lớn. Các cổng dựa trên tập hữu hạn, không bảo đảm mọi trường hợp ngoài tập.

## Rủi ro và tín hiệu

| Rủi ro | Tín hiệu | Quyết định giảm thiểu |
| --- | --- | --- |
| OCR/vision sai | Nhầm số/đơn vị, hỏi lại nhiều | Benchmark sớm, xác nhận đề, giới hạn phạm vi |
| Giải đúng nhưng trẻ không hiểu | Trẻ bấm xem đáp án, không thử, cần người điều phối | Review pedagogy, rút ngắn, ví dụ, kiểm tra hiểu |
| Phụ huynh thêm gánh nặng | Bỏ dở giao việc, ít phản hồi | Mẫu nhanh, không yêu cầu xác nhận mọi việc |
| Trẻ không chủ động quay lại | Chỉ mở khi được giao | Cải thiện lối vào hỏi bài, kiểm chứng nhu cầu |
| Scope phình to | Thêm nhiều môn/voice/memory | Giữ P1, ưu tiên giả thuyết P0 |
| Chi phí cao | Cost/turn/family tăng, call retry | Context gọn, budget, template/projection |
| Lộ dữ liệu/rủi ro | Lỗi cross scope, báo cáo nghiêm trọng | Tắt workflow liên quan, điều tra, no-go |
| Harness lấn công phát triển | Nhiều thời gian bảo trì nhưng chưa app slice | Dùng làm trợ giúp nội bộ, freeze tới khi cần và đo |

## Sau MVP

Đánh giá giá trị từng workflow bằng bằng chứng 08. Chỉ thêm môn, template, voice, nhắc tự động, long-term memory (F11/F12) khi có nhu cầu, nguồn lực, đánh giá kỹ thuật/an toàn và ADR cập nhật; không coi chúng là điều kiện pilot P0.

## Thứ tự triển khai F15 nếu được chọn

1. B01 chốt phạm vi và ví dụ, B02 đo nhận dạng, phân loại và validator theo [17](17-math-assessment.md). Đưa kết quả vào ADR-001/002/007.
2. B05/B08/B10 triển khai phân quyền, gateway và ghi thứ tự phiên. B13 kiểm quyền theo mục đích, xóa và khôi phục theo [18](18-learning-data.md). Không cần bật kết luận để thử luồng.
3. Trong B17 làm theo thứ tự danh mục đã duyệt → rubric và attempt → observation → lịch sử → snapshot → chạy thử xếp bài ẩn với dữ liệu giả → UI ôn tùy chọn. Kiểm tra lại xóa và quyền với bảng mới. [19](19-practice-ranking.md) xác định thuật toán, ADR-008 chốt phạm vi bật. Chưa duyệt thì tắt nhánh cá nhân, không tự coi là đã nghiệm thu.
4. B15 đối chiếu [20](20-learning-harness.md) và 08, ghi quyết định riêng cho lịch sử, nhãn, xu hướng và bài ôn. B16 chỉ thử với người dùng sau các cổng hiện có.
