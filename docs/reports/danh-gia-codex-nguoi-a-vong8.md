# Đánh giá độc lập Người A — Vòng 8 (cuối)

**🔴 Chưa đủ điều kiện mở bản thử nội bộ đầy đủ nhiều gia đình, kể cả bằng dữ liệu giả.**

Bản sửa vòng 7 đã giải quyết phần lớn lỗi gốc. Tuy nhiên, kiểm tra độc lập phát hiện migration 880 có thể xóa nhầm bằng chứng hợp lệ, đường ghi vẫn có thể làm hỏng lần học tiếp theo và quy trình xóa còn bỏ sót dữ liệu.

## 1. Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| `npm test` | ✅ **226/226**, tăng 13 test |
| `npm run typecheck` | ✅ Đạt |
| SQLite `:memory:` và API trực tiếp | ✅ Đã chạy độc lập |
| Migration 850 → 860 → 870 → 880 | ✅ Đã chạy xuyên qua API |
| Migration 870 → 880 với nhiều grant | ❌ Phát hiện mất dữ liệu |
| Phân tích hiệu năng SQL | ✅ Đã chạy `EXPLAIN QUERY PLAN` |
| Browser E2E, thiết bị thật | Chưa chạy |
| Stress test đa tiến trình | Chưa chạy |
| File dự án và trạng thái harness | Không chỉnh sửa |

Đường dẫn dưới đây tính từ `web/`. **S7** là `tests/server-round7.test.ts`, **TI** là `tests/tab-identity.test.ts`.

## 2. Xác minh R7-01 đến R7-05

| Mã | Trạng thái | Bằng chứng |
|---|---|---|
| R7-01 | 🟡 Một phần | `server/db/migrations/880_evidence_scope.sql:29–43`, `server/learning/profile.ts:145–148`, `service.ts:154–180,289–304`. S7:52,63,86,102 đạt. Còn lỗi dữ liệu hỗn hợp và quan sát NULL. |
| R7-02 | ✅ Đã sửa lỗi gốc | `server/learning/verify.ts:47–57`, `service.ts:154–167`. S7:126,138 đạt. Đã xác minh thêm bằng API trên DB nâng cấp thật. |
| R7-03 | 🟡 Một phần | `server/media/purge.ts:13–28`, `server/consent/service.ts:236–238`. S7:165,181,197 đạt. Migration có thể dọn nhầm bằng chứng còn quyền. |
| R7-04 | 🟡 Một phần | `server/learning/purge.ts:17–22`, `server/consent/service.ts:247`. S7:214 đạt với `ok/wrong`. Còn mã kết quả khác. |
| R7-05 | 🟡 Một phần | `lib/tab-identity.ts:36–53`, `lib/store.tsx:244–246,484–490`. TI:52,60,66 đạt. Cờ PIN chưa gắn với danh tính hoặc phiên xác thực. |

### Kết quả tái hiện độc lập

| Kịch bản | Kết quả thực tế |
|---|---|
| Ghi sai G1 → thu hồi → cấp G2 → dựng hồ sơ | ✅ Không còn track của G1 |
| Trả lời đúng cùng đề dưới G2 | ✅ `201`, cơ hội mới, initial `correct` |
| Quan sát `grant_id=NULL` → dựng hồ sơ | ✅ Không vào hồ sơ |
| Quan sát `grant_id=NULL` → tranh chấp | ✅ `not_found` |
| DB 850 có attempt lịch sử → nâng cấp → gửi attempt cũ | ✅ `409 evidence_legacy`, không tạo `lrn_problem_versions` |
| Attempt mới hợp lệ cùng đề sau nâng cấp | ✅ `201`, `counts_toward_standard=true` |
| Xóa media khi phiên nguồn đã mất | ✅ `done`, còn 0 quan sát |
| Xóa `learning_profile` → đọc `detail` | ✅ `ok/wrong` đều thành NULL |
| Không có grant → ghi `correct`, `answer:17` → xóa hồ sơ | ❌ Báo `done`, cả hai giá trị vẫn còn |
| Quan sát NULL → trả lời mới cùng cơ hội | ❌ `500 internal` |
| Migration 870 có hai grant cùng đề, mất phiên nguồn | ❌ Xóa cả quan sát thuộc grant đang mở |

## 3. Phát hiện mới theo mức độ

### 🔴 P0 — R8-01. Migration 880 xóa nhầm bằng chứng hợp lệ

**Đã tái hiện độc lập trên SQLite.**

- `server/db/migrations/880_evidence_scope.sql:7–22,32–41`
- `server/learning/profile.ts:145–148`
- `server/learning/service.ts:359–365`

