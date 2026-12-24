# Báo cáo đánh giá lại Người A — vòng 3

**Kết luận: 🔴 Chưa sẵn sàng mở bản thử nội bộ nhiều gia đình trên thiết bị dùng chung, kể cả với dữ liệu giả.**

Bản sửa vòng 2 đã xử lý tốt phần lớn lỗi gốc. Tuy nhiên, tôi phát hiện **6 vấn đề cần xử lý**, trong đó có lỗi cách ly dữ liệu giữa các tab, migration job cũ và phục hồi yêu cầu xóa.

## 1. Kết quả kiểm tra độc lập

| Hạng mục | Kết quả |
|---|---|
| `npm test` | ✅ **173/173 đạt**, tăng 26 test |
| `npm run typecheck -- --incremental false` | ✅ Đạt |
| SQLite `:memory:` | ✅ Tái hiện N-01 đến N-05 và các trường hợp bổ sung |
| Browser E2E | Đã đọc script và báo cáo có sẵn, chưa chạy độc lập |
| File và harness | Không sửa mã, không thay đổi trạng thái phiếu |

Lần chạy test đầu bị sandbox chặn tạo thư mục ảnh tạm. Chạy lại với quyền phù hợp đạt toàn bộ 173 test.

### Tái hiện độc lập N-01 đến N-05

| Mã | Kịch bản SQLite | Kết quả vòng 3 |
|---|---|---|
| N-01 | DB 500 có `child_all=done`, nâng cấp lên 810 | ✅ Hồ sơ đã xóa biến mất, hồ sơ hợp lệ vẫn hiện |
| N-02 | Thu hồi phiên giữa xác thực và POST yêu cầu xóa | ✅ HTTP 401, không tạo yêu cầu |
| N-03 | Đọc task khi yêu cầu xóa `pending` và `partial` | ✅ 0 task của trẻ, đọc theo ID trả 404 |
| N-04 | Enqueue bằng principal cũ sau thu hồi rồi cấp lại | ✅ HTTP 401, không tạo job |
| N-05 | Attempt sai → xem lời giải → gửi đáp án đúng | ✅ `unobserved`, `explained_solution` |

Riêng N-05, API vẫn trả `counts_toward_standard=true`, nhưng không ghi nhận đúng độc lập. Tôi tìm thấy thêm trường hợp khác có thể tạo bằng chứng sai, trình bày tại R3-04.

---

## 2. Đối chiếu 22 mã cần đánh giá lại

Đường dẫn tính từ `web/`, ngoại trừ `docs/`.

Quy ước test trong bảng:

- **SR** — `tests/server-round2.test.ts`
- **FR** — `tests/fe-round2.test.ts`
- **HD** — `tests/hardening.test.ts`
- **FE** — `tests/fe-review.test.ts`
- **E2E** — `e2e/round2.e2e.py`, chỉ kiểm tra mã script.

### 2.1. Các phát hiện mới của vòng 2

