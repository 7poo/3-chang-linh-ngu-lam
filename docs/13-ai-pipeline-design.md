# 13 — Thiết kế AI runtime: nhận yêu cầu, hiểu đề, giải và hướng dẫn

Trạng thái: đề xuất kỹ thuật cho P0, chưa chọn model/provider, chưa có benchmark hoặc mã triển khai. Đây là pipeline của AI Companion, không phải coding-agent harness.

## Mục tiêu

Hệ thống biến một nhu cầu của trẻ thành bước hỗ trợ đúng, dễ hiểu, phù hợp tuổi và có thể thực hiện; khi không đủ dữ kiện, rủi ro hoặc không xác minh được, phải hỏi lại/đưa phương án an toàn. Chất lượng gồm nhiều tầng, không đo bằng khả năng tạo văn bản dài.

P0 tập trung vào toán tiếng Việt phạm vi hẹp (toán lời văn ngắn, các phép tính cơ bản một hoặc hai bước được chốt tại B01–B02), cùng checklist chuẩn bị cặp mẫu. Chưa hỗ trợ mọi môn, mọi câu hỏi đời sống, công cụ web hoặc tự động hành động bên ngoài.

## Kiến trúc agent và quyền quyết định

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

### Luồng thực thi cho một yêu cầu

```mermaid
flowchart TD
    U["Trẻ · văn bản hoặc ảnh"] --> A{"API · kiểm phiên, quyền, quota, an toàn"}
    A -->|"Đủ quyền"| R["Reader qua gateway hoặc parser"]
    R --> C["Trẻ chọn, sửa, xác nhận đề"]
    C --> P["Parser hoặc Math planner qua gateway"]
    P --> V{"Code kiểm quan hệ, số, đơn vị, phiên bản"}
    V -->|"Đạt"| T["Tutor · mẫu trước, model nếu cần"]
    V -->|"Mơ hồ"| F["Hỏi lại hoặc dừng"]
    T --> K{"Kiểm an toàn và lộ đáp án"}
    K -->|"Đạt"| I["Web · câu hỏi hoặc mô hình X1"]
    I --> S["Scorer · kiểm lần thử, mức trợ giúp"]
    S -->|"Cần hỗ trợ"| T
    S -->|"Kết thúc hợp lệ và còn quyền"| J["Worker hồ sơ → gợi ý có điều kiện"]
    K -->|"Không đạt"| F
    A -->|"Sai quyền"| X["Từ chối trước khi gọi model"]
```

Các cạnh quay lại Tutor chỉ chạy sau thao tác của trẻ. Mỗi lượt tối đa hai lần gọi model, gồm cả kiểm tra hoặc sửa bằng model. Xác nhận đề bắt đầu lượt mới. Không để model gọi model khác. Mỗi lần trả kết quả phải đối chiếu lại quyền, phiên bản và hạn. Không chờ provider khi đang giữ khóa DB.

### Ai xử lý từng nhánh?

| Tình huống | Điều phối và kết quả | Khi có lỗi |
|---|---|---|
| Ảnh B | Reader trích 42 và 16. Trẻ xác nhận B-v1. Planner đề xuất TAKE_END với hai fact. Validator tự tính 26, tách PLAN/CALC | Thiếu số thì hỏi lại. Planner đảo 16 − 42 hoặc kết quả về sau khi đổi đề thì loại bỏ |
| Chọn cộng hoặc tính ra 36 | Scorer đối chiếu từng bước. Tutor nhận giới hạn hỗ trợ và dữ kiện cần dùng. FE chỉ nhận hướng dẫn đã kiểm | Nếu output vượt mức, dùng mẫu đã duyệt hoặc dừng. Không gửi đáp án bước sau xuống máy |
| X1, X2 thử nghiệm | Backend chọn mẫu đã duyệt. FE hiển thị thao tác. Trò tìm lỗi mở sau bài, tách khỏi chấm điểm | Mẫu không khớp thì quay về chữ. Không sinh tự do lời giải sai |
| Chuẩn bị cặp, X4 | Task service xử lý hành động có chủ thể. Hướng dẫn mẫu theo checklist. Summary ghép câu từ sự kiện được phép | Không có sự kiện thì không kết luận đã làm. Gợi ý gia đình không tự tạo task |
| Hồ sơ và X5 | Worker kiểm grant, bộ quy tắc [19](19-practice-ranking.md) chọn bài. Trình bày lý do theo mẫu | Thiếu quyền cá nhân hóa thì chỉ cho ôn chung nếu được phép. Hết bài cho dừng |

