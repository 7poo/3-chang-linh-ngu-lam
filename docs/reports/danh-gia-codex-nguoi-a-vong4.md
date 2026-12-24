# Đánh giá độc lập Người A — Vòng 4

**Kết luận 🔴 Chưa sẵn sàng mở bản thử nội bộ nhiều gia đình trên thiết bị dùng chung, kể cả bằng dữ liệu giả.**

Cả 6 lỗi vòng 3 đều đã có bản sửa và test hồi quy đạt. Tuy nhiên, kiểm tra độc lập phát hiện thêm các trường hợp ảnh hưởng đến cách ly phiên, tính chính xác của hồ sơ học tập và khả năng xóa dữ liệu.

## 1. Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| `npm test` | ✅ **185/185 đạt**, tăng 12 test |
| `npm run typecheck -- --incremental false` | ✅ Đạt |
| SQLite `:memory:` và gọi trực tiếp API route | ✅ Đã chạy |
| Migration 800 → 810 → 820 → 830 | ✅ Đã chạy trên DB có dữ liệu cũ |
| Browser E2E, screen reader, thiết bị thật | Chưa chạy độc lập |
| File dự án và trạng thái harness | Không thay đổi |

## 2. Xác minh R3-01 đến R3-06

Đường dẫn tính từ `web/`, ngoại trừ `docs/`.

- **S3** = `tests/server-round3.test.ts`
- **F3** = `tests/fe-round3.test.ts`
- **S2** = `tests/server-round2.test.ts`
- **F2** = `tests/fe-round2.test.ts`
- **FR** = `tests/fe-review.test.ts`

| Mã | Trạng thái | Bằng chứng triển khai và test |
|---|---|---|
| R3-01 | 🟡 Một phần | `server/auth/principal.ts:21–23,82–83`, `lib/api.ts:113–141`, `lib/store.tsx:219–223,267–282,308–328`. S3:141, F3:10,17,27. Header hoạt động, còn rủi ro chuyển danh tính tự động. |
| R3-02 | ✅ Đã sửa | `server/db/migrations/820_quarantine_legacy_jobs.sql:4–10`, `server/consent/service.ts:76–81`. S3:15,29. |
| R3-03 | ✅ Đã sửa | `app/api/family/children/route.ts:14–19`, `server/auth/service.ts:61–67`. S3:99 và POST độc lập. |
| R3-04 | ✅ Đã sửa lỗi gốc | `server/media/service.ts:345–357`, `server/learning/verify.ts:75–86`. S3:59,71. Còn đường tạo bằng chứng sai tại R4-03. |
| R3-05 | ✅ Đã sửa | `server/consent/service.ts:131–137,151,163,258–261`, `server/maintenance.ts:29–31`. S3:112,124. |
| R3-06 | ✅ Đã sửa lỗi gốc | `app/api/learning/events/route.ts:18–21`, `server/learning/service.ts:118–120,137–142`. S3:79. Còn giới hạn kiểm tra payload. |

### Kết quả tái hiện độc lập

| Mã | Kịch bản | Kết quả thực tế |
|---|---|---|
| R3-01 | Cookie trẻ + header trẻ | HTTP 200, đúng 1 task |
| R3-01 | Cookie phụ huynh + header trẻ | HTTP 409 `session_changed` |
| R3-01 | Cookie phụ huynh, thiếu header | HTTP 200, trả cả 2 task |
| R3-02 | Job epoch 2, quyền hiện tại version 4 | Migration 810 còn sống, sau 820 bị `cancelled`, version 0 |
| R3-03 | Thu hồi phiên trong lúc POST tạo trẻ | HTTP 401, số trẻ không tăng |
| R3-04 | Attempt đáp án 99, gửi quan sát đáp án 17 | HTTP 409 `attempt_answer_mismatch`, 0 quan sát |
| R3-04 | Attempt cũ không có dữ liệu chấm | HTTP 201, `supporting`, không vào mẫu chuẩn |
| R3-05 | `running`, attempts 5, hết hạn | GET chuyển `failed`, token bị xóa, retry HTTP 202 và `done` |
| R3-06 | Gửi lại nguyên payload sau khi xem lời giải | HTTP 201 → 200, cùng attempt ID, `replayed=true` |

