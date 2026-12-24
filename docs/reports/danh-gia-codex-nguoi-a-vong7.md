# Đánh giá độc lập Người A — Vòng 7 (cuối)

**🔴 Chưa đủ điều kiện mở bản thử nội bộ đầy đủ nhiều gia đình, kể cả bằng dữ liệu giả.**

Thiết kế grant đã khắc phục phần lớn lỗi vòng 6. Tuy nhiên, kiểm tra độc lập phát hiện bằng chứng thuộc grant đã đóng vẫn được tính vào hồ sơ, dữ liệu lịch sử có thể cản trở lần học mới và đường xóa vẫn để lại dữ liệu dẫn xuất.

## 1. Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| `npm test` | ✅ **213/213**, tăng 11 test |
| `npm run typecheck` | ✅ Đạt |
| SQLite `:memory:` và API trực tiếp | ✅ Đã chạy |
| Migration 850 → 860 → 870 có dữ liệu giả | ✅ Đã chạy |
| Browser E2E, thiết bị thật | Chưa chạy độc lập |
| Stress test đa tiến trình | Chưa chạy |
| File dự án và trạng thái harness | Không chỉnh sửa |

Đường dẫn dưới đây tính từ `web/`. **S6** là `tests/server-round6.test.ts`, **TI** là `tests/tab-identity.test.ts`.

## 2. Xác minh R6-01 đến R6-07

| Mã | Trạng thái | Bằng chứng |
|---|---|---|
| R6-01 | 🟡 Một phần | `server/auth/service.ts:97–102`, `server/learning/generation.ts:24–35`, `verify.ts:47–56`. S6:48,68 đạt. Còn tái sử dụng quan sát đã ghi. |
| R6-02 | ✅ Đã sửa | `server/learning/generation.ts:47–53`, `server/media/service.ts:318–320,358–372`. S6:79 đạt. |
| R6-03 | 🟡 Một phần | `server/db/migrations/870_learning_grants.sql:15–25`, `verify.ts:52–56,86`. S6:185,196 đạt ở tầng verify. Đường ghi và đọc còn lỗi. |
| R6-04 | ✅ Đã sửa lỗi gốc | `server/media/service.ts:345–348,370–372`, `verify.ts:75,104`. S6:99 đạt. |
| R6-05 | ✅ Đã sửa | `server/learning/service.ts:185–191`. S6:121 đạt. |
| R6-06 | 🟡 Một phần | `lib/tab-identity.ts:42–51`, `lib/store.tsx:244–246,282–306`. TI:33,39 đạt. Còn đường nhận cookie phụ huynh. |
| R6-07 | 🟡 Một phần | `server/media/purge.ts:13–30`. S6:137 đạt khi còn phiên nguồn. Dữ liệu mồ côi vẫn tồn tại. |

### Kết quả tái hiện SQLite/API

| Kịch bản | Kết quả thực tế |
|---|---|
| Thu hồi → cấp lại → gửi attempt cũ | ✅ `409 evidence_revoked` |
| Phiên chỉ `guidance` → gửi bằng phiên đầy đủ | ✅ `409 evidence_ineligible` |
| DB 850, attempt lúc tắt quyền có bản chấm → nâng cấp → cấp lại | 🟡 `201 supporting`, không vào mẫu chuẩn, vẫn ghi hồ sơ |
| Tắt quyền → xem gợi ý → cấp lại → trả lời đúng | ✅ `201`, initial `correct` |
| Đúng → xem gợi ý → sai | ✅ Initial `correct`, post `unobserved`, 2 attempt, 1 quan sát |
| Xóa media khi còn phiên nguồn | ✅ Xóa dẫn xuất, payload cũ bị chặn |
| Ghi quan sát → thu hồi → cấp lại → dựng hồ sơ | ❌ Quan sát cũ vẫn `counted=true` |
| Quan sát `grant_id=NULL` → dựng hồ sơ | ❌ Vẫn vào mẫu chuẩn |
| Attempt lịch sử → attempt mới hợp lệ cùng phiên bản đề | ❌ `409 problem_mismatch` |
| Xóa media khi phiên nguồn đã mất | ❌ Báo `done`, quan sát vẫn còn |

## 3. Phát hiện mới theo mức độ