**Giao diện tích hợp.** Trong một backend, A quản lý phiên ứng dụng, quyền, giao dịch và chặn kết quả cũ. B sở hữu adapter Reader và schema OCR. C quản lý trình tự gọi AI, gateway, Planner, Tutor, validator, scorer và ngân sách. B/C đo chất lượng từng bước theo [23](23-chia-task.md). Toán duyệt đáp án, QA giữ ca đối chứng. FE chỉ gửi thao tác, không tự xác nhận quyền hay năng lực. Xem [04](04-architecture.md) cho API, [05](05-data-and-memory.md) cho sơ đồ DB và [20](20-learning-harness.md) cho payload và ca M01–M16.

## Runtime theo workflow

```mermaid
flowchart TD
    A["Yêu cầu và phiên"] --> S["Quyền, consent, safety"]
    S --> R{"Workflow"}
    R --> L["Learning"]
    R --> T["Checklist mẫu"]
    R --> F["Fallback / người lớn"]
    L --> G["Gateway và kiểm tra"]
    T --> G
    G --> V{"Đủ căn cứ và an toàn?"}
    V -->|Có| H["Hướng dẫn một bước"]
    V -->|Chưa| F
    H --> U["Trẻ thử, hỏi thêm, dừng"]
```

Phụ huynh giao task/đọc dashboard đi qua Task Service/Parent Projection, không mặc định gọi LLM. Intent Router ưu tiên entrypoint và state: hỏi bài, checklist mẫu, task action hoặc báo cần giúp. Phân loại bằng rule trước, classifier nếu thực sự cần và còn budget. Safety routing luôn ưu tiên; không cho prompt tự mở workflow ngoài scope.

## Pipeline học tập

```mermaid
flowchart TD
    A["Ảnh hoặc chữ"] --> X["Chuẩn hóa đầu vào, đọc đề"]
    X --> Q{"Đề rõ và trong phạm vi?"}
    Q -->|Chưa| C["Bổ sung hoặc sửa đề"]
    C --> X
    Q -->|Có| K["Xác nhận đề ảnh"]
    K --> P["Hiểu quan hệ và lập cách giải"]
    P --> V["Kiểm dữ kiện, phép tính, đơn vị"]
    V --> H["Chọn mức gợi ý"]
    H --> T["Trẻ thử và phản hồi"]
    T --> H
```

Với chữ do trẻ nhập, coi nội dung nhập làm nguồn đề; hỏi xác nhận nếu normalization làm thay đổi ý nghĩa hoặc có điểm mơ hồ. Với ảnh, luôn xác nhận đề/version trước reasoning. Mỗi vòng H–T là một thao tác trẻ chủ động, có giới hạn lượt/quota và nút xem cách làm/dừng. Không tự chạy loop model đến khi “xong”.

### 1. Intake & media

- Frontend: trẻ chọn chữ hoặc ảnh một bài, có hướng dẫn cắt ảnh, tránh tên/mặt/địa chỉ; nếu từ chối consent/quyền ảnh, vẫn nhập chữ. Không tự tải ảnh nền.
- Backend: kiểm session/consent, ID upload đúng owner, MIME thật/kích thước, metadata, private lifecycle; ảnh lỗi không gửi provider. Giữ request id để retry.
- Normalize có giới hạn (resize/rotate nếu cần) sau khi xác minh, không sửa ảnh khiến mất dữ kiện. Không log pixel/raw text. Ghi metadata công nghệ tối thiểu.

