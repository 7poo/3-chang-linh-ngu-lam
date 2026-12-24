# ADR-003 đến ADR-005 — Stack, phiên và cấp quyền, lưu trữ và xóa (B03b)

**Trạng thái: ĐỀ XUẤT.** Chưa được người có thẩm quyền duyệt, chưa có benchmark, chưa có mã máy chủ tương ứng. Chưa có người kiểm C ký (phiếu B03b ghi "Kiểm C"). Mọi con số hạn và ngưỡng dưới đây là đề xuất, chờ duyệt cùng [06](../06-safety-and-privacy.md) và [09](../09-decisions-and-open-questions.md). Căn cứ: [04](../04-architecture.md), [05](../05-data-and-memory.md), [06](../06-safety-and-privacy.md), [18](../18-learning-data.md), [24](../24-ke-hoach-nguoi-a.md). Hợp đồng API đi kèm: [openapi/lac.yaml](../openapi/lac.yaml).

Chủ sở hữu quyết định: **Người A** (backend, dữ liệu) soạn và bảo vệ; **người kiểm C**; **người phụ trách quyền riêng tư/pháp lý** duyệt ADR-004 và ADR-005 trước khi có dữ liệu trẻ thật. Tên người cụ thể do PO điền khi duyệt.

## Sơ đồ ranh giới dữ liệu

```mermaid
flowchart LR
    BR["Trình duyệt trẻ / phụ huynh<br/>chỉ cookie phiên, không giữ khóa"] -->|HTTPS| API["Next.js route handlers<br/>kiểm Principal mọi route"]
    API --> SVC["Module trong một tiến trình:<br/>auth, tasks, media, consent, learning, summary, agent"]
    SVC --> DB[("SQLite node:sqlite<br/>dữ liệu giả ở dev/test")]
    SVC --> OBJ[("Thư mục ảnh riêng, ngoài public/<br/>TTL ngắn")]
    SVC -->|chỉ qua gateway, mặc định mock| PROV["Nhà cung cấp AI<br/>không nhận id gia đình/trẻ"]
    JOB["Job nền trong tiến trình<br/>hết hạn, xóa, tombstone"] --> DB
    JOB --> OBJ
```

Ranh giới: (1) trình duyệt không bao giờ quyết định quyền; (2) nhà cung cấp AI chỉ nhận nội dung tối thiểu của một yêu cầu, không nhận định danh; (3) ảnh nằm ngoài thư mục phục vụ công khai; (4) mọi truy cập dữ liệu trẻ đi qua `requirePrincipal`.

## ADR-003 — Stack và triển khai

**Bối cảnh.** [04](../04-architecture.md) liệt kê TypeScript, Next.js, PostgreSQL, object storage S3 là ứng viên. Đội cần chạy được từ checkout sạch, không gói npm bổ sung, dữ liệu giả ([24](../24-ke-hoach-nguoi-a.md)).

**Quyết định đề xuất cho MVP.**
- Một ứng dụng Next.js (TypeScript) trong `web/`, modular monolith: máy chủ ở `web/server/<module>/`, route ở `web/app/api/<module>/**`. Không microservice.
- CSDL: `node:sqlite` tích hợp sẵn của Node (đang chạy với Node 24), một tệp (`LAC_DB`, `:memory:` cho test). Migration là file SQL đánh số, chỉ thêm, không sửa.
- Ảnh: thư mục riêng trên đĩa ngoài `public/`, lớp truy cập `server/media` che phía sau để đổi sang kho S3 tương thích mà không đổi route.
- Job nền: bộ hẹn giờ trong tiến trình đọc hàng đợi trong DB, idempotent.
- AI: qua gateway, nhà cung cấp mặc định là mock. Test không gọi nhà cung cấp thật.
- Triển khai: dev và demo chạy cục bộ hoặc một máy ảo/container, một tiến trình, một đĩa bền. Staging/prod chỉ sau khi được duyệt ADR-005 và có người trực. Không triển khai tự động từ agent.

**Lý do.** Không phụ thuộc dịch vụ ngoài, kiểm thử nhanh, giao dịch ACID đủ cho máy trạng thái task và sổ cái đồng ý.

**Giới hạn đã biết.** Một ghi đồng thời, không scale ngang, sao lưu là sao chép tệp có kiểm soát, tính ổn định của `node:sqlite` còn thử nghiệm ở một số bản Node. Không dùng cho pilot nhiều gia đình thật.

**Đường chuyển sang PostgreSQL.**
1. Truy cập DB chỉ qua `getDb()` và các hàm repository trong từng module, không SQL rải trong route.
2. SQL viết phần chung (kiểu TEXT/INTEGER, `CHECK`, khóa ghép) và tránh tính năng riêng của SQLite. Thời gian lưu UTC dạng ISO, id ngẫu nhiên.
3. Migration dùng cùng thứ tự số. Thêm bộ chạy Postgres song song, chạy cùng bộ test (cùng ca M09–M14 ở [20](../20-learning-harness.md)).
4. Chuyển dữ liệu: xuất theo bảng, nạp, đối chiếu số dòng và khóa, áp lại danh sách tombstone trước khi mở truy cập.
5. Khi cần: PostgreSQL (nhiều gia đình thật, nhiều tiến trình, backup liên tục) và kho S3 cho ảnh.

**Phương án dự phòng.** (a) Nếu `node:sqlite` không ổn định: dùng PostgreSQL cục bộ (container) ngay, chấp nhận thêm phụ thuộc. (b) Nếu Next.js route handler vướng giới hạn: tách `web/server` thành dịch vụ Node riêng, hợp đồng OpenAPI giữ nguyên. (c) Nếu đĩa bền không có: dùng PostgreSQL được quản lý, bỏ tệp ảnh, ảnh chỉ giữ trong bộ nhớ trong khi xử lý.

**Điều kiện đổi quyết định.** Đổi sang PostgreSQL khi một trong các điều kiện đúng: có hơn một gia đình thật; cần hơn một tiến trình ứng dụng; cần sao lưu theo thời điểm; đo thấy khóa ghi gây trễ vượt mục tiêu ở [08](../08-evaluation-and-demo.md); yêu cầu pháp lý về nơi lưu trữ không đáp ứng được bằng đĩa đơn. Đổi stack web khi đội không còn năng lực Next.js. Mỗi lần đổi cần ADR mới ghi đè, không sửa lặng lẽ.

## ADR-004 — Phiên, danh tính và cấp quyền

