# 18 — Dữ liệu học tập, giao dịch và API

**Đặc tả logic đề xuất cho F15, ADR-004/005/007.** Chưa có migration hoặc database ứng dụng trong repo. [05](05-data-and-memory.md) đã có gia đình, consent, phiên, đề, lời giải, indicator, observation và snapshot. Các bảng đó đủ phác thảo lịch sử, còn thiếu liên kết tới tiêu chí từng bước, ngân hàng bài đã duyệt, lần trả lời trước gợi ý, phiên bản chính sách và phản hồi sau đề xuất. Tài liệu này mở rộng cùng các bảng, không tạo hồ sơ thứ hai.

## Sơ đồ quan hệ cho người viết migration

Đọc cùng [05 · Sơ đồ quyền sở hữu và vòng đời dữ liệu](05-data-and-memory.md). Sơ đồ rút gọn các liên kết chính của F15. Ký hiệu `||` là đúng một, `o{` là từ không đến nhiều, `o|` là không hoặc một. Tên trên đường nối là cột tham chiếu ở bảng con. Khóa cá nhân còn mang S theo mục 1.

```mermaid
erDiagram
    guidance_sessions ||--o{ problem_versions : session_id
    problem_versions ||--o{ solution_versions : problem_version_id
    problem_versions ||--o{ problem_maps : problem_version_id
    solution_versions o|--o{ problem_maps : solution_version_id
    problem_maps ||--o{ mapped_steps : map_id
    math_rubrics ||--o{ mapped_steps : rubric_id
    math_item_steps o|--o{ mapped_steps : item_step_id
    mapped_steps ||--o| learning_opportunities : mapped_step_id
    learning_opportunities ||--o{ learning_attempts : opportunity_id
    guidance_events ||--o| learning_attempts : event_id
    learning_opportunities ||--o{ learning_observations : opportunity_id
    learning_observations ||--o{ snapshot_sources : observation_id
    learning_profile_snapshots ||--o{ snapshot_sources : snapshot_id
    learning_observations ||--o{ recommendation_sources : observation_id
    recommendation_lines ||--o{ recommendation_sources : line_id
    recommendation_runs ||--o{ recommendation_lines : run_id
```

**Ví dụ ràng buộc cần thử trên DB giả.** Hai trẻ cùng nhà C1, C2 có hai phiên khác nhau. Gắn một attempt của C2 vào cơ hội OC của C1 phải bị FK ghép từ chối. Gắn A1 của OP vào post_attempt_id của OC cũng phải thất bại dù cùng trẻ. Gửi lại A3 với cùng mã lệnh không thêm lượt. Với OC có nhiều revision, chỉ một dòng được đánh dấu hiện hành. Chạy thêm tình huống ảnh B ở mục 3.

**Thứ tự tạo bảng.** Dựng danh mục và bảng phiên trước map. Tạo opportunity trước attempt, sau đó tạo observation và hai bảng nguồn khi cả hai đầu đã có. Với tham chiếu vòng như phiên và phiên bản đề đang chọn, thêm FK cho active_problem_version sau khi cả hai bảng tồn tại. Cho phép giá trị rỗng khi chưa có đề. Khóa ghép phải bảo đảm cùng phiên.

## 1. Quy ước khi viết migration

