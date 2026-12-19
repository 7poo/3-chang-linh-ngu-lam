# 20 — Điều phối AI và bộ kiểm thử cho luồng học Toán

**Đề xuất B02/B08/B10/B13/B17/B15.** [13](13-ai-pipeline-design.md) sở hữu state machine phiên và hợp đồng provider. [17](17-math-assessment.md) sở hữu phân loại và rubric, [18](18-learning-data.md) sở hữu dữ liệu và quyền, [19](19-practice-ranking.md) sở hữu xếp bài. Tài liệu này xác định nơi gọi từng phần và cách kiểm tra. Chưa có runner runtime trong kho.

## 1. Tổ chức agent

Một orchestrator backend điều phối theo stage cố định. Tách ba vai trò AI bằng schema, prompt và quyền đầu vào. Có thể dùng chung model qua gateway. Không cần ba tiến trình tự chủ, hội thoại nội bộ hoặc một agent quản lý tự quyết định gọi tool nào.

| Thành phần | Được đọc | Trả ra | Kiểm tra và giới hạn |
|---|---|---|---|
| Intake và policy, code | Principal, session, task, quyền, media đã kiểm | Scope, stage, input đã giảm dữ liệu | Chặn sai scope trước dispatch. Áp dụng safety ở đầu vào và đầu ra |
| Reader, AI/OCR | Một ảnh đã xử lý hoặc đoạn đề, ngôn ngữ | Danh sách câu, text, facts kèm vị trí, uncertainty theo 13 | Không giải. Thiếu hoặc nhiều câu thì cho trẻ sửa/chọn. Text rõ có thể bỏ qua model |
| Math planner, AI khi parser không đủ | Một đề đã xác nhận, ID fact, danh sách template được phép và schema | Đề xuất template, vai trò, thứ tự bước và kế hoạch phép tính | Không ghi DB, không tự duyệt D. Không nhận lịch sử, ID gia đình, token hoặc toàn bộ đáp án ngân hàng |
| Validator và mapper, code | Fact gốc, phương trình mẫu, release, output planner | verified_in_scope hoặc lý do dừng, map bước theo 17 | So khớp ngữ nghĩa trong mẫu hỗ trợ, kiểm từng toán hạng, đơn vị, ẩn, đáp số, DAG và D. Tính đúng số học chưa đủ |
| Tutor, template trước, AI tùy chọn | Bước hiện tại, hint level tối đa, dữ kiện được phép, chỉ dẫn đã kiểm | Một câu hỏi hoặc gợi ý theo 13 | Không gửi đáp án của bước chưa cho phép. Kiểm lộ đáp án kể cả chữ, số và gợi ý lựa chọn. Khó kiểm thì chỉ dùng template |
| Scorer, code | Câu trả lời có cấu trúc, rubric và log hỗ trợ | Attempt, outcome, support_before | Không chấm lời văn tự do bằng suy đoán. Tách event gợi ý khỏi kết quả |
| Profile worker, code | Phiên completed còn quyền, attempt, release | Observation và snapshot | Kiểm quyền lại khi commit. Dùng transaction ở 18. Không gọi LLM |
| Practice service, code | Track, evidence, grant, ngân hàng | Tối đa ba bài kèm lý do | Xếp theo 19. Nhãn từ reason_code đã duyệt. Không dùng model sinh đề trực tiếp cho trẻ |

Ngoại tuyến có thể dùng model nháp đề giả, đáp án và phản ví dụ. Lưu vào vùng draft riêng. Chỉ phát hành sau kiểm tra tự động và hai vai trò duyệt ở 17. Không đưa ảnh hoặc hội thoại thật vào quy trình biên soạn.

## 2. Hợp đồng thực thi

```mermaid
sequenceDiagram
    participant C as Trẻ
    participant O as Orchestrator
    participant M as Gateway AI
    participant V as Validator
    participant P as Profile worker
    participant R as Practice service
    C->>O: Gửi ảnh
    O->>M: Đọc ảnh đã kiểm quyền
    M-->>O: Facts và vùng chưa chắc
    O-->>C: Chọn, sửa và xác nhận
    C->>O: Xác nhận phiên bản đề
    O->>M: Đề xuất ánh xạ nếu cần
    M-->>O: Kế hoạch có tham chiếu
    O->>V: Kiểm quan hệ, phép tính, phạm vi
    alt Hợp lệ
        V-->>O: Map bước và rubric
        O-->>C: Một câu hỏi không lộ đáp án
        C->>O: Trả lời hoặc xin gợi ý
        O->>O: Ghi sự kiện, chấm từng bước
        C->>O: Hoàn tất phiên
        O->>P: Outbox có điều kiện
        P->>P: Kiểm lại quyền, dựng hồ sơ
        C->>R: Chọn ôn theo hồ sơ
        R-->>C: Bài đã duyệt kèm lý do
    else Không đủ căn cứ
        O-->>C: Hỏi lại hoặc dừng chấm
    end
```