### 2. Extraction (vision/OCR)

So sánh các lựa chọn trên cùng bộ mẫu (08):
- **Vision trực tiếp** đọc ảnh và trích đề có cấu trúc trong một call; đơn giản, có thể hiểu nhầm số/ký hiệu.
- **OCR + parser/text model** tách nhận diện ký tự khỏi diễn giải; dễ đo lỗi riêng nhưng thêm integration/latency, có thể mất cấu trúc toán.
- **Hybrid có điều kiện** dùng phương án khác cho ca khó đã định nghĩa. Chỉ thêm nếu cải thiện coverage/accuracy đủ so chi phí.

Không mặc định dùng OCR riêng, RAG hay fine-tuning. Chọn sau benchmark tiếng Việt, kiểm điều khoản dữ liệu provider, open-source chỉ khi chất lượng/nguồn lực phục vụ phù hợp.

Hợp đồng extraction (minh họa dữ liệu giả, schema thực phải versioned):

```json
{
  "stage": "problem_extraction",
  "extracted_text": "Có 12 chiếc bút, chia đều vào 3 hộp. Mỗi hộp có bao nhiêu chiếc?",
  "problem_type_candidate": "equal_groups",
  "facts": [
    {"id": "f1", "value": "12", "unit": "cái bút", "role": "total", "source_excerpt": "12 chiếc bút"},
    {"id": "f2", "value": "3", "unit": "hộp", "role": "group_count", "source_excerpt": "3 hộp"}
  ],
  "question": "Số bút trong mỗi hộp",
  "uncertain_fields": [],
  "requires_confirmation": true
}
```

Facts, số, đơn vị, nguồn/câu hỏi liên quan tới dữ liệu đọc được. Role/problem_type do model gợi ý, không là chân lý. Không coi confidence tự báo của model là xác suất độ đúng. Nếu chưa rõ, nêu đúng vị trí/giá trị cần bổ sung; không để model điền số hợp lý. Nếu có nhiều bài, hỏi chọn; ngoài scope thì hướng người lớn.

### 3. Problem confirmation và version

Trẻ nhìn thấy đề đọc được và chỗ chưa rõ; sửa hoặc chụp lại. Mỗi sửa tạo problem version mới, làm vô hiệu candidate solution cũ. Backend chỉ chuyển sang solution khi version hợp lệ được xác nhận (ảnh) hoặc chữ đủ dữ kiện. Model không tự gửi xác nhận thay người dùng.

Ví dụ thiếu số hộp → “Mình chưa đọc rõ có mấy hộp. Con chụp lại hoặc nhập số hộp nhé.” Nút xác nhận không tự điền số. Nếu trẻ xác nhận mà dữ kiện vẫn mâu thuẫn/thiếu, hỏi lại; thao tác xác nhận không thay thế kiểm tính đủ.

### 4. Problem understanding và solution planning

Sau confirmation, xây representation tối thiểu: problem_version, facts, goal, candidate type, quan hệ đã nêu, constraints. Phân biệt dữ kiện có trong đề với quan hệ suy ra từ đề. Với một số bài toán lời văn scope P0 có thể map vào template chuẩn: gộp/tách số lượng, nhóm bằng nhau, chia đều, so sánh hơn/kém. Hai bước chỉ mở khi template và validation được benchmark; không mặc định mọi dạng toán đều được hiểu.

Model có thể đề xuất candidate solution với answer, unit, công thức biểu diễn có cấu trúc, giải thích ngắn và tham chiếu fact IDs. Đây là artefact ứng dụng có thể kiểm tra, không yêu cầu lưu/private chain-of-thought, phân tích nội bộ dài hoặc coi reasoning text là bằng chứng đúng.

```json
{
  "stage": "candidate_solution",
  "problem_version": "p1",
  "template": "equal_groups",
  "operation": {"op": "divide", "left_fact": "f1", "right_fact": "f2"},
  "answer": {"value": "4", "unit": "cái bút/hộp"},
  "explanation": "Chia đều 12 chiếc bút vào 3 hộp.",
  "evidence_refs": ["f1", "f2"]
}
```