- ID ngẫu nhiên, thời gian UTC, ngày luyện theo timezone gia đình chụp tại thời điểm ghi. Mặc định NOT NULL, dấu ? là nullable. Mỗi bảng có id làm PK trừ bảng nối ghi PK riêng. Mọi phiên bản nội dung đã phát hành bất biến, tham chiếu **ID của phiên bản**, không resolve sang latest. Dùng release mới khi sửa. Trạng thái duyệt có lịch sử.
- Ký hiệu **S** thay cho (family_id, child_id) bắt buộc ở mọi bảng cá nhân, gồm bảng nối, job, session và các phiên bản đề/solution/event hiện chỉ nêu session_id trong 05. UNIQUE(S,id), FK S tới child_profiles(family_id,id). Mọi FK cá nhân mang đủ S. Thêm UNIQUE(S,session_id,id) ở problem_versions và FK tương ứng để ràng buộc cùng phiên. Tương tự cho solution theo problem, step theo map, attempt theo opportunity. FK riêng từng id không đủ. Server xác định S từ principal rồi kiểm object. Không lấy S từ payload.
- **P** là S + profile_grant_id + expires_at. Grant phải trỏ consent cùng S, đúng purpose, còn hiệu lực. Thêm sequence đơn điệu theo (S,purpose) cho ledger. Không tái dùng grant đã thu hồi. Ghi purpose riêng cho sử dụng hồ sơ chọn bài (đề xuất practice_personalization). Xem [06](06-safety-and-privacy.md) trước khi bật. Không suy quyền này từ quyền xem ảnh.
- Dùng CHECK cho miền enum, thứ tự thời gian, mức D, số đếm và khóa duy nhất. Điều kiện liên bảng dùng FK ghép hoặc validation trong transaction có khóa. Không nhét toàn bộ hồ sơ vào một cột JSON. JSON chỉ cho cấu trúc có schema, giới hạn kích thước và version. Không cho model phát SQL.

## 2. Danh mục dùng chung, không chứa dữ liệu trẻ

| Bảng | Trường và ràng buộc tối thiểu | Công dụng |
|---|---|---|
| competency_frameworks, competency_indicators (05) | unique(name,version) và unique(framework_id,grade_band,code). Bổ sung curriculum_ref, skill_code, target_concept_id trên indicator | Một indicator = một hành vi đo được trên một kiến thức đã duyệt |
| math_nodes | framework_id, kind(topic/concept/skill), code, label, parent_id?, unique(framework_id,kind,code) | Từ điển [17](17-math-assessment.md). Parent cùng kind và framework. skill_code tham chiếu node kind skill |
| math_templates | framework_id, topic_id, code, version, grade_band, role_schema, equation_spec, constraints, status | Unique(framework_id,code,version,grade_band). Ràng buộc vai trò ẩn, đơn vị, miền số và đường giải |
| math_rubrics | indicator_id, version, format, scorer_kind, acceptance_spec, support_spec | Unique(indicator_id,version,format). Bộ quy tắc chung, đáp án từng bài ở step |
| math_items | item_key, revision, template_id, stem, facts, difficulty, reason_codes, difficulty_version, variant_group, status | Unique(item_key,revision). item_key ổn định qua lần sửa, variant_group gom biến thể gần trùng. Chỉ nội dung biên soạn |
| math_item_steps | item_id, step_key, position, rubric_id, step_difficulty, equivalence_group, answer_spec, hint_spec | Unique(item_id,step_key). FK rubric xác định indicator. answer_spec server-only. Nhóm tương đương có duyệt, khác nhóm chống lặp |
| math_step_edges / math_step_requirements | PK(item_id,step_key,depends_on_key) và PK(item_id,step_key,concept_id) | DAG bước cùng item. Kiến thức cần dùng không tự trở thành target |
| math_tracks | framework_id, grade_band, indicator_id, template_id, problem_d, step_d, difficulty_version, rubric_id, equivalence_group | Unique toàn bộ tuple. Một track là một nhóm có thể so sánh. Mỗi step ngân hàng gắn track_id tương thích, kể cả format từ rubric |
| math_starters | PK(release_id,grade_band,track_id) | Danh sách track D1 đủ điều kiện khởi đầu do reviewer chọn |
| math_track_edges | PK(from_track,to_track,kind), kind=prerequisite/easier/next, priority, rationale | Cùng phạm vi lớp, chỉ nối nhóm có lý do sư phạm. Không chu trình trong từng kind. next tăng thử thách, easier là đường lùi đã duyệt |
| math_releases / math_reviews | release có version duy nhất, manifest, status, published_at?. Review có release_id, role, reviewer_ref, verdict, reviewed_at, issue_code? | Manifest chốt ID phiên bản nội dung, track, cạnh, rubric, validator và policy. Hai vai trò ở 17 cùng duyệt đúng manifest mới được publish. Thu hồi ưu tiên hơn cache |
| learning_rules | kind(profile/rank/difficulty), version, params, status, unique(kind,version) | Cấu hình bất biến gồm cửa sổ, ngưỡng, chế độ và cờ cho phép diễn giải. Mặc định chỉ lịch sử |