### 🔴 P0 — R7-01. Hồ sơ và tranh chấp vẫn sử dụng bằng chứng không có grant hợp lệ

**Đã tái hiện độc lập.**

- `server/learning/profile.ts:135–150`
- `server/learning/service.ts:162–179,207–215,253–256,287–298`
- `server/db/migrations/870_learning_grants.sql:15–20`

`buildProfile()` kiểm tra đồng ý hiện tại nhưng truy vấn quan sát không lọc `grant_id` và `generation`.

| Thử nghiệm | Kết quả |
|---|---|
| Ghi lần sai dưới G1, thu hồi, cấp G2 | Hồ sơ vẫn tính `n=1`, `counted=true` |
| Trả lời mới dưới G2 cùng bài | Dùng lại `opportunity_id` và `observation_id` của G1 |
| Mô phỏng quan sát lịch sử `grant_id=NULL` | Vẫn được tính là `valid_bank` |
| Tranh chấp quan sát NULL rồi khôi phục | `reinstated` |

Đường tổng hợp attempt cũng lấy toàn bộ lần thử của cùng cơ hội, không phân biệt grant.

Điều này vi phạm nguyên tắc không tái sử dụng grant đã thu hồi trong `docs/18-learning-data.md:37,102–105`.

**Cần sửa:** ràng buộc grant xuyên suốt cơ hội, attempt, quan sát, dựng hồ sơ, tranh chấp và truy vết. Loại dữ liệu không chứng minh được quyền khỏi tập bằng chứng được phép xử lý.

### 🟠 P1 — R7-02. Dữ liệu lịch sử được gắn grant mới và làm hỏng lần học hợp lệ

**Đã tái hiện bằng DB 850 nâng cấp thật và API.**

- `server/learning/verify.ts:54–56,86–89`
- `server/learning/service.ts:138–140,150–160,178–179`
- `tests/server-round6.test.ts:185–213`

Sau khi nâng cấp và cấp lại quyền:

1. Gửi attempt cũ có bản chấm, API trả `201 supporting`.
2. Quan sát được lưu với `grant_id` mới.
3. Tạo attempt mới hợp lệ trên cùng phiên bản đề.
4. API trả **`409 problem_mismatch`**.

Nguyên nhân là lần gửi lịch sử đã tạo bản ghi phiên bản đề với nguồn hỗ trợ. Lần gửi chuẩn sau đó xung đột nguồn.

S6:196 chỉ kiểm tra kết quả `verifyClientObservation()`, chưa kiểm tra toàn bộ đường ghi API.

**Cần sửa:** không ghi dữ liệu trước thời điểm cấp quyền vào hồ sơ, kể cả dạng `supporting`. Bổ sung test migration chạy xuyên suốt API.

### 🟠 P1 — R7-03. Xóa media bỏ sót quan sát mồ côi

**Đã tái hiện bằng dữ liệu mô phỏng trạng thái tồn đọng trước nâng cấp.**

- `server/media/purge.ts:16–30`
- `server/media/service.ts:393`
- `server/consent/service.ts:239–245`

Điều kiện tìm dữ liệu dẫn xuất phụ thuộc vào sự tồn tại của `study_sessions`.

Khi phiên nguồn đã mất, chạy xóa media trả `done` nhưng vẫn còn quan sát `valid_bank`, `grant_id=NULL`.

Đây là tình huống cần xử lý với DB từng chạy phiên bản vòng 6.

**Cần sửa:** dọn dữ liệu mồ côi khi nâng cấp, kiểm tra hậu điều kiện xóa cả dữ liệu dẫn xuất trước khi báo hoàn tất.

### 🟠 P1 — R7-04. Xóa hồ sơ vẫn giữ kết quả đúng/sai

**Đã tái hiện.**

- `server/learning/purge.ts:15–20`
- `server/media/service.ts:371–381`
- `server/consent/service.ts:245`

Sau khi xóa `learning_profile`:

| Trường | Kết quả |
|---|---|
| `graded_outcome` | `NULL` |
| `req_hash` | `NULL` |
| `study_events.detail` | ❌ Vẫn còn `ok` |
| Trạng thái yêu cầu | `done` |

Đường ghi mới đã loại bỏ `ok/wrong` khi thiếu quyền, nhưng đường xóa chưa loại bỏ kết quả tương ứng đã ghi trước đó.

