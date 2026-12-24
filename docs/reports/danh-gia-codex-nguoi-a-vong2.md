# Báo cáo đánh giá lại Người A — vòng 2

**Kết luận: 🔴 Chưa sẵn sàng mở bản thử nội bộ nhiều gia đình dùng chung thiết bị, kể cả với dữ liệu giả.**

Các bản sửa đã giải quyết phần lớn lỗi của vòng trước. Tuy nhiên, kiểm chứng độc lập phát hiện thêm lỗi về migration, thu hồi phiên, xóa lan truyền và tính xác thực của bằng chứng học tập.

## 1. Kết quả kiểm tra độc lập

| Hạng mục | Kết quả |
|---|---|
| `npm test` | ✅ **147/147 đạt**, tăng 37 test so với vòng trước |
| `npm run typecheck -- --incremental false` | ✅ Đạt |
| SQLite `:memory:` | ✅ Chạy độc lập các kịch bản cũ và mới |
| Browser E2E | Đã đọc hai script, chưa chạy độc lập |
| Production build, screen reader | Chưa chạy |
| File và harness | Không sửa file, không thay đổi trạng thái phiếu |

Lần chạy test đầu bị sandbox chặn tạo thư mục ảnh tạm. Chạy lại với quyền phù hợp đã đạt toàn bộ 147 test.

### Tái hiện hai lỗi chặn cũ

| Kịch bản | Vòng trước | Vòng này |
|---|---|---|
| BL-01 — Cấp phiên khi đang xóa | Chưa chặn | `404` |
| BL-01 — Trạng thái sau xử lý | `done`, trẻ vẫn hoạt động | `done`, biệt danh thành `Đã xóa` |
| BL-01 — Số trẻ còn hiển thị | 1 | 0 |
| BL-01 — Cấp lại phiên sau xóa | Thành công | `404` |
| BL-02 — PUT thu hồi quyền ảnh | Job vẫn live | `200`, job không còn live |
| BL-02 — Ledger và audit | Thiếu | Có `revoked`, `consent_revoked` |

**Cả hai kịch bản gốc đã được khắc phục trên DB mới.** Các trường hợp nâng cấp DB và đua tranh vẫn còn vấn đề, trình bày ở mục 3.

---

## 2. Đối chiếu toàn bộ 23 phát hiện cũ

Quy ước đường dẫn trong bảng tính từ `web/`, trừ `docs/`.

Tên test viết tắt:

- **HD** — `tests/hardening.test.ts`
- **FE** — `tests/fe-review.test.ts`
- **WR** — `tests/wiring.test.ts`
- **E2E** — `e2e/review_fe.e2e.py`, chỉ đọc script, chưa chạy.

### 🔴 Nhóm chặn

| Mã | Trạng thái | Mã triển khai và bằng chứng |
|---|---|---|
| BL-01 | ✅ Đã sửa | `server/consent/service.ts:97–111,162–200`, `server/auth/service.ts:70–80,112–118`. HD:32,51 và SQLite độc lập. Còn lỗi migration N-01. |
| BL-02 | 🟡 Một phần | `app/api/family/children/[childId]/consents/route.ts:13–18`, `lib/api.ts:198`, `server/consent/service.ts:37–70`. HD:63,75, FE:22. Đã thống nhất route, còn job epoch cũ. |
| BL-03 | 🟡 Một phần | `lib/api-client.ts:80–118`, `lib/store.tsx:163–172,243–258`. FE:38,54, E2E:176–203. Đã phân vùng gia đình/trẻ, chưa phân vùng phiên/epoch và chưa xử lý hết dữ liệu tồn dư. |

### 🟠 Nhóm cao

