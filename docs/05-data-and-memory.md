# 05 — Dữ liệu, ngữ cảnh và bộ nhớ

## Nguyên tắc

Cá nhân hóa phục vụ cách hỗ trợ trẻ. MVP dùng hồ sơ khai báo, ngữ cảnh phiên/task và hồ sơ năng lực học tập giới hạn theo [15](15-learning-profile.md). Không suy ra hồ sơ tâm lý hay đặc điểm bền vững. Tách sự kiện quan sát khỏi nhận định; profile là dữ liệu riêng, có scope/consent/retention, không phải memory prompt.

## Kiến trúc dữ liệu và thứ tự dựng DB

**Đề xuất cho B03, B04 và các migration sau.** Dùng một CSDL quan hệ (ứng viên PostgreSQL), kho tệp riêng cho ảnh và worker đọc hàng đợi trong DB. Trình duyệt gọi API, không cầm khóa kho dữ liệu. Chưa cần CSDL vector cho luồng này. Bản web B01 dùng dữ liệu giả trong tab. Các bảng dưới đây là thiết kế đích.

| Mốc · người làm | Dữ liệu cần dựng | Điều kiện chuyển bước |
|---|---|---|
| B04a, B05a · BE | Khóa, phiên bản migration, parent_users, families, child_profiles, consents, child_sessions, audit_events, action_requests | Tạo hai gia đình giả, hai trẻ cùng nhà. Chặn đọc và nối chéo ngay cả khi biết ID. Thử thu hồi phiên |
| B06a, B07a · BE + FE | tasks, task_steps, task_events, parent_feedback | Mỗi lệnh hợp lệ đổi phiên bản và ghi sự kiện trong một giao dịch. Hai lần gửi cùng mã có một kết quả |
| B08d, B09b, B10i/c · A nhận đầu vào từ B/C | guidance_sessions, guidance_events, messages, content_reports, media_assets, problem_versions, solution_versions | Luồng độc lập cho phép task_id rỗng. Sửa đề chặn lời giải cũ. Kho ảnh riêng chỉ giữ object trong hạn |
| B11a, B12a, B13a/b · BE + Ops | Truy vấn tóm tắt từ sự kiện, khai báo của trẻ, deletion_requests, audit và dọn dữ liệu | Không lưu thêm bản sao chat vào báo cáo. Thử xóa, phục hồi bản sao lưu và kiểm tra không hiện dữ liệu cũ |
| B17a/b · Toán + BE | Danh mục, release, rubric, bảng map và lượt thử theo [18](18-learning-data.md) | Đề cá nhân tách khỏi ngân hàng chung. Chỉ mở cơ hội khi có quyền, mỗi lượt nộp chấm một lần |
| B17d/e/g · BE + AI + QA | Nguồn, hồ sơ, khiếu nại, lịch ôn, hàng đợi và gợi ý theo [18](18-learning-data.md) | Truy từ gợi ý về từng bước. Khi hết hạn, thu hồi hoặc báo sai thì chặn kết quả cũ trước khi tính lại |

### Sơ đồ 1 · Ai sở hữu dữ liệu nào?

Đọc từ trên xuống. Đường nối thể hiện quan hệ logic chính, khóa ghép vẫn mang đủ phạm vi. Một cha có thể có nhiều dòng con. Một phiên hướng dẫn gắn tối đa một việc.

```mermaid
flowchart TD
    U["parent_users · chủ tài khoản"] --> F["families · gia đình"]
    F --> C["child_profiles · từng trẻ"]
    C --> A["consents · quyền từng mục đích"]
    C --> L["child_sessions · phiên đăng nhập"]
    C --> T["tasks · việc được giao"]
    C --> G["guidance_sessions · phiên hướng dẫn"]
    T -. "tùy chọn" .-> G
    T --> TE["task_steps · task_events · parent_feedback"]
    G --> GE["guidance_events · messages"]
    G --> V["problem_versions · từng bản đề"]
    V --> W["solution_versions · lời giải đã kiểm"]
    C --> M["media_assets · mã tệp và hạn xóa"]
    M -. "tệp tạm" .-> B[("Kho ảnh riêng")]
```

**Khóa bắt buộc.** Với dữ liệu của một trẻ, S = (family_id, child_id) lấy từ phiên đã kiểm. Tạo UNIQUE(family_id,id) trên child_profiles, UNIQUE(S,id) trên tasks và guidance_sessions. Ví dụ FK (family_id,child_id,task_id) của task_events trỏ (family_id,child_id,id) của tasks. Khi có step_ref, kiểm cả task_id cùng S. Menu ẩn ở FE không thay được kiểm quyền ở API. Dùng khóa theo cấp gia đình cho bản ghi chỉ thuộc gia đình.