| Mã | Trạng thái | Mã triển khai và bằng chứng |
|---|---|---|
| N-01 | ✅ Đã sửa | `server/db/migrations/800_recover_deletion_state.sql:3–20`. SR:27–53 và SQLite độc lập. |
| N-02 | ✅ Đã sửa lỗi gốc | `server/consent/service.ts:45–47,97–98,242`, `server/auth/service.ts:94,115,151`. SR:56–69, SQLite POST trả 401. Còn đường tạo trẻ tại R3-03. |
| N-03 | ✅ Đã sửa | `server/tasks/service.ts:47,127–130`. SR:79–104 và SQLite kiểm cả pending, partial. |
| N-04 | 🟡 Một phần | `server/consent/service.ts:59–80`. SR:107–127 đạt trên DB mới. Migration 810 còn R3-02. |
| N-05 | 🟡 Một phần | `server/learning/verify.ts:48–78`, `server/media/service.ts:266–271`. SR:145–182. Đã chặn trường hợp xem lời giải, chưa ràng buộc bất biến đáp án với attempt. |
| N-06 | 🟡 Một phần | `server/maintenance.ts:27–36`, `server/consent/service.ts:149–152`, `app/phu-huynh/layout.tsx:102`. SR:185,208; FR:98,109. Còn trường hợp kẹt lần cuối. |
| N-07 | 🟡 Một phần | `lib/store.tsx:162–165,226–247,518–519`, `components/ProfileView.tsx:45–59`. FR:27–47, E2E:123–149. Chưa bảo vệ đầy đủ đổi cookie giữa tab. |
| N-08 | ✅ Đã sửa lỗi gốc | `server/db/index.ts:55–71,76–85`. Đọc migration trong `BEGIN IMMEDIATE`. SR:232–246 kiểm hai kết nối xen kẽ. |
| N-09 | ✅ Đã sửa | `server/maintenance.ts:10–20,44–49`, `server/media/service.ts:360–374`. SR:249–274 kiểm lỗi file và sweep learning độc lập. |
| N-10 | ✅ Đã sửa | `server/media/service.ts:93,128`. SR:277–289 chứng minh upload hợp lệ không bị ghi đè thành rejected. |
| N-11 | 🟡 Một phần | `lib/api-client.ts:30,104–119`, `lib/store.tsx:168–175,245–259`. FR:50–70. Đã purge khi 401, nhưng dùng thời điểm hết hạn làm định danh phiên. |
| N-12 | ✅ Đã sửa lỗi gốc | `server/consent/service.ts:161–176,182–195,204–213`. SR:292–310 kiểm worker cũ không ghi đè worker mới. |

### 2.2. Mười mã cũ còn tồn tại

| Mã | Trạng thái | Mã triển khai và bằng chứng |
|---|---|---|
| BL-02 | 🟡 Một phần | `server/consent/service.ts:45–54,64–80`. HD:63,75; SR:107. DB nâng cấp còn R3-02. |
| BL-03 | 🟡 Một phần | `lib/api-client.ts:104–119`, `lib/store.tsx:199–216,259,278–289`. FE:38,54; FR:50,62. Còn rủi ro nhiều tab. |
| H-01 | 🟡 Một phần | `server/learning/verify.ts:48–78`. HD:99–122, SR:145–182. Server tự chấm và xác minh mã kho, còn R3-04. |
| H-03 | ✅ Đã sửa lỗi gốc | `server/maintenance.ts:10–20,42–49`. HD:145,160; SR:249. Chu kỳ 60 giây, lỗi từng phần được cô lập. |
| H-04 | 🟡 Một phần | `lib/store.tsx:163–165,397–415,518–548`, `components/ProfileView.tsx:45–59`. FE:75; FR:27. Token trong tab chưa bao phủ thay đổi cookie bên ngoài. |
| M-03 | ✅ Đã sửa | `server/media/service.ts:93–101,128,360–374`. HD:166,178; SR:277. |
| M-07 | ✅ Đã sửa | `app/phu-huynh/viec/[id]/page.tsx:229,241`. FR:73–83, E2E:157–161. |
| M-10 | ❌ Chưa sửa hoàn toàn | `app/(child)/hoi-bai/flow.ts:24–28,54,69`, `page.tsx:240,450`. FR:86–95 kiểm gợi ý hiển thị. Đáp án vẫn có trong client. |
| L-01 | ❌ Chưa sửa | `docs/adr/ADR-003-005-kien-truc.md:53`, `app/api/learning/events/route.ts:10–18`, `app/api/tasks/[taskId]/actions/route.ts:15`. Vẫn bỏ qua scope hoặc trả 400 thay vì 422. `tests/learning.test.ts:307` còn dùng scope tự khai. |
| L-02 | 🟡 Một phần | `e2e/a11y_keyboard.e2e.py:52,76–120`. `docs/reports/a11y-kiem-ban-phim.md:3` ghi 18/18 đạt. Chưa có kiểm chứng độc lập bằng screen reader và thiết bị thật. |