### 🟠 P1 — R7-05. Cách ly tab vẫn phụ thuộc đường dẫn và trạng thái lưu

**Phát hiện qua đọc mã, chưa xác nhận bằng trình duyệt.**

- `lib/tab-identity.ts:27–30,33,42–45`
- `lib/store.tsx:244–246,275–306,482–490`
- `app/phu-huynh/layout.tsx:44–54`

| Tình huống | Đánh giá |
|---|---|
| Cùng chủ thể đăng nhập lại, đổi hạn phiên | ✅ Đã xử lý khóa nhầm |
| Tab mới ở khu trẻ, cookie phụ huynh | ✅ Khóa |
| Tab mới/mất storage mở thẳng `/phu-huynh/...` | ❌ Tự nhận cookie phụ huynh |
| Đổi giữa hai trẻ cùng gia đình | 🟡 `resync` cho chuyển thẳng, F5 có thể khóa |
| Thoát trạng thái khóa bằng PIN | ✅ Có đường thoát trong mã |

Chưa phát hiện bằng chứng khóa vĩnh viễn. Chưa đủ cơ sở xác nhận dùng chung thiết bị an toàn.

### 🟡 P2 — R5-06 vẫn tồn tại

`server/db/migrations/850_cancel_unproven_jobs.sql:4` vẫn có thể hủy job hợp lệ từ DB cũ. Có thể tránh trong bản thử khởi tạo DB mới.

## 4. Các điểm kiểm tra bổ sung

| Hạng mục | Kết quả |
|---|---|
| Một grant mở mỗi trẻ | ✅ Thử chèn trùng bị `UNIQUE constraint failed`. Migration 870:14 |
| Cấp lại nhiều lần khi quyền đang bật | ✅ Giữ nguyên grant. `consent/service.ts:49–51`, `generation.ts:24–30` |
| Race giữa đóng grant và ghi attempt | ✅ Chưa thấy khe xen ngang trong giao dịch. `db/index.ts:78`, `media/service.ts:335–358`, `app/api/learning/events/route.ts:19–24`. Chưa stress đa tiến trình |
| `finalizeChildDeletion` | ✅ Đóng grant, tăng generation. `consent/service.ts:250–254`, S6:152 |
| Tóm tắt phụ huynh B11a | ✅ Chỉ đọc `task_events`. `server/summary/service.ts:52–69` |
| Retry, audit, hủy job | ✅ `tests/consent.test.ts:24,79,119,157` |
| Tranh chấp bằng chứng lịch sử | ❌ R7-01 |

## 5. Bảng nghiệm thu Người A

Đối chiếu `docs/23-chia-task.md`. Các phiếu ngoài phạm vi sửa lần này kế thừa bằng chứng vòng trước và kết quả hồi quy hiện tại.

| Phiếu | Vòng 7 | Nhận xét |
|---|---|---|
| B01f — Kiểm kê web | ✅ Đạt | Có biên bản |
| B01i — Vòng gia đình | ✅ Đạt | Logic đạt |
| B01j — Checklist, trạng thái Lạc | 🟡 Một phần | Thiếu thiết bị thật, Reader |
| B03b — Kiến trúc, dữ liệu | ✅ Đạt | Đủ tài liệu phạm vi |
| B03d — OpenAPI | 🟡 Một phần | Sai khác hợp đồng còn tồn tại |
| B03g — Mock chung | ✅ Đạt | Fixture đạt |
| B04a — Dự án, DB | 🟡 Một phần | R5-06, R7-02, R7-03 |
| B05a — Danh tính, phiên | 🟡 Một phần | Quyền phiên đã sửa, còn R7-05 |
| B05b — Màn hình vào ứng dụng | 🟡 Một phần | Thiếu E2E |
| B06a — Dịch vụ task | ✅ Đạt | Trạng thái, version, retry |
| B07a — Vòng gia đình nối API | 🟡 Một phần | Cách ly nhiều tab |
| B08d — Kiểm quyền tại biên | ✅ Đạt | Kiểm quyền phiên và thu hồi giữa lượt |
| B09b — Checklist hỗ trợ | ✅ Đạt | Không tự xác nhận hoàn thành |
| B10i — Kho ảnh, phiên bản đề | ✅ Đạt | Hồi quy chức năng đạt |
| B10c — Nối hỏi bài | 🟡 Một phần | R7-02, thiếu Reader |
| B11a — Tóm tắt sự kiện | ✅ Đạt | Nguồn task và actor rõ ràng |
| B12a — Lọc ngữ cảnh | ✅ Đạt | Hồi quy cách ly đạt |
| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R7-01 đến R7-04** |
| B17b — Bằng chứng từng bước | 🟡 Một phần | R7-01, R7-02 |
| B17d — Hồ sơ từ lịch sử | 🟡 Một phần | Hạ từ đạt do R7-01 |
| B17f — Hiển thị tiến bộ | 🟡 Một phần | Hồ sơ đầu vào, cách ly tab |
| B16c — Seed/reset demo | ✅ Đạt | Kế thừa vòng trước |
| T05 — SB và X3 | ✅ Đạt | Hồi quy đạt |
| T07 — Dấu chân | ✅ Đạt | Phân biệt dừng và bỏ dở |
| T11 — Kiểm nhánh thử nghiệm | 🟡 Một phần | Thiếu thiết bị thật |