| Mã | Trạng thái | Mã triển khai và bằng chứng |
|---|---|---|
| H-01 | 🟡 Một phần | `server/learning/verify.ts:28–69`. HD:99–122, WR:66–86. Server tự chấm nhưng vẫn có thể sử dụng sai sự kiện để tạo bằng chứng chuẩn. Đã tái hiện. |
| H-02 | ✅ Đã sửa | `server/media/service.ts:206–220`, `server/learning/service.ts:290–293`. HD:132 kiểm việc loại bằng chứng phiên bản cũ. |
| H-03 | 🟡 Một phần | `instrumentation.ts:2–5`, `server/maintenance.ts:6–23`, `server/media/service.ts:347–361`. HD:145,160. Có lịch dọn, còn khoảng trễ và lỗi cô lập khi sweep thất bại. |
| H-04 | 🟡 Một phần | `lib/store.tsx:158–203`, `components/ProfileView.tsx:26–48`, `app/phu-huynh/page.tsx:46–52`. FE:75, E2E:141–158. Một số thao tác ghi và tải lại vẫn thiếu kiểm danh tính. |
| H-05 | ✅ Đã sửa | `lib/store.tsx:403–408,446–450`. FE:90, E2E:130–139. Lỗi đăng xuất được trả về giao diện. |
| H-06 | ✅ Đã sửa | `server/tasks/service.ts:94–95,175–176`. HD:201 chứng minh principal cũ không ghi được task. |
| H-07 | ✅ Đã sửa | `app/phu-huynh/ho-so/page.tsx:64`, `_components/DeletionPanel.tsx:28–45,109–133`, `lib/api.ts:202`. FE:98, WR:113. Đã nối xóa server, còn vấn đề phục hồi yêu cầu. |
| H-08 | ✅ Đã sửa | `server/summary/service.ts:50–63`. HD:216 kiểm trẻ mở lại được ghi đúng actor. |

### 🟡 Nhóm trung bình

| Mã | Trạng thái | Mã triển khai và bằng chứng |
|---|---|---|
| M-01 | ✅ Đã sửa | `app/(child)/hoi-bai/useLesson.ts:54–59`, `server/media/service.ts:316–333`, migration `700_event_idempotency.sql:2–3`. FE:120, WR:29,48. |
| M-02 | ✅ Đã sửa | `server/media/service.ts:65–69`. HD:189 kiểm MIME/kích thước khác trả 409. |
| M-03 | 🟡 Một phần | `server/media/service.ts:83–105,353–359`. HD:166,178. Có cập nhật có điều kiện và thời gian ân hạn, nhánh từ chối vẫn có thể ghi đè trạng thái. |
| M-04 | ✅ Đã sửa | `server/auth/service.ts:34–44`. HD:235 kiểm nhiều lần sai PIN đồng thời. |
| M-05 | ✅ Đã sửa | `server/context/index.ts:33–42`. HD:247 kiểm đúng phiên và không tự chọn khi mơ hồ. |
| M-06 | ✅ Đã sửa | `app/(child)/hoi-bai/page.tsx:152–154`. FE:83 kiểm giới hạn tự chạy một lần. |
| M-07 | 🟡 Một phần | `lib/api.ts:69`, `app/phu-huynh/giao-viec/page.tsx:45–46,103`. FE:141. Màn sửa việc tại `app/phu-huynh/viec/[id]/page.tsx:215–235` vẫn cho chọn ngày ngoài cửa sổ. |
| M-08 | ✅ Đã sửa | `lib/store.tsx:435–441`, `app/(child)/viec-hom-nay/page.tsx:28–29`. E2E:187–201 có kịch bản lỗi và thử lại, chưa chạy độc lập. |
| M-09 | ✅ Đã sửa | `lib/lesson.ts:149–165`, `app/(child)/hoi-bai/page.tsx:95`. FE:152, WR:92,106 phân biệt dừng chủ động và bỏ dở. |
| M-10 | ❌ Chưa | `app/(child)/hoi-bai/flow.ts:5–24,50`, `page.tsx:233–241`. FE:164 chỉ kiểm gợi ý sớm. Đáp án vẫn hiện diện trong dữ liệu phía client. |

### 🔵 Nhóm thấp

| Mã | Trạng thái | Mã triển khai và bằng chứng |
|---|---|---|
| L-01 | ❌ Chưa | `docs/adr/ADR-003-005-kien-truc.md:53` yêu cầu 422. `app/api/learning/events/route.ts:10–18` bỏ qua scope, `app/api/tasks/[taskId]/actions/route.ts:15` trả 400. Chưa có test hợp đồng thống nhất. |
| L-02 | 🟡 Một phần | `e2e/review_fe.e2e.py:100`, `e2e/wiring.e2e.py:94,157–182` đã có script và ảnh kiểm tra dự kiến. Chưa đủ bằng chứng bàn phím, screen reader và thiết bị thật. |