### Tổng hợp

| Nhóm | Đã sửa | Một phần | Chưa |
|---|---:|---:|---:|
| N-01 đến N-12 | 7 | 5 | 0 |
| 10 mã cũ | 3 | 5 | 2 |
| **Tổng** | **10** | **10** | **2** |

---

## 3. Phát hiện mới và lỗi còn sót

Năm trường hợp dưới đây đã có kết quả chạy SQLite hoặc API độc lập. Riêng R3-01 mới kiểm chứng trực tiếp phần API, còn hành vi hiển thị được xác định bằng đọc mã.

### 🔴 R3-01 — Tab trẻ có thể nhận danh sách task của cả gia đình sau khi tab khác đăng nhập phụ huynh

**Vị trí**

- `server/auth/crypto.ts:56–60`
- `lib/store.tsx:199–216,278–289`
- `app/api/tasks/route.ts:11–14`
- `components/ChildGate.tsx:14`
- `app/(child)/viec-hom-nay/page.tsx:15–22`

Cookie `lac_session` dùng chung giữa các tab. Trong khi đó, `acct`, `ident` và trạng thái vai trò chỉ được quản lý trong từng tab.

Kịch bản:

1. Tab A đang chạy giao diện trẻ.
2. Tab B đăng nhập phụ huynh, thay cookie dùng chung.
3. Tab A được focus hoặc đến chu kỳ tải lại 30 giây.
4. Tab A gọi API task không truyền `child_id` vì vẫn nghĩ mình là trẻ.
5. Server nhận cookie phụ huynh và trả danh sách cả gia đình.

**Kết quả API độc lập với hai trẻ có task riêng:**

```text
HTTP 200
['Đọc sách', 'Other']
```

`mergeTasks()` không kiểm lại danh tính của từng task trước khi đưa vào state.

**Hậu quả:** giao diện trẻ có khả năng hiển thị việc của anh chị em hoặc dữ liệu thuộc tài khoản vừa đăng nhập ở tab khác.

E2E:227–237 mới kiểm hai tab chọn hai trẻ riêng trong cùng vai trò phụ huynh, chưa kiểm thay đổi cookie và vai trò.

**Ưu tiên P0.** Cần kiểm lại danh tính phiên khi focus, trước khi áp dụng dữ liệu và khi chuyển tài khoản giữa tab.

### 🔴 R3-02 — Migration 810 hợp thức hóa job cũ bằng phiên bản đồng ý hiện tại

**Đã tái hiện SQLite.**

- `server/db/migrations/810_round2_server.sql:2–3`
- `server/consent/service.ts:64–80`

Migration gán `purpose_version` cho toàn bộ job cũ bằng `consents.version` hiện tại.

Tôi tạo DB cũ có job ảnh thuộc epoch 2, trong khi trẻ đã ở epoch 4 và quyền ảnh đã được cấp lại với version 4. Sau nâng cấp:

```text
legacy job live: true
```

Điều này cho phép tồn dư của N-04 từ DB cũ được coi là hợp lệ.

SR:107 kiểm chính xác hành vi enqueue mới, nhưng chưa kiểm migration dữ liệu job lịch sử.

**Ưu tiên P0.** Job cũ không chứng minh được phiên bản đồng ý ban đầu cần được hủy hoặc cách ly khi nâng cấp.

### 🟠 R3-03 — Phiên phụ huynh bị thu hồi vẫn tạo được hồ sơ trẻ

**Đã tái hiện qua route POST.**

- `app/api/family/children/route.ts:14–19`
- `server/auth/service.ts:61–65`

Route xác thực trước `await readJson()`. Sau đó `createChild()` chỉ nhận `familyId`, không nhận principal để kiểm lại phiên.

