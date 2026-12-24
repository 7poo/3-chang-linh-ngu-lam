# Đánh giá độc lập Người A — Vòng 6 (cuối)

**🔴 Chưa đủ điều kiện mở bản thử nội bộ nhiều gia đình đầy đủ, kể cả bằng dữ liệu giả.**

Các lỗi gửi bù, đồng hồ lùi và phục hồi sau khi xóa hồ sơ rồi xóa media đã được sửa. Tuy nhiên, kiểm tra độc lập phát hiện các đường đưa bằng chứng cũ hoặc bằng chứng ngoài phạm vi được phép vào hồ sơ học tập.

## 1. Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| `npm test` | ✅ **202/202 đạt**, tăng 9 test |
| `npm run typecheck -- --incremental false` | ✅ Đạt |
| SQLite `:memory:` và API trực tiếp | ✅ Đã chạy độc lập |
| Migration 840 → 850 → 860 với dữ liệu giả | ✅ Đã chạy, phát hiện lỗi |
| Browser E2E, thiết bị thật, screen reader | Chưa chạy độc lập |
| File dự án và trạng thái harness | Không chỉnh sửa |

Đường dẫn dưới đây tính từ `web/`. **S4**, **S5** lần lượt là `tests/server-round4.test.ts` và `tests/server-round5.test.ts`.

## 2. Xác minh các lỗi vòng trước

| Mã | Trạng thái | Bằng chứng |
|---|---|---|
| R5-01 | ✅ Đã sửa | `server/learning/verify.ts:39–49`, `server/media/purge.ts:11–12`. S5:51 đạt. |
| R5-02 | 🟡 Một phần | `server/media/service.ts:353–365`. S5:67 đạt với attempt mới, còn lỗi phạm vi phiên và dữ liệu lịch sử. |
| R5-03 | 🟡 Một phần | `lib/tab-identity.ts:9–30`, `lib/store.tsx:244–245,306–310`. Có lưu danh tính qua F5, còn đường nhận cookie và khóa nhầm. |
| R5-04 | ✅ Đã sửa | `server/learning/generation.ts:4–9`, `purge.ts:20`. S5:89 đạt, kiểm tra độc lập cùng mili giây đạt. |
| R5-05 | ✅ Đã sửa lỗi gốc | `app/api/learning/events/route.ts:19–24`, `server/learning/service.ts:166`. S5:108,118,131 đạt. Có tác dụng phụ mới. |
| R5-06 | ❌ Chưa sửa | `server/db/migrations/850_cancel_unproven_jobs.sql:4`. Vẫn hủy job hợp lệ trước nâng cấp. |
| R4-01 | 🟡 Một phần | `components/ChildGate.tsx:25–36`, `app/phu-huynh/layout.tsx:44–54`. Có đường nhập lại PIN, chưa đủ bằng chứng cách ly tab. |
| R4-02 | 🟡 Một phần | S4:39 và S5:51,89 đạt. Đường xóa rõ ràng đã sửa, đường thu hồi rồi cấp lại còn lỗi. |
| R4-03 | ✅ Đã sửa lỗi gốc | `server/learning/verify.ts:95–110`. S4:75,85,96 và S5:108–136 đạt. |
| R4-05 | 🟡 Một phần | S4:124 đạt. `graded_*` được xóa và không lưu khi tắt đồng ý, nhưng vẫn lưu `req_hash`. |

### Kết quả tái hiện độc lập

| Kịch bản | Kết quả thực tế |
|---|---|
| Xóa hồ sơ → xóa media → gửi payload cũ | ✅ `409 evidence_revoked`, generation 2 |
| Tắt quyền → học → cấp lại → gửi attempt lúc tắt | ✅ `409 evidence_ineligible` |
| Đồng hồ lùi 1 giây khi xóa | ✅ Payload cũ bị `409` |
| Attempt mới cùng mili giây với lúc xóa | ✅ `201`, vào mẫu chuẩn |
| Đúng → đúng, chỉ gửi lần cuối | ✅ `201`, initial `correct`, đủ 2 attempt |
| Sai → đúng → đúng, chỉ gửi lần cuối | ✅ `201`, initial `incorrect`, đủ 3 attempt |
| Xóa `child_all` | ✅ Generation tăng 2, không còn quan sát |
| Attempt trước thu hồi → cấp lại → gửi lần đầu | ❌ `201`, vào mẫu chuẩn |
| Phiên chỉ có `guidance` → gửi bằng phiên đầy đủ | ❌ `201`, vào mẫu chuẩn |
| Nâng cấp dữ liệu 850 có attempt lúc tắt quyền | ❌ `201`, có thể vào mẫu chuẩn |