Kiểm release bằng cách chạy mọi đáp án mẫu qua scorer và validator độc lập. Kiểm node cùng framework, target khớp rubric, D khớp phiên bản luật, step nằm trong track, không cạnh mồ côi, đồ thị không chu trình, không có đáp án ẩn trong câu hỏi. Không kích hoạt track thiếu dữ liệu duyệt. Tạo chỉ mục tra ngược steps(track_id,item_id) và edges(from_track,kind,priority).

## 3. Từ phiên học đến hồ sơ của một trẻ

| Bảng | Bổ sung hoặc tạo | Bất biến |
|---|---|---|
| child_profiles | declared_grade?, grade_updated_by?, grade_updated_at? | Do gia đình khai báo. Không biết lớp thì không xếp theo lớp. Đổi lớp không sửa lịch sử |
| guidance_sessions | source(photo/text/bank), item_id?, question_ref?, recommendation_line_id? | item_id bắt buộc đúng khi bank. question_ref là số thứ tự câu trên tờ, task_id tùy chọn. Liên kết đề xuất có thể xóa độc lập |
| problem_maps | S, session_id, problem_version_id, solution_version_id?, release_id, template_id?, grade_band?, problem_d?, reason_codes, difficulty_version, validator_version, model_version?, prompt_version?, status, failure_code?, expires_at | Một map accepted hiện hành mỗi problem_version. accepted đòi đề xác nhận, solution verified_in_scope cùng version, đủ trường và mẫu duyệt. Còn lại pending/rejected/superseded |
| mapped_steps | S, map_id, step_key, rubric_id, step_d, item_step_id?, track_id?, fact_refs, depends_on_keys, required_concept_ids, expires_at | Unique(S,map_id,step_key). Với ảnh, track_id chỉ là đích để kiểm lại bằng bài chuẩn. Không dùng nội dung ảnh trong danh mục chung |
| learning_opportunities | P, session_id, mapped_step_id, opened_at, closed_at?, status, format, exposure_key, presented_at? | Unique(S,session_id,mapped_step_id). exposure_key nhận variant_group của bank hoặc ID câu riêng của phiên ảnh. presented_at ghi từ lúc hiện đề để chống lặp. Một cơ hội cho các lần thử cùng bước. Mở lại trang không mở cơ hội mới |
| guidance_events (05) | session_seq, opportunity_id?, action_request_id?, support_level, affected_steps, event_type | Unique(S,session_id,session_seq). Ghi hint khi thực sự đưa ra, có bước bị lộ. Cùng thứ tự với nộp bài. Hỗ trợ không rõ thì không coi độc lập |
| learning_attempts | P, opportunity_id, event_id, attempt_no, outcome, response_code?, support_before, scorer_version, scored_at | Unique(S,event_id) và unique(S,opportunity_id,attempt_no). outcome=correct/incorrect/unscorable. Ghi event bỏ qua riêng, không tạo attempt. response_code chỉ là mã lựa chọn được phép hoặc giá trị số chuẩn hóa khi cần kiểm, không chat thô |
| learning_observations (05) | P, opportunity_id, revision, supersedes_id?, map_id, indicator_id, track_id?, source, initial_attempt_id?, post_attempt_id?, initial_outcome_code, post_support_outcome_code, support_level, is_current, validity_status, reason_code?, observed_at, local_day, timezone, scorer_version, rubric_id | Unique(S,opportunity_id,revision), tối đa một revision hiện hành bằng unique có điều kiện trên (S,opportunity_id) khi is_current. support_level lấy mức lớn nhất trước post_attempt hoặc trước initial_attempt nếu không có post. Tạo revision review/excluded thay vì chỉ đổi kết quả cũ. Cả hai attempt cùng cơ hội. null tương ứng unobserved. valid_bank đòi track đúng item. supporting chỉ ảnh/text. review/excluded không tính |
| learning_profile_snapshots (05) | P, track_id, rule_id, evidence_epoch, as_of, window_start, window_end, distinct_items, distinct_days, independent_correct, independent_total, recovered, assisted_only, status, reason_code, next_review_day? | Unique(S,track_id,rule_id,evidence_epoch,as_of). Chỉ báo và D suy từ track. 0 ≤ correct ≤ total, recovered ≤ total − correct. Hạn dùng không vượt nguồn |
| snapshot_sources | PK(S,snapshot_id,observation_id), role | Thay mảng evidence_refs trong 05. Mỗi dòng trỏ đúng revision, cùng phạm vi và có vai trò counted/context. Truy được từ số đếm về lần thử |
| recommendation_runs | P, personalization_grant_id, release_id, rule_id, evidence_epoch, as_of, local_day, mode, result_code | Bản ghi quyết định gồm cả empty. Đầu vào được cố định khi chạy, không lưu prompt |
| recommendation_lines | P, run_id, position, track_id, item_step_id, reason_code, bucket, due_day?, rank_tuple | Unique(S,run_id,position) và unique(S,run_id,track_id). Server giữ đáp án riêng |
| recommendation_sources | PK(S,line_id,observation_id), snapshot_id? | Có thể trỏ supporting để đề nghị kiểm tra, không dùng nó để cộng vào mẫu chuẩn |
| recommendation_events | P, line_id, action_request_id, kind, occurred_at | shown/started/skipped/completed. Unique(S,line_id,kind). completed chỉ phản ánh phiên ôn kết thúc. Kết quả học lấy từ observation |
| learning_disputes | P, observation_id, action_request_id, reason_code, opened_at, resolved_at?, status, resolution_code? | Unique(S,action_request_id). Gắn revision bị tranh chấp, quyết định xử lý có audit, không ghi chú tự do |
| learning_state / learning_jobs | State PK S, evidence_epoch, access_epoch, updated_at. Job có S, kind, target_ref, epoch, attempts, next_try_at, status, expires_at | Khóa state để tuần tự hóa thay đổi quyền, nguồn, kết quả. Unique(S,kind,target_ref,epoch). Job không chứa bài, ảnh, câu trả lời |