**Quyết định đề xuất.**
- **Cookie phiên**: tên `lac_session`, `HttpOnly`, `Secure` (trừ localhost dev), `SameSite=Lax`, chỉ chứa mã ngẫu nhiên. Server lưu băm mã (`token_hash`), không lưu mã thô. Thêm `X-CSRF-Token` cho mọi phương thức đổi dữ liệu. Trình duyệt không giữ chat nhạy cảm ở local storage trên thiết bị chung ([04](../04-architecture.md)).
- **Principal do server suy ra**: `{familyId, role, childId?, sessionId, purposes[], accessEpoch}` từ bảng phiên. Hàm `requirePrincipal(req, {role, purpose})`. Client không gửi và server không đọc `familyId`, `role`, `purposes`, `accessEpoch` từ body, query, header. Trường tự khai bị `422 scope_not_accepted`. Id trong đường dẫn chỉ là tham chiếu, luôn đối chiếu với Principal. Ngoài phạm vi trả 404, sai vai trò trong phạm vi trả 403.
- **Hai loại phiên**: phụ huynh (tạo bằng đăng nhập, nhà cung cấp danh tính chọn riêng, MVP dùng bộ giả) và trẻ (do phụ huynh đã re-auth cấp, một trẻ, có hạn, thu hồi được). Phiên trẻ không bao giờ nâng thành phiên phụ huynh.
- **Re-auth**: cửa sổ ngắn (đề xuất 10 phút) cho cấp phiên trẻ, đổi đồng ý, yêu cầu xóa.
- **`access_epoch`**: số nguyên đơn điệu theo (family, child). Tăng khi thu hồi/đổi đồng ý, thu hồi phiên, xóa. Mọi kết quả dẫn xuất, job và cache mang epoch lúc tạo. Lúc đọc/ghi so với epoch hiện hành, lệch thì bỏ. Kết quả AI hoàn tất muộn phải qua kiểm này trước khi hiển thị hoặc ghi ([04](../04-architecture.md), [18](../18-learning-data.md) mục 6).
- **Khóa ghép**: mọi bảng cá nhân mang S = (family_id, child_id) trong khóa ngoại ([05](../05-data-and-memory.md)). Đây là lớp phòng thủ thứ hai sau Principal.
- **Gửi lại**: `Idempotency-Key` hoặc `client_action_id`, ghi cùng giao dịch với đổi trạng thái. **Version**: `expected_version`, lệch trả 409 `version_conflict`.
- **Quy tắc bất biến**: LLM, agent không cấp quyền, không xác nhận hoàn thành. Chỉ phụ huynh `parent_confirm`.
- Giới hạn tốc độ đăng nhập và các route AI (429).

**Phương án dự phòng.** Nếu cookie không dùng được (nhúng khác miền): token ngắn hạn gửi header, vẫn băm phía server, vẫn không lưu ở local storage. Nếu nhà cung cấp danh tính ngoài chưa chốt: giữ bộ đăng nhập giả ở dev, khóa tính năng với dữ liệu thật.

**Điều kiện đổi.** Thay cơ chế khi threat model (B05) tìm ra lỗ hổng; khi cần đăng nhập nhiều thiết bị cho phụ huynh; khi người rà soát pháp lý yêu cầu xác minh người giám hộ mạnh hơn. Cần ADR mới và chạy lại bộ ca cross-family, cross-child, cross-role.

## ADR-005 — Lưu trữ, xóa và khôi phục

**Quyết định đề xuất** (con số theo [05](../05-data-and-memory.md), còn chờ duyệt):

| Dữ liệu | Hạn đề xuất | Ghi chú |
|---|---|---|
| Ảnh đề | tối đa 24 giờ, vùng cách ly trước khi xác minh | Không URL công khai. Dừng cấp URL mới khi thu hồi |
| Đề và lời giải | 30 ngày | Dẫn xuất không vượt hạn nguồn |
| Hồ sơ năng lực, gợi ý | trần 90 ngày nhưng không vượt hạn nguồn, hết ngay khi mất đồng ý | Chuỗi phụ thuộc đề thì tối đa 30 ngày |
| Sự kiện task, đồng ý, audit | theo chính sách riêng, tối thiểu, không chứa nội dung chat | Sổ cái đồng ý chỉ thêm |
| Sao lưu | tối đa 30 ngày | Khi khôi phục phải áp lại tombstone |

- **Xóa**: yêu cầu xóa (phụ huynh re-auth) tạo `deletion_request` và tăng `access_epoch` ngay để chặn đọc. Job xóa dữ liệu hoạt động trong mục tiêu 7 ngày, idempotent, có retry giới hạn, trạng thái `received → in_progress → completed | failed_retrying`. Xóa nguồn thì dẫn xuất phụ thuộc cũng mất hiệu lực và không tái sinh. Cache, lượt gợi ý cá nhân bị vô hiệu.
- **Tombstone tối thiểu**: chỉ giữ mã tham chiếu đã băm và thời điểm xóa, đủ để áp lại sau khôi phục. Không giữ nội dung. Thiết kế chi tiết còn mở ([05](../05-data-and-memory.md) dòng về suppression).
- **Khôi phục**: quy trình: dừng phục vụ, nạp bản sao lưu, **áp lại toàn bộ tombstone và thu hồi đồng ý trước khi mở truy cập**, tăng epoch, kiểm bằng ca "xóa rồi khôi phục không thấy dữ liệu cũ" ([06](../06-safety-and-privacy.md), bảng Delete/restore). Chưa thử trong repo này.
- **Nhà cung cấp AI**: chỉ chọn nhà cung cấp có điều khoản không huấn luyện bằng dữ liệu và hỗ trợ xóa. Kiểm trước pilot. Mặc định MVP là mock.
- **Vị trí dữ liệu**: chưa quyết định. Cần người rà soát pháp lý xác định (chuyển dữ liệu ra nước ngoài, [06](../06-safety-and-privacy.md)).

**Phương án dự phòng.** Nếu job xóa lỗi kéo dài: kill switch tắt tính năng ảnh/hồ sơ, giữ chặn đọc bằng epoch, cảnh báo người trực. Nếu không áp được tombstone khi khôi phục: không mở truy cập, giữ ở chế độ chỉ phụ huynh quản trị.

**Điều kiện đổi.** Đổi hạn lưu khi người duyệt pháp lý hoặc [09](../09-decisions-and-open-questions.md) quyết định khác; đổi cơ chế sao lưu khi chuyển sang PostgreSQL; đổi nhà cung cấp AI khi điều khoản không còn đáp ứng.

## Việc còn mở và giả định chưa kiểm