## 3. Phát hiện mới theo mức độ

### 🔴 P0 — R6-01. Thu hồi quyền không tăng thế hệ bằng chứng

**Đã tái hiện bằng API và SQLite.**

- `server/consent/service.ts:45–54`
- `server/auth/service.ts:98–101`
- `server/learning/generation.ts:7–9`
- `server/learning/verify.ts:39–49`

| Đường xử lý | Thay đổi generation |
|---|---:|
| Thu hồi `learning_profile` | ❌ 0 |
| Xóa `learning_profile` | +1 |
| Xóa `media` | +1 |
| Xóa `child_all` | +2 |

Tạo attempt đúng khi còn quyền, chưa gửi quan sát, thu hồi rồi cấp lại quyền và gửi attempt cũ. API trả **201, `counts_toward_standard=true`**.

Việc tăng `access_epoch` vô hiệu phiên cũ nhưng không vô hiệu bằng chứng cũ khi có phiên mới.

**Cần sửa:** tăng generation ngay trong giao dịch thu hồi và ràng buộc bằng chứng với lần cấp quyền tương ứng. `docs/18-learning-data.md:37,102,107` yêu cầu không tái sử dụng grant đã thu hồi.

### 🔴 P0 — R6-02. Phiên chỉ được hướng dẫn vẫn tạo bằng chứng hồ sơ

**Đã tái hiện.**

- `server/auth/service.ts:110–115`
- `server/learning/generation.ts:13–14`
- `server/media/service.ts:331–332,353–365`

Phụ huynh đã đồng ý hồ sơ ở cấp trẻ nhưng cấp phiên chỉ có `purposes=["guidance"]`.

| Kiểm tra | Kết quả |
|---|---|
| Quyền thực tế của phiên | `guidance` |
| `profile_eligible` | `1` |
| `graded_outcome` | `correct` |
| Gửi lại bằng phiên đầy đủ | **201, vào mẫu chuẩn** |

`profileEligible()` chỉ đọc bảng `consents`, bỏ qua phạm vi quyền của phiên đang thực hiện.

**Cần sửa:** yêu cầu đồng thời quyền hiện hành của trẻ và quyền `learning_profile` của phiên trước khi lưu bằng chứng.

### 🔴 P0 — R6-03. Migration 860 mặc định tin bằng chứng lịch sử

**Đã tái hiện trên DB 850 với dữ liệu giả.**

- `server/db/migrations/860_evidence_generation.sql:9–14`
- `server/learning/verify.ts:46–49,89–94`
- `tests/server-round5.test.ts:139–145`

Migration mặc định `profile_eligible=1`, generation 0 cho dữ liệu cũ. Trẻ chưa có bản ghi `learning_revocations` vẫn có generation hiện hành bằng 0.

| Dữ liệu mô phỏng trước 860 | Sau nâng cấp và cấp lại quyền |
|---|---|
| Attempt lúc tắt quyền, không có bản chấm | `201 supporting` |
| Attempt lúc tắt quyền, có bản chấm như phiên bản cũ | **`201 valid_bank`** |

Test S5:139 ghi chú DB đã có dữ liệu nhưng thực tế chỉ tạo schema rồi kiểm tra bảng tồn tại.

**Cần sửa:** migration bổ sung để loại bằng chứng lịch sử không chứng minh được quyền tại thời điểm tạo. Không sửa trực tiếp migration đã triển khai.

### 🟠 P1 — R6-04. Dữ liệu lúc tắt quyền vẫn ảnh hưởng hồ sơ mới

**Đã tái hiện.**

- `server/learning/verify.ts:18–25,68–71,102`
- `server/media/service.ts:365`
- `server/learning/grade.ts:22–26`

Hai vấn đề riêng biệt:

- Khi tắt quyền, cả ba trường `graded_*` đều `NULL`, nhưng `req_hash` vẫn được tạo từ đáp án và `detail` vẫn lưu `ok`/`wrong`.
- Gợi ý phát sinh khi tắt quyền vẫn được truy vấn để tính mức hỗ trợ sau khi cấp lại.

Tôi đã thử tắt quyền → xem gợi ý → cấp lại → trả lời đúng. Quan sát mới có `initial_outcome=unobserved`, `post_outcome=correct`.

Cần lọc cả sự kiện hỗ trợ theo generation và quyền, đồng thời rà soát dữ liệu phục vụ chống gửi trùng.

### 🟠 P1 — R6-05. `allowAfterClose` có thể thay đổi quan sát đã đóng