Migration 830 giữ các cột chấm của attempt lịch sử ở `NULL`. Chạy migration lại thành công, không phát hiện lỗi khóa ngoại trong DB thử.

## 3. Đối chiếu 12 mã còn tồn tại từ vòng 3

| Mã | Trạng thái vòng 4 | Căn cứ |
|---|---|---|
| N-04 | ✅ Đã sửa | `server/consent/service.ts:59–81`, migration 820. S2:107, S3:15,29. |
| N-05 | 🟡 Một phần | `server/learning/verify.ts:48–86`. S2:145–176, S3:59,71. Còn bỏ qua lần sai trước đó. |
| N-06 | ✅ Đã sửa | `server/maintenance.ts:29–35`, `server/consent/service.ts:131–163`. S2:185,208, S3:112,124, F2:98,109. |
| N-07 | 🟡 Một phần | `lib/store.tsx:166–167,219–223,267–282`. F2:27, F3:10,17. Chưa chứng minh cách ly hoàn chỉnh giữa tab. |
| N-11 | 🟡 Một phần | `lib/store.tsx:289`, `lib/api.ts:115–122`. F2:50,62. Vẫn dùng thời điểm hết hạn làm định danh phiên. |
| BL-02 | ✅ Đã sửa lỗi gốc | `server/consent/service.ts:59–81`, migration 820. S2:107, S3:15,29. |
| BL-03 | 🟡 Một phần | `lib/api-client.ts:104–133`, `lib/store.tsx:267–289`. FR:38,54. Còn vấn đề chuyển tài khoản giữa tab. |
| H-01 | 🟡 Một phần | `server/learning/grade.ts:12–19`, `verify.ts:48–86`. S3:59,71. Chấm đúng đáp án, chưa bảo đảm đúng thứ tự lần thử. |
| H-04 | 🟡 Một phần | `lib/store.tsx:166–190,219–223,308–328`. FR:75, F2:27. Chưa bao phủ toàn bộ thay đổi cookie bên ngoài. |
| M-10 | 🟡 Một phần | `app/(child)/hoi-bai/flow.ts:24–28,54`, F2:86, FR:164. Gợi ý sớm không hiện kết quả nhưng đáp án vẫn nằm trong client. |
| L-01 | ❌ Chưa sửa | `docs/adr/ADR-003-005-kien-truc.md:53`, `app/api/learning/events/route.ts:10–18`, `app/api/tasks/[taskId]/actions/route.ts:15`. `tests/learning.test.ts:295–315` vẫn kiểm hành vi bỏ qua scope. |
| L-02 | 🟡 Một phần | `e2e/a11y_keyboard.e2e.py:52,76–120`, `docs/reports/T11-kich-ban-kiem.md:44–47`. Chưa có bằng chứng screen reader và thiết bị thật. |

**Tổng 18 mã được yêu cầu đánh giá lại:** 8 đã sửa lỗi gốc, 9 một phần, 1 chưa sửa.

## 4. Phát hiện mới và rủi ro còn lại

### 🔴 R4-01 — Tab trẻ có thể tự chuyển sang danh tính phụ huynh

**Mức P0 — Đọc mã FE và kiểm chứng API.**

- `lib/store.tsx:231–255,267–282,308–328`
- `components/ChildGate.tsx:25–30`
- `app/phu-huynh/layout.tsx:35–58`

Khi cookie thay đổi, `resync()` xóa dữ liệu cũ rồi gọi `loadAll()` để tự nhận danh tính mới.

Nếu tab khác vừa đăng nhập phụ huynh, tab trẻ có thể chuyển thành trạng thái phụ huynh. `ChildGate` sau đó cung cấp đường dẫn vào khu phụ huynh, nơi layout chấp nhận `auth.status === "parent"`.

Header đã chặn được phản hồi task sai vai trò ban đầu. Tuy nhiên, luồng đồng bộ tiếp theo có thể đưa người đang sử dụng tab trẻ vào khu phụ huynh mà không yêu cầu xác thực lại tại tab đó.