- Chưa có benchmark, chưa thử khôi phục, chưa có threat model B05, chưa có người duyệt.
- OpenAPI dùng tiền tố `/api` thay `/api/v1` của [04](../04-architecture.md) và gom route theo module [24](../24-ke-hoach-nguoi-a.md). Hai tài liệu cần đối chiếu khi chốt.
- Mã nhà cung cấp danh tính, giá trị hạn re-auth, tên mục đích đồng ý (`photo_processing`, `learning_profile`, `practice_personalization`) là đề xuất.

## ADR-006 (vòng 4): vòng đời dữ liệu chấm, mốc thu hồi, khóa phiên đổi danh tính

- Dữ liệu chấm trên sự kiện attempt (`study_events.graded_step`, `graded_outcome`, `graded_hash`) và dấu vân tay yêu cầu (`req_hash`) là dữ liệu mục đích `learning_profile`. Băm đáp án KHÔNG được coi là ẩn danh. Không lộ qua API nào; chỉ dùng để đối chiếu đáp án gửi sau và để so Idempotency-Key.
- Lưu giữ: tồn tại cùng sự kiện (xóa theo phiên khi hết hạn, xóa khi xóa media/toàn bộ). Xóa mục đích `learning_profile` hoặc `child_all` chạy bước `learning`: xóa `lrn_*`, đặt NULL các cột chấm, và ghi mốc `learning_revocations.revoked_at` theo trẻ. Bước `learning` chưa xong nếu còn cột chấm (kiểm hậu điều kiện).
- Sự kiện/phiên có trước mốc không được ghi lại vào hồ sơ (409 `evidence_revoked`); bằng chứng mới sau mốc (dựa đồng hồ máy chủ) ghi bình thường. Giới hạn: so sánh theo đồng hồ máy chủ, cùng mili-giây với mốc coi là trước.
- "Lần đầu" do máy chủ quyết định từ lịch sử attempt đã chấm theo (phiên, bước, đề); attempt đã chấm chưa vào hồ sơ được ghi trước khi ghi lần hiện tại.
- Migration 820 dựa so sánh thời gian nên không sửa; migration 850 bổ sung không dựa thời gian: hủy mọi job còn queued/running tại lúc nâng cấp (hướng an toàn, job hợp lệ phải enqueue lại).
- FE (R4-01): khi cookie đổi vai trò/gia đình ở tab khác, tab khóa ở màn "Phiên đã thay đổi" và đòi nhập lại PIN; không tự nhận danh tính mới. Giới hạn: tải lại trang là một phiên tab mới nên nhận cookie hiện có (cookie là căn cứ xác thực duy nhất).

### ADR-006 (vòng 5): thế hệ bằng chứng, quyền lưu bằng chứng, gửi bù, khóa tab qua F5, nâng cấp 850

- **Thế hệ thu hồi đơn điệu (R5-01/R5-04).** Bảng `evidence_generations(child_id, generation)` (migration 860). Xóa hồ sơ học tập (`learning`) và xóa media (`media`) tăng thế hệ của trẻ. Phiên và sự kiện học ghi `generation` lúc tạo. `/api/learning/events` chỉ nhận bằng chứng có thế hệ bằng thế hệ hiện hành; kiểm TRƯỚC mọi nhánh hạ cấp (`unverified`). Không còn so sánh đồng hồ: đồng hồ lùi hoặc cùng mili-giây không đổi kết quả. `learning_revocations.revoked_at` giữ chỉ để tham khảo, không dùng để quyết định.
- **Mất phiên nguồn (R5-01).** Khi `study_session` đã bị xóa mà thế hệ của trẻ > 0 thì không chứng minh được bằng chứng thuộc thế hệ hiện hành: 409 `evidence_revoked`. Thế hệ 0 và không có phiên: vẫn là `unverified` (chưa từng có thu hồi, không có gì để khôi phục).
- **Tách quyền hướng dẫn khỏi quyền lưu bằng chứng (R5-02).** `study_events.profile_eligible` / `study_sessions.profile_eligible` = quyền `learning_profile` đang bật lúc TẠO. Tắt quyền: vẫn học tiếp bằng `guidance` nhưng máy chủ không lưu bản chấm (`graded_*`) và đánh dấu không đủ điều kiện; sau khi cấp lại quyền, gửi quan sát cho sự kiện đó bị 409 `evidence_ineligible`. Chỉ lần thử tạo sau khi cấp lại vào hồ sơ.
- **Gửi bù (R5-05).** Các attempt đã chấm chưa vào hồ sơ được ghi theo seq trong cùng giao dịch. Lần đã chấm đến sau khi cơ hội đã đóng bởi lần đúng đứng trước được ghi như lần ôn (`allowAfterClose`, chỉ cho bằng chứng do máy chủ chấm và quan sát còn hiệu lực): không đổi quan sát, không 409, không rollback. Ba chuỗi đã có test: sai→đúng, đúng→đúng, sai→đúng→đúng.
- **Khóa tab qua F5 (R5-03).** Danh tính tab (vai trò, gia đình, trẻ, epoch=hạn phiên) lưu ở `sessionStorage` của TAB (khóa `lac-tab-identity`), không phải localStorage. Khi tải lại/mở URL trực tiếp, nếu cookie hiện tại khác vai trò, gia đình hoặc trẻ so với danh tính đã lưu thì vào thẳng "Phiên đã thay đổi" và đòi PIN; danh tính cũ được giữ nên F5 tiếp theo vẫn khóa. Cùng vai trò, gia đình, trẻ nhưng khác hạn phiên (cùng một người đăng nhập lại) được nhận, không khóa nhầm. Tab chưa từng có danh tính nhận cookie hiện tại. Đường thoát: nút "Nhập mã PIN" (đăng nhập xóa danh tính cũ rồi nhận danh tính mới) và "Về trang chủ". Đăng xuất/phiên hết hạn xóa danh tính tab. Kiểm bằng `e2e/round5.e2e.py` (hai gia đình, nhiều tab, F5, URL trực tiếp, nhập lại PIN). Giới hạn: người dùng xóa sessionStorage hoặc mở tab mới là tab chưa có danh tính.
- **Nâng cấp 850 (R5-06).** Migration 850 hủy mọi job `queued/running` tại lúc áp dụng (không đổi migration cũ). Với CSDL đang chạy: quy trình là (1) dừng nhận việc mới, (2) drain hàng đợi (chờ job hoàn tất hoặc hủy chủ động), (3) mới áp dụng 850 trở đi, (4) tạo lại job cần thiết bằng mã mới (có `purpose_version`). Migration 860 chỉ thêm cột/bảng, an toàn khi chạy sau 850. Trẻ đã có mốc thu hồi ở 840 được khởi tạo thế hệ 1 nên mọi phiên/sự kiện cũ (thế hệ 0) bị coi là bằng chứng cũ.