### Tổng hợp vòng 2

| Mức cũ | Đã sửa | Một phần | Chưa |
|---|---:|---:|---:|
| Chặn | 1 | 2 | 0 |
| Cao | 5 | 3 | 0 |
| Trung bình | 7 | 2 | 1 |
| Thấp | 0 | 1 | 1 |
| **Tổng** | **13** | **8** | **2** |

Các trạng thái trên đánh giá theo lỗi gốc. Những trường hợp phát sinh hoặc còn sót được tách riêng bên dưới để tránh đếm trùng.

---

## 3. Phát hiện mới và trường hợp còn sót

Có **5 trường hợp đã tái hiện độc lập bằng SQLite**. Những trường hợp còn lại được đánh giá qua mã nguồn, chưa khẳng định đã xảy ra trên trình duyệt hoặc nhiều tiến trình thực tế.

### 🔴 N-01 — Migration 600 làm hồ sơ từng được xóa vẫn có thể xuất hiện sau nâng cấp

**Đã tái hiện.**

- `server/db/migrations/600_hardening.sql:3–4`
- `server/auth/service.ts:70–80,112–118`
- `server/consent/service.ts:97–100`

Migration chỉ thêm `deleting_at` và `deleted_at`, không xử lý các yêu cầu `child_all` đã tồn tại từ phiên bản cũ.

Tôi tạo DB đến migration 500, tạo trẻ và yêu cầu xóa ở trạng thái `done` giống hậu quả BL-01 cũ, sau đó nâng cấp.

```text
Migrations applied: 600_hardening.sql, 700_event_idempotency.sql
Visible children: 1
```

**Hậu quả:** hồ sơ được báo đã xóa ở phiên bản trước vẫn xuất hiện sau nâng cấp. Các yêu cầu đang xử lý dở cũng chưa được đánh dấu chặn tương ứng.

Cần migration phục hồi trạng thái từ lịch sử yêu cầu xóa và test nâng cấp từ DB 500 có dữ liệu.

### 🔴 N-02 — Phiên phụ huynh đã bị thu hồi vẫn hoàn tất yêu cầu xóa toàn bộ

**Đã tái hiện trực tiếp qua route POST.**

- `app/api/consent/[childId]/deletion-requests/route.ts:11–15`
- `server/consent/service.ts:82–111`
- `app/api/consent/[childId]/route.ts:16–21`

Route xác thực phụ huynh trước các thao tác `await`. Khi bắt đầu giao dịch tạo yêu cầu xóa, service chỉ kiểm vai trò và gia đình, không kiểm lại phiên còn hiệu lực.

Kết quả khi thu hồi phiên trong khoảng chờ:

```text
Parent session revoked
HTTP 202
Deletion status: done
```

Đây là cùng loại lỗi với H-06 đã sửa cho task, nhưng vẫn tồn tại ở thao tác nhạy cảm hơn.

**Cần sửa:** kiểm lại phiên phụ huynh trong giao dịch tạo yêu cầu, thay đổi đồng ý và các thao tác nhạy cảm tương tự.

### 🟠 N-03 — Trẻ đang xóa vẫn đọc được task qua danh sách toàn gia đình

**Đã tái hiện.**

- `server/tasks/service.ts:44–46,125–132`
- `server/consent/service.ts:105–110`

Khi truy vấn task mà phụ huynh không truyền `childId`, điều kiện truy vấn chỉ giới hạn theo gia đình và ngày. Đường đọc trực tiếp theo task ID cũng chưa loại trẻ đang xóa.

```text
Yêu cầu pending:
  Visible children: 0
  Visible tasks: 1
  Read task by ID: thành công

Yêu cầu partial:
  Visible tasks: 1
```

Trường hợp `partial` được mô phỏng bằng lỗi ở bước purge task.

Đây là lỗi chặn truy cập dữ liệu sau yêu cầu xóa **trong cùng gia đình**. Chưa có bằng chứng đọc chéo gia đình qua đường này.

### 🟠 N-04 — Job được tạo muộn bằng principal cũ có thể sống lại sau khi cấp quyền lại