Tôi gửi đồng thời yêu cầu tạo trẻ và yêu cầu xóa, sau đó thu hồi phiên trong khoảng chờ.

```text
Create child: HTTP 201
Create deletion: HTTP 401
```

N-02 đã được sửa cho thao tác xóa, nhưng cùng dạng lỗi vẫn tồn tại ở thao tác tạo hồ sơ.

SR:56–69 chưa kiểm `createChild()`.

### 🟠 R3-04 — Attempt khai sai vẫn có thể được ghi thành đúng độc lập

**Đã tái hiện qua API learning.**

- `server/learning/verify.ts:48–59,64–78`
- `app/api/learning/events/route.ts:16–18`

Server hiện kiểm sự tồn tại của attempt, phiên bản đề và hỗ trợ đã xem. Tuy nhiên, truy vấn attempt không lấy `detail` hoặc liên kết bất biến với đáp án thực tế.

Thử nghiệm với bài chuẩn `13 + 4`:

```text
attempt.detail = wrong
answer = 17
HTTP 201
counts_toward_standard = true
initial_outcome = correct
support_level = none
```

Không cần xem lời giải trước khi gửi đáp án thay thế.

Việc thêm `bank_item_id` có giá trị vì server thực sự lấy câu hỏi từ kho và từ chối mã không hợp lệ. Tuy nhiên, tính xác thực của lần thử vẫn chưa hoàn chỉnh.

Cần ghi nhận và chấm đáp án trong cùng thao tác tạo attempt hoặc có liên kết bất biến tương đương.

### 🟠 R3-05 — Yêu cầu xóa có thể kẹt vĩnh viễn ở lần chạy thứ năm

**Đã tái hiện SQLite.**

- `server/maintenance.ts:27–35`
- `server/consent/service.ts:166,210–213`
- `lib/deletion.ts:21–25`
- `app/phu-huynh/_components/PendingDeletions.tsx:56–57`

`processDeletion()` tăng `attempts` ngay khi nhận lượt. Nếu tiến trình dừng sau khi nhận lượt thứ năm, yêu cầu vẫn ở `running`.

Maintenance chỉ chọn `attempts < MAX_ATTEMPTS`. Giao diện lại không cho thử lại khi trạng thái là `running`.

```text
status = running
attempts = 5
updated_at = đã quá thời hạn stale

resumeDeletions → { resumed: 0 }
status sau đó = running
```

Phụ huynh chỉ còn nút kiểm tra trạng thái. Không có đường phục hồi thông thường.

SR:208 kiểm `failed` đủ số lượt và `pending` còn hạn, chưa kiểm `running` stale ở lượt cuối.

### 🟡 R3-06 — Gửi lại cùng yêu cầu learning có thể trả 409 sau khi xem lời giải

**Đã tái hiện qua API.**

- `server/learning/verify.ts:51–60`
- `server/learning/service.ts:118–120,133–138`

Mức hỗ trợ được tính lại từ toàn bộ sự kiện tại thời điểm gửi. Giá trị này tham gia hash của yêu cầu.

Kịch bản:

1. Gửi đáp án đúng, server nhận thành công.
2. Phản hồi bị mất.
3. Trẻ xem lời giải.
4. Gửi lại nguyên payload, cùng `clientActionId`.

```text
Lần đầu: HTTP 201
Gửi lại: HTTP 409 idempotency_conflict
```

Đây là hồi quy liên quan trực tiếp đến sửa N-05. Cần phân biệt payload bất biến ban đầu với dữ liệu suy ra từ trạng thái phiên thay đổi theo thời gian.

---

## 4. Nhận xét riêng về các phần được yêu cầu rà soát