**Về việc thiếu `x-lac-expect`:** API vẫn trả toàn bộ task gia đình khi cookie hợp lệ của phụ huynh. Đây là hành vi tương thích được ghi tại `docs/openapi/lac.yaml:17–18`. Header là lớp kiểm tra sự nhất quán của client. Quyền truy cập thực tế vẫn phụ thuộc cookie.

Cần khóa giao diện khi phát hiện thay đổi vai trò hoặc gia đình và yêu cầu xác thực lại trước khi vào khu phụ huynh. Cần E2E thực tế cho trường hợp này.

### 🔴 R4-02 — Hồ sơ học tập đã xóa có thể được tạo lại từ attempt cũ

**Mức P0 — Đã tái hiện trực tiếp.**

- `server/consent/purge.ts:41–43`
- `server/learning/purge.ts:5–12`
- `server/media/service.ts:345–357`
- `server/learning/verify.ts:35–49`
- `server/consent/service.ts:235–238`

Kịch bản đã chạy:

1. Tạo attempt hợp lệ và ghi quan sát chuẩn.
2. Yêu cầu xóa `learning_profile`.
3. Chờ trạng thái `done`.
4. Cấp phiên trẻ mới.
5. Gửi lại payload learning cũ.

| Quan sát | Kết quả |
|---|---|
| `lrn_attempts` sau xóa | 0 |
| `study_events` còn `graded_hash` | 1 |
| Gửi lại payload cũ | HTTP 201 |
| `counts_toward_standard` | `true` |
| `lrn_attempts` sau gửi lại | 1 |

Phạm vi xóa hồ sơ hiện chỉ dọn các bảng `lrn_*`. Dữ liệu chấm mới trong `study_events` vẫn tồn tại và có thể được dùng lại.

**Cần ngăn bằng chứng trước thời điểm xóa được đưa trở lại hồ sơ**, đồng thời xác định rõ vòng đời của dữ liệu chấm theo từng mục đích đồng ý.

### 🟠 R4-03 — Bỏ qua lần sai để biến lần đúng thứ hai thành đúng độc lập

**Mức P1 — Đã tái hiện trực tiếp.**

- `server/learning/verify.ts:48–60`
- `server/learning/service.ts:167–180,189–198`
- `app/(child)/hoi-bai/useLesson.ts:55–90`

Với bài `13 + 4`, tôi tạo hai sự kiện attempt liên tiếp bằng API.

| Sự kiện | Đáp án | Gửi sang learning |
|---|---:|---|
| Attempt seq 2 | 99 | Không |
| Attempt seq 3 | 17 | Có |

Kết quả:

```text
HTTP 201
source = valid_bank
initial_outcome = correct
support_level = none
counts_toward_standard = true
```

Server xác minh đúng từng attempt được gửi. Tuy nhiên, việc xác định lần đầu vẫn dựa trên thứ tự quan sát đã ghi vào learning.

Trường hợp mất mạng ở lần đầu cũng có thể gây sai lệch tương tự.

Cần xác định lần thử đầu tiên từ lịch sử attempt phía server và bổ sung test mất sự kiện hoặc gửi sai thứ tự.

### 🟠 R4-04 — Idempotency của sự kiện attempt bỏ qua đáp án và bước

**Mức P1 — Đã tái hiện trực tiếp.**

- `server/media/service.ts:334–340,345–357`
- `server/learning/service.ts:77–96,118–120`
- `docs/openapi/lac.yaml:16,447`

Cùng `Idempotency-Key`, cùng `detail`, nhưng thay đáp án:

| Lần gọi | Kết quả |
|---|---|
| Attempt 99 | HTTP 201, seq 2 |
| Attempt 17 | HTTP 201, vẫn seq 2 |

Nhánh replay của `appendEvent()` chỉ so sánh loại sự kiện, phiên bản đề và `detail`. Hai trường mới `answer` và `step_key` chưa tham gia kiểm tra.

Ở API learning, gửi lại payload đã bỏ trường `answer` cũng trả HTTP 200 replayed. OpenAPI hiện ghi rõ việc loại đáp án khỏi hash tại endpoint này.