### ADR-006 (vòng 6): bằng chứng gắn lần cấp quyền (grant), khóa tab theo chủ thể, xóa media và dữ liệu dẫn xuất

- **Bối cảnh.** R6-01..R6-04 cùng gốc: bằng chứng chưa gắn chặt vào lần cấp quyền learning_profile; thu hồi không tăng thế hệ, eligibility chỉ đọc bảng consents, migration 860 mặc định tin dữ liệu cũ.
- **Quyết định.**
  1. Bảng `learning_grants` (migration 870): mỗi lần cấp sinh grant mới, tối đa một grant mở mỗi trẻ. Thu hồi, xóa hồ sơ học tập, xóa media, xóa toàn bộ đều đóng grant và tăng `evidence_generations` trong cùng giao dịch (xóa khi quyền còn bật thì mở grant mới).
  2. `study_sessions`, `study_events`, `lrn_attempts`, `lrn_observations` ghi `grant_id` (và thế hệ) lúc tạo. Đủ điều kiện hồ sơ = grant đang mở VÀ phiên hiện tại (đọc lại DB) có purpose learning_profile; không thì không lưu `graded_*`, `req_hash`, detail đúng/sai. Verify chỉ nhận khi grant_id của bằng chứng = grant hiện hành và thế hệ khớp, ngược lại 409 evidence_revoked.
  3. Mức hỗ trợ chỉ tính sự kiện cùng grant và thế hệ hiện hành.
  4. Dữ liệu lịch sử trước 870 có `grant_id` NULL: không chứng minh được quyền lúc tạo, nên verify hạ xuống 'supporting' (không vào mẫu chuẩn). Quan sát đã có trong hồ sơ trước 870 được giữ nguyên (đã qua kiểm của phiên bản đó); giới hạn đã biết, phụ huynh có thể xóa hồ sơ học tập để dọn.
  5. R6-05: cơ hội đã đóng không bị `upsertObservation` sửa; lần gửi bù/ôn sau đó chỉ thêm lần thử.
  6. R6-06: tab nhận cookie mới nếu cùng chủ thể (vai trò, gia đình, trẻ), kể cả hạn phiên khác (ba mẹ đăng nhập lại không bị khóa nhầm). Tab mới hoặc mất danh tính lưu không tự nhận cookie ba mẹ khi đang ở khu của con: phải nhập PIN.
  7. R6-07 (chọn): xóa media XÓA luôn lần thử, cơ hội, quan sát, tranh chấp và ảnh chụp hồ sơ dẫn xuất từ các phiên hỏi bài bị xóa, vì quan sát valid_bank không còn truy được về phiên nguồn. Dữ liệu học tập từ phiên khác không có (media xóa mọi phiên của trẻ).
- **Hệ quả.** Quyền cấp lại không làm sống lại bằng chứng cũ; xóa media làm mất lịch sử quan sát (người dùng được báo ở màn xóa).

### ADR-006 (vòng 7): phạm vi bằng chứng dùng chung cho đường đọc, dữ liệu lịch sử bị từ chối, dọn dữ liệu mồ côi, khóa tab theo PIN

- **Bối cảnh.** Vòng 6 sửa đường GHI theo grant; R7-01..R7-05 nằm ở đường ĐỌC và dữ liệu cũ: hồ sơ, truy vết, tranh chấp, tổng hợp attempt không lọc grant/thế hệ; cơ hội và quan sát bị dùng lại giữa các grant; attempt lịch sử bị ghi dạng `supporting` và làm lệch phiên bản đề; xóa media/hồ sơ bỏ sót dữ liệu dẫn xuất; tab mới tự nhận cookie ba mẹ.
- **Quyết định.**
  1. Migration 880: view `evidence_in_scope` (quan sát) cùng `evidence_in_scope_attempts/_opportunities/_problem_versions/_disputes/_grants`. Một bản ghi chỉ trong phạm vi khi `grant_id` của nó là grant ĐANG MỞ của trẻ, thế hệ của nó bằng thế hệ grant và thế hệ hiện hành, và cơ hội cùng grant. `grant_id` NULL hoặc grant đã đóng nằm ngoài phạm vi. MỌI truy vấn đọc `lrn_*` trong `server/learning` đi qua các view này (dựng hồ sơ, truy vết, chiếu Dấu chân, tranh chấp/khôi phục, tổng hợp attempt, upsert quan sát). Ngoại lệ (tra khóa idempotency, nhân bản khi supersede, loại bỏ, dọn hết hạn, purge) phải ghi chú `scope-exempt`; test cấu trúc (`tests/server-round7.test.ts`) quét mã để buộc điều này.
  2. `lrn_problem_versions` và `lrn_opportunities` có `grant_id`. Thu hồi rồi cấp lại: bản ghi phiên bản đề của grant cũ được "nghỉ hưu" (đổi khóa `problem_version_id` thêm hậu tố `#retired:<id>`) và grant mới tạo bản ghi riêng, nên cơ hội, lần thử và quan sát là MỚI, không dùng lại id cũ. Ghi khi không có grant mở: 409 `evidence_revoked`.
  3. R7-02: attempt lịch sử (sự kiện không có `grant_id`) bị từ chối 409 `evidence_legacy`, không ghi gì (kể cả dạng `supporting`), nên không tạo `problem_version` làm lệch 409 `problem_mismatch` cho attempt hợp lệ sau. Hệ quả: phụ huynh không thấy bằng chứng lịch sử trong hồ sơ; chỉ bằng chứng mới sau khi nâng cấp được tính.
  4. R7-03: xóa media xóa MỌI dữ liệu dẫn xuất của trẻ (không dựa vào việc `study_sessions` còn tồn tại, nên cả quan sát mồ côi). Migration 880 dọn quan sát/lần thử/cơ hội/phiên bản đề mồ côi hiện hữu (phiên nguồn đã mất và không thuộc grant đang mở). Hậu điều kiện của bước `media` đếm cả `lrn_*`; còn sót thì bước chuyển `failed` (`residual_data`) thay vì báo done.
  5. R7-04: xóa `learning_profile` đặt NULL cả `study_events.detail` ok/wrong (giữ sự kiện cho hướng dẫn); hậu điều kiện bước `learning` kiểm cả trường này.
  6. R7-05: cờ `lac-tab-pin` trong `sessionStorage` của TAB, chỉ đặt sau đăng nhập/đăng ký PIN thành công. Tab chưa có danh tính (mới mở hoặc mất storage) KHÔNG tự nhận cookie ba mẹ ở bất kỳ đường dẫn nào, kể cả mở thẳng `/phu-huynh/...`; phải nhập PIN một lần mỗi tab (cờ chỉ có tác dụng ở khu ba mẹ). Trẻ -> trẻ khác cùng gia đình được nhận thẳng cả khi resync lẫn F5.