**Đường đọc chính.** Đề xuất chỉ mục tasks(S,scheduled_date,status,id), task_events(S,task_id,resulting_version), guidance_events(S,session_id,session_seq), consents(S,purpose,sequence) và media_assets(status,expires_at). Dùng UNIQUE cho thứ tự sự kiện phiên, thứ tự consent và khóa gửi lại theo phạm vi + tác nhân + client_action_id. Xem chỉ mục F15 ở [18](18-learning-data.md). Kiểm kế hoạch truy vấn trên dữ liệu giả trước khi chốt.

### Sơ đồ 2 · Từ bài Toán đến thẻ tiến bộ

```mermaid
flowchart TD
    A["Đề đã xác nhận + lời giải đã kiểm"] --> B["problem_maps · dạng TAKE_END"]
    R["Danh mục đã duyệt · release, template, rubric"] --> B
    B --> C["mapped_steps · PLAN và CALC"]
    C --> D["learning_opportunities · một cơ hội mỗi bước"]
    E["guidance_events · thứ tự nộp và gợi ý"] --> H["learning_attempts · từng lần nộp"]
    D --> H
    H --> O["learning_observations · kết quả có nguồn"]
    O -->|"Bài ngân hàng hợp lệ"| S["snapshot_sources → learning_profile_snapshots"]
    O -->|"Ảnh chỉ gợi ý kiểm lại"| K["recommendation_sources"]
    S --> K
    K --> N["recommendation_lines · thuộc một run"]
    N --> P["recommendation_events · hiện, bắt đầu, bỏ qua, kết thúc"]
```

Mũi tên thể hiện dữ liệu được sử dụng, không phải thứ tự INSERT. Xem thêm [sơ đồ khóa ngoại F15](18-learning-data.md). Snapshot đếm bài chuẩn theo [19](19-practice-ranking.md). Ảnh chỉ tạo bằng chứng hỗ trợ. Xem khóa từng bảng và bảng nối ở [18](18-learning-data.md).

### Ví dụ đọc và ghi cho phiên SB

| Thao tác giả lập | Ghi / đọc trong DB | Kết quả cho người dùng |
|---|---|---|
| Trẻ tự hỏi, xác nhận đề B | Phiên SB, task_id rỗng. B-v1 → SOL-B → map MB → bước SP và SC | Trẻ được thử. Không có việc nào tự sinh |
| Chọn 42 − 16, nhập 36 | Có quyền hồ sơ thì mở OP, OC. Ghi E1/A1 và E2/A2 theo thứ tự | Chọn đúng. Phần tính cần xem lại |
| Xem gợi ý rồi sửa 26 | E3 là gợi ý, E4/A3 là lần nộp sau gợi ý. Khi kết thúc hợp lệ, worker tạo O1 và O2 | Hiện đúng sau gợi ý. Không tăng số bài chuẩn |
| Xin ôn với cả hai quyền | Một run có dòng L1, nguồn O2, lý do CHECK_PHOTO nếu có bài đủ điều kiện | Mời thử phép tính mới. Hết bài hiển thị lựa chọn khác hoặc nghỉ |
| Tắt dùng hồ sơ để chọn bài | Tăng access_epoch, chặn và dọn run, dòng và nguồn gợi ý. O2 chỉ giữ khi còn quyền hồ sơ và còn hạn | Có thể chọn bài chung. Không hiện lại gợi ý cá nhân kể cả từ cache |
| Thu hồi hồ sơ hoặc xóa đề | Chặn nguồn và dẫn xuất liên quan ngay, hủy job cũ, dọn theo mục 4 của [18](18-learning-data.md) | Không phục hồi từ kết quả cũ khi cấp quyền lại |

**Ranh giới lưu trữ.** Đề xuất ảnh tối đa 24 giờ, đề và lời giải 30 ngày. Hồ sơ trần 90 ngày nhưng không vượt hạn nguồn nên chuỗi phụ thuộc đề 30 ngày cũng tối đa 30 ngày. Quyền có thể hết trước. Các hạn này còn chờ duyệt. X1–X6 ở [22](22-hanh-trinh-kham-pha.md) chỉ dùng dữ liệu giả trong tab. Chưa cần bảng lưu thao tác kéo thả, ảnh làm việc nhà hay điểm “tự lập”.

