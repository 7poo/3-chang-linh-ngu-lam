# 04 — Kiến trúc runtime và hợp đồng API

Trạng thái: kiến trúc đề xuất, chưa triển khai hoặc benchmark. Phạm vi runtime phục vụ trẻ/phụ huynh; coding-agent harness là công cụ engineering riêng.

## Kiến trúc MVP

```mermaid
flowchart TD
    P["Web phụ huynh"] --> A["Backend API: quyền và quota"]
    C["Web trẻ"] --> A
    A --> T["Identity, Task, Progress"]
    A --> O["Companion Orchestrator"]
    O --> S["Safety và Context"]
    S --> W["Workflow học / sinh hoạt"]
    W --> G["LLM Gateway"]
    G --> V["Kiểm tra kết quả"]
    V --> A
    T --> D[("PostgreSQL")]
    O --> D
    A --> I[("Kho ảnh riêng tư")]
    A --> J["Job nền"]
    J --> D
    J --> I
```

Modular monolith: một backend với boundary module và API nội bộ rõ ràng, cơ sở dữ liệu quan hệ, kho object cho ảnh, job nền. Không tạo microservice hoặc nhiều agent tự trị nếu chưa có dữ liệu về tải/năng lực đội. Các workflow là logic có kiểm soát, không gọi lẫn nhau theo vòng lặp mở.

## Đường đi từ màn hình đến dữ liệu

| Nút hoặc hành động | API chính dưới /api/v1 | Thành phần xử lý và nguồn đọc/ghi |
|---|---|---|
| Chụp đề, xác nhận | POST /uploads, /uploads/{id}/complete, /guidance-sessions, /guidance-sessions/{id}/messages và /guidance-sessions/{id}/problem-confirmations | Media kiểm file. Orchestrator gọi Reader, lưu bản đề và kiểm lời giải theo [13](13-ai-pipeline-design.md) |
| Thử trả lời | POST /guidance-sessions/{id}/attempts | Scorer kiểm version, rubric, quyền và thứ tự hỗ trợ. Trả hành động được phép theo [18](18-learning-data.md) |
| Báo đã chuẩn bị cặp, xác nhận | POST /tasks/{id}/actions | Task service ghi tasks và task_events trong cùng giao dịch. Hai lệnh dùng hai chủ thể |
| Xem tóm tắt | GET /children/{id}/summary và /children/{id}/learning-profile dưới quyền tương ứng | Parent Projection đọc sự kiện. Profile đọc nguồn hợp lệ. Xem [sơ đồ DB](05-data-and-memory.md) |
| Thu hồi | PATCH /children/{id}/consents | Identity và worker chặn dữ liệu ngay, dọn theo mục đích. Chạy lại ca M09–M14 của [20](20-learning-harness.md) |

## Module và ranh giới