Các cột rút gọn trong 05 như task_ref, evidence_ref, difficulty_band, rubric_version có thể là view qua opportunity → mapped_step → map → session, rubric và attempts. Không cho client ghi song song. FK của bảng nối phải kiểm cả S với hai đầu. Các bảng con của run kế thừa ràng buộc cả hai grant qua run, kể cả khi job chạy lại.

**Chỉ mục theo đường đọc** gồm observations(S,track_id,validity_status,observed_at DESC,id), attempts(S,opportunity_id,attempt_no), snapshots(S,track_id,generated_at DESC), lines(S,run_id,position), events(S,line_id,kind), cả hai bảng sources(S,observation_id), expiry theo expires_at và hàng đợi theo (status,next_try_at). Giới hạn truy vấn theo S, cửa sổ và phân trang cursor (timestamp,id). Dùng EXPLAIN trên dữ liệu giả trước chốt index.

### Dữ liệu mẫu tối thiểu cho ảnh B

Các dòng dưới đây là phép chiếu để kiểm thử liên kết, cùng phạm vi gia đình F1, trẻ C1 và grant G1. Mỗi cơ hội gắn một mapped_step riêng. Bước PLAN có rubric chọn biểu thức, CALC có rubric CALC_GIVEN. FK qua map đủ để truy lại đề và lời giải. Không dùng các bí danh này làm ID thật.