Migration chọn một `grant_id` duy nhất cho phiên bản đề bằng `LIMIT 1`. Một phiên bản đề lịch sử có thể chứa nhiều cơ hội thuộc các grant khác nhau.

| Dữ liệu trước migration | Kết quả sau migration |
|---|---|
| Hai quan sát G2 đang mở, mất phiên nguồn | Giữ đủ 2 |
| Một quan sát G1 đã đóng, một G2 đang mở, mất phiên nguồn | **Xóa cả 2** |
| Một G1, một G2, còn phiên nguồn | G2 xuất hiện trong `evidence_in_scope` nhưng không tìm thấy phiên bản đề tương ứng trong view |

View cơ hội không bắt buộc phiên bản đề cha thuộc cùng grant. Hồ sơ và truy vết vì vậy có thể không nhất quán.

S7:197 chỉ kiểm trường hợp mồ côi có grant NULL, chưa bao phủ dữ liệu hỗn hợp.

**Yêu cầu sửa:** Tách phiên bản đề theo grant trước khi dọn, bảo toàn quan hệ cha–con và kiểm thử migration với nhiều grant trên cùng đề.

### 🟠 P1 — R8-02. Không có grant vẫn lưu được kết quả, xóa xong vẫn còn

**Đã tái hiện qua API.**

- `app/api/media/study-sessions/[sessionId]/events/route.ts:14`
- `server/media/service.ts:325–334,370–372`
- `server/learning/purge.ts:20–22`
- `server/consent/service.ts:247`

`storedDetail()` chỉ loại hai chuỗi chính xác `ok` và `wrong`. API vẫn chấp nhận mã tùy ý phù hợp biểu thức kiểm tra.

| `detail` gửi khi tắt quyền | Sau ghi | Sau xóa hồ sơ |
|---|---|---|
| `wrong` | NULL | NULL |
| `correct` | `correct` | `correct` |
| `answer:17` | `answer:17` | `answer:17` |

Cả ba yêu cầu đều trả `201`. Job xóa báo `done`.

FE hiện tại sử dụng `ok/wrong`, nhưng máy chủ chưa bảo đảm bất biến dữ liệu.

**Yêu cầu sửa:** Giới hạn tập mã theo từng loại sự kiện, loại dữ liệu kết quả khi thiếu quyền và kiểm tra hậu điều kiện xóa tương ứng.

### 🟠 P1 — R8-03. Quan sát ngoài phạm vi gây lỗi 500 khi học tiếp

**Đã tái hiện độc lập.**

- `server/learning/service.ts:170–180,218–230`
- `server/db/migrations/400_learning.sql:91–96`

Ghi một lần sai, đặt `grant_id` của quan sát thành NULL, sau đó trả lời đúng cùng đề.

Quan sát cũ bị view lọc khỏi đường đọc nhưng vẫn chiếm khóa duy nhất `lrn_obs_one_current`. Hệ thống thử tạo quan sát mới và gặp lỗi `UNIQUE constraint failed`.

**Kết quả:** API trả `500 internal`.

Cần xử lý nhất quán bản ghi ngoài phạm vi trước khi tạo revision hoặc cơ hội mới.

### 🟠 P1 — R8-04. Sự kiện không tồn tại vẫn chiếm phiên bản đề

**Đã tái hiện qua API trên DB mới.**

- `server/learning/verify.ts:34–36,47–57,68–69`
- `server/learning/service.ts:154–168`

| Thao tác | Kết quả |
|---|---|
| Gửi `eventSeq=999` không tồn tại trong phiên hợp lệ | `201`, tạo quan sát hỗ trợ |
| Gửi attempt đúng thực sự cùng đề | `409 problem_mismatch` |

Đây là biến thể của R7-02. Nhánh dữ liệu lịch sử đã được sửa, nhưng nhánh sự kiện thiếu vẫn tạo bản ghi gây xung đột.

Chưa xác định lỗi này bắt đầu từ vòng nào.

### 🟠 P1 — R8-05. Cờ PIN chưa đủ để cách ly tab

**Đã kiểm tra hàm quyết định và đọc mã, chưa chạy trình duyệt.**

- `lib/tab-identity.ts:27–30,36–53`
- `lib/store.tsx:174–177,244–253,484–490,516–534`