**Đã tái hiện.**

- `server/consent/service.ts:56–70`
- `server/auth/service.ts:89–96`

`enqueueJob()` ghi epoch nhưng không kiểm principal hiện hành. `isJobLive()` kiểm trạng thái job, đồng ý hiện tại và trạng thái xóa, chưa kiểm sự hợp lệ của lần cấp quyền tương ứng.

Kết quả khi job của phiên cũ được tạo muộn sau thu hồi, rồi phụ huynh cấp lại quyền:

```text
stale job: true
```

`tests/consent.test.ts:34–35` yêu cầu giữ job thuộc mục đích khác. Vì vậy, cần thiết kế kiểm phiên bản quyền theo mục đích hoặc kiểm tính hợp lệ lúc enqueue để duy trì hành vi này.

### 🟠 N-05 — Server ghi nhận đúng độc lập dù đáp án gửi sau khi xem lời giải

**Đã tái hiện qua API learning.**

- `server/learning/verify.ts:36–69`
- `app/api/learning/events/route.ts:16–19`
- `server/media/service.ts:310–333`

`verifyClientObservation()` lấy `eventSeq` do client cung cấp và chỉ tính hỗ trợ tới sự kiện đó. Câu trả lời thực tế được gửi riêng sau sự kiện, chưa có liên kết bất biến giữa câu trả lời và lần thử.

Trong thử nghiệm, một lần thử được ghi là sai, tiếp đó là xem lời giải. Gửi câu trả lời đúng gắn với sự kiện thử trước đó vẫn cho kết quả:

```text
HTTP 201
counts_toward_standard: true
initial_outcome: correct
support_level: none
```

Ngoài ra, nguồn chuẩn được suy ra từ mã bài và nội dung trùng kho. Hai test WR:66,79 sử dụng cùng nội dung đề với cách khai nguồn khác nhau, chưa chứng minh nguồn bài do server cấp phát.

**Hậu quả:** dữ liệu chuẩn của hồ sơ Toán vẫn có thể sai dù server đã tự chấm.

### 🟠 N-06 — Mất đường thử lại yêu cầu xóa khi tải lại trang

**Phân tích mã.**

- `app/phu-huynh/_components/DeletionPanel.tsx:17–45,120–133`
- `server/auth/service.ts:79–80`
- `server/consent/service.ts:136–149,203–209`
- `server/maintenance.ts:8–19`

ID và trạng thái yêu cầu xóa được giữ trong state của component. Ngay khi tiếp nhận `child_all`, trẻ bị ẩn khỏi danh sách.

Nếu yêu cầu gặp `partial`, `failed` hoặc mất phản hồi rồi người dùng tải lại trang, phụ huynh có thể mất đường truy cập panel của trẻ đó. Maintenance hiện chỉ dọn media và learning.

Chưa thấy cơ chế tự phục hồi yêu cầu xóa còn dang dở hoặc danh sách yêu cầu độc lập với danh sách trẻ.

### 🟠 N-07 — Một số phản hồi muộn vẫn ghi dữ liệu vào màn hình trẻ khác

**Phân tích mã.**

- `lib/store.tsx:211–239,380,503,526–531`
- `components/ProfileView.tsx:50–59`
- `app/phu-huynh/tien-bo/page.tsx:20`

Hai đường đáng chú ý:

- `feedback()` chờ API rồi gọi `mergeTasks()` trực tiếp, không kiểm token danh tính như đường tạo task.
- `dispute()` gọi lại `load()` bằng closure của trẻ cũ sau khi yêu cầu tranh chấp hoàn tất. Lượt tải này có thể nhận token mới nhất dù thuộc trẻ trước.

Test FE:75 chứng minh hoạt động của lớp `Latest`. E2E:141–158 chỉ kiểm phản hồi danh sách task đến muộn.

Chưa có bằng chứng chứng minh an toàn cho hai thao tác trên khi đổi trẻ giữa lượt.

### 🟡 Các phát hiện bổ sung