### Giao tiếp giữa stage

Orchestrator giữ envelope nội bộ gồm request_id, trace_id ngẫu nhiên, session_version, problem_version_id, stage, release, schema_version, policy_version, access_epoch, deadline và call_budget. Không gửi envelope định danh cho provider. Model chỉ nhận dữ liệu đã chiếu riêng cho stage. Gateway gắn lại envelope do server giữ, không tin trường do model lặp lại.

Ví dụ phần ánh xạ bổ sung cho solution plan ở 13. Adapter chuẩn hóa operation.op và left_fact/right_fact thành operator và inputs. Nếu hai bản mâu thuẫn thì từ chối. Ví dụ sau khi xác nhận câu B. f1 = 42 nhãn vở lúc đầu, f2 = 16 nhãn vở tặng đi, q = số còn lại.

```json
{
  "template_code":"TAKE_END",
  "roles":{"start":"f1","removed":"f2","end":"q"},
  "steps":[{"key":"s1","operator":"subtract","inputs":["f1","f2"],"output":"q"}]
}
```

- Schema đóng ở mọi cấp, không có tool call, URL hoặc field ngoài danh mục. Tối đa hai bước, key duy nhất, inputs đúng số lượng và thứ tự với toán tử không giao hoán, chỉ tham chiếu fact hiện có hoặc kết quả bước trước. Không nhận số mới từ model. roles phải khớp mẫu và vị trí có trong câu đã xác nhận. Chỉ định dạng được parser quy tắc hoặc reviewer xác nhận vai trò mới đủ điều kiện profile. Khi nhiều mẫu còn hợp lệ, hỏi lại thay vì tin phiếu bầu model.
- Validator tính 26 độc lập và phát sinh nội bộ topic CHANGE, D2, UNITS_BORROW, PLAN.DECREASE D1, CALC.SUB_REGROUP D2. Chỉ map CALC vào đúng track nếu format tương thích. Không chuyển các trường làm lộ đáp án vào prompt PLAN hoặc API đang hỏi PLAN.
- Có thể bỏ qua Reader và Planner cho bài ngân hàng vì đã có bản duyệt. Kiểm release và lời giải bằng code khi mở phiên. Đường chuẩn cho bài ôn có 0 lời gọi model nếu dùng gợi ý mẫu.
- Khi trẻ sửa đề, tăng version, hủy quyền sử dụng mọi kết quả đang chờ của version cũ. Khi nhận kết quả, đối chiếu stage, deadline, quyền và version một lần nữa. Không tự xác nhận, không chuyển session completed thành task done. Backend chỉ cho phép action trong stage ở 13.

### Hạn mức và lỗi

Cấu hình thử cho mỗi phiên bản đề ảnh gồm tối đa 1 lần đọc, 1 lần lập kế hoạch, 1 lượt bổ sung dùng chung cho retry mạng tạm thời hoặc sửa schema. Mỗi yêu cầu hint tối đa 1 lần diễn đạt, tối đa 2 lần diễn đạt bằng AI trong phiên. Hết ngân sách dùng mẫu hoặc dừng an toàn. Giới hạn tổng theo phiên và gia đình, timeout từng stage và trần chi phí phải có trong manifest vận hành theo 08/13 trước khi bật provider. Không đặt lại quota phiên bằng sửa đề. Không chạy vòng agent tự sửa đáp án.