- **Hệ quả và giới hạn.** Dữ liệu của hai grant xen kẽ trên cùng cơ hội trước 880 (lỗi cũ) nằm ngoài phạm vi và không phục hồi. Dọn mồ côi trong 880 xóa không hoàn tác. Ba mẹ mở tab mới phải nhập PIN thêm một lần dù cookie còn hạn. Chưa kiểm trên thiết bị thật hay nhiều trình duyệt ngoài Chrome.

### ADR-006 (vòng 8): sửa trực tiếp migration 880 (tiền phát hành), tách phiên bản đề theo grant, tập mã `detail`, cờ PIN gắn danh tính

- **Quyết định về migration.** Ứng dụng CHƯA từng triển khai và không có DB thật cần giữ, nên migration 880 (tiền phát hành, cùng 800-870) được SỬA TRỰC TIẾP để đúng từ gốc thay vì thêm migration 890 vá lỗi; checksum sinh lại bằng `npm run db:gen`. Từ phát hành đầu tiên trở đi quy tắc cũ có hiệu lực lại: migration đã áp dụng không được đổi nội dung. Các test nâng cấp (DB 850/870 có dữ liệu rồi `migrate`) vẫn giữ và chạy trên 880 mới; không test nào bị xóa hay nới.
- **R8-01.** 880 tách `lrn_problem_versions` theo grant: mỗi cặp (phiên bản đề, grant của cơ hội) có một dòng; dòng gốc giữ cho grant đang mở (nếu không có thì grant nhỏ nhất), grant khác nhận bản sao với `problem_version_id` gắn `#retired:<id>` (cùng quy ước với `recordObservation`), cơ hội chuyển sang bản sao cùng grant. Dọn mồ côi tính theo CƠ HỘI (phiên nguồn mất VÀ grant không mở) sau khi tách, nên không xóa nhầm bằng chứng grant mở. View `evidence_in_scope_opportunities` buộc phiên bản đề cha cùng grant.
- **R8-02.** `detail` có tập mã cố định theo loại sự kiện (xem OpenAPI); mã ngoài tập: 422. Thiếu grant: không lưu detail của attempt. Xóa hồ sơ học tập đặt NULL mọi detail của attempt; hậu điều kiện kiểm `type='attempt' AND detail IS NOT NULL`. Hệ quả: FE/test dùng mã ngoài tập (vd `x`, `step_1`) phải đổi sang mã trong tập.
- **R8-03.** Phiên bản đề của grant hiện hành mà còn cơ hội/quan sát/lần thử ngoài phạm vi (khóa duy nhất `lrn_obs_one_current`, `attempt_no`, `(pv_id, step_key)` bị chiếm) được nghỉ hưu như phiên bản đề của grant khác; bằng chứng mới nằm ở bản ghi mới. Dòng ngoài phạm vi không bị sửa/xóa (chỉ xóa qua purge).
- **R8-04.** `verify` từ chối trước mọi ghi: `eventSeq` không có trong phiên: 404; sự kiện không phải attempt của đúng phiên bản đề: 409 `event_mismatch`.
- **R8-05.** Cờ `lac-tab-pin` là JSON `{familyId, epoch = hạn phiên ba mẹ}`; chỉ tính khi khớp gia đình và hạn phiên của cookie hiện tại ("1" trần hoặc hỏng là không có). Xóa khi giao máy, đăng xuất, mất phiên, hoặc bị khóa; cập nhật hạn khi cùng ba mẹ gia hạn trong tab. Vừa nhập PIN trong tab thì được nhận ngay bằng cờ trong bộ nhớ (không phụ thuộc storage). Storage bị chặn: đăng nhập vẫn vào được; F5 khóa (an toàn) kèm thông báo nêu rõ nguyên nhân.
- **R8-06.** 880 gán grant bằng bảng tạm có khóa chính + `UPDATE ... FROM`, không dùng truy vấn con tương quan; thêm chỉ mục cho khóa ngoại con (`lrn_observations.initial_attempt_id/post_attempt_id`, `lrn_disputes.observation_id`, `lrn_snapshot_sources.observation_id`) vì thiếu chúng mới là nguyên nhân bậc hai thật (xóa một lần thử quét toàn bảng quan sát). Đo: xem báo cáo vòng 8.
- **Giới hạn.** Dữ liệu lệch nằm ngoài phạm vi vẫn tồn tại trong DB tới khi purge/hết hạn. Cờ PIN không phải bằng chứng quyền ở máy chủ (quyền thật do cookie và máy chủ quyết định). Chưa kiểm trình duyệt ngoài Chrome hay thiết bị thật.

### ADR-006 (vòng 9): nguồn của từng lần thử, khóa phiên bản đề hỗ trợ, làm sạch detail mọi loại sự kiện, cờ PIN theo cookie, sửa trực tiếp 880 lần nữa