Chưa phát hiện ghi đè kết quả đã chấm trong ca trên. Tuy nhiên, API có thể báo thành công cho lần thử có nội dung khác.

### 🟡 R4-05 — Dữ liệu chấm chưa có ranh giới lưu giữ rõ ràng

**Mức P2 — Đọc mã và kiểm tra phản hồi API.**

- `server/learning/grade.ts:12–19`
- `server/media/service.ts:345–357,363–366`
- `server/db/migrations/830_attempt_grading.sql:2–4`

| Nội dung | Đánh giá |
|---|---|
| POST attempt trả đáp án thô | Không, chỉ trả `seq` |
| GET study events trả `graded_hash` | Không |
| GET study events trả `graded_outcome` | Không |
| DB lưu đáp án thô trong cột chấm mới | Không |
| DB lưu kết quả chấm và hash | Có |
| Client vẫn chứa đáp án bài kho | Có |

Không nên coi dữ liệu băm đáp án là dữ liệu đã ẩn danh. Tôi không thực hiện hoặc hướng dẫn brute-force hash đáp án.

Cần quản lý các trường chấm như dữ liệu học tập nhạy cảm, giới hạn truy cập và đưa chúng vào chính sách xóa phù hợp.

### 🟡 R4-06 — Migration 820 sử dụng thời gian để nhận diện job lịch sử

**Mức P2 — Rủi ro từ đọc mã.**

`server/db/migrations/820_quarantine_legacy_jobs.sql:4–10`

Migration dựa một phần vào `created_at <= applied_at` của migration 810. Dữ liệu có đồng hồ lệch hoặc job hợp lệ được tạo đúng thời điểm áp dụng migration có thể bị phân loại sai.

Ca nâng cấp thông thường đã đạt. Chưa có test cho các trường hợp lệch thời gian này.

### Nhận xét về `settleStaleDeletions`

Bản sửa đạt đúng kịch bản R3-05. Yêu cầu hết lượt được chuyển sang `failed`, token bị thu hồi và phụ huynh có thể retry.

Giới hạn còn lại là worker cũ có thể đang thực hiện tác dụng phụ của một bước purge khi mất token. Token bảo vệ việc ghi trạng thái. Chưa có bằng chứng kiểm thử nhiều tiến trình thật cho toàn bộ quá trình này.

## 5. Bảng nghiệm thu từng phiếu Người A

Đối chiếu `docs/23-chia-task.md:43–184` và tiêu chí kỹ thuật liên quan. B17 tiếp tục được đánh giá ở mức kỹ thuật vì phạm vi 0.3 vẫn là đề xuất.