| Tình huống | Kết quả |
|---|---|
| Tab mới, không cờ PIN, mở khu phụ huynh | ✅ `lock` |
| Mất danh tính tab, cờ PIN còn `1`, cookie phụ huynh gia đình khác | ❌ `adopt` |
| Danh tính phụ huynh trùng gia đình, không có cờ PIN | `adopt` |
| Giao máy cho trẻ | Không thấy xóa cờ PIN tại `handOver()` |
| Storage bị chặn | Có nguy cơ đăng nhập thành công nhưng bị khóa lại |

Cờ chỉ là giá trị `"1"` trong `sessionStorage`, có thể bị thay đổi và không gắn với gia đình hay phiên.

Đây là vấn đề cách ly giao diện khi đã tồn tại cookie phụ huynh hợp lệ. Chưa có bằng chứng rằng cờ này tự tạo quyền phụ huynh trên máy chủ.

### 🟡 P2 — R8-06. Migration có nguy cơ giữ khóa ghi lâu

- `server/db/migrations/880_evidence_scope.sql:7–22`
- `server/db/index.ts:21,58–78`

`EXPLAIN QUERY PLAN` xác nhận:

| Truy vấn | Kế hoạch SQLite |
|---|---|
| Gán grant cho cơ hội | `SCAN lrn_opportunities` |
| Tìm quan sát | `CORRELATED SCALAR SUBQUERY`, `SCAN ob` |
| Tìm attempt đầu | `SCAN a`, `USE TEMP B-TREE FOR ORDER BY` |
| Gán grant cho phiên bản đề | `SCAN lrn_problem_versions`, `SCAN op` |

Các truy vấn con có nguy cơ tăng chi phí gần bậc hai khi dữ liệu lớn. Migration chạy trong `BEGIN IMMEDIATE`, `busy_timeout` là 5 giây.

Chưa đo thời gian trên DB lớn hoặc xác nhận timeout thực tế.

### Các điểm đã rà soát thêm

| Hạng mục | Nhận xét |
|---|---|
| Đổi khóa `#retired` | Thực hiện tại `server/learning/service.ts:154–157`, trong giao dịch. Ca G1 → G2 đạt. Chưa thấy va chạm khóa trong ca đã chạy. |
| Truy vấn bỏ qua view | Có ngoại lệ idempotency, đổi khóa, loại phiên bản đề, dọn hết hạn tại `service.ts:144,154,319–340`, `verify.ts:71`. Chưa thấy đường đọc hồ sơ thông thường bỏ qua view. |
| Test kiểm truy vấn | S7:102 chỉ quét regex trong `server/learning`, cho phép `scope-exempt`. Không chứng minh toàn bộ hệ thống tuân thủ phạm vi. |
| Ghi thiếu grant | `service.ts:139–141` chặn ghi observation. `media/service.ts:360–372` không lưu bản chấm và hash khi thiếu quyền. Còn R8-02. |
| Xóa media | `server/media/purge.ts:17–28` xóa toàn bộ bằng chứng học tập của trẻ. Cần xác nhận phạm vi đối với nguồn độc lập theo `docs/18-learning-data.md:107`. |

## 4. Bảng nghiệm thu từng phiếu Người A

Đối chiếu `docs/23-chia-task.md`. Các phiếu ngoài phạm vi sửa lần này kế thừa bằng chứng vòng trước và kết quả hồi quy hiện tại.

| Phiếu | Vòng 8 | Nhận xét |
|---|---|---|
| B01f — Kiểm kê web | ✅ Đạt | Có biên bản |
| B01i — Vòng gia đình | ✅ Đạt | Logic đạt |
| B01j — Checklist, trạng thái Lạc | 🟡 Một phần | Thiếu thiết bị thật, Reader |
| B03b — Kiến trúc, dữ liệu | ✅ Đạt | Đủ tài liệu phạm vi |
| B03d — OpenAPI | 🟡 Một phần | Chưa xác nhận hết sai khác hợp đồng |
| B03g — Mock chung | ✅ Đạt | Fixture đạt |
| B04a — Dự án, DB | 🟡 Một phần | R8-01, R8-06 |
| B05a — Danh tính, phiên | 🟡 Một phần | Còn R8-05 |
| B05b — Màn hình vào ứng dụng | 🟡 Một phần | Thiếu E2E, storage |
| B06a — Dịch vụ task | ✅ Đạt | Trạng thái, version, retry |
| B07a — Vòng gia đình nối API | 🟡 Một phần | Cách ly nhiều tab |
| B08d — Kiểm quyền tại biên | ✅ Đạt | Kiểm quyền phiên, thu hồi giữa lượt |
| B09b — Checklist hỗ trợ | ✅ Đạt | Không tự xác nhận hoàn thành |
| B10i — Kho ảnh, phiên bản đề | ✅ Đạt | Hồi quy chức năng đạt |
| B10c — Nối hỏi bài | 🟡 Một phần | R8-04, thiếu Reader |
| B11a — Tóm tắt sự kiện | ✅ Đạt | Nguồn task và actor rõ ràng |
| B12a — Lọc ngữ cảnh | ✅ Đạt | Hồi quy cách ly đạt |
| **B13a — Thu hồi, xóa lan truyền** | **❌ Chưa** | **R8-01, R8-02** |
| B17b — Bằng chứng từng bước | 🟡 Một phần | R8-03, R8-04 |
| B17d — Hồ sơ từ lịch sử | 🟡 Một phần | R8-01 |
| B17f — Hiển thị tiến bộ | 🟡 Một phần | Hồ sơ đầu vào, cách ly tab |
| B16c — Seed/reset demo | ✅ Đạt | Kế thừa vòng trước |
| T05 — SB và X3 | ✅ Đạt | Hồi quy đạt |
| T07 — Dấu chân | ✅ Đạt | Phân biệt dừng và bỏ dở |
| T11 — Kiểm nhánh thử nghiệm | 🟡 Một phần | Thiếu thiết bị thật |