- **Quyết định về migration (R9-05).** Vẫn tiền phát hành: chưa có DB thật nào đã áp dụng 880 cũ cần bảo tồn (không có bản triển khai, chỉ DB giả của test/e2e dựng lại từ đầu). Vì vậy sửa THẲNG 880 (và không cần 860/870) thay vì thêm 890, sinh lại checksum bằng `npm run db:gen`; không viết đường nâng cấp từ 880 cũ. Hệ quả chấp nhận: một DB giả đã chạy 880 cũ sẽ báo "đã áp dụng nhưng nội dung bị đổi" và phải xóa/dựng lại (`LAC_DB` mới). Ngay khi có bản phát hành đầu tiên hoặc DB cần giữ, quy tắc "migration đã áp dụng không được đổi" có hiệu lực và mọi sửa tiếp theo là migration mới. `tests/server-round9.test.ts` kiểm checksum module sinh khớp từng file .sql.
- **R9-01.** View `evidence_in_scope` (880) buộc `initial_attempt_id` và `post_attempt_id` (khi có) trỏ tới lần thử nằm trong `evidence_in_scope_attempts` CÙNG cơ hội và CÙNG grant với quan sát. Quan sát của G2 tham chiếu lần thử của G1 đã thu hồi (dữ liệu lịch sử hỗn hợp) bị loại khỏi hồ sơ/truy vết; bản ghi vẫn nằm ngoài phạm vi và bị phiên bản đề "nghỉ hưu" khi học tiếp (R8-03). Chưa tái hiện được luồng ghi mới tự tạo trạng thái này.
- **R9-02.** Bằng chứng chỉ ở dạng hỗ trợ (`unverified` và hai nhánh hạ cấp trong `verify.ts`) dùng `problemVersionId` dạng `<id>#support:<itemKey>`, khác khóa của bài chuẩn; kiểm "đã chấm" và "gửi bù" bỏ qua phiên bản đề hỗ trợ. Giới hạn: dữ liệu hỗ trợ và bài chuẩn của cùng sự kiện có thể cùng tồn tại ở hai phiên bản đề; hồ sơ chỉ tính nguồn `valid_bank`.
- **R9-03.** Tập mã `detail` dùng chung (`server/learning/detail-codes.ts`) cho đường ghi, đường xóa và hậu điều kiện. Xóa hồ sơ học tập NULL mọi detail không thuộc tập hướng dẫn được giữ của loại sự kiện (kể cả hint/solution_viewed/stopped/started mang mã lạ lịch sử); hậu điều kiện bước `learning` đếm cùng tiêu chí.
- **R9-04.** `adoptCookie` nhận thêm hạn phiên của cookie và cờ "tab đã nhập PIN cho GIA ĐÌNH này" (`hasPinForFamily`). Tab đã có danh tính ba mẹ mà cookie hiện tại có hạn phiên KHÁC danh tính lưu chỉ được nhận khi cờ PIN của tab khớp cookie đó HOẶC ít nhất đúng gia đình (cùng ba mẹ đăng nhập lại ở nơi khác, giữ hành vi R6-06 và `e2e/round5`); thiếu cờ (bị xóa, mất storage, giao máy) hoặc cờ của gia đình khác thì khóa và đòi PIN. Cùng cookie (F5 thường) thì nhận. Giới hạn đã biết: cờ theo gia đình không phân biệt được người cầm tab trên thiết bị dùng chung khi tab vẫn còn cờ; khi tab nhận cookie mới của cùng ba mẹ thì cờ được cập nhật hạn (`refreshPinEpoch`). Kiểm bằng `e2e/round9.e2e.py` (nhiều tab cùng context).

### ADR-006 (vòng 10): chuẩn hóa phiên bản đề, nhất quán kết quả quan sát, đồng bộ tab theo cùng quy tắc PIN, một lần chấm mỗi (cơ hội, phiên, sự kiện)

- **Migration.** Tiền phát hành, chưa có DB thật: sửa thẳng 880 (cùng quyết định vòng 8/9), sinh lại checksum bằng `npm run db:gen`. Test nâng cấp 870 -> 880 vẫn giữ; chỉ fixture vòng 9 (`mixedAttemptDb`) và một fixture `learning.test.ts` (dùng lại cùng `eventSeq` cho hai `clientActionId`) được sửa cho phù hợp quy tắc mới, assertion không đổi.
- **R10-02.** `parseInput` chuẩn hóa `problemVersionId` (`<khóa>:v0*N` thành `<khóa>:vN`) nên không lưu dạng có số 0 đứng trước. `excludeProblemVersion` loại MỌI bản ghi `lrn_problem_versions` của cùng phiên bản đề: bản gốc, `#support:<itemKey>` và `#retired:<id>`, kèm cơ hội và quan sát, trong giao dịch sửa đề. `verifyClientObservation` trả 409 `stale_problem_version` khi phiên bản đề không còn hiện hành (kể cả nhánh hỗ trợ), nên bằng chứng đến muộn không tạo bản ghi hợp lệ. Giới hạn: không có migration chuẩn hóa dòng lịch sử đã lưu dạng `:v01` (không có DB thật).
- **R10-01.** View `evidence_in_scope` yêu cầu `initial_outcome`/`post_outcome` khớp outcome của lần thử nguồn; không có nguồn thì phải là `unobserved`. Đường ghi (`recordObservation`) kiểm lại bất biến này ngay sau upsert (409 `observation_inconsistent` hủy giao dịch). Quan sát lịch sử không chứng minh được nguồn bị loại khỏi phạm vi, không bị sửa hay xóa.
- **R10-03.** `refreshDecision` (lib/tab-identity.ts) dùng đúng `adoptCookie`: đường đồng bộ tab đang mở (focus, visibility, 30 giây) với ba mẹ mà cookie đổi và tab không còn cờ PIN của gia đình thì KHÓA như khi tải lại trang. Trẻ đăng nhập lại cùng gia đình vẫn được nhận. Kiểm bằng `web/e2e/round10.e2e.py` (không reload).
- **R10-04.** `lrn_attempts.session_id` ghi phiên nguồn trực tiếp; chỉ mục duy nhất một phần `lrn_attempts_event_once(opportunity_id, session_id, event_seq)`; kiểm `attempt_already_scored` và danh sách gửi bù dùng `a.session_id`. 880 điền ngược `session_id` cho lần thử lịch sử và bỏ nhãn của dòng trùng để tạo được chỉ mục.

### ADR-006 (vòng 11): sửa đề loại cả dữ liệu lịch sử `:v01`, từ chối phiên bản đề không tồn tại, giữ truy vết phiên nguồn khi nâng cấp 880

- **Migration.** Tiền phát hành, chưa có DB thật: sửa thẳng 880 (cùng quyết định vòng 8-10), sinh lại checksum bằng `npm run db:gen`. DB giả đã chạy 880 cũ phải dựng lại.
- **R11-01.** `excludeProblemVersion` lấy ứng viên theo khóa đề (`<khóa>:v%`) rồi so khớp bằng định danh đã chuẩn hóa (bỏ hậu tố `#support:`/`#retired:`, `:v01` thành `:v1`), nên dòng lịch sử lưu dạng `:v01` cũng bị loại khi sửa đề; hồ sơ về n=0. Không cần migration chuẩn hóa dữ liệu. Test: `tests/server-round11.test.ts`.
- **R11-02.** `verifyClientObservation`: phiên bản đề (đúng khóa của phiên) không tồn tại thì 404 `not_found` TRƯỚC mọi nhánh tạo bản ghi, kể cả dạng hỗ trợ; trước đây trả 201 và tạo bản ghi cho `v99`. Khóa đề không khớp phiên (`m[1] !== problem_key`) khi đó vẫn là dạng hỗ trợ; vòng 12 đổi (R12-01).
- **R11-03.** 880 thêm cột `lrn_attempts.source_session_hint` điền phiên nguồn suy ra từ phiên bản đề cho MỌI lần thử lịch sử trước khi bỏ nhãn `session_id` của dòng trùng. Dòng giữ nhãn là dòng có `rowid` nhỏ nhất của (cơ hội, phiên, event_seq) nên tất định; dòng trùng mất `session_id` (để chỉ mục duy nhất tạo được) nhưng không mất nguồn. Giới hạn: phiên suy ra từ phiên bản đề có thể không phải phiên thật khi hai phiên dùng chung đề; đây là gợi ý truy vết, không dùng cho quyết định quyền.