| Thành phần | Đánh giá |
|---|---|
| `purpose_version` / `enqueueJob` | Logic mới đúng trên DB mới. Backfill migration 810 còn lỗi nghiêm trọng. |
| `run_token` | Kiểm quyền ghi trạng thái và hoàn tất yêu cầu đúng hướng, test worker cũ đạt. Token chưa bảo đảm hủy được tác dụng phụ của hàm purge đang chạy. |
| `resumeDeletions` | Phục hồi được pending, partial và running stale thông thường. Bỏ sót running ở lần cuối. |
| `migrate` trong giao dịch | Cải thiện đúng nguyên nhân N-08. Chưa thấy lỗi trực tiếp ở đường khởi động bình thường. Test hiện tại chưa thay thế stress test nhiều tiến trình thật. |
| `bank_item_id` | Server chọn nội dung kho thật, không còn chỉ suy nguồn từ nội dung trùng. Còn thiếu tính bất biến của đáp án. |
| `store` và `acct` | Bảo vệ phản hồi muộn trong cùng tab tốt hơn. Không phát hiện đầy đủ cookie thay đổi từ tab khác. |
| Phân vùng lưu cục bộ | `lib/store.tsx:259` dùng `expiresAt` làm epoch. Đây là thời điểm hết hạn, không phải định danh phiên duy nhất. FR:50 chỉ kiểm hai giá trị khác nhau. |

---

## 5. Đánh giá nghiệm thu từng phiếu Người A

Đối chiếu `docs/23-chia-task.md:43–184`, `docs/24-ke-hoach-nguoi-a.md` và tiêu chí harness liên quan. B17 được đánh giá về kỹ thuật, chưa xem là quyết định sản phẩm đã phê duyệt.

| Phiếu | Vòng 2 | Vòng 3 | Căn cứ |
|---|---|---|---|
| B01f — Kiểm kê web | ✅ | ✅ | Có biên bản kiểm kê và giới hạn prototype. |
| B01i — Vòng gia đình | ✅ | ✅ | Luồng và máy trạng thái có test. |
| B01j — Checklist, trạng thái Lạc | 🟡 | 🟡 | Có thêm bằng chứng bàn phím, thiếu kiểm chứng toàn diện trên thiết bị thật. |
| B03b — Kiến trúc, dữ liệu | ✅ | ✅ | Đủ phạm vi tài liệu thiết kế. |
| B03d — OpenAPI | 🟡 | 🟡 | L-01 và hồi quy retry R3-06. |
| B03g — Mock chung | ✅ | ✅ | Fixture và test hợp đồng cơ bản đạt. |
| B04a — Dự án, DB | 🟡 | 🟡 | N-01, N-08 đạt, còn migration 810 và thiếu bằng chứng hai người tái lập. |
| B05a — Danh tính, phiên | 🟡 | 🟡 | Còn R3-03 và vấn đề chuyển phiên nhiều tab. |
| B05b — Màn hình vào ứng dụng | 🟡 | 🟡 | Purge 401 tốt hơn, còn R3-01. |
| B06a — Dịch vụ task | ✅ | ✅ | Máy trạng thái, version, retry và chặn trẻ đang xóa đạt. |
| B07a — Vòng gia đình nối API | 🟡 | 🟡 | M-07 đạt, còn nguy cơ hiển thị sai task giữa tab. |
| B08d — Kiểm quyền tại biên | 🟡 | 🟡 | Guard có test, đường tạo hồ sơ và job nâng cấp còn vấn đề. |
| B09b — Checklist hỗ trợ | ✅ | ✅ | Có fallback, không tự xác nhận task. |
| B10i — Kho ảnh, phiên bản đề | 🟡 | ✅ | N-09, N-10, H-03 và M-03 đã có test hồi quy. |
| B10c — Nối hỏi bài | 🟡 | 🟡 | Còn M-10, R3-06 và thiếu kiểm chứng Reader đầy đủ. |
| B11a — Tóm tắt sự kiện | ✅ | ✅ | Có nguồn sự kiện, actor và mẫu cố định. |
| B12a — Lọc ngữ cảnh | ✅ | ✅ | Test cách ly đúng trẻ, phiên, quyền và loại snapshot đạt. |
| B13a — Thu hồi, xóa lan truyền | ❌ | ❌ | R3-02 và R3-05 ảnh hưởng trực tiếp tiêu chí thu hồi, phục hồi. |
| B17b — Bằng chứng từng bước | 🟡 | 🟡 | Nguồn kho tốt hơn, còn R3-04. |
| B17d — Hồ sơ từ lịch sử | ✅ | ✅ | Giữ đánh giá thuật toán K1–K4, phụ thuộc chất lượng đầu vào B17b. |
| B17f — Hiển thị tiến bộ | 🟡 | 🟡 | Dispute có guard, chưa kiểm chứng đổi phiên giữa tab. |
| B16c — Seed/reset demo | ✅ | ✅ | Giữ đánh giá cũ, chưa chạy reset độc lập trong review này. |
| T05 — SB và X3 | ✅ | ✅ | Test A1–A3 và thiếu quyền đạt. |
| T07 — Dấu chân | ✅ | ✅ | Đã phân biệt dừng chủ động và bỏ dở. |
| T11 — Kiểm nhánh thử nghiệm | 🟡 | 🟡 | Có báo cáo và script bổ sung, còn nhánh chưa chạy được ghi trong `docs/reports/T11-kich-ban-kiem.md`. |