**Đã tái hiện.**

- `app/api/learning/events/route.ts:22–23`
- `server/learning/service.ts:165–182,193–206`

| Thao tác | Kết quả |
|---|---|
| Trả lời đúng, đóng cơ hội | initial `correct`, post `unobserved` |
| Xem gợi ý, tiếp tục trả lời sai | API `201` |
| Quan sát sau đó | initial `correct`, post `incorrect` |

Chú thích trong mã nói lần ôn không thay đổi quan sát đã có, nhưng `upsertObservation()` vẫn cập nhật quan sát.

Cần phân biệt gửi bù hợp lệ với lần ôn phát sinh sau khi cơ hội đã đóng.

### 🟠 P1 — R6-06. Khóa tab chưa nhất quán

**Phát hiện qua đọc mã, chưa chạy trình duyệt độc lập.**

- `lib/tab-identity.ts:9–19,27–30`
- `lib/store.tsx:173–179,244–245,274–301,477`
- `lib/api.ts:120–122`

| Trường hợp | Đánh giá |
|---|---|
| F5 tại tab đã lưu danh tính trẻ | Có cơ chế khóa |
| Tab mới hoặc danh tính lưu bị mất/hỏng | Có thể nhận cookie phụ huynh |
| Phụ huynh cùng gia đình đăng nhập lại | `resync()` có thể khóa nhầm do khác `expiresAt` |
| F5 sau khi khóa nhầm cùng gia đình | Có thể tự mở lại vì `tabMatches()` bỏ qua epoch |
| Nhập lại PIN | Có đường thoát hợp lệ |

Đã có `tests/tab-identity.test.ts:8,21` và `e2e/round5.e2e.py:107–145`. Hai unit test đạt. Chưa thể khẳng định cách ly hoàn chỉnh trên thiết bị dùng chung hoặc có lỗi khóa vĩnh viễn.

### 🟡 P2 — R5-06 còn tồn tại

Nâng cấp độc lập DB 840 có job hợp lệ, `isJobLive=true`. Sau migration, job trở thành `cancelled`, `purpose_version=0`.

Có thể chấp nhận khi khởi tạo DB mới. DB đang sử dụng cần quy trình xử lý hàng đợi trước nâng cấp.

### Các điểm đã kiểm tra thêm

| Hạng mục | Đánh giá |
|---|---|
| Race giữa tăng generation và ghi attempt | Chưa thấy lỗi xen ngang trong giao dịch SQLite. `server/db/index.ts:78`, `server/media/service.ts:331–365` dùng `BEGIN IMMEDIATE`. Chưa stress test đa tiến trình. |
| Học khi tắt quyền hồ sơ | API vẫn nhận attempt. `app/(child)/hoi-bai/page.tsx:233–241`, `useLesson.ts:79–90` vẫn chấm phía giao diện và bỏ gửi quan sát. Chưa kiểm chứng trực quan. |
| Xóa media riêng | Quan sát `valid_bank` vẫn tồn tại sau khi phiên nguồn bị xóa. Cần làm rõ và kiểm tra việc xóa dữ liệu dẫn xuất theo B13-1. |

## 4. Bảng nghiệm thu Người A

Đối chiếu `docs/23-chia-task.md`. Các phiếu ngoài phạm vi sửa vòng này kế thừa bằng chứng vòng trước cùng kết quả hồi quy hiện tại.