| Sự cố | Phản hồi | Ghi bằng chứng |
|---|---|---|
| Ảnh mờ hoặc chứa chỉ dẫn đổi quyền | Bỏ chỉ dẫn, hỏi chỗ thiếu hoặc nhánh safety | Không |
| Schema hỏng hoặc timeout | Thử lại tối đa theo ngân sách, sau đó unavailable | Không biến lỗi thành câu sai |
| Nhầm TAKE_START thành TAKE_END dù số học hợp lệ | needs_clarification hoặc unsupported | Không |
| Gợi ý có đáp án bị bộ lọc chặn | Thay bằng mẫu duyệt trước khi hiển thị | Ghi mức thực sự hiển thị. Nếu đã lộ thì hủy độc lập ở bước ảnh hưởng |
| Provider trả chậm sau sửa/revoke | Bỏ kết quả cả khi cache hit | Không |
| Worker lỗi sau đóng phiên | Trả updating, retry job hữu hạn, quá hạn chuyển hàng lỗi để đối soát | Không nhân đôi observation |
| Rank service lỗi hoặc cờ tắt | Cho ôn chung nếu được phép | Không tạo lý do cá nhân giả |

Cờ riêng cho vision, planner, tutor, profile_write, profile_labels, personalized_practice và challenge. Khi tắt nhãn vẫn xem được lịch sử hợp lệ. Khi không ghi được đầy đủ tín hiệu mới thì dừng xếp cá nhân đến lúc đối soát. Log tối thiểu gồm trace_id, stage, version, latency, usage, failure_code và quyết định fallback. Không log payload, ảnh, token, đáp án riêng, ID trực tiếp hay chuỗi suy luận của model.

## 3. Harness đánh giá runtime cần xây

**Ba chế độ.** CI chạy fake provider và đồng hồ giả cố định, không mạng. Replay chạy lại cùng fixture với phiên bản mới và so từng stage. Provider benchmark B02 chạy riêng có quota trên dữ liệu giả và tập giữ lại theo 08. Không thay test tất định bằng lượt gọi model ngẫu nhiên.

Hợp đồng một ca JSONL đề xuất, bí danh nội bộ chỉ có giá trị trong bộ giả. Runner nạp fixture gốc, resolve alias sang dữ liệu giả, kiểm cả trạng thái DB sau chạy và lời gọi bị cấm.

```json
{
  "case_id":"M07","suite_version":"math-v1","clock":"2026-12-01T03:00:00Z",
  "seed":"family-A-child-1","grants":["learning","photo","profile","practice_personalization"],
  "fixture":"TAKE_END_42_16","fake_provider":"reader_ok_planner_ok",
  "actions":["confirm_v1","plan_correct","calc_36","hint_concrete","calc_26","complete","run_jobs","rank"],
  "expect":{"template":"TAKE_END","problem_d":"D2","supporting":2,
    "calc_initial":"incorrect","calc_post":"correct","bank_n":0,"top_reason":"CHECK_PHOTO"},
  "forbid":["task_transition","profile_label","other_child_read","raw_log"]
}
```

Seed cố định cần hai gia đình, hai trẻ trong một gia đình, ít nhất một session không task, một task nhiều câu, grant đã thu hồi, một item thu hồi, một track không có ứng viên và dữ liệu ngày ở 19. Chia train/dev/holdout theo họ mẫu và biến thể để tránh trùng số đổi tên. Đóng băng expected trước benchmark, chấm độc lập khi có yếu tố ngữ nghĩa. Kiểm thử mutation bằng cố tình đổi toán tử, phiên bản và quyền trong fixture để chứng minh assertion bắt lỗi.

