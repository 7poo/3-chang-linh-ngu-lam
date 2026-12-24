# Đánh giá độc lập Người A — Vòng 5 (cuối)

**🔴 Chưa đủ điều kiện mở bản thử nội bộ nhiều gia đình đầy đủ, kể cả bằng dữ liệu giả.**

Các bản sửa vòng 4 có hiệu quả trong kịch bản thông thường. Tuy nhiên, kiểm tra độc lập vẫn tái hiện được việc phục hồi dữ liệu đã xóa, ghi nhận bằng chứng trong thời gian thu hồi quyền và mất quan sát học tập khi gửi bù.

## 1. Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| `npm test` | ✅ **193/193 đạt**, tăng 8 test |
| `npm run typecheck -- --incremental false` | ✅ Đạt |
| SQLite `:memory:` và gọi API trực tiếp | ✅ Đã chạy độc lập |
| Migration 800 → 840 → 850 | ✅ Đã chạy với dữ liệu mô phỏng |
| Browser E2E, thiết bị thật, screen reader | Chưa chạy độc lập |
| File dự án, trạng thái harness | Không chỉnh sửa |

Đường dẫn bên dưới tính từ `web/`. S4 là `tests/server-round4.test.ts`.

## 2. Xác minh R4-01 đến R4-06

| Mã | Trạng thái | Bằng chứng |
|---|---|---|
| R4-01 | 🟡 Một phần | `lib/store.tsx:269–299`, `components/ChildGate.tsx:25–36`, `app/phu-huynh/layout.tsx:44–53`. Có khóa tab, còn đường tải lại trang. `e2e/round4.e2e.py:96–112`. |
| R4-02 | 🟡 Một phần | `server/learning/purge.ts:16–19`, `verify.ts:37–43`. S4:39 đạt. Vẫn phục hồi được quan sát cũ trong hai trường hợp mới. |
| R4-03 | 🟡 Một phần | `server/learning/verify.ts:90–105`, `app/api/learning/events/route.ts:19–23`. S4:75,85,96 đạt. Còn lỗi gửi bù khi đã có lần đúng. |
| R4-04 | ✅ Đã sửa lỗi gốc | `server/learning/grade.ts:22–26`, `server/media/service.ts:335–343,361`. S4:110 đạt. |
| R4-05 | 🟡 Một phần | `server/learning/purge.ts:16–19`, `server/media/service.ts:350–361,370`. S4:124 đạt. Dữ liệu chấm vẫn được tạo khi quyền hồ sơ học tập đã tắt. |
| R4-06 | ✅ Đã sửa lỗi gốc | `server/db/migrations/850_cancel_unproven_jobs.sql:1–4`. S4:138,152 đạt. Có tác dụng phụ hủy job hợp lệ. |

### Kết quả tái hiện độc lập

| Kịch bản | Kết quả thực tế |
|---|---|
| R4-02 — Xóa, cấp phiên mới, gửi payload cũ | ✅ `409 evidence_revoked`, không tạo quan sát |
| R4-02 — Xóa hồ sơ rồi xóa media, gửi payload cũ | ❌ `201`, tạo lại quan sát `supporting` |
| R4-02 — Đồng hồ lùi 1 giây lúc xóa | ❌ `201`, tạo lại quan sát `supporting` |
| R4-03 — Sai 99 rồi đúng 17, chỉ gửi lần đúng | ✅ `initial_outcome=incorrect` |
| R4-04 — Cùng khóa, đổi đáp án 99 → 17 | ✅ `409` |
| R4-06 — Job lịch sử có thời gian tương lai | ✅ Trước 850 còn sống, sau 850 `cancelled` |
| R4-06 — Job hợp lệ đang chờ trước 850 | ⚠️ Cũng bị `cancelled`, version về 0 |

## 3. Phát hiện mới

### 🔴 P0 — R5-01. Xóa media làm mất hàng rào chống phục hồi hồ sơ

**Đã tái hiện bằng API.**