| Phiếu | Vòng 3 | Vòng 4 | Căn cứ |
|---|---|---|---|
| B01f — Kiểm kê web | ✅ | ✅ | Có biên bản kiểm kê. |
| B01i — Vòng gia đình | ✅ | ✅ | Luồng và máy trạng thái có test. |
| B01j — Checklist, trạng thái Lạc | 🟡 | 🟡 | Thiếu screen reader và thiết bị thật. |
| B03b — Kiến trúc, dữ liệu | ✅ | ✅ | Đủ tài liệu thiết kế theo phạm vi phiếu. |
| B03d — OpenAPI | 🟡 | 🟡 | L-01, R4-04. |
| B03g — Mock chung | ✅ | ✅ | Fixture và test hợp đồng đạt. |
| B04a — Dự án, DB | 🟡 | 🟡 | Migration đạt, thiếu bằng chứng hai người tái lập. |
| B05a — Danh tính, phiên | 🟡 | 🟡 | R3-03 đạt, còn R4-01. |
| B05b — Màn hình vào ứng dụng | 🟡 | 🟡 | Chưa bảo đảm xác thực lại khi đổi tab. |
| B06a — Dịch vụ task | ✅ | ✅ | Máy trạng thái, version và retry đạt. |
| B07a — Vòng gia đình nối API | 🟡 | 🟡 | Đã lọc task sai trẻ, còn chuyển vai giữa tab. |
| B08d — Kiểm quyền tại biên | 🟡 | ✅ | R3-02, R3-03 đạt. `tests/auth.test.ts:97,132,145`. |
| B09b — Checklist hỗ trợ | ✅ | ✅ | Có fallback, không tự xác nhận task. |
| B10i — Kho ảnh, phiên bản đề | ✅ | ✅ | Giữ kết quả hồi quy media. |
| B10c — Nối hỏi bài | 🟡 | 🟡 | M-10, R4-04 và thiếu kiểm chứng Reader. |
| B11a — Tóm tắt sự kiện | ✅ | ✅ | Có nguồn và actor. |
| B12a — Lọc ngữ cảnh | ✅ | ✅ | Test cách ly và lọc đạt. |
| B13a — Thu hồi, xóa lan truyền | ❌ | ❌ | R3-05 đạt nhưng R4-02 tái tạo được hồ sơ đã xóa. |
| B17b — Bằng chứng từng bước | 🟡 | 🟡 | Chấm bất biến tốt hơn, còn R4-03. |
| B17d — Hồ sơ từ lịch sử | ✅ | ✅ | Thuật toán K1–K4 đạt, phụ thuộc chất lượng đầu vào. |
| B17f — Hiển thị tiến bộ | 🟡 | 🟡 | Chưa xác minh đầy đủ đổi phiên nhiều tab. |
| B16c — Seed/reset demo | ✅ | ✅ | Giữ kết quả trước, chưa chạy reset độc lập. |
| T05 — SB và X3 | ✅ | ✅ | Test A1–A3 và thiếu quyền đạt. |
| T07 — Dấu chân | ✅ | ✅ | Phân biệt dừng chủ động và bỏ dở. |
| T11 — Kiểm nhánh thử nghiệm | 🟡 | 🟡 | Còn nhánh chưa kiểm trên thiết bị thật. |

### Tổng hợp

| Phạm vi | Đạt | Một phần | Chưa | Tổng |
|---|---:|---:|---:|---:|
| 22 phiếu chính | 12 | 9 | 1 | 22 |
| 3 phiếu thử nghiệm | 2 | 1 | 0 | 3 |
| **Vòng 4** | **14** | **10** | **1** | **25** |
| Vòng 3 | 13 | 11 | 1 | 25 |
| Vòng 2 | 12 | 12 | 1 | 25 |
| Vòng 1 | 9 | 15 | 1 | 25 |

Đây là nghiệm thu kỹ thuật độc lập. Các phiếu không có thay đổi liên quan được giữ theo bằng chứng vòng trước và kết quả bộ test hiện tại.

## 6. Quyết định cuối cùng

| Mức sử dụng | Quyết định |
|---|---|
| Demo kỹ thuật có kiểm soát, một gia đình giả | 🟢 Có thể |
| Thử nội bộ nhiều gia đình, mỗi gia đình có môi trường trình duyệt riêng, giới hạn chức năng | 🟡 Có điều kiện |
| Thử nội bộ nhiều gia đình trên thiết bị dùng chung | 🔴 Chưa |
| Thử với trẻ thật | 🔴 Chưa |
| Production | 🔴 Chưa |

### Điều kiện mở bản thử nội bộ đầy đủ

1. **P0 — Cách ly phiên:** xử lý R4-01 và chạy E2E đổi gia đình, đổi vai trò giữa các tab.
2. **P0 — Xóa dữ liệu:** xử lý R4-02, bảo đảm bằng chứng cũ không thể khôi phục sau khi xóa.
3. **P1 — Độ tin cậy học tập:** xử lý R4-03 và R4-04, kiểm thử mất phản hồi, bỏ sót lần thử và gửi lại khác nội dung.
4. **P1 — Kiểm chứng tích hợp:** chạy browser E2E trên DB mới và DB nâng cấp, dùng tối thiểu hai gia đình giả.

**Đánh giá cuối:** Người A đã xử lý tốt các lỗi cụ thể của vòng 3, đặc biệt là migration, kiểm tra phiên trong giao dịch và phục hồi yêu cầu xóa. Bộ test tăng lên 185 ca đạt. Hai điểm chặn quan trọng nhất hiện nay là chuyển danh tính giữa tab và khả năng tái tạo hồ sơ học tập sau khi đã xóa.