## Mô hình dữ liệu P0

Đây là schema logic, chưa phải migration. ID ngẫu nhiên; các đối tượng nghiệp vụ có created_at/updated_at. Mọi đối tượng thuộc gia đình/trẻ phải được kiểm nhất quán bằng khóa ngoại phù hợp (ưu tiên composite key khi cần) và query scope. Không cho gắn task, session, media khác child/family. Thời gian hệ thống lưu theo UTC, lịch ngày theo timezone gia đình.

| Entity | Trường chính | Ghi chú |
| --- | --- | --- |
| parent_users | id, auth_subject, display_name | Danh tính từ auth provider |
| families | id, owner_user_id, timezone | Một owner MVP; timezone Asia/Ho_Chi_Minh |
| child_profiles | id, family_id, nickname, age_band, optional_preferences | Khai báo có nguồn/updated_by; không yêu cầu ngày sinh/chỗ ở |
| consents | id, family_id, child_id, purpose, status, policy_version, actor_id, recorded_at | Ledger append-only cho grant/revoke; gồm purpose về xử lý học tập/profile khi cần; current consent lấy bản hợp lệ mới nhất |
| child_sessions | id, family_id, child_id, token_hash, expires_at, revoked_at | Scope một trẻ; token không lưu thô |
| tasks | id, family_id, child_id, kind, title, status, scheduled_date, due_at, version, needs_help, paused, created_by | State 02; cờ là thuộc tính |
| task_steps | id, task_id, position, instruction, status, template_version | pending/done; bước của task mẫu |
| task_events | id, task_id, actor_ref, action, step_ref nullable, event_time, resulting_version | Lịch sử không ghi đè; loại sự kiện và phạm vi rõ |
| action_requests | id, scope_ref, actor_ref, client_action_id, payload_hash, result_ref, created_at | Unique trong scope phù hợp, dùng replay idempotent; retention hữu hạn |
| guidance_sessions | id, family_id, child_id, task_id nullable, workflow, status, stage, version, active_problem_version nullable, template_version nullable, help_requested, paused, started_at, ended_at | Không task vẫn hợp lệ; vòng đời active/completed/ended, stage riêng ở 13; template độc lập có tiến độ phiên riêng |
| problem_versions | id, session_id, extracted_or_entered_text, structured_data, uncertainty, confirmation_status, confirmed_at, retention_until | Đề phiên, revision; reasoning phải dùng version xác nhận hợp lệ |
| solution_versions | id, session_id, problem_version_id, supported_template, validated_solution, verification_status, validator_version, retention_until | Chỉ solution đã qua kiểm tra trong scope được dùng cho hướng dẫn khẳng định; sửa đề vô hiệu solution cũ |
| messages | id, session_id, role, content, stage, response_version, retention_until | Dữ liệu nhạy cảm, hạn giữ, truy cập hạn chế |
| guidance_events | id, session_id, event_type, support_level, step_ref nullable, source_ref nullable, event_time | Dữ liệu thực tế: đề xác nhận, gợi ý, thử trả lời, cần giúp; không lưu tâm sự |
| competency_frameworks | id, name, version, scope, source_uri, status | Versioned framework/grade scope; giữ nguồn tham chiếu và review status |
| competency_indicators | id, framework_id, code, label, grade_band, description, progression_version | Skill cụ thể, observable behavior, nội dung/rubric và phạm vi được duyệt |
| learning_observations | id, family_id, child_id, indicator_id, task_ref, problem_version_ref, evidence_ref, initial_outcome_code, post_support_outcome_code, support_level, difficulty_band, rubric_version, scorer_version, validity_status, observed_at | Bằng chứng có nguồn; lưu kết quả rubric đã cấu trúc, không nhân bản nội dung raw; không đưa task không hợp lệ vào snapshot; consent/retention riêng |
| learning_profile_snapshots | id, family_id, child_id, domain, indicator_id, status, valid_observation_count, period_start, period_end, rule_version, generated_at, evidence_refs | Derived formative state, không phải điểm chuẩn hóa; lịch sử bất biến/compute versioned, xóa theo nguồn/consent |
| media_assets | id, family_id, child_id, storage_key, mime, size, status, expires_at, deleted_at | Pending/ready/deleting/deleted; private |
| parent_feedback | id, task_id, parent_id, message, created_at | Hiển thị cho trẻ đúng scope |
| content_reports | id, family_id, child_id, message_id nullable, category, triage_status | Quyền triage giới hạn; nội dung tối thiểu |
| deletion_requests | id, scope, requester_id, status, requested_at, completed_at, failure_code | Trạng thái xử lý, retry, audit |
| audit_events | id, actor_ref, action, object_ref, occurred_at | Không nội dung chat, ảnh hoặc secrets |