| Phiếu | Vòng 6 | Nhận xét |
|---|---|---|
| B01f — Kiểm kê web | ✅ Đạt | Có biên bản |
| B01i — Vòng gia đình | ✅ Đạt | Logic đạt |
| B01j — Checklist, trạng thái Lạc | 🟡 Một phần | Thiếu kiểm chứng thiết bị, Reader |
| B03b — Kiến trúc, dữ liệu | ✅ Đạt | Tài liệu đủ phạm vi |
| B03d — OpenAPI | 🟡 Một phần | Còn sai khác hợp đồng |
| B03g — Mock chung | ✅ Đạt | Fixture và test đạt |
| B04a — Dự án, DB | 🟡 Một phần | R5-06, R6-03 |
| B05a — Danh tính, phiên | 🟡 Một phần | R6-02, R6-06 |
| B05b — Màn hình vào ứng dụng | 🟡 Một phần | Cần xác minh E2E |
| B06a — Dịch vụ task | ✅ Đạt | Trạng thái, version, retry |
| B07a — Vòng gia đình nối API | 🟡 Một phần | Cách ly nhiều tab |
| B08d — Kiểm quyền tại biên | 🟡 Một phần | R6-01, R6-02 |
| B09b — Checklist hỗ trợ | ✅ Đạt | Không tự xác nhận hoàn thành |
| B10i — Kho ảnh, phiên bản đề | ✅ Đạt | Hồi quy chức năng đạt |
| B10c — Nối hỏi bài | 🟡 Một phần | R6-02, R6-04 và Reader |
| B11a — Tóm tắt sự kiện | ✅ Đạt | Có nguồn và actor |
| B12a — Lọc ngữ cảnh | ✅ Đạt | Hồi quy cách ly đạt |
| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R6-01 đến R6-04** |
| B17b — Bằng chứng từng bước | 🟡 Một phần | R6-03, R6-04, R6-05 |
| B17d — Hồ sơ từ lịch sử | ✅ Đạt | Thuật toán đạt, phụ thuộc đầu vào |
| B17f — Hiển thị tiến bộ | 🟡 Một phần | Chưa xác minh cách ly trình duyệt |
| B16c — Seed/reset demo | ✅ Đạt | Kế thừa vòng trước |
| T05 — SB và X3 | ✅ Đạt | Hồi quy đạt |
| T07 — Dấu chân | ✅ Đạt | Phân biệt dừng và bỏ dở |
| T11 — Kiểm nhánh thử nghiệm | 🟡 Một phần | Thiếu thiết bị thật |

| Phạm vi | Đạt | Một phần | Chưa |
|---|---:|---:|---:|
| 22 phiếu chính | 11 | 10 | 1 |
| 3 phiếu thử nghiệm | 2 | 1 | 0 |
| **Tổng vòng 6** | **13** | **11** | **1** |
| Vòng 5 | 13 | 11 | 1 |

B17 được đánh giá về kỹ thuật. Phạm vi sản phẩm 0.3 vẫn là đề xuất chưa được phê duyệt.

### Riêng B13a theo tiêu chí B13-1

| Tiêu chí | Kết quả |
|---|---|
| Trạng thái yêu cầu, audit, retry | ✅ |
| Hủy job khi mất quyền | ✅ |
| Xóa hồ sơ và media, chặn payload cũ | ✅ |
| Xóa toàn bộ trẻ `child_all` | ✅ Trong ca đã chạy |
| Thu hồi chặn xử lý bằng chứng cũ | ❌ |
| Tôn trọng quyền giới hạn theo phiên | ❌ |
| Không hồi sinh dữ liệu sau nâng cấp | ❌ |
| Dọn dữ liệu dẫn xuất, cache, summary | 🟡 Chưa đủ bằng chứng |
| Provider thật và backup restore | ⚪ Chưa xác minh |

**B13a chưa đạt nghiệm thu.** Các lỗi R6-01 và R6-02 xuất hiện ngay cả trên DB mới, độc lập với rủi ro migration.

## 5. Kết luận cuối cùng

| Phạm vi sử dụng | Quyết định |
|---|---|
| Demo kỹ thuật một gia đình giả | 🟢 Có thể |
| Nhiều gia đình giả, trình duyệt tách biệt, chỉ thử giao việc và checklist | 🟡 Có điều kiện |
| Nhiều gia đình giả, đầy đủ chức năng | 🔴 Chưa |
| Nhiều gia đình trên thiết bị dùng chung | 🔴 Chưa |
| Trẻ thật hoặc production | 🔴 Chưa |

### Điều kiện tối thiểu để mở bản thử nội bộ đầy đủ

1. **P0:** Tăng generation khi thu hồi, kiểm cả quyền phiên và quyền hiện hành của trẻ.
2. **P0:** Loại bằng chứng lịch sử không chứng minh được quyền, kiểm thử nâng cấp bằng DB có dữ liệu.
3. **P1:** Lọc sự kiện hỗ trợ ngoài phạm vi đồng ý và bảo vệ quan sát đã đóng.
4. **P1:** Chạy browser E2E hai gia đình với nhiều tab, F5, tab mới, đổi phiên và nhập lại PIN.
5. Bổ sung các ca hồi quy R6, kiểm tra xóa dẫn xuất và chạy lại toàn bộ trên DB mới lẫn DB nâng cấp.

**Phán quyết vòng 6: chưa mở bản thử nội bộ đầy đủ nhiều gia đình.** Người A đã sửa được phần lớn lỗi gốc của vòng 5, đặc biệt là tính ổn định khi gửi bù và xóa dữ liệu. Tuy nhiên, ba phát hiện P0 đã được tái hiện trực tiếp là căn cứ để giữ B13a ở trạng thái chưa đạt.