Đây là ví dụ logic, không phải code thực thi từ model. Backend xác minh schema, ID, lookup facts, supported op và role; không chạy eval/code/SQL từ output. Dữ liệu số dùng representation exact phù hợp scope (số nguyên/phân số nếu đã hỗ trợ), không dựa float tùy ý.

### 5. Verification

Tách các loại kiểm tra:
- **Định dạng:** schema, field bắt buộc, giới hạn độ dài, ref tồn tại đúng version.
- **Căn cứ:** dữ kiện/đơn vị/quan hệ khớp đề đã xác nhận; không có fact lạ, đúng câu hỏi cần tìm.
- **Phép tính:** evaluator allowlist (add/subtract/multiply/divide; hai bước khi đã hỗ trợ), kiểm chia 0, kiểu số, đơn vị; tính độc lập và so answer.
- **Ngữ nghĩa trong scope:** template fact roles và relationship hợp lệ; nếu không xác định được quan hệ đúng, không gọi phép tính đúng là đã giải đúng bài. Có thể dùng check model bổ sung khi được benchmark và còn budget; model tự nhận đúng không phải chứng minh.
- **Safety:** nội dung đầu ra, không hướng dẫn nguy hiểm, phán xét, lộ dữ liệu hoặc sửa quyền.

Lưu verification status: verified_in_scope, needs_clarification, unsupported, rejected, unavailable. verified_in_scope chỉ nói kết quả vượt các kiểm tra đã định nghĩa cho phạm vi, không bảo đảm mọi bài toán. Khi thiếu căn cứ hoặc validator bất khả dụng, không trình bày đáp án như chắc chắn. Có thể đưa câu hỏi làm rõ, gợi ý chung an toàn không khẳng định sai, hoặc nhờ người lớn.

Nếu lỗi schema/format có thể repair một lần trong budget; không tự đổi đề đã xác nhận, không dùng vòng lặp không giới hạn. Nếu muốn thêm nhiều model judge hoặc solver chuyên dụng, benchmark incremental lợi ích và latency/cost trước ADR.

## Pedagogy & guidance

Mục tiêu một bước dễ làm. Sử dụng plan đã kiểm tra hoặc gợi ý an toàn phù hợp scope. Nắm chỗ vướng theo lựa chọn của trẻ, attempt hiện tại và profile khai báo. Không gắn nhãn “trẻ yếu toán” hoặc suy diễn dài hạn.

| Mức | Hành vi | Ví dụ bài chia đều |
| --- | --- | --- |
| orientation | Nhắc điều cần tìm, hỏi trẻ chọn dữ kiện | “Có bao nhiêu bút tất cả? Có mấy hộp?” |
| concrete_hint | Chỉ một bước trực tiếp | “Chia đều nghĩa là các hộp có số bút như nhau. Con thử chọn phép tính.” |
| worked_example | Ví dụ tương tự số nhỏ, ghi rõ không phải đáp án | “6 bút chia 2 hộp bằng nhau, mỗi hộp 3 bút.” |
| explained_solution | Lời giải ngắn có ý nghĩa và đáp án đã kiểm | “12 : 3 = 4, nên mỗi hộp có 4 chiếc bút.” |

Khi trẻ thử trả lời, so với đáp án đã kiểm nếu câu trả lời có thể đối chiếu rõ; khi mơ hồ, hỏi lại chứ không kết luận sai/đúng. Phản hồi tập trung bước, không chê. Nếu trẻ yêu cầu xem cách làm thì cho thấy lời giải phù hợp dù chưa thử đủ lượt. Nếu trẻ đã hiểu hoặc muốn dừng, kết thúc. Có một câu kiểm tra hiểu nhẹ, tùy chọn (ví dụ “Nếu có 15 bút chia 3 hộp thì sao?” chỉ dùng dạng ví dụ được kiểm); không coi câu này là bài đánh giá chính thức.