| Mã | Phát hiện | Vị trí |
|---|---|---|
| N-08 | Hai tiến trình cùng khởi động có thể đọc cùng danh sách migration chưa áp dụng rồi cùng chạy `ALTER TABLE`. Danh sách đã chạy được lấy trước giao dịch. | `server/db/index.ts:55–67`, `instrumentation.ts:2–5`, migration 600/700 |
| N-09 | Một lỗi xóa file trong sweep media có thể làm bỏ qua sweep learning của cùng lượt. Timer 10 phút cũng cho phép file tồn tại sau TTL tới lượt quét kế tiếp. | `server/maintenance.ts:6–19`, `server/media/service.ts:347–359`, `server/media/store.ts:31–32` |
| N-10 | Nhánh từ chối upload vẫn cập nhật `rejected` không kèm điều kiện `status='pending'`. Có thể ghi đè upload hợp lệ khi hai tiến trình xử lý đồng thời. | `server/media/service.ts:83–101` |
| N-11 | Scope lưu cục bộ chỉ gồm gia đình và trẻ. Khi khởi động lại gặp 401, `loadAll()` chuyển anonymous nhưng không purge dữ liệu cũ. Biệt danh lấy từ khóa dùng chung của tab. | `lib/api-client.ts:28–29,87–108`, `lib/store.tsx:229–238,243–258,360` |
| N-12 | Worker xóa bị coi là stale sau 10 phút có thể bị worker khác nhận lại. Chưa có token sở hữu lượt xử lý để ngăn worker cũ ghi đè trạng thái sau đó. | `server/consent/service.ts:136–176` |

### Nhận xét riêng về migration 700

Migration `700_event_idempotency.sql:2–3` có unique index phù hợp cho khóa gửi lại theo phiên. Các test WR:29,48 kiểm được gửi lại, xung đột nội dung và retry sau khi kết thúc phiên.

Chưa phát hiện lỗi trực tiếp trong logic idempotency của migration này. Rủi ro N-08 nằm ở cơ chế chạy migration khi nhiều tiến trình khởi động.

---

## 4. Đánh giá lại từng phiếu Người A

Đối chiếu tiêu chí trong `docs/23-chia-task.md:43–184` và phạm vi `docs/24-ke-hoach-nguoi-a.md`. Các phiếu B17 được đánh giá về kỹ thuật, chưa xem là quyết định sản phẩm đã được phê duyệt.

| Phiếu | Vòng trước | Vòng này | Căn cứ |
|---|---|---|---|
| B01f — Kiểm kê web | ✅ | ✅ | Có biên bản và giới hạn prototype. |
| B01i — Vòng gia đình | ✅ | ✅ | Máy trạng thái và luồng chính có test. |
| B01j — Checklist, trạng thái Lạc | 🟡 | 🟡 | Có triển khai, thiếu kiểm chứng accessibility độc lập. |
| B03b — Kiến trúc và dữ liệu | ✅ | ✅ | ADR và ranh giới module đầy đủ ở phạm vi thiết kế. |
| B03d — OpenAPI | 🟡 | 🟡 | Idempotency tiến bộ, còn L-01. |
| B03g — Mock chung | ✅ | ✅ | Fixture và kiểm tra hợp đồng cơ bản đạt. |
| B04a — Dựng dự án, DB | 🟡 | 🟡 | DB mới chạy được, còn N-01, N-08 và thiếu tái lập hai người. |
| B05a — Danh tính, phiên | 🟡 | 🟡 | H-05, H-06 đã sửa, còn N-02, N-04. |
| B05b — Màn hình vào ứng dụng | 🟡 | 🟡 | Có phân vùng dữ liệu nhưng còn N-11. |
| B06a — Dịch vụ task | ✅ | ✅ | Có kiểm phiên trong giao dịch, version, retry và máy trạng thái. |
| B07a — Vòng gia đình nối API | 🟡 | 🟡 | M-08 đã sửa, còn M-07 và N-07. |
| B08d — Kiểm quyền tại biên | ✅ | 🟡 | Guard riêng có test, thực tế vẫn có N-02 và N-04. |
| B09b — Checklist có hỗ trợ | 🟡 | ✅ | Hai lối và fallback tĩnh, bản nháp đã tách theo trẻ, không tự xác nhận task. |
| B10i — Kho ảnh, phiên bản đề | 🟡 | 🟡 | H-02 và M-02 đạt, còn N-09, N-10. |
| B10c — Nối hỏi bài | 🟡 | 🟡 | Retry tốt hơn, đáp án vẫn nằm trong client. |
| B11a — Tóm tắt sự kiện | 🟡 | ✅ | Đã sửa actor, có nguồn sự kiện và mẫu câu cố định. |
| B12a — Lọc ngữ cảnh | 🟡 | ✅ | M-05 đã sửa, test context kiểm đúng trẻ, phiên, quyền và loại snapshot. |
| B13a — Thu hồi, xóa lan truyền | ❌ | ❌ | Kịch bản gốc tốt hơn nhưng còn N-01 đến N-04, N-06. |
| B17b — Bằng chứng từng bước | 🟡 | 🟡 | Có server chấm và vô hiệu đề cũ, còn N-05. |
| B17d — Hồ sơ từ lịch sử | ✅ | ✅ | Test K1–K4, chống đếm lặp và mặc định chưa kết luận đạt. Chất lượng đầu vào phụ thuộc B17b. |
| B17f — Hiển thị tiến bộ | 🟡 | 🟡 | Đã nối xóa server, còn đua tranh khi tranh chấp và đổi trẻ. |
| B16c — Seed/reset demo | ✅ | ✅ | Giữ đánh giá cũ, chưa chạy reset độc lập trong review chỉ đọc. |
| T05 — SB và X3 | ✅ | ✅ | Test A1–A3, hai quan sát hỗ trợ và thiếu quyền đạt. |
| T07 — Dấu chân | 🟡 | ✅ | WR:92,106 đã kiểm phân biệt dừng và bỏ dở. |
| T11 — Kiểm nhánh thử nghiệm | 🟡 | 🟡 | Đã bổ sung script E2E, thiếu kết quả chạy độc lập cho các nhánh mới. |