| Bảng | Khóa | Giá trị cần kiểm |
|---|---|---|
| problem_maps | MB | session SB, problem B-v1, solution SOL-B, TAKE_END, D2, accepted |
| mapped_steps | SP, SC | SP → PLAN.DECREASE D1, SC → CALC.SUB_REGROUP D2 |
| learning_opportunities | OP, OC | OP → SP, OC → SC, đều closed |
| guidance_events | E1…E4 | seq 1 nộp PLAN, 2 nộp CALC, 3 gợi ý cụ thể CALC, 4 nộp lại CALC |
| learning_attempts | A1, A2, A3 | A1(OP,E1,correct,none), A2(OC,E2,incorrect,none), A3(OC,E4,correct,concrete_hint) |
| learning_observations | O1, O2 | O1(OP,A1,null,supporting), O2(OC,A2,A3,supporting) |
| recommendation_sources | L1 → O2 | CHECK_PHOTO dựa trên bước tính. Không chọn O1 làm bằng chứng sai |

Một truy vấn kiểm toán cho L1 phải đi ngược được từ line → source → O2 → OC → SC → MB và từ O2 tới A2, A3, E3 qua OC. Nếu thiếu quyền hoặc nguồn hết hạn, chặn cả kết quả dẫn xuất. Không trả các mã nội bộ này cho trẻ.

## 4. Quy trình ghi, tính lại và xóa

1. **Nhận bài.** Kiểm quyền học, ảnh nếu cần, phiên và task. Xác nhận đúng problem_version. Kiểm lời giải, map, release. Chỉ mở opportunity nếu thông báo sử dụng kết quả và có profile grant. Khi không mở cơ hội, API attempts vẫn có thể trả hướng dẫn theo quyền học, không ghi learning_attempts hoặc sao chép phản hồi vào telemetry. Nếu thiếu grant, vẫn hướng dẫn khi quyền học cho phép. Không ghi bảng P, không backfill đoạn trước khi cấp quyền.
2. **Nộp.** Trong transaction khóa state rồi session theo thứ tự cố định, kiểm quyền hiện tại, tra action_requests theo [04](04-architecture.md), kiểm version với lệnh mới, cấp session_seq, chấm bằng rubric và support đã lộ. Ghi event, attempt, version và kết quả idempotency cùng giao dịch. Cùng ID khác payload trả 409. Không giữ DB lock khi chờ model.
3. **Đóng.** Khi kết thúc hợp lệ (completed), đóng cơ hội và ghi outbox learning_jobs trong cùng transaction. Phiên ended do mất quyền không tạo bằng chứng. Worker đọc lại grant, revision và trạng thái release, tạo observation idempotent từ lần thử. Mỗi thay đổi nguồn hợp lệ tăng evidence_epoch và lên lịch dựng lại. Nếu chưa xong, API trả updating, không diễn giải dữ liệu cũ. Không thay đổi task gia đình.
4. **Đọc.** Lấy epoch, chọn quan sát còn hiệu lực, chạy [19](19-practice-ranking.md). Trước commit và trước trả về kiểm lại epoch, quyền, expiry và release. Có thay đổi thì bỏ kết quả và tính lại có giới hạn. Cache key gồm S, hai grant khi cần, epochs, release/rule, ngày và hạn sớm nhất. Qua ngày hoặc ra khỏi cửa sổ phải tính lại dù không có phiên mới.
5. **Báo sai/sửa đề.** Cùng transaction đánh dấu map cũ superseded hoặc observation review, tăng epoch và chặn hiển thị mọi dẫn xuất liên quan ngay. Đối soát hợp lệ thì tạo revision mới có lý do và tính lại. Không tự chuyển lời đáp sang đề sửa. Thu hồi item lỗi cũng chặn theo release và truy ngược nguồn. Không ghi đè lần sai thành đúng không có lịch sử.
6. **Thu hồi/xóa.** Khóa state và tăng access_epoch ngay. Thu hồi personalization chặn/xóa runs, lines, sources, events và liên kết phiên đề xuất. Thu hồi profile chặn cả hai nhánh. Xóa một nguồn thì xóa dẫn xuất phụ thuộc, tính lại từ nguồn còn quyền. Dọn con trước cha, hủy job, cache và idempotency result liên quan. Replay luôn kiểm scope, nguồn, hạn trước khi trả kết quả cũ. Không phục hồi dữ liệu khi cấp lại quyền. Xử lý backup và lỗi job theo 05–06.