### ADR-006 (vòng 12): khóa đề không khớp bị từ chối, Dấu chân lọc theo phiên của lần thử

- **R12-01.** `verifyClientObservation`: khóa đề sai dạng hoặc không khớp `problem_key` của phiên chứa sự kiện trả 404 `not_found` TRƯỚC mọi nhánh tạo bản ghi (kể cả dạng hỗ trợ), nên một sự kiện không còn ghi được dưới nhiều khóa giả và sửa đề loại hết bản ghi liên quan. Không cần đổi migration.
- **R12-02.** `projectFootprint` lọc theo phiên của CHÍNH lần thử (`COALESCE(attempts.session_id, source_session_hint)`) trên cùng cơ hội, không theo `session_id` của phiên bản đề (chỉ là phiên tạo đề). Hai phiên dùng chung đề đều thấy phần của mình. Không cần đổi migration 880.

### ADR-006 (vòng 13): phiên phải là phiên thật của trẻ, Dấu chân suy theo lần thử của chính phiên

- **Migration.** Không đổi 880 (cả hai sửa nằm ở mã); không cần `npm run db:gen`.
- **R13-01.** `verifyClientObservation`: `sessionId` phải là phiên học thật của đúng gia đình/trẻ do máy chủ xác thực (không tin client). Phiên không tồn tại hoặc ngoài phạm vi trả 404 `not_found` TRƯỚC mọi nhánh tạo bản ghi, kể cả dạng hỗ trợ; trước đây phiên giả kèm khóa đề giả trả 201, tạo bản ghi và còn bản ghi active sau khi sửa đề. Ngoại lệ giữ hợp đồng R5-01: trẻ đã có thu hồi/xóa (thế hệ > 0) mà phiên nguồn đã mất thì vẫn 409 `evidence_revoked` (cũng không ghi gì). Khóa đề phải khớp `problem_key` của phiên (R12-01).
- **R13-02.** `projectFootprint` không còn lấy `initial_outcome`/`post_outcome` của quan sát gộp theo cơ hội. Kết quả mỗi phiên (lần đầu, sau hỗ trợ, mức hỗ trợ, `initial_attempt_id`/`post_attempt_id`) suy từ CHÍNH các lần thử của phiên đó trong cơ hội, cùng quy tắc `upsertObservation`; nguồn (`counts_toward_standard`) và hiệu lực lấy từ quan sát hiện hành. Hai phiên cùng đề: A sai thấy sai, B đúng thấy đúng, mỗi Dấu chân trỏ lần thử của phiên mình. Hồ sơ tổng hợp vẫn theo quan sát gộp (không đổi).

### ADR-006 (vòng 14): mức hỗ trợ và kết quả theo từng phiên, hồ sơ tổng hợp theo thứ tự xảy ra

- **Migration.** Không đổi 880; không cần `npm run db:gen`.
- **R14-01.** `recordObservation`: sàn "mức hỗ trợ không giảm" chỉ tính trên các lần thử của CHÍNH phiên (trước đây gộp theo cơ hội nên gợi ý của phiên A nâng mức của phiên B gửi sau). Mức hỗ trợ của mỗi lần thử vì vậy suy từ sự kiện hint/solution_viewed của phiên đó.
- **Quy tắc tất định chung.** `upsertObservation` và `projectFootprint` dùng cùng `deriveOutcome`: sắp lần thử theo THỨ TỰ XẢY RA (`event_seq` của sự kiện học, thiếu thì `attempt_no`), không theo thứ tự gửi; lần đầu = lần đầu theo thứ tự đó, sau hỗ trợ = lần cuối có hỗ trợ đứng sau lần đầu. Dấu chân chỉ dùng lần thử của phiên mình nên không phụ thuộc thứ tự gửi giữa các phiên.
- **Giới hạn đã biết.** Quan sát gộp theo cơ hội vẫn bất biến sau khi đóng (R6-05): lần thử của phiên khác gửi sau khi cơ hội đã đóng chỉ là lần ôn trong hồ sơ tổng hợp (Dấu chân của phiên đó vẫn đúng). Vậy hồ sơ tổng hợp phụ thuộc phiên đóng cơ hội trước; không đổi trong vòng này.

### ADR-009: tài khoản riêng cho bé, phụ huynh và bé là hai tài khoản trên hai thiết bị