Learning Profile Service dựng trạng thái từ learning_observations đã hợp lệ; chỉ dùng rubric/rule versioned và số bằng chứng qua ngưỡng đã review. Parent Projection dựng summary từ task_events/guidance_events và metadata đã cho phép; chưa cần lưu summary LLM. Nếu cache, sử dụng key theo child/task/consent version; vô hiệu hóa khi event thay đổi, revoke hoặc delete.

### Phần cần bổ sung cho migration học tập

Bảng trên là bản rút gọn. Khi viết migration F15 dùng [18 — dữ liệu và API](18-learning-data.md) cho khóa ghép, cột chi tiết và thời hạn. Chuỗi truy vết là phiên → phiên bản đề → phân loại → bước → cơ hội → lượt trả lời → quan sát → nguồn snapshot → lý do chọn bài. Danh mục và đề do đội nội dung duyệt tách khỏi đề riêng của từng trẻ. Ảnh có hạn 24 giờ, đề đã xác nhận có hạn riêng. Không suy từ trần 90 ngày rằng mọi bằng chứng đều sống đủ 90 ngày.

Liên kết task/session là tùy chọn, phải cùng trẻ. Với checklist độc lập, tiến độ được dựng từ guidance_events/step_ref và template version; không tạo task. Task event mới phải nằm trong transaction mutation; unique request xử lý retry. Không sửa lịch sử để “chỉnh” số liệu; tạo sự kiện mở lại/đính chính theo nghiệp vụ.

## Bốn lớp dữ liệu hỗ trợ

| Lớp | Nội dung | MVP |
| --- | --- | --- |
| Session context | Đề đã xác nhận, task hiện tại, bước/lượt gần đây | Có, giới hạn theo phiên |
| Profile context | Nhóm tuổi và sở thích/cách trình bày được khai báo | Có, có source và khả năng chỉnh/xóa |
| Interaction history | Sự kiện task, gợi ý, yêu cầu giúp, phản hồi | Có, phục vụ tiến độ và đo lường; không tự đưa tất cả vào prompt |
| Long-term inferred memory | Phương pháp hỗ trợ từng hữu ích theo quan sát có nguồn | P1 sau kiểm chứng |

Hồ sơ năng lực không phải một lớp memory và không tự được đưa vào prompt. Profile UI/endpoint phải kiểm purpose consent riêng.

Truy xuất P0: lọc cứng theo family/child, consent và mục đích; lấy đúng task/session, hồ sơ tối thiểu và một số lượt liên quan trong giới hạn token. Hỏi trẻ khi thông tin thiếu/mâu thuẫn. Không nhồi toàn bộ lịch sử, không embeddings hội thoại. Model output không được coi là hồ sơ mới.

Sở thích do phụ huynh/trẻ khai báo không được diễn giải thành năng lực bền vững. Ví dụ “thích câu ngắn” khác với “khả năng đọc kém”.

## Ghi nhớ dài hạn (P1, thiết kế tham chiếu)

Sau khi bằng chứng cho thấy gia đình cần hỗ trợ liên tục, xem xét memory_items + memory_evidence với state proposed → approved → revoked / expired / deleted. Mỗi mục có category, source, statement giới hạn, evidence_refs, valid_until, revision và người duyệt.

- Ít nhất hai sự kiện ở hai nhiệm vụ tương đương cho đề xuất từ hành vi (ngưỡng thử, chưa chứng minh hiệu quả); khai báo trực tiếp ghi nguồn riêng.
- Phụ huynh duyệt từng mục trước khi truy xuất; thấy/sửa/xóa, trẻ biết thông tin liên quan. Hết hạn mặc định 30 ngày đề xuất, gia hạn có căn cứ. Truy xuất tối đa 5 mục đúng scope/consent/mục đích.
- Không biến tâm sự, dữ liệu nhạy cảm, định kiến về bệnh lý/tính cách/học lực thành memory. Learning profile là dữ liệu học tập cá nhân, cũng phải có consent/scope/retention riêng; xóa quan sát nguồn thì vô hiệu snapshot phụ thuộc. Không dùng độ tin cậy như kết luận lâm sàng.
- Khi xóa, vô hiệu hóa cache, tham chiếu và không tái sinh từ lịch sử đã giữ. Nếu nguồn bị xóa, mục phụ thuộc cũng không còn hợp lệ. Cần thiết kế suppression/minimal tombstone phù hợp chính sách trước khi phát triển.
- P1 phải có đánh giá độ chính xác, khả năng sửa/xóa, gánh nặng duyệt và lợi ích so với profile-only.