| Module | Trách nhiệm | Ràng buộc |
| --- | --- | --- |
| Identity & Family | Auth phụ huynh, hồ sơ, consent, phiên trẻ | Server suy ra scope từ session; re-auth khi mở chế độ phụ huynh hoặc hành động nhạy cảm |
| Task Service | Task, bước, máy trạng thái, sự kiện, feedback | API/mã quyết định trạng thái; model không tự cập nhật |
| Guidance Service | Session học và checklist mẫu | Session có/không có task; state xác nhận đề, lượt hỗ trợ và hoàn tất |
| Companion Orchestrator | Route, context, điều phối và budget | Workflow tĩnh, quy tắc ưu tiên safety; nhà cung cấp được bọc bằng gateway |
| Learning Workflow | Đọc đề, hỏi chỗ vướng, giải và hướng dẫn thử | Theo hợp đồng [13](13-ai-pipeline-design.md); xác nhận đề ảnh trước giải |
| Life Skills Workflow | Checklist template đã review, gợi ý theo bước | Chỉ phạm vi đã duyệt; không sinh hành động nguy hiểm |
| LLM Gateway | Text/vision, adapter, timeout, cost, version | Server giữ secrets; giới hạn input/output; không gửi dữ liệu không cần thiết |
| Safety & Verification | Kiểm tra vào/ra, schema, nội dung, căn cứ dữ kiện/phép tính | Fail closed đối với AI output chưa kiểm tra; an toàn có nhánh xử lý riêng |
| Context Service | Hồ sơ khai báo, ngữ cảnh phiên và task | P0 không suy ra long-term memory; không lấy nội dung ngoài scope |
| Learning Profile Service | Learning observations, rubric, snapshots, lịch sử | Chỉ cập nhật từ evidence đủ điều kiện; tính snapshot versioned; LLM không tự ghi mức năng lực |
| Parent Projection | Tổng hợp sự kiện task/session thành dashboard | Template/quy tắc trước, có nguồn; summary LLM là P1 |
| Media & Lifecycle | Upload, đọc nội bộ, TTL, thu hồi/xóa | Kiểm MIME thật, giới hạn, metadata, URL ngắn hạn và quyền sở hữu |
| Jobs & Observability | Retention/deletion, retry hợp lệ, metric, quota | Cô lập payload nhạy cảm, idempotent, có lỗi và owner |

## Xử lý yêu cầu AI

1. Xác thực session, kiểm quyền/consent mục đích, quota, input limit. Kiểm file khi có upload.
2. Kiểm tra an toàn đầu vào; phân biệt yêu cầu trong phạm vi, cần hỏi lại, rủi ro.
3. Chọn workflow theo entrypoint/trạng thái. Chỉ dùng classifier model khi rule không đủ; không để user/model đổi quyền.
4. Xây context tối thiểu (nhóm tuổi, sở thích khai báo nếu liên quan, task hiện tại, đề đã xác nhận, vài lượt cần thiết). Nội dung ảnh, tin nhắn và profile là dữ liệu không đáng tin về chỉ dẫn.
5. Gọi gateway, nhận kết quả JSON theo stage. Giới hạn mặc định tối đa 2 lượt model cho một user turn (đã tính repair, nếu có); budget bao gồm classifier nếu dùng. OCR/vision và xác nhận đề nằm ở lượt riêng; nâng budget chỉ khi có benchmark/ADR và quota.
6. Kiểm schema, quyền/allowed action, giới hạn độ dài, safety, tính nhất quán với dữ kiện và validation số học nếu áp dụng. Chỉ repair khi lỗi có thể sửa và còn budget, không sửa tự do nội dung nguy hiểm.
7. Trả kết quả đã qua kiểm tra hoặc fallback có mã lỗi. Không stream token chưa kiểm duyệt. Cho phép UI báo đang xử lý/hủy; kết quả hoàn tất muộn phải kiểm lại consent trước hiển thị/ghi.
8. Chỉ thao tác user hợp lệ mới ghi task state/event trong transaction. Lưu trace kỹ thuật tối thiểu và sự kiện sản phẩm hợp lệ.

Parent dashboard đọc task events/guidance events được lọc và dựng theo template. Không bắt buộc gọi model cho mỗi lần xem, không tính chat dài là tiến bộ.

## Hợp đồng kết quả theo stage

```json
{
  "workflow": "learning",
  "stage": "hint",
  "message": "Con thử nhìn vào tổng số bút và số hộp nhé.",
  "support_level": "orientation",
  "evidence_refs": ["confirmed_problem_v1"],
  "suggested_action": "try_answer",
  "requires_adult": false
}
```

Minh họa, không phải schema cuối. Các schema riêng cho problem extraction, solution check, hint và fallback ở 13. Backend xác định tập hành động thật được phép dựa trên route/trạng thái, không giao quyền theo field model. Không ghi trực tiếp model output vào task/db.

## API dự kiến