- `server/learning/verify.ts:33–43`
- `server/media/purge.ts:10–12`
- `server/consent/purge.ts:42–43`

Khi không tìm thấy `study_session`, hàm trả về `unverified()` trước khi kiểm tra mốc thu hồi.

1. Ghi nhận bài học thành công.
2. Xóa `learning_profile`, trạng thái `done`.
3. Xóa `media`, trạng thái `done`.
4. Cấp phiên trẻ mới và gửi lại nguyên payload cũ.
5. API trả **201**, tạo lại quan sát `supporting`.

Quan sát này không tăng mẫu chuẩn, nhưng dữ liệu hồ sơ đã xóa thực sự được tạo lại.

**Cần sửa:** kiểm tra trạng thái thu hồi trước mọi nhánh hạ cấp bằng chứng và từ chối bằng chứng cũ không còn nguồn xác minh.

### 🔴 P0 — R5-02. Bằng chứng tạo trong thời gian tắt quyền vẫn vào mẫu chuẩn

**Đã tái hiện bằng API và SQLite.**

- `server/media/service.ts:330,350–361`
- `app/(child)/hoi-bai/useLesson.ts:83–90`
- `server/learning/verify.ts:84–105`

| Thao tác | Kết quả |
|---|---|
| Thu hồi `learning_profile` | HTTP 200 |
| Cấp phiên trẻ, tiếp tục học bằng quyền `guidance` | Thành công |
| Gửi đáp án 17 | DB lưu `graded_outcome=correct`, có `req_hash` |
| Cấp lại `learning_profile` | HTTP 200 |
| Gửi quan sát của lần thử trong thời gian tắt quyền | **201, `counts_toward_standard=true`** |

Đây là lỗi liên quan trực tiếp đến B13a. Việc tiếp tục hướng dẫn học là hợp lệ, nhưng bằng chứng phát sinh trong thời gian chưa có quyền lại được sử dụng để xây dựng hồ sơ.

**Cần sửa:** tách quyền hướng dẫn khỏi quyền lưu bằng chứng hồ sơ, gắn phiên bản đồng ý tại thời điểm phát sinh bằng chứng và kiểm lại khi ghi quan sát.

### 🔴 P0 — R5-03. Khóa tab có thể mất khi tải lại trang

**Phát hiện qua đọc mã, chưa xác minh bằng trình duyệt.**

- `lib/store.tsx:233–251,269–295,314`
- `lib/api.ts:110–122`
- `components/ChildGate.tsx:25–36`

`auth.status="changed"` chỉ lưu trong bộ nhớ React. Khi tải lại trang, `loadAll()` đọc cookie hiện tại và có thể thiết lập trực tiếp `auth.status="parent"`.

Nếu tab trẻ bị khóa do tab khác đăng nhập phụ huynh, thao tác F5 có khả năng đưa tab trẻ vào danh tính phụ huynh mà không nhập lại PIN.

Các E2E hiện có kiểm tra điều hướng trong ứng dụng, chưa thấy ca tải lại toàn bộ trang sau khi khóa.

**Về khả năng khóa nhầm và thoát khóa:**

- Phụ huynh đăng nhập lại cùng gia đình nhưng khác `expiresAt` có thể khiến tab cũ bị khóa.
- Có đường thoát hợp lệ qua trang đăng nhập tại `app/phu-huynh/dang-nhap/page.tsx:60` và `lib/store.tsx:463–465`.
- Chưa có bằng chứng về vòng khóa vĩnh viễn. Cần kiểm thử trình duyệt để xác nhận.

### 🟠 P1 — R5-04. Mốc thu hồi phụ thuộc đồng hồ hệ thống

**Đã tái hiện.**

`server/learning/purge.ts:19`, `server/learning/verify.ts:40–43,92–95`.

| Tình huống | Kết quả |
|---|---|
| Đồng hồ lùi 1 giây trước khi xóa | Bằng chứng cũ được ghi lại dạng `supporting` |
| Attempt mới cùng mili giây với mốc xóa | `409 evidence_revoked` |
| Attempt mới sau mốc xóa 1 ms | `201`, vào mẫu chuẩn |