- **Bối cảnh.** "Giao máy" (phiên trẻ cấp ngay trên máy ba mẹ) khiến ba mẹ và bé dùng CHUNG một cookie `lac_session`: phiên ba mẹ bị thu hồi khi giao, quay lại phải nhập PIN, hai tab đè lên nhau (nguồn của R3-01/R4-01/R6-06...). Người dùng yêu cầu hai luồng khác nhau, hai tài khoản khác nhau, hai thiết bị. (Bản đầu của ADR này dùng mã ghép một lần; đã bỏ vì bé cần tài khoản riêng đăng nhập lại được mỗi ngày.)
- **Quyết định.** Bảng `child_accounts` (migration 900): mỗi bé tối đa một tài khoản, `login` duy nhất toàn hệ thống (chữ thường; cũng không trùng `parents.login`), `pin_hash` scrypt như PIN ba mẹ, `disabled`, `session_minutes` (1-120, mặc định 30). Ba mẹ tạo/đặt lại PIN/tạm khóa/đổi thời lượng/xóa qua `/api/family/children/{id}/account[...]` (404 nếu trẻ không thuộc gia đình; chỉ role parent). PIN và tên đăng nhập gợi ý (`be-NNNN`, không chứa tên thật) chỉ trả một lần; PIN yếu (1111, 1234, 4321) bị từ chối, PIN sinh tự động là 6 số không yếu. Máy của bé gọi `POST /api/auth/child-login` và nhận cookie phiên trẻ riêng (`child_sessions.via_account=1`); phiên ba mẹ ở máy khác không bị đụng tới. "Giao máy" cũ giữ làm phương án dự phòng một máy, không đổi hành vi.
- **Quyền.** Đường này chỉ cấp `role=child` cho đúng trẻ của tài khoản; không có đường cấp phiên ba mẹ (body có `role/childId/familyId` bị bỏ qua). `purposes` = đồng ý hiện hành lúc đăng nhập, `access_epoch` lấy lúc đó nên đổi đồng ý hoặc thu hồi cắt phiên như mọi phiên trẻ. Bé không có API nào sửa tài khoản hay đồng ý (403 forbidden_role). Máy đang mang phiên ba mẹ còn sống bị từ chối (409 `device_has_parent`) để không đè cookie ba mẹ nếu dùng nhầm một trình duyệt. Mỗi bé một máy đang đăng nhập: đăng nhập lại thay máy cũ (`revoked_reason='relogin'`).
- **Thu hồi.** `DELETE .../session` (revokeChildSessions, nút "Đăng xuất máy của con") cắt máy bé ngay. Tạm khóa, đặt lại PIN và xóa tài khoản đều gọi revokeChildSessions trong cùng giao dịch. Phiên hết hạn hoặc bị cắt: 401 ở lần gọi kế tiếp, FE về màn đăng nhập của bé kèm thông báo.
- **Chống dò PIN.** Mọi lý do hỏng (tên lạ, PIN sai, tạm khóa, trẻ đang xóa) trả cùng 401 `bad_credentials`, vẫn chạy scrypt với băm giả khi tên lạ để thời gian không lộ. Khóa theo tài khoản (5 lần sai thì khóa 5 phút, `locked_until`, như ba mẹ) và theo IP (10 lần sai/10 phút, bảng `child_login_attempts`, không lưu tên/PIN); đang khóa thì kể cả PIN đúng bị 429 `login_locked`. Hạn chế đã biết: IP lấy từ `x-forwarded-for`/`x-real-ip`, chỉ đáng tin sau proxy tin cậy (thiếu header thì mọi yêu cầu chung một khóa, chặt hơn); khóa theo tài khoản cho phép kẻ biết tên đăng nhập làm bé bị khóa 5 phút một lần (đánh đổi chấp nhận trong MVP); PIN 4-6 số chỉ an toàn nhờ các giới hạn trên, không thay cho xác thực mạnh.
- **Audit** (`consent_audit`, không chứa PIN): `child_account_created`, `child_pin_reset`, `child_account_disabled/enabled`, `child_account_deleted`, `child_login`.
- **Seed demo.** Thêm tài khoản bé GIẢ công khai `demo-be` / PIN `1357` cho `demo-child`; tài khoản ba mẹ demo (`demo-phuhuynh` / `246810`) không đổi.
- **Chưa kiểm.** Hai thiết bị vật lý thật (e2e dùng hai browser context Playwright, mỗi context một kho cookie/sessionStorage riêng). Chưa có thông báo đẩy cho ba mẹ khi bé đăng nhập (ba mẹ thấy khi mở trang, làm mới 4 giây/lần). Bé chưa tự đổi PIN (ba mẹ đặt lại).

### ADR-010 (vòng 16): đáp án không nằm trong trình duyệt, chống dò PIN đồng thời, cô lập phiên ở child-login

- **Đáp án chỉ ở máy chủ (P1-d).** Trình duyệt chỉ có `lib/bank-public.ts` (id, đề, nhãn chung, mức; không có phép tính đúng, kết quả, gợi ý theo bài). Kho đầy đủ (`lib/math.ts`), gợi ý/cách làm/câu nhỏ (`server/learning/lesson-content.ts`) và lõi chấm (`lesson-core.ts`) chỉ máy chủ và bản demo dùng. Đường mới `POST /api/media/study-sessions/{id}/lesson` (facts, check, hint, quiz): quyền do phiên trẻ + purpose guidance, bài do server nhận ra từ đề đang giữ (kho hoặc đề mẫu ảnh). Sai: chỉ "chưa đúng". Đúng: mới trả phần được phép hiện (câu hỏi bước 2, phép tính và kết quả, câu nhỏ). Gợi ý/cách làm: server ghi sự kiện rồi mới trả. Chống dò: 30 lần check/phút/phiên, 12 lần sai/bước/phiên bản đề, 3 lần câu nhỏ, 40 lần chấm qua sự kiện attempt/bước/phiên. Quan sát: trình duyệt gửi chỉ báo chung (`PLAN`/`CALC`); `verify.ts` điền chỉ báo, track và bậc theo bài do server nhận ra, kể cả bằng chứng hỗ trợ.
- **Bản demo (`NEXT_PUBLIC_LAC_MODE=demo`).** Không có máy chủ nên chấm tại chỗ qua `lib/lesson-demo.ts`, nạp động sau cờ build; `next.config.mjs` chốt cờ lúc build (mặc định `api`) để mã demo bị loại khỏi bundle chế độ máy chủ. `tests/server-ui-round16-lesson.test.ts` quét đồ thị import của mã client và (sau build) bundle tĩnh.
- **Chống dò PIN đồng thời (P1-a).** `authenticateChild` làm hai giao dịch ghi (BEGIN IMMEDIATE): (1) kiểm khóa và giữ chỗ một lượt thử (`failed_attempts+1`; đã ≥ 5 thì khóa), (2) sau khi băm xong kiểm lại khóa và trạng thái, mới ghi sai hoặc cấp phiên. Lượt giữ chỗ chỉ trả lại khi thành công/tài khoản tắt. Hệ quả: số lượt thử (đang chạy + sai) tối đa 5 mỗi lần khóa; PIN đúng đến sau lúc bị khóa vẫn bị 429.
- **child-login (P1-c).** Chỉ bỏ qua lỗi "không có/hết hạn/bị thu hồi phiên". Tab lệch danh tính (`session_changed`) thì xác định phiên thật của cookie: phiên phụ huynh còn sống vẫn bị 409 `device_has_parent`, cookie ba mẹ không bị ghi đè.
- **BE16.** `events` của việc cho bé giờ có `detail` ngắn (140 ký tự) cho sự kiện mở lại do phụ huynh; mọi chi tiết khác vẫn ẩn. FE giữ `events` từ API.
- **Giới hạn.** Giới hạn tốc độ của `lesson` nằm trong bộ nhớ một tiến trình. Nhãn chung của kho (`topic`/`knowledge`) vẫn có ở client vì màn Tiến bộ dùng để xem lại; nhãn này suy ra loại phép tính (không phải kết quả). Chưa kiểm trên thiết bị thật.