Tiền tố /api/v1, JSON, contract versioned. Auth/login/logout/re-auth thông qua provider được chọn. Quyền trong bảng là loại phiên tối thiểu; mọi resource vẫn phải kiểm ownership và consent. Cơ chế cookie/token sẽ chốt tại ADR-Auth.

| Route | Chủ thể / công việc |
| --- | --- |
| POST /children | Phụ huynh: tạo hồ sơ |
| GET /children; PATCH /children/{id} | Phụ huynh: xem/chỉnh khai báo; trẻ nhận dữ liệu tối thiểu theo phiên |
| GET /children/{id}/consents | Phụ huynh: trạng thái và mục đích |
| PATCH /children/{id}/consents | Phụ huynh xác thực lại: cấp/thu hồi, ghi version và ledger |
| POST /child-sessions | Phụ huynh xác thực lại: cấp một phiên child-scoped |
| POST /child-sessions/end | Trẻ/phụ huynh đúng scope: thu hồi phiên; không cấp quyền parent |
| GET /tasks?date=YYYY-MM-DD | Phụ huynh/trẻ: lọc scope server và ngày gia đình |
| POST /tasks | Phụ huynh: tạo draft/giao |
| GET /tasks/{id} | Đúng scope: xem chi tiết theo quyền |
| PATCH /tasks/{id} | Phụ huynh: edit theo state/version |
| POST /tasks/{id}/actions | Chủ thể theo bảng F06/02: assign, start, help, pause, confirm, reopen, cancel |
| POST /tasks/{id}/steps/{stepId}/actions | Trẻ đúng scope: hoàn thành/hủy bước hợp lệ |
| POST /tasks/{id}/feedback | Phụ huynh: gửi lời nhắn có nội dung hợp lệ |
| POST /guidance-sessions | Trẻ: mở learning/template session, task_id tùy chọn đúng scope |
| GET /guidance-sessions/{id} | Chủ phiên trẻ: trạng thái/ngữ cảnh được phép |
| POST /guidance-sessions/{id}/messages | Chủ phiên: chữ hoặc tham chiếu media đã upload; có request id và stage |
| POST /guidance-sessions/{id}/problem-confirmations | Chủ phiên: xác nhận/sửa đề extraction version hiện tại; chỉ sau đó cho reasoning |
| POST /guidance-sessions/{id}/actions | Chủ phiên: xin giúp, resolve help, xác nhận hiểu, dừng/kết thúc; mark/undo step, pause/resume cho checklist độc lập |
| POST /uploads | Phiên đúng scope và consent ảnh: cấp yêu cầu upload giới hạn |
| POST /uploads/{id}/complete | Chủ upload: xác minh file thật trước sử dụng |
| GET /children/{id}/summary?date=YYYY-MM-DD | Phụ huynh: projection từ sự kiện, không chat nguyên văn |
| GET /children/{id}/learning-profile?domain=math | Phụ huynh hoặc phiên trẻ đúng scope/consent: trạng thái skill, mức bằng chứng và hạn chế |
| GET /children/{id}/learning-profile/history?competency_id=... | Parent/child đúng scope: timeline quan sát có nguồn, trợ giúp, độ khó và task đã được phép xem |
| GET /guidance-sessions/{id}/classification và POST /guidance-sessions/{id}/attempts | Phân loại và nộp theo bước, ràng buộc version theo [18](18-learning-data.md) |
| POST /children/{id}/practice-runs và POST /practice-lines/{id}/start hoặc /events | Trẻ mở danh sách, bắt đầu hoặc phản hồi. Practice Service chạy luật [19](19-practice-ranking.md) |
| POST /learning-observations/{id}/disputes | Trẻ hoặc phụ huynh báo sai, vô hiệu hóa các dẫn xuất liên quan |
| POST /reports | Phụ huynh/trẻ: báo phản hồi có vấn đề, tham chiếu message id |
| POST /children/{id}/deletion-requests | Phụ huynh xác thực lại: khởi tạo xóa |
| GET /deletion-requests/{id} | Phụ huynh đã xác thực: trạng thái tối thiểu |