### Tổng hợp nghiệm thu

| Phạm vi | Đạt | Một phần | Chưa | Tổng |
|---|---:|---:|---:|---:|
| Phiếu chính | 10 | 11 | 1 | 22 |
| Phiếu thử nghiệm | 2 | 1 | 0 | 3 |
| **Vòng 2** | **12** | **12** | **1** | **25** |
| Vòng trước | 9 | 15 | 1 | 25 |

---

## 5. Điều kiện mở bản thử nội bộ

| Ưu tiên | Cần xử lý trước khi mở |
|---|---|
| P0 | Migration phục hồi yêu cầu xóa cũ, kiểm lại phiên trước thao tác xóa và đổi đồng ý. |
| P0 | Chặn đọc task của trẻ đang xóa, ngăn job cũ sống lại, phục hồi yêu cầu xóa dở. |
| P0 | Kiểm phản hồi muộn khi đổi gia đình/trẻ, gồm feedback, dispute và đăng nhập lại. |
| P1 | Ràng buộc đáp án với sự kiện lần thử, bảo vệ nguồn bài chuẩn. |
| P1 | Kiểm migration đồng thời, sweep lỗi file và upload cạnh tranh. |
| P1 | Chạy lại hai script E2E với nhiều gia đình, nhiều tab, mạng chậm và mất phản hồi. |

## 6. Kết luận

| Mức sử dụng | Quyết định |
|---|---|
| Demo kỹ thuật có kiểm soát, DB mới, dữ liệu giả | 🟢 Có thể |
| Thử nội bộ nhiều gia đình, thiết bị dùng chung | 🔴 Chưa |
| Thử với trẻ thật | 🔴 Chưa |
| Production | 🔴 Chưa |

**Người A đã tiến bộ rõ rệt: 147 test đạt, 13/23 lỗi cũ đã sửa hoàn toàn và 12/25 phiếu đạt nghiệm thu kỹ thuật.** Tuy nhiên, năm trường hợp tái hiện độc lập cho thấy bộ test hiện tại chưa bao phủ đầy đủ vòng đời quyền, nâng cấp dữ liệu và tính toàn vẹn của bằng chứng học tập.

Đề nghị một vòng sửa tập trung vào P0, sau đó đánh giá lại bằng DB nâng cấp từ phiên bản cũ và kiểm thử trình duyệt nhiều gia đình. Không cần chờ phần Agent Lạc, voice hoặc OCR thực tế để xử lý các lỗi này.