Như vậy, **trẻ vẫn tiếp tục học bình thường sau khi xóa và cấp lại trong điều kiện thời gian thông thường**. Tuy nhiên, đồng hồ lệch có thể vừa cho phép dữ liệu cũ quay lại, vừa từ chối dữ liệu mới.

Nên dùng thế hệ dữ liệu hoặc phiên bản thu hồi tăng đơn điệu thay cho thời gian làm căn cứ quyết định.

### 🟠 P1 — R5-05. Gửi bù nhiều lần đúng làm mất toàn bộ quan sát

**Đã tái hiện bằng API.**

- `server/learning/verify.ts:96–104`
- `app/api/learning/events/route.ts:19–23`
- `server/learning/service.ts:165,181`

| Chuỗi attempt, chỉ gửi quan sát cuối | Kết quả |
|---|---|
| Sai → đúng | ✅ Ghi nhận lần đầu sai |
| Đúng → đúng | ❌ `409 opportunity_closed`, không có quan sát |
| Sai → đúng → đúng | ❌ `409 opportunity_closed`, không có quan sát |

Lần đúng được ghi bù đóng cơ hội học tập. Khi xử lý lần cuối, giao dịch phát sinh lỗi và rollback cả các lần đã ghi bù.

### 🟡 P2 — R5-06. Migration 850 hủy cả job đang hợp lệ

**Đã tái hiện bằng SQLite.**

`server/db/migrations/850_cancel_unproven_jobs.sql:4`, `server/consent/service.ts:59–81`.

Job được tạo trên schema 840, có `purpose_version=4`, quyền hiện tại version 4, `isJobLive=true` vẫn bị hủy sau nâng cấp.

Đây là lựa chọn ưu tiên an toàn có chủ đích trong migration. Có thể chấp nhận cho bản thử sử dụng DB mới. Với DB đang sử dụng, cần quy trình xử lý hàng đợi trước nâng cấp hoặc tạo lại job đã xác minh quyền.

## 4. Bảng nghiệm thu Người A

Đối chiếu `docs/23-chia-task.md` và kết quả vòng 4. Các phiếu không có thay đổi liên quan được kế thừa bằng chứng trước cùng kết quả test hiện tại.

| Phiếu | Vòng 5 | Nhận xét |
|---|---|---|
| B01f — Kiểm kê web | ✅ Đạt | Có biên bản |
| B01i — Vòng gia đình | ✅ Đạt | Logic và trạng thái có test |
| B01j — Checklist, trạng thái Lạc | 🟡 Một phần | Thiếu kiểm chứng thiết bị, screen reader |
| B03b — Kiến trúc, dữ liệu | ✅ Đạt | Đủ tài liệu theo phạm vi |
| B03d — OpenAPI | 🟡 Một phần | R4-04 đạt, còn sai khác hợp đồng |
| B03g — Mock chung | ✅ Đạt | Fixture và test đạt |
| B04a — Dự án, DB | 🟡 Một phần | R5-06, thiếu bằng chứng tái lập |
| B05a — Danh tính, phiên | 🟡 Một phần | R5-03 |
| B05b — Màn hình vào ứng dụng | 🟡 Một phần | Cần E2E tải lại sau khóa |
| B06a — Dịch vụ task | ✅ Đạt | Trạng thái, version, retry |
| B07a — Vòng gia đình nối API | 🟡 Một phần | Còn rủi ro đổi phiên giữa tab |
| B08d — Kiểm quyền tại biên | 🟡 Một phần | Hạ từ đạt do R5-02 |
| B09b — Checklist hỗ trợ | ✅ Đạt | Không tự xác nhận hoàn thành |
| B10i — Kho ảnh, phiên bản đề | ✅ Đạt | Hồi quy media đạt |
| B10c — Nối hỏi bài | 🟡 Một phần | R5-02, R5-05 và Reader |
| B11a — Tóm tắt sự kiện | ✅ Đạt | Có nguồn và actor |
| B12a — Lọc ngữ cảnh | ✅ Đạt | Test lọc và cách ly đạt |
| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R5-01, R5-02, R5-04** |
| B17b — Bằng chứng từng bước | 🟡 Một phần | R5-02, R5-05 |
| B17d — Hồ sơ từ lịch sử | ✅ Đạt | Thuật toán đạt, phụ thuộc đầu vào |
| B17f — Hiển thị tiến bộ | 🟡 Một phần | Chưa xác minh cách ly sau tải lại |
| B16c — Seed/reset demo | ✅ Đạt | Kế thừa vòng trước |
| T05 — SB và X3 | ✅ Đạt | Hồi quy đạt |
| T07 — Dấu chân | ✅ Đạt | Phân biệt dừng và bỏ dở |
| T11 — Kiểm nhánh thử nghiệm | 🟡 Một phần | Thiếu kiểm chứng thiết bị thật |