| Phạm vi | Đạt | Một phần | Chưa |
|---|---:|---:|---:|
| 22 phiếu chính | 11 | 10 | 1 |
| 3 phiếu thử nghiệm | 2 | 1 | 0 |
| **Tổng vòng 7** | **13** | **11** | **1** |
| Vòng 6 | 13 | 11 | 1 |

B17 được đánh giá về kỹ thuật. Phạm vi sản phẩm 0.3 vẫn là đề xuất chưa được phê duyệt.

### Riêng B13a theo B13-1

| Tiêu chí | Kết quả |
|---|---|
| Thu hồi chặn attempt cũ gửi lần đầu | ✅ |
| Kiểm quyền theo phiên | ✅ |
| Trạng thái, audit, retry, hủy job | ✅ |
| Xóa toàn bộ trẻ, đóng grant | ✅ Trong ca đã chạy |
| Ngăn tái sử dụng quan sát thuộc grant cũ | ❌ |
| Không ghi bù dữ liệu trước khi cấp quyền | ❌ |
| Xóa media và toàn bộ dữ liệu dẫn xuất | 🟡 |
| Xóa sạch kết quả chấm | ❌ |
| Cache, provider thật, backup restore | ⚪ Chưa đủ bằng chứng |

**B13a chưa đạt nghiệm thu.**

## 6. Kết luận cuối cùng

| Phạm vi sử dụng | Quyết định |
|---|---|
| Demo kỹ thuật một gia đình giả | 🟢 Có thể |
| Nhiều gia đình giả, trình duyệt tách biệt, chỉ giao việc và checklist | 🟡 Có điều kiện |
| Nhiều gia đình giả, đầy đủ chức năng | 🔴 Chưa |
| Nhiều gia đình trên thiết bị dùng chung | 🔴 Chưa |
| Trẻ thật hoặc production | 🔴 Chưa |

### Điều kiện tối thiểu để mở bản thử nội bộ đầy đủ

1. **P0:** Lọc grant hiện hành khi dựng hồ sơ, xử lý tranh chấp và tổng hợp attempt. Tách cơ hội học giữa các grant.
2. **P1:** Chặn ghi bù bằng chứng lịch sử thiếu grant và kiểm thử migration xuyên suốt API.
3. **P1:** Dọn dữ liệu mồ côi, xóa `detail` đúng/sai và kiểm tra hậu điều kiện xóa.
4. **P1:** Chạy browser E2E hai gia đình, hai trẻ, nhiều tab, F5, mất storage, đổi phiên và nhập lại PIN.
5. Bổ sung test hồi quy R7, chạy lại toàn bộ trên DB mới và DB nâng cấp.

**Phán quyết vòng 7: chưa mở bản thử nội bộ đầy đủ nhiều gia đình.** Thiết kế grant đi đúng hướng, đặc biệt ở đường ghi bằng chứng. Điểm chặn quyết định hiện nay là đường đọc và tổng hợp hồ sơ vẫn sử dụng bằng chứng đã mất hiệu lực, kể cả trên DB mới.