```json
{
  "stage": "guidance",
  "problem_version": "p1",
  "solution_ref": "verified_solution_p1",
  "support_level": "concrete_hint",
  "message": "Chia đều nghĩa là mỗi hộp có số bút bằng nhau. Con thử chọn phép tính nhé.",
  "suggested_action": "try_answer",
  "evidence_refs": ["f1", "f2"],
  "requires_adult": false
}
```

Backend whitelist suggested_action theo stage/session và safety (try_answer, next_hint, view_solution, request_adult_help, end). Không biến field requires_adult hoặc evidence_refs do model tự sinh thành thông báo hay quyền; kiểm và hiển thị theo policy. Ghi message/solution_versions trong thời hạn phiên/hội thoại ở 05, chỉ giữ guidance event tối thiểu cho tiến độ.

## State machine session học

| Stage | Input | Output/transition |
| --- | --- | --- |
| waiting_input | Text/ảnh đã xử lý quyền | extraction hoặc validate_text |
| awaiting_confirmation | Đề ảnh/đề mơ hồ | Sửa/xác nhận; nếu còn mơ hồ, giữ stage |
| solution_pending | version hợp lệ | verified solution hoặc clarify/fallback |
| guiding | Chỗ vướng, attempt, xin thêm | Hint/giải thích, cập nhật support level/event; giữ guiding |
| completed | Kết thúc có phản hồi kiểm tra hiểu tùy chọn | Ghi event; không tự đổi task |
| ended | Dừng, mất quyền, hết phiên | Không xử lý mới; mở phiên khác nếu hợp lệ |
| safe_redirect/unavailable | Rủi ro hoặc lỗi kiểm tra | Fallback; không hiển thị output chưa kiểm tra, không tự resume |

Stage là thuộc tính trong session active (khác trạng thái tổng active/completed/ended ở 02). safe_redirect/unavailable là nhánh fallback; chỉ tiếp tục khi người dùng gửi thao tác mới hợp lệ, quyền/consent và policy được kiểm lại. Các transition bằng backend; sửa đề làm mất hiệu lực solution/hints liên quan. Revoke/expiry có thể kết thúc bất kỳ stage nào. Request id và version chống ghi lặp/đáp án cho đề cũ.

## Life Skills Workflow P0

Một template chuẩn bị cặp sách đã review. Dữ liệu phụ huynh/ trẻ nhập (danh sách môn/đồ) là thông tin, không phải chỉ dẫn quyền. Template xác định bước; AI khi cần diễn đạt ngắn hơn, đưa gợi ý trong bước và hỏi thiếu đồ. Không sinh task/tool/hành động ngoài template. Nếu gặp việc khác, hệ thống nói phạm vi còn giới hạn và hướng người lớn. Parent task state tách session; trẻ chủ động mở mẫu không nhất thiết tạo task.

## Context và prompt composition

Lớp policy/system versioned → workflow/stage và output contract → data context (nhóm tuổi, khai báo liên quan, confirmed problem/version, validated solution, vài lượt hiện tại, state) → user input tách vai trò. Không đưa toàn bộ profile/chat, family PII, nội dung từ trẻ khác hoặc hidden prompt. Prompt injection ngang lớp text/ảnh không có quyền đổi policy, mode, schema, source refs; output phải qua validator.

P0 không dùng RAG/vector DB cho cá nhân hóa, không train/fine-tune trên chat trẻ. Nếu sau này mở tài liệu học, xây corpus có quyền sử dụng, provenance và đánh giá retrieval riêng; không đồng nhất nguồn retrieved với lời giải đã đúng.

## Budget, cache, retry và latency