### Tổng hợp nghiệm thu

| Phạm vi | Đạt | Một phần | Chưa | Tổng |
|---|---:|---:|---:|---:|
| Phiếu chính | 11 | 10 | 1 | 22 |
| Phiếu thử nghiệm | 2 | 1 | 0 | 3 |
| **Vòng 3** | **13** | **11** | **1** | **25** |
| Vòng 2 | 12 | 12 | 1 | 25 |
| Vòng 1 | 9 | 15 | 1 | 25 |

Đây là đánh giá nghiệm thu kỹ thuật độc lập, không thay đổi trạng thái chính thức của harness.

---

## 6. Điều kiện mở bản thử nội bộ

| Ưu tiên | Việc cần hoàn tất |
|---|---|
| **P0** | R3-01 — Cách ly phiên giữa các tab, kiểm đổi gia đình và đổi vai trò. |
| **P0** | R3-02 — Migration an toàn cho job lịch sử, không hồi sinh quyền đã thu hồi. |
| **P1** | R3-03 — Kiểm lại phiên trong giao dịch tạo hồ sơ trẻ. |
| **P1** | R3-05 — Phục hồi worker chết ở lần chạy cuối. |
| **P1** | R3-04, R3-06 — Liên kết bất biến đáp án, bảo đảm gửi lại cùng yêu cầu an toàn. |
| **P1** | Chạy E2E thực tế với nhiều gia đình, nhiều tab đổi cookie, mất phản hồi và DB nâng cấp. |

## 7. Kết luận cuối cùng

| Mức sử dụng | Quyết định |
|---|---|
| Demo kỹ thuật có kiểm soát, DB mới, một gia đình giả | 🟢 Có thể |
| Thử nội bộ nhiều gia đình trên thiết bị dùng chung | 🔴 Chưa |
| Thử với trẻ thật | 🔴 Chưa |
| Production | 🔴 Chưa |

**Người A đã tiến bộ rõ rệt, với 173 test đạt và 13/25 phiếu đạt nghiệm thu kỹ thuật.** Các sửa đổi migration 800, khóa migration, xử lý upload cạnh tranh và token sở hữu worker đều có bằng chứng tích cực.

Điểm chặn lớn nhất hiện nay là **cách ly danh tính khi nhiều tab dùng chung cookie, tính hợp lệ của job sau nâng cấp và khả năng phục hồi yêu cầu xóa**. Nên tập trung vòng sửa tiếp theo vào sáu phát hiện R3 trước khi mở rộng thử nghiệm.