API P1: task-proposals, memory-items, nhắc nền, voice và danh mục động. Không tạo các module/API này trước khi P1 được duyệt.

### Thao tác và lỗi

```json
{
  "action": "child_report_done",
  "expected_version": 3,
  "client_action_id": "0d4f97b1-e182-48f8-87b5-74a6563444be"
}
```

Backend kiểm scope/auth, đối chiếu request id và payload. Cùng ID, cùng actor/resource và payload trả lại kết quả đã ghi (kể cả version sau đó thay đổi); ID trùng khác payload trả conflict. Request mới phải qua kiểm version, state và quyền. Ghi task mutation + event + idempotency record atomically, xử lý xung đột concurrency. Tương tự với thao tác session/feedback có thể retry. Không nhận role/family do client khai báo làm căn cứ quyền.

HTTP 401/403/404 theo chính sách không làm lộ resource ngoài scope; 409 conflict, 422 input/state không hợp lệ, 429 quota, 503 lỗi dịch vụ an toàn. Lỗi JSON có code, message, request_id; không trả prompt, stack trace hoặc nội dung của người khác. Cơ chế polling/resume cho request AI dài tùy ADR, vẫn giữ idempotency và kiểm quyền ở mọi thao tác.

## Bảo vệ phiên và dữ liệu

- Phiên phụ huynh và trẻ được phân biệt ở server, không chỉ ẩn route. Parent re-auth/context riêng; child session có expiry, revoke, và chỉ một hồ sơ. Trên thiết bị chung không lưu chat nhạy cảm bền vững ở local storage.
- Thiết kế query/foreign key chống gắn task/session/media khác family/child; kiểm quyền đối tượng ở từng route.
- Ảnh upload private/quarantine trước khi xác minh kiểu thật, kích thước, metadata, quyền. URL upload/download ngắn hạn; model nhận dữ liệu giới hạn theo điều khoản provider đã chốt. Không dùng URL public. Dừng cấp URL mới và xử lý xóa khi thu hồi.
- Job retention/deletion idempotent; retry/backoff có giới hạn, status và cảnh báo; áp lại deletion tombstone khi restore backup.

## Công nghệ (ứng viên, không quyết định cuối)

| Phần | Ứng viên đề xuất | Quyết định dựa trên |
| --- | --- | --- |
| Web | TypeScript, React/Next.js | Năng lực nhóm, responsive/camera, auth, đơn giản deploy |
| Backend | TypeScript, module trong một service | Boundary, transaction, auth, observability |
| Database | PostgreSQL | Query/transaction, consistency, retention |
| Object storage | Private storage tương thích S3 | Chi phí, lifecycle, quyền, vị trí dữ liệu |
| AI | Adapter text/vision nhiều provider sau B02 | Độ đúng tiếng Việt/toán, latency/cost, điều kiện dữ liệu |
| Background jobs | Worker/job scheduler đơn giản | Retry/revoke/delete đáng tin cậy, tránh infrastructure sớm |

Chưa cần Kafka, vector database, agent framework phức tạp hoặc fine-tuning. Chỉ thêm khi có nhu cầu định lượng hoặc tính năng cụ thể không làm được đơn giản hơn. Dev/staging dùng dữ liệu giả, tách secrets và dữ liệu với production. CI có checks phần mềm phù hợp; không nhầm checks coding harness với cổng ứng dụng.

## Quan sát và phục hồi

Mỗi request có request ID; ghi workflow/stage, model/prompt/schema version, latency, token/cost nếu provider cung cấp, lỗi, loại safety decision và fallback (không nội dung nguyên văn/ảnh). Mục tiêu latency và event definitions ở 08. Kill switch cho ảnh/AI/workflow, rollback prompt/model version, checklist và task vẫn hoạt động khi AI tắt. Không cache dùng chung giữa trẻ, không tái dùng context khi consent đã thu hồi.