## Retention đề xuất cho thí điểm

| Dữ liệu | Hạn mặc định đề xuất | Sau hạn / nguyên tắc |
| --- | --- | --- |
| Ảnh | Tối đa 24 giờ từ upload | Xóa object và bản tạm; đề xác nhận có thời hạn riêng |
| Đề trích, solution artifact và hội thoại | 30 ngày | Xóa nội dung; giữ sự kiện tối thiểu cho nhiệm vụ/đo lường trong hạn |
| Hồ sơ khai báo | Khi còn sử dụng và consent phù hợp | Chỉnh/xóa theo yêu cầu; xóa khi đóng hồ sơ theo quy trình |
| Learning observations/profile snapshots | Đề xuất tối đa 90 ngày, theo consent và mục đích | Xóa cùng task/nguồn hoặc theo yêu cầu; invalidation snapshot/cache; không giữ hồ sơ dẫn xuất lâu hơn nguồn nếu không có cơ sở công bố |
| Task, tiến độ, feedback, guidance events | 90 ngày | Xóa hoặc tổng hợp không chứa dữ liệu cá nhân theo chính sách |
| Log kỹ thuật, action_requests | 30 ngày (idempotency window phải phù hợp retry thực tế) | Xóa; không lưu nội dung nhạy cảm |
| Audit/metadata xử lý quyền và xóa | 90 ngày đề xuất | Giữ tối thiểu; thời hạn cuối chốt theo rà soát |
| Backup | Tối đa 30 ngày đề xuất | Hết vòng đời; khi restore áp lại danh sách xóa |

Các mốc là thiết kế, chưa chứng minh đáp ứng pháp luật hay điều khoản provider. Không triển khai với trẻ thật nếu khả năng xóa, vị trí lưu và thời hạn provider không phù hợp chính sách đã chốt.

## Thu hồi, xóa và phục hồi

1. Kiểm tra consent trước upload, AI dispatch, ghi/lấy kết quả và projection. Thu hồi chặn xử lý mới ngay theo mục đích; kết quả in-flight không hiển thị/ghi trái consent.
2. Khi yêu cầu xóa hồ sơ, vô hiệu phiên và chặn truy cập ngay. Ghi deletion request; job xóa hoặc tước khả năng truy cập hợp lệ ở DB/object/cache, bản tạm, analytics và dịch vụ liên quan. Xác nhận khả năng xóa phía provider trước pilot.
3. Retry idempotent theo scope, ghi mã lỗi, báo owner để xử lý; không báo complete khi còn dữ liệu cần xử lý hoặc ngoại lệ chưa công bố. Parent nhận trạng thái.
4. Mục tiêu đề xuất: xóa dữ liệu hoạt động trong 7 ngày; backup theo cửa sổ tối đa 30 ngày, ngoại lệ có cơ sở và công bố rõ. Khôi phục backup phải áp deletion/revocation metadata tối thiểu trước khi phục vụ truy cập.
5. Báo cáo có tồn tại dự liệu nào cần giữ theo chính sách đã rà soát; không tự giữ nội dung để “phòng khi cần”.

## Sự kiện đo lường tối thiểu

family_onboarded, task_assigned, task_started, task_step_done, hint_requested, adult_help_requested, task_child_reported_done, task_parent_confirmed, task_reopened, task_cancelled, parent_progress_viewed, parent_feedback_sent, guidance_started, problem_confirmed, guidance_completed, guidance_ended, guidance_failed, profile_viewed, profile_feedback_submitted, profile_status_shown, content_reported, consent_changed, deletion_requested, deletion_completed.

Event schema version, thời gian, ID giả danh, workflow/stage, kiểu/mức hỗ trợ, kết quả và phiên bản model nếu có. Những thông tin không cần cho metric không gửi sang analytics. Không gửi ảnh, đề nguyên văn, tên trẻ, hội thoại hoặc tâm sự. ID giả danh vẫn là dữ liệu cần bảo vệ; tránh join tùy ý giữa telemetry, báo cáo và dữ liệu trẻ.