- Mặc định tối đa 2 lượt gọi model mỗi user turn, bao gồm classifier/repair nếu có; safety/model calls được tính vào budget. Không giới hạn số lần trẻ chủ động hỏi thấp một cách gây bế tắc, nhưng quota/config phải rõ; khi hết giải thích và hướng người lớn. Pipeline nhiều turn do child confirmation khác auto-loop.
- Timeout riêng stage trong SLO tổng, idempotent retry giới hạn/backoff với lỗi mạng phù hợp, ghi lần gọi/cost. Không retry nếu consent mất, input không hợp lệ hoặc rủi ro.
- Cache chỉ artifact hợp lệ trong đúng session/version/consent; xóa khi sửa đề, hết hạn, thu hồi/xóa. Không cache xuyên trẻ từ nội dung cá nhân.
- Đo p50/p95 theo extraction, solution/verification và guidance, cộng end-to-end (từ submit tới kết quả đã kiểm). Tách thời gian chờ trẻ xác nhận. Không trực tiếp stream output chưa kiểm tra; UI báo processing và cho hủy.
- Chi phí ước lượng = giá input/output token + chi phí vision/OCR/provider calls + retry + phần infra. Dùng bảng giá/usage thực tại thời điểm benchmark, không hardcode giả định; tổng hợp cost/session/family (08). Đặt quota sau số đo.

## Hợp đồng phân loại đề và điều phối

Sau xác nhận và trước khi hiển thị bước đầu, đối chiếu template, vai trò, độ khó đề/bước và rubric theo [17](17-math-assessment.md). Chỉ cho phép ghi bằng chứng nếu mapping hợp lệ. Đề có thể được hỗ trợ trong scope hướng dẫn nhưng chưa đủ điều kiện tính hồ sơ. Ghi thứ tự sự kiện khi nộp hoặc nhận gợi ý theo [18](18-learning-data.md). Agent, schema bổ sung, ngân sách và ca lỗi ở [20](20-learning-harness.md).

## Cập nhật hồ sơ năng lực (F15, B17)

Tổng hợp evidence là bước phụ sau khi phiên học hợp lệ chuyển completed, không làm gián đoạn phản hồi cho trẻ. LLM có thể gợi ý tag theo rubric versioned, nhưng service chỉ lưu observation sau khi kiểm version task/problem, skill/task mapping, correctness/validator, initial answer và support level. LLM không ghi snapshot, kết luận “giỏi/yếu” hoặc dùng confidence tự báo.

| Điều kiện evidence | Xử lý |
|---|---|
| Ảnh/đề chưa xác nhận hoặc extraction invalid | Không tạo competency observation |
| Đúng phạm vi, bước được map trước, đủ response quan sát | Tạo observation có provenance, support level, difficulty, scorer/rubric version |
| Đáp án AI sai/không kiểm được | Không dùng để đánh giá trẻ; ghi lỗi hệ thống riêng |
| Trẻ sai trước gợi ý, đúng sau một hint | Lưu hai kết quả riêng; thể hiện “cần gợi ý ở bước này”, không ghi là độc lập |
| Chỉ có một lần hoặc task không tương đương | Giữ lịch sử; profile status “chưa đủ dữ liệu” |
| Đủ bằng chứng/rule đã review | Profile service cập nhật snapshot versioned, cùng evidence refs; không tính một composite score |
| Parent/child báo sai/nguồn bị xóa | Cờ rà soát, invalidate snapshot/cache liên quan, re-evaluate theo policy |

Bộ phân loại evidence có thể dùng rule trước LLM; nếu dùng model, đánh giá riêng agreement/bias trước khi tự động hóa. Nội dung nhiệm vụ và trả lời trẻ không được dùng để huấn luyện model mà không có quyền/cơ sở riêng.

## Bộ artefact triển khai cần có

- Model/provider adapter, stage schemas, policy + template/guidance prompts versioned.
- Runner benchmark với dữ liệu giả, expected extraction/facts/solutions, rubric, latency/cost; holdout.
- Typed validator/evaluator allowlist, session state, feature flags/kill switch, fallback templates đã review.
- Logging metadata, trace ID, error code, consent/revoke checks; không raw prompt/chat/ảnh trong log.
- Test ứng dụng về xác nhận version, duplicate requests, injection, timeout/repair, scope và no-unverified-output. Review kết quả ở 06/08 trước pilot.

Tất cả artefact là đầu việc đề xuất, chưa tồn tại được xác minh trong ZIP. 