| Phạm vi | Đạt | Một phần | Chưa |
|---|---:|---:|---:|
| 22 phiếu chính | 11 | 10 | 1 |
| 3 phiếu thử nghiệm | 2 | 1 | 0 |
| **Tổng vòng 8** | **13** | **11** | **1** |
| Vòng 7 | 13 | 11 | 1 |

B17 được đánh giá về kỹ thuật. Phạm vi sản phẩm 0.3 vẫn là đề xuất chưa được phê duyệt.

### Riêng B13a theo B13-1

| Tiêu chí | Kết quả |
|---|---|
| Thu hồi chặn sử dụng attempt thuộc grant cũ | ✅ |
| Hồ sơ không tính G1 sau khi cấp G2 trên DB mới | ✅ |
| Chặn ghi bù attempt lịch sử trước 870 | ✅ |
| Audit, hủy job, retry | ✅ Theo bộ test |
| Xóa media khi mất phiên nguồn | ✅ |
| Xóa kết quả chấm `ok/wrong` | ✅ |
| Không lưu và không sót kết quả ngoài tập mã trên | ❌ R8-02 |
| Bảo toàn bằng chứng hợp lệ khi nâng cấp | ❌ R8-01 |
| Cache, summary, provider thực tế | ⚪ Chưa đủ bằng chứng |
| Backup restore không hồi sinh dữ liệu | ⚪ Chưa xác minh |

**B13a chưa đạt nghiệm thu B13-1.**

## 5. Kết luận cuối cùng

| Phạm vi sử dụng | Quyết định |
|---|---|
| Demo kỹ thuật một gia đình giả | 🟢 Có thể |
| Nhiều gia đình giả, trình duyệt tách biệt, chỉ giao việc và checklist | 🟡 Có điều kiện |
| Nhiều gia đình giả, đầy đủ chức năng trên DB mới | 🔴 Chưa |
| Nâng cấp DB có dữ liệu lịch sử | 🔴 Chưa |
| Nhiều gia đình dùng chung thiết bị | 🔴 Chưa |
| Trẻ thật hoặc production | 🔴 Chưa |

### Điều kiện tối thiểu để mở bản thử nội bộ đầy đủ

1. **P0:** Sửa migration 880 để bảo toàn bằng chứng hợp lệ thuộc nhiều grant.
2. **P1:** Giới hạn `detail` và bảo đảm hậu điều kiện xóa.
3. **P1:** Xử lý quan sát NULL, chặn sự kiện không tồn tại trước khi tạo phiên bản đề.
4. **P1:** Ràng buộc xác thực PIN với danh tính và phiên. Chạy browser E2E hai gia đình, hai trẻ, nhiều tab, F5, đổi cookie và mất storage.
5. Bổ sung test hồi quy R8, chạy lại trên cả DB mới và DB nâng cấp. Đo hiệu năng migration trước khi dùng dữ liệu lịch sử lớn.

**Phán quyết vòng 8: chưa mở bản thử nội bộ đầy đủ nhiều gia đình.** Bản sửa đã cải thiện đáng kể luồng cấp lại quyền thông thường. Điểm chặn lớn nhất hiện nay là nguy cơ mất bằng chứng hợp lệ khi nâng cấp và việc hệ thống vẫn có thể báo xóa thành công dù còn dữ liệu kết quả.