Thời hạn đề xuất kế thừa 05. Map và step riêng tư không vượt hạn đề/solution. Attempt, observation và snapshot lấy min của hạn mục đích, nguồn cần tham chiếu và trần 90 ngày. Với đề giữ 30 ngày thì chuỗi phụ thuộc đề cũng tối đa 30 ngày, có thể ngắn hơn. Ảnh thô theo TTL media riêng, không dùng làm FK bắt buộc của hồ sơ. Xóa nguồn theo yêu cầu khác với hết hạn file trung gian. Run dùng để mở bài tới hết ngày địa phương hoặc nguồn hết hạn sớm hơn. Nhật ký đề xuất phục vụ kiểm tra tối đa 7 ngày và không vượt hạn nguồn. Khi xóa line, gỡ liên kết tùy chọn trên session, không làm mất quan sát ngân hàng độc lập còn hợp lệ. Chưa có phê duyệt cho lưu bằng chứng lâu hơn nguồn.

## 5. Hợp đồng HTTP bổ sung cho 04

Các mutation dùng client_action_id, expected_version cho resource hiện hữu, quyền kiểm từ server. GET chỉ đọc. POST tạo run không tự ghi shown. Chỉ trả ID mờ trong scope. Không trả answer_spec, raw ảnh, expected answer trước bước cho phép hoặc model trace.

| Endpoint | Đầu vào → kết quả |
|---|---|
| GET /guidance-sessions/{id}/classification | Chủ phiên → problem_version, status, grade_band, problem_d, reason_codes, bước được phép hiển thị. Ẩn concept, lời giải và lý do làm lộ đáp án khi đang hỏi |
| POST /guidance-sessions/{id}/attempts | Chủ phiên → problem_version_id, step_key, response dạng choice_id hoặc integer → attempt_status, feedback_code, next_allowed_actions, version. Backend quyết định rubric và mức hỗ trợ |
| GET /children/{id}/learning-profile?domain=math | Đúng trẻ hoặc phụ huynh đúng quyền → as_of, state, tracks gồm topic, template, concept, skill, cả hai D, counts, status, reason, giới hạn. history theo 04 lọc thêm track_id, cursor |
| POST /children/{id}/practice-runs | Trẻ đúng scope → mode=personalized hoặc general, giới hạn 1–3 → run_id, valid_until, lines hoặc empty_reason. General dùng danh mục công khai đã duyệt, không lưu run cá nhân, trả item_ref để mở phiên theo 04 |
| POST /practice-lines/{id}/events | Chủ phiên → shown hoặc skipped. started do mở phiên thành công, completed do backend khi kết thúc. Không cho client tự gửi hai loại sau |
| POST /practice-lines/{id}/start | Trẻ → kiểm quyền, ngày, epoch, item còn hợp lệ → phiên bank gắn đúng step, một phiên mỗi line. 409 stale_recommendation yêu cầu lấy lại danh sách |
| POST /learning-observations/{id}/disputes | Trẻ hoặc phụ huynh đúng scope → reason_code, 202 review_pending và chặn dùng ngay |

Ví dụ phản hồi sau phiên ảnh B, trước khi có bài chuẩn. Các ID dưới đây chỉ là bí danh fixture.

```json
{
  "run_id":"run-B","mode":"personalized","valid_until":"2026-12-19T17:00:00Z",
  "lines":[{"line_id":"line-B1","position":1,"reason_code":"CHECK_PHOTO",
    "label":"Thử thêm một phép tính giống bước vừa làm","problem_d":"D2","step_d":"D2"}]
}
```

Nếu không có quyền cá nhân hóa, yêu cầu personalized trả 403 purpose_required với lựa chọn ôn chung, không âm thầm đọc lịch sử. Không có dữ liệu thì 200 với danh sách trống hoặc bài khởi đầu hợp lệ. Sai scope xử lý theo 04. Không có endpoint cho model ghi mức năng lực.