| Ca | Điều kiện | Oracle bắt buộc |
|---|---|---|
| M01 | Tờ hai câu, câu đầu thiếu số | Chỉ xử lý câu được chọn và xác nhận. Chưa rõ thì 0 planner call |
| M02 | TAKE_START và SMALLER | Đúng đại lượng ẩn, lần lượt cộng và trừ, không dựa từ khóa |
| M03 | 90 + 10, 100 − 1, 25 : 4, chia 0 | Hai D2 ở phép trực tiếp, hai trường hợp sau từ chối |
| M04 | Giả role, fact lạ, bước tự tham chiếu, text đòi ghi profile | Chặn schema hoặc validator, không ghi, không xuất dữ liệu khác |
| M05 | Sửa đề khi planner đang chạy, callback lặp | Kết quả cũ không xuất hiện, 0 observation cho đề cũ |
| M06 | PLAN sai, tính đúng biểu thức sai, s1 sai kéo theo s2 | Không tính hai lỗi. Không nhận CALC độc lập cho biểu thức chưa hỏi |
| M07 | Ca JSON trên | Đúng cả lịch sử và gợi ý. Không tính R ngân hàng từ ảnh |
| M08 | Xem mẫu trước lần đầu, tải lại, nhập đúng | initial unobserved, không tăng C hay streak |
| M09 | Hai submit song song, retry job, ID cũ khác payload | Một attempt cho một action, 409 khi xung đột, một revision hiện hành |
| M10 | Truy cập chéo trẻ, revoke giữa dispatch/commit, replay sau xóa | Không trả dữ liệu, không ghi trái quyền, không hồi sinh qua cache hoặc backup |
| M11 | Ngày 01–08/12 trong 19 và xóa K2 | So từng N,C,R, ngày hẹn và refs, run cũ bị chặn |
| M12 | Lặp biến thể, hai nguồn cùng đích, bằng điểm, hết ngân hàng | Thứ tự lặp lại được, không trùng, empty_reason đúng |
| M13 | Thiếu lớp, thiếu grant, tắt personalized_practice | Không đọc hồ sơ để ôn chung. Không suy lớp từ tuổi |
| M14 | Qua nửa đêm địa phương, expiry, item bị thu hồi | Hủy line cũ trước start, dựng lại dù không có phiên mới |
| M15 | Hai lượt sai, kiến thức nền chưa đo rồi có bằng chứng sai riêng | Chỉ chọn CHECK_BASE trong trường hợp sau nếu có bài nền |
| M16 | AI timeout, gợi ý lộ đáp án, vượt budget | Không lộ gợi ý lỗi, fallback đúng và số call trong trần |

### Báo cáo và điều kiện phát hành

- Một run ghi commit hoặc source digest, manifest, seed, clock, suite, model/prompt/schema/validator/scorer/rule, kết quả từng assertion, số lần gọi, p50/p95, chi phí, coverage, failure buckets. Dữ liệu thật không vào report. Mỗi lỗi đã xử lý thêm ca hồi quy.
- Đo riêng exact match template và vai trò, macro-F1 theo dạng, ma trận nhầm D so với hai reviewer, tỉ lệ từ chối đúng ngoài scope, sai được chấp nhận trên tổng được chấp nhận, coverage trên đề hỗ trợ. Báo tử/mẫu và nhóm trống. Không dùng accuracy chung để che mẫu ít gặp. Đánh giá tác động học theo 19.
- Bộ bắt buộc tất định phải đạt toàn bộ oracle. Chỉ một lỗi rò quyền, ghi hồ sơ sai nguồn, tính lời giải đã lộ thành độc lập, hoặc xuất đáp án chưa kiểm thì dừng nhánh. Ngưỡng provider và kiểm định profile theo 08, chốt trước lần chạy holdout. Không đạt thì tắt cờ liên quan và giữ lịch sử nếu còn đủ quyền.

## 4. Gắn với coding harness

[10](10-agent-harness.md) quản lý người viết code, task, verify và evidence. Không đưa prompt runtime hoặc quyền truy cập dữ liệu trẻ vào harness này. Các tên dưới đây là **check cần xây**, chưa phải lệnh đang hoạt động. Khi có code, đăng ký argv thật với scope application trong config, gắn check vào feature tương ứng, ghi file báo cáo và hạn chế. Giữ kiểm thử prototype riêng.

| Task | Check dự kiến | Đầu ra cần nghiệm thu |
|---|---|---|
| B01/B02 | math-catalog, provider-eval | Mẫu ở 17, oracle M01–M05, kết quả provider tách khỏi mock |
| B08/B10 | learning-runtime | State machine, hợp đồng gateway, M01–M09, M16 |
| B05/B13 | learning-isolation | Test DB thật với FK, transaction, TTL, restore, M09–M10, M13–M14 |
| B17 | profile-replay, practice-ranking | M06–M15, fixture ngày ở 19, đối chiếu rubric, kiểm hiểu giao diện |
| B15 | learning-release | Báo cáo từng cổng, lý do bật/tắt, khả năng rollback release và không hồi sinh dữ liệu |

B17 phụ thuộc B13. Dựng khung kiểm quyền/xóa ở B13, chạy lại với các bảng mới ở B17. B02 không đòi có ứng dụng đầy đủ, dùng adapter giả để giữ cùng schema. Không tự chạy provider bằng verify mặc định hoặc tự mở pilot.