| Phạm vi | Đạt | Một phần | Chưa |
|---|---:|---:|---:|
| 22 phiếu chính | 11 | 10 | 1 |
| 3 phiếu thử nghiệm | 2 | 1 | 0 |
| **Tổng vòng 5** | **13** | **11** | **1** |
| Vòng 4 | 14 | 10 | 1 |

B17 được đánh giá về kỹ thuật. Phạm vi sản phẩm 0.3 vẫn là đề xuất chưa phê duyệt.

### Riêng B13a

| Tiêu chí | Kết quả |
|---|---|
| Trạng thái yêu cầu xóa, retry, xử lý lỗi | ✅ |
| Hủy job khi mất quyền | ✅ |
| Xóa trường chấm và hash hiện hữu | ✅ |
| Ngăn xử lý bằng chứng khi mất quyền | ❌ |
| Không phục hồi hồ sơ đã xóa | ❌ |
| Tiếp tục học sau cấp lại | 🟡 |
| Backup restore, provider thật | Chưa xác minh |

**B13a chưa thể nghiệm thu.** Hai lỗi đã tái hiện trực tiếp vi phạm yêu cầu `B13-1` trong `.harness/features.json`.

## 5. Quyết định cuối cùng

| Phạm vi sử dụng | Quyết định |
|---|---|
| Demo kỹ thuật một gia đình giả | 🟢 Có thể |
| Nhiều gia đình giả, trình duyệt tách biệt, chỉ thử vòng giao việc, tắt luồng hồ sơ học tập | 🟡 Có điều kiện |
| Nhiều gia đình giả, đầy đủ chức năng | 🔴 Chưa |
| Nhiều gia đình trên thiết bị dùng chung | 🔴 Chưa |
| Trẻ thật hoặc production | 🔴 Chưa |

### Điều kiện tối thiểu để mở bản thử nội bộ đầy đủ

1. **P0:** Chặn phục hồi bằng chứng sau xóa, kể cả khi mất phiên nguồn.
2. **P0:** Không đưa bằng chứng phát sinh trong thời gian thu hồi quyền vào hồ sơ sau cấp lại.
3. **P0:** Xác minh khóa phiên bằng browser E2E với hai gia đình, nhiều tab, F5, mở URL trực tiếp và nhập lại PIN.
4. **P1:** Thay mốc thu hồi phụ thuộc đồng hồ và sửa giao dịch ghi bù nhiều attempt.
5. Chạy lại toàn bộ test cùng các ca hồi quy R5 trên DB mới và DB nâng cấp.

**Kết luận cuối:** Người A đã cải thiện đáng kể phần xử lý lỗi và tính bất biến của bằng chứng. Tuy nhiên, 193 test xanh chưa đủ để nghiệm thu B13a. Hai lỗi về vòng đời dữ liệu đã được chứng minh bằng API là căn cứ độc lập để giữ quyết định **chưa mở bản thử nội bộ đầy đủ nhiều gia đình**.
