# Báo cáo đánh giá độc lập — Người A

**Kết luận: Chưa sẵn sàng mở bản thử nội bộ đầy đủ.** Có thể trình diễn có kiểm soát bằng dữ liệu giả, một gia đình và một trẻ. Cần xử lý các lỗi xóa dữ liệu, thu hồi quyền và cách ly dữ liệu giữa các trẻ trước khi cho nhóm sử dụng tự do.

Phạm vi đánh giá gồm 22 phiếu chính và 3 phiếu thử nghiệm của Người A theo `docs/23-chia-task.md` và `docs/24-ke-hoach-nguoi-a.md`. Không tính những phần Agent Lạc, voice, OCR thực tế và harness thuộc B/C là thiếu sót của A.

## 1. Kết quả kiểm tra

| Hạng mục | Kết quả |
|---|---|
| Git | 26 file tracked thay đổi, khoảng 1.400 dòng thêm và 308 dòng xóa, nhiều module mới chưa tracked |
| `npm test` | **110/110 đạt** |
| `npm run typecheck` | **Đạt** |
| Kiểm chứng bổ sung bằng SQLite `:memory:` | Tái hiện được 2 lỗi về thu hồi và xóa |
| Browser, responsive, trình đọc màn hình | Đánh giá mã và báo cáo có sẵn, chưa chạy độc lập |
| Production build | Chưa chạy trong lần review này |
| Thay đổi file | Không sửa file trong repo, không thay đổi trạng thái harness |

Lần chạy test đầu bị sandbox chặn tạo thư mục ảnh tạm. Sau khi chạy lại với quyền phù hợp, cả 110 test đều đạt.

**Điểm đáng ghi nhận:** phần backend đã có cấu trúc khá đầy đủ, tách module rõ, có migration, kiểm tra quyền phía server, máy trạng thái task, kiểm soát version, giao dịch và nhiều test âm tính. Tuy nhiên, một số bất biến mới đúng ở từng module riêng lẻ, chưa đúng xuyên suốt từ FE đến DB.

---

# 2. Danh sách phát hiện

## 🔴 CHẶN

### BL-01 — Xóa toàn bộ hồ sơ báo thành công nhưng trẻ vẫn tồn tại và được cấp phiên mới

**Vị trí**

- `web/server/consent/purge.ts:30–44`
- `web/server/consent/service.ts:92–96,149–153`
- `web/server/auth/service.ts:73–80,92–108`
- `web/tests/consent.test.ts:145–153`

**Đã tái hiện độc lập bằng SQLite trong bộ nhớ.**

Quy trình `child_all` gọi các module media, context, tasks, learning và provider. Không có bước xóa hoặc vô hiệu vĩnh viễn hồ sơ trong `children` và các đồng ý trong `consents`.

Kết quả thực tế sau khi xử lý yêu cầu xóa:

```text
status done
children 1
new session purposes [ 'photo' ]
```

Hệ thống vẫn liệt kê trẻ và cấp lại phiên có quyền ảnh đã được bật trước đó.

Điều này vi phạm yêu cầu chặn truy cập ngay khi xóa tại `docs/05-data-and-memory.md:159`.

**Cần sửa:** đánh dấu hồ sơ đang xóa ngay khi tiếp nhận, chặn mọi phiên mới, hoàn tất xóa hoặc ẩn danh dữ liệu định danh, kiểm chứng hậu điều kiện trước khi trả `done`.

---

### BL-02 — Giao diện thu hồi đồng ý đi qua đường API bỏ qua audit và hủy job

**Vị trí**

- `web/lib/api.ts:165`
- `web/app/api/family/children/[childId]/consents/route.ts:13–15`
- `web/server/auth/service.ts:83–89`
- `web/server/consent/service.ts:37–51,63–69`

Hiện tồn tại hai đường thay đổi đồng ý.

| Đường xử lý | Tăng epoch | Ghi ledger/audit | Hủy job |
|---|---|---|---|
| `updateConsent()` | Có | Có | Có |
| `setConsent()` mà FE sử dụng | Có | Không | Không |

**Đã tái hiện độc lập.** Tạo một job ảnh, sau đó thu hồi quyền bằng đúng hàm được route của FE sử dụng.

```text
jobLiveAfterRevoke true
```

Phiên trẻ cũ bị vô hiệu, nhưng job vẫn được `isJobLive()` coi là hợp lệ. Đây là khoảng trống nghiêm trọng tại điểm tích hợp worker và agent sau này.

**Cần sửa:** thống nhất một dịch vụ thay đổi đồng ý cho mọi route và kiểm tra lại epoch, consent hiện hành trong `isJobLive()`.

---

### BL-03 — Dữ liệu phiên hướng dẫn dùng chung giữa các trẻ và tài khoản trong một tab

**Vị trí**

- `web/lib/api-client.ts:20–21,62–83`
- `web/lib/store.tsx:150–156,212,244–253,305–310,379–395`
- `web/app/phu-huynh/page.tsx:55–66,145–159`
- `web/app/(child)/chuan-bi-cap/page.tsx:26–32`
- `web/app/(child)/hoi-bai/page.tsx:81–85`

Các khóa `lac-local-v1` và `lac-cap-guide` dùng chung cho toàn bộ tab. Dữ liệu phiên hướng dẫn không được phân vùng theo `familyId`, `childId` hoặc epoch.

Khi đổi trẻ, store chủ yếu xóa danh sách task. Các phiên hướng dẫn, bản nháp checklist và trạng thái khác vẫn tồn tại.

**Kịch bản cần kiểm chứng trên trình duyệt**

1. Trẻ A hỏi bài hoặc chuẩn bị cặp.
2. Quay lại phụ huynh.
3. Chọn trẻ B và giao máy.
4. Kiểm tra lịch sử hướng dẫn, trạng thái xin giúp và bản nháp checklist.

Theo mã hiện tại, hoạt động của A có thể xuất hiện dưới tên B. Đặc biệt, `ensureSession()` còn lưu một phần nội dung đề vào tiêu đề phiên cục bộ.

Đây là lỗi cách ly dữ liệu ngay cả khi các API phía server đã kiểm tra quyền đúng.

**Cần sửa:** phân vùng dữ liệu cục bộ theo danh tính, xóa dữ liệu nhạy cảm khi chuyển vai, hết phiên, đổi trẻ và thu hồi quyền. Ưu tiên lấy lịch sử có thẩm quyền từ server.

---

## 🟠 CAO

### H-01 — Hồ sơ năng lực tin kết quả và nguồn bằng chứng do trình duyệt khai

**Vị trí**

- `web/app/api/learning/events/route.ts:8–17`
- `web/server/learning/service.ts:72–92,142–152,185–195`
- `web/lib/lesson.ts:44–56`

`recordObservation()` có kiểm tra quyền hồ sơ, nhưng chấp nhận các trường như `source`, `outcome`, `supportBefore`, `itemKey`, `problemVersionId` từ client.

Khi chưa có phiên bản bài tương ứng, server tự tạo bản ghi từ dữ liệu gửi lên. Giá trị `source === "bank"` sau đó được chuyển thành `valid_bank`.

Hậu quả là bằng chứng chưa được xác minh có thể được tính vào mẫu chuẩn. Test hiện tại chứng minh cách ly quyền, chưa chứng minh tính xác thực của bằng chứng.

Không yêu cầu A triển khai bộ chấm của C. Trong thời gian chờ, A cần khóa nguồn chuẩn ở biên API hoặc chỉ ghi nhận dữ liệu chưa xác minh dưới dạng hỗ trợ.

---

### H-02 — Sửa đề không loại bằng chứng của phiên bản cũ khỏi hồ sơ

**Vị trí**

- `web/server/media/service.ts:190–209`
- `web/server/learning/service.ts:288–302`
- `docs/reports/T11-kich-ban-kiem.md:52`

Khi đề được sửa, `commitVersion()` vô hiệu kết quả cũ trong `problem_results` và cập nhật phiên học. Tuy nhiên, hàm `excludeProblemVersion()` của learning không được gọi.

Trẻ sửa một đề bị đọc sai vẫn có thể giữ lại kết quả sai trước đó trong hồ sơ.

Đây là lỗi tích hợp mà chính báo cáo T11 cũng đã ghi nhận.

---

### H-03 — Ảnh hết hạn có thể còn trên đĩa vô thời hạn

**Vị trí**

- `web/server/media/service.ts:38–49,59,319–327`
- `web/server/media/store.ts:21–37`
- `web/server/learning/profile.ts:140`

Có kiểm tra TTL khi truy cập và hàm `sweepExpired()`. Tuy nhiên, trong mã ứng dụng được đánh giá, việc dọn ảnh chủ yếu được kích hoạt khi có upload mới hoặc truy cập ảnh đã hết hạn.

Không thấy lịch chạy dọn dữ liệu độc lập.

Nếu ứng dụng ngừng nhận upload, file hết hạn có thể tiếp tục tồn tại trên đĩa. Learning cũng phụ thuộc vào việc đọc hồ sơ để kích hoạt dọn dữ liệu.

Tiêu chí B10i yêu cầu không giữ tệp sau hạn, nên chưa thể đánh dấu đạt chỉ bằng test gọi trực tiếp hàm sweep.

---

### H-04 — Đổi trẻ hoặc giao máy khi request đang chạy có thể hiển thị dữ liệu cũ

**Vị trí**

- `web/lib/store.tsx:160–176,225–226,305–310,379–385`
- `web/app/phu-huynh/page.tsx:40–49,88–106`
- `web/components/ProfileView.tsx:26–33`

Các request tải task, summary và profile không có cơ chế loại phản hồi đã lỗi thời theo phiên hoặc trẻ hiện hành.

Khi đổi từ A sang B, phản hồi của A về muộn vẫn có thể ghi đè state của B. `mergeTasks()` kiểm tra version của task nhưng không kiểm tra chủ sở hữu tại thời điểm nhận phản hồi.

Đây là tình huống đặc biệt đáng lưu ý trên điện thoại mạng chậm.

**Cần sửa:** gắn mỗi lượt tải với danh tính và thế hệ request, hủy hoặc bỏ qua phản hồi cũ, đồng thời dọn dữ liệu hiển thị ngay khi đổi trẻ.

---

### H-05 — Đăng xuất thất bại vẫn hiển thị như đã đăng xuất

**Vị trí**

- `web/lib/store.tsx:354–359,390–395`
- `web/app/phu-huynh/layout.tsx:95`
- `web/app/api/auth/logout/route.ts:12–15`

`logout()` và `switchToParent()` nuốt lỗi mạng rồi chuyển trạng thái cục bộ thành anonymous.

Nếu request chưa đến server, cookie HttpOnly có thể vẫn còn hiệu lực. Tải lại trang hoặc kết nối mạng trở lại có thể khôi phục phiên cũ.

Đây là rủi ro trực tiếp với thiết bị dùng chung trong gia đình.

---

### H-06 — Kiểm tra phiên task thực hiện trước thao tác bất đồng bộ, thiếu kiểm tra lại khi ghi

**Vị trí**

- `web/app/api/tasks/[taskId]/actions/route.ts:12–18`
- `web/server/tasks/service.ts:91–103,219–240`
- `web/server/auth/guard.ts:15–26,40–50`

Route lấy Principal trước khi `await readJson()` và đọc tham số. Sau đó, dịch vụ task dùng Principal đã lấy để ghi dữ liệu trong giao dịch.

Nếu phiên bị thu hồi giữa hai thời điểm này, thao tác đang chờ vẫn có khả năng được ghi.

Đường `runGuarded()` đã xử lý tốt mô hình kiểm tra lại quyền, nhưng cơ chế tương đương chưa được áp dụng nhất quán cho task.

---

### H-07 — Nút xóa trên giao diện không xóa hồ sơ học tập trên server

**Vị trí**

- `web/app/phu-huynh/ho-so/page.tsx:47–62`
- `web/lib/store.tsx:474`
- `web/components/ProfileView.tsx:108–109`

Màn Tiến bộ hướng dẫn phụ huynh có thể xóa bằng chứng trong Hồ sơ và dữ liệu. Tuy nhiên, nút xóa chỉ dọn state cục bộ. Giao diện cũng thừa nhận API xóa chưa được nối.

Phụ huynh có thể thực hiện thao tác xóa rồi thấy bằng chứng xuất hiện lại khi tải từ server.

Cần nối đầy đủ yêu cầu xóa, trạng thái xử lý, lỗi và thử lại.

---

### H-08 — Tóm tắt phụ huynh có thể ghi sai người thực hiện

**Vị trí**

- `web/lib/tasks.ts:81–86`
- `web/server/tasks/service.ts:16–18,223–240`
- `web/server/summary/service.ts:35,52–63`

Cả trẻ và phụ huynh đều được phép `reopen` trong trạng thái phù hợp. Tuy nhiên, summary cố định sự kiện `reopen` thành câu **“Ba mẹ mở lại…”**.

Truy vấn summary không lấy `actor`.

Khi trẻ tự mở lại việc vừa báo xong, phụ huynh sẽ nhận thông tin sai về người thực hiện. Đây là lỗi nghiệp vụ liên quan trực tiếp đến nguồn sự kiện.

---

## 🟡 TRUNG BÌNH

### M-01 — Hàng đợi sự kiện học chưa bảo đảm idempotency khi mất phản hồi

**Vị trí**

- `web/app/(child)/hoi-bai/useLesson.ts:54–62`
- `web/lib/lesson.ts:74–86`
- `web/server/media/service.ts:291–304`

Nếu server đã ghi `attempt` hoặc `hint` nhưng FE chưa nhận được `seq`, thao tác retry sẽ gửi lại sự kiện.

`appendEvent()` cấp số thứ tự mới, không có mã lệnh duy nhất để nhận biết sự kiện đã ghi. Trong khi đó, observation có cơ chế chống trùng riêng.

Hậu quả là lịch sử phiên và bằng chứng học có thể lệch nhau.

### M-02 — Idempotency của upload không kiểm tra nội dung yêu cầu

**Vị trí:** `web/server/media/service.ts:62–65`.

Cùng khóa upload luôn trả bản ghi cũ mà không đối chiếu MIME hoặc kích thước mới. Hành vi này không nhất quán với hợp đồng `409 idempotency_conflict` tại `docs/openapi/lac.yaml:16`.

### M-03 — Ghi file và cập nhật DB chưa an toàn khi có nhiều tiến trình

**Vị trí**

- `web/server/media/service.ts:76–96,325–327`
- `web/server/media/store.ts:21–24`

Tên file UUID, kiểm soát đường dẫn và cờ `wx` là những điểm tốt. Tuy nhiên, file được tạo trước giao dịch cập nhật DB.

Một tiến trình quét orphan đồng thời có thể thấy file mới chưa được DB tham chiếu và xóa nó. Hai tiến trình nhận cùng upload cũng có thể cùng đọc trạng thái `pending` trước khi cập nhật.

Rủi ro thấp hơn khi chạy đúng một tiến trình Node, nhưng chưa an toàn nếu mở rộng deployment.

### M-04 — Bộ đếm PIN sai có thể mất cập nhật khi đăng nhập đồng thời

**Vị trí:** `web/server/auth/service.ts:31–43`.

`failed_attempts` được đọc trước `await verifyPin()`, sau đó cập nhật bằng giá trị cũ cộng một.

Các yêu cầu đồng thời có thể ghi đè bộ đếm của nhau. Test khóa sau năm lần hiện chứng minh trường hợp tuần tự.

### M-05 — Ngữ cảnh có thể sử dụng nhầm phiên học

**Vị trí:** `web/server/context/index.ts:22–38`.

Hàm context chọn phiên active mới nhất của trẻ, không nhận định danh phiên học cần dựng ngữ cảnh.

Nếu trẻ đang có hai phiên ở hai tab hoặc còn phiên cũ sau khi tải lại, đề và sự kiện của phiên khác có thể được đưa vào ngữ cảnh.

Việc lọc theo gia đình, trẻ và mục đích đã có. Phần ràng buộc đúng phiên vẫn thiếu.

### M-06 — Có thể tự động thử lại liên tục khi mở bài ôn gặp lỗi

**Vị trí:** `web/app/(child)/hoi-bai/page.tsx:149–158,269–272`.

`useEffect()` chạy sau mỗi render. Khi `prepare()` lỗi, hàm đặt `prepared.current = false` rồi cập nhật thông báo lỗi, trong khi bước vẫn là `prepare`.

Render tiếp theo có thể tự gọi lại ngay, dẫn tới vòng lặp request và làm nút “Thử lại” mất ý nghĩa.

### M-07 — Giao việc ngoài cửa sổ bảy ngày có thể biến mất khỏi danh sách

**Vị trí**

- `web/app/phu-huynh/giao-viec/page.tsx:44–50,102`
- `web/lib/store.tsx:35–37,172–176`
- `web/app/phu-huynh/page.tsx:128`

Form cho phép chọn ngày tương lai tùy ý. Store chỉ tải từ ba ngày trước đến ba ngày sau.

Phụ huynh giao việc tuần sau có thể thấy việc vừa tạo, sau khi tải lại thì không còn trong danh sách hiện tại và không có cách duyệt đến ngày đó.

### M-08 — Giao máy có thể báo thành công dù tải danh sách việc thất bại

**Vị trí:** `web/lib/store.tsx:379–386`.

Cả nhánh thành công và thất bại của `fetchWindow()` đều gọi `setTasksLoaded(true)`.

Trẻ có thể thấy trạng thái trống và hiểu rằng hôm nay không có việc, dù thực tế API tải việc gặp lỗi.

### M-09 — Dấu chân chưa mô tả đầy đủ trường hợp bỏ dở

**Vị trí**

- `web/app/(child)/hoi-bai/useLesson.ts:73–86`
- `web/lib/lesson.ts:51–56,137`
- `web/server/learning/service.ts:177,185–195`
- `web/components/ProfileView.tsx:147–161`

Sự kiện dừng và observation nằm ở hai luồng khác nhau. `closes` chủ yếu dựa vào việc trả lời đúng.

Chưa thấy liên kết đầy đủ để thể hiện trẻ thử sai rồi chủ động dừng, hoặc trẻ dừng trước khi tạo quan sát. Điều này làm T07 chưa đủ bằng chứng nghiệm thu.

### M-10 — Giao diện vẫn chứa đáp án trong mã phía client

**Vị trí**

- `web/app/(child)/hoi-bai/flow.ts:1–7,17–38`
- `web/lib/math.ts:26–32`
- `web/app/(child)/hoi-bai/page.tsx:237–240`

Ở màn đang hỏi, mã có phân tách gợi ý và lời giải. Chưa thấy bằng chứng đáp án số tự động được hiển thị ngay trên giao diện thông thường.

Tuy nhiên, ngân hàng bài và kết quả vẫn nằm trong bundle phía client. Vì vậy, tuyên bố “không lộ đáp án” hiện chỉ đúng ở mức giao diện được thiết kế, chưa bảo đảm ở mức dữ liệu gửi đến trình duyệt.

---

## 🟢 THẤP

### L-01 — Tài liệu kiến trúc và hành vi API chưa thống nhất hoàn toàn

**Vị trí**

- `docs/adr/ADR-003-005-kien-truc.md:53`
- `web/app/api/learning/events/route.ts:8–15`
- `web/app/api/tasks/[taskId]/actions/route.ts:14–15`

ADR quy định trường tự khai scope bị từ chối với `422 scope_not_accepted`. Một số route bỏ qua trường, một số trả `400 unknown_field`.

Chưa thấy đường nâng quyền từ khác biệt này, nhưng B/C sẽ khó viết client và fixture thống nhất.

### L-02 — Chưa đủ bằng chứng nghiệm thu accessibility

**Vị trí**

- `web/app/(child)/viec-hom-nay/StepGuide.tsx:16,23–38,56–62`
- `web/app/globals.css:18–50,212`
- `docs/reports/B01f-kiem-ke.md:66`
- `docs/reports/T11-kich-ban-kiem.md:47`

Có nhiều cải thiện tốt về vùng bấm, bố cục co giãn, focus, `aria-current`, `aria-expanded` và `aria-live`.

Tuy nhiên, chưa có kết quả độc lập cho trình đọc màn hình, tương phản, điều hướng chỉ bằng bàn phím, phóng to chữ hoặc bàn phím ảo mobile. Chưa nên tuyên bố đạt accessibility.

---

# 3. Đánh giá các bất biến an toàn

| Bất biến | Đánh giá | Nhận xét |
|---|---|---|
| Server suy ra danh tính và vai trò | ✅ Đạt phần cốt lõi | Cookie ký và tra cứu phiên trong DB |
| Cách ly task giữa các gia đình | ✅ Đạt theo test | Có kiểm tra scope và test âm tính |
| Trẻ không tự xác nhận hoàn thành | ✅ Đạt | Có giới hạn actor ở service và máy trạng thái |
| AI không có đường xác nhận task | ✅ Đạt trong phạm vi hiện tại | Không thấy route agent được cấp quyền xác nhận |
| Chuyển từ trẻ sang phụ huynh cần xác thực lại | ✅ Đạt luồng bình thường | Cần xử lý lỗi mạng khi kết thúc phiên |
| Thu hồi quyền chặn phiên cũ | 🟡 Một phần | Epoch hoạt động, job và đường ghi chưa đồng nhất |
| Xóa lan truyền | ❌ Chưa đạt | BL-01, BL-02, BL-03 |
| Tóm tắt không lộ ảnh/chat | ✅ Đạt ở API summary đã kiểm tra | Mẫu cố định, không lấy lời nhắn tự do |
| Không lộ đáp án sớm | 🟡 Một phần | UI có phân bước, đáp án vẫn nằm trong client |
| Không có điểm năng lực tổng | ✅ Đạt | Có test riêng |
| Chưa đủ dữ liệu thì không gán nhãn | ✅ Đạt mặc định | Luật kết luận đang tắt |
| Bằng chứng học đúng nguồn | ❌ Chưa đạt | Tin dữ liệu trình duyệt, chưa loại phiên bản cũ |
| SQL injection | ✅ Chưa phát hiện lỗi trực tiếp | Truy vấn chủ yếu dùng tham số, bảng động được chọn từ mã nội bộ |
| Ghi ảnh an toàn | 🟡 Một phần | Có UUID, giới hạn MIME, kích thước và `wx`, thiếu bảo đảm TTL và đồng thời |

Các điểm kiểm chứng quan trọng nằm tại `web/server/auth/principal.ts:24–49`, `web/server/tasks/service.ts:16–18,219–240`, `web/lib/tasks.ts:74–87` và `web/server/learning/profile.ts:19,112–115,170–175`.

Đánh giá này không thay thế kiểm toán bảo mật chuyên sâu.

---

# 4. Độ tin cậy của các báo cáo trong `docs/reports`

| Báo cáo | Nhận định |
|---|---|
| `B01f-kiem-ke.md:9–16` | Có ghi lệnh và kết quả tại thời điểm kiểm kê. Con số bốn test là kết quả lịch sử, hiện tại đã có 110 test. |
| `B01f-kiem-ke.md:66` | Nêu rõ chưa kiểm browser và screen reader sau thay đổi B01i/B01j. Không đủ để nghiệm thu phần a11y. |
| `T11-kich-ban-kiem.md:3–7` | Tuyên bố 87/87 kiểm tra trên ba viewport. Không tìm thấy script Playwright tương ứng, trace hoặc bộ kết quả thô trong repo để tái lập độc lập. |
| `T11-kich-ban-kiem.md:11–35` | Có mô tả thao tác và kỳ vọng hữu ích. Có thể dùng làm checklist kiểm thử lại. |
| `T11-kich-ban-kiem.md:38–47` | Ghi nhận trung thực nhiều giới hạn, gồm ảnh hết hạn, hai thiết bị, đổi quyền, thiết bị thật và screen reader. |
| `T11-kich-ban-kiem.md:51` | Ghi typecheck và fixture test đỏ. Thông tin này đã lỗi thời so với lần chạy hiện tại. |
| `T11-kich-ban-kiem.md:52–54` | Các vấn đề về vô hiệu bằng chứng cũ và nguồn kết quả client vẫn tồn tại trong mã. |
| `toan3-ra-soat-giao-trinh.md:3,11–12` | Đã tự ghi rõ là đề xuất chờ duyệt. Không đủ bằng chứng để công nhận tương đương chương trình hoặc xác nhận chất lượng sư phạm. |

**Nhận định:** chưa có cơ sở kết luận các báo cáo bịa kết quả. Tuy nhiên, không nên dùng con số 87/87 làm bằng chứng độc lập cho cây mã hiện tại khi thiếu script và artifact tái lập.

---

# 5. Bảng nghiệm thu từng phiếu Người A

Quy ước đánh giá:

- ✅ **Đạt** — Có triển khai và bằng chứng phù hợp với tiêu chí.
- 🟡 **Một phần** — Đã có phần chính, còn lỗi hoặc thiếu bằng chứng nghiệm thu.
- ❌ **Chưa** — Bất biến hoặc tiêu chí trọng yếu đang bị vi phạm.

| Phiếu | Công việc | Đánh giá | Căn cứ |
|---|---|---|---|
| B01f | Kiểm kê web và bản Toán cũ | ✅ Đạt | Có biên bản, chiều rộng, thao tác, giới hạn và so sánh prototype |
| B01i | Vòng gia đình trên web | ✅ Đạt | Có luồng giao, nhận, tự báo, xác nhận, mở lại và test logic |
| B01j | Checklist và trạng thái Lạc | 🟡 Một phần | Có hành động, focus, dừng, xin giúp. Thiếu kiểm chứng trình đọc màn hình và browser sau sửa |
| B03b | Kiến trúc và dữ liệu | ✅ Đạt | ADR có ranh giới, chủ sở hữu, dự phòng, điều kiện đổi quyết định. Chưa đồng nghĩa được PO duyệt |
| B03d | OpenAPI phiên và thao tác | 🟡 Một phần | Có schema, lỗi, version, fixture. Còn khác biệt giữa ADR, API và idempotency thực tế |
| B03g | Mock dùng chung | ✅ Đạt | Fixture JSON độc lập, có trường hợp thiếu số, sai quyền, thu hồi và test kiểm tra |
| B04a | Dựng dự án và DB | 🟡 Một phần | Có migration, health, seed, test. Chưa có bằng chứng hai người tái lập từ checkout sạch |
| B05a | Danh tính và phiên trẻ | 🟡 Một phần | Principal, phiên, epoch và kiểm quyền đã có. Còn lỗi đua tranh và kết thúc phiên |
| B05b | Màn hình vào ứng dụng | 🟡 Một phần | Đã nối login, hồ sơ, đồng ý, giao máy. Chưa cách ly đầy đủ khi đổi trẻ |
| B06a | Dịch vụ giao việc | ✅ Đạt | Máy trạng thái, actor, transaction, version, retry và test cạnh tranh đã có. Cần gia cố kiểm phiên khi ghi |
| B07a | Vòng gia đình nối API | 🟡 Một phần | Luồng chính hoạt động theo test, còn lỗi tải lại, cửa sổ ngày và dữ liệu cũ |
| B08d | Kiểm quyền tại biên | ✅ Đạt | Có hàm guard kiểm trước gọi, ghi, trả và test thu hồi giữa lượt |
| B09b | Checklist có hỗ trợ | 🟡 Một phần | Có hai lối, hướng dẫn tĩnh và tách task. Bản nháp độc lập chưa cách ly theo trẻ |
| B10i | Kho ảnh và phiên bản đề | 🟡 Một phần | Có test sai trẻ, MIME, sửa đề, callback trễ, TTL. Chưa bảo đảm dọn file đúng hạn |
| B10c | Nối trải nghiệm hỏi bài | 🟡 Một phần | Có thiếu số, nhiều đề, gợi ý, lời giải, dừng. Còn lỗi retry, dữ liệu đáp án và phục hồi phiên |
| B11a | Tóm tắt từ sự kiện | 🟡 Một phần | Có nguồn và mẫu câu an toàn. Sai actor khi trẻ mở lại, lịch sử hướng dẫn vẫn phụ thuộc tab |
| B12a | Lọc ngữ cảnh | 🟡 Một phần | Có allowlist và test loại snapshot. Chưa ràng buộc đúng định danh phiên học |
| B13a | Thu hồi và xóa lan truyền | ❌ Chưa | Tái hiện được job còn live và `child_all` báo xong khi trẻ còn tồn tại |
| B17b | Bằng chứng từng bước | 🟡 Một phần | Ca B và A1–A3 đạt test. Nguồn chuẩn, kết quả và phiên bản đề chưa được bảo vệ đầy đủ |
| B17d | Hồ sơ từ lịch sử | ✅ Đạt | Test K1–K4, loại K2 còn N=3/C=2, chống đếm lặp, không điểm tổng, mặc định chưa kết luận |
| B17f | Hiển thị tiến bộ | 🟡 Một phần | Có hai vai trò, lọc, lịch sử, nguồn và tranh chấp. Còn lỗi phản hồi cũ và đường xóa |
| B16c | Seed và reset demo | ✅ Đạt | Seed có nhãn giả, test chạy lại và từ chối môi trường production/real |
| T05 | Sự kiện SB và X3 | ✅ Đạt | Fixture SB-A1–A3, hai quan sát hỗ trợ, thiếu quyền không ghi hồ sơ |
| T07 | Dấu chân | 🟡 Một phần | Có lần đầu, sau hỗ trợ và nguồn. Chưa thể hiện đầy đủ trường hợp bỏ dở |
| T11 | Kiểm các nhánh thử nghiệm | 🟡 Một phần | Có báo cáo và kịch bản, thiếu artifact tái lập và còn các nhánh chưa kiểm |

### Tổng hợp

| Phạm vi | Đạt | Một phần | Chưa | Tổng |
|---|---:|---:|---:|---:|
| Phiếu chính | 8 | 13 | 1 | 22 |
| Phiếu thử nghiệm | 1 | 2 | 0 | 3 |
| **Tổng** | **9** | **15** | **1** | **25** |

Tỷ lệ này phản ánh mức đáp ứng tiêu chí nghiệm thu, không đại diện cho tỷ lệ khối lượng code đã hoàn thành.

---

# 6. Thứ tự sửa đề xuất

| Ưu tiên | Việc cần làm | Điều kiện kiểm lại |
|---|---|---|
| P0 | Thống nhất consent và sửa `child_all` | Thu hồi hủy job, xóa xong không còn trẻ và không cấp lại phiên |
| P0 | Cách ly dữ liệu cục bộ, chặn phản hồi cũ | Đổi hai trẻ và hai gia đình trong cùng trình duyệt không thấy dữ liệu lẫn nhau |
| P0 | Sửa logout và kiểm quyền tại thời điểm ghi | Mất mạng, hết phiên, thu hồi giữa lượt không dẫn tới hành vi sai quyền |
| P1 | Bảo vệ nguồn evidence và vô hiệu đề cũ | Sửa đề loại bằng chứng cũ, client không tự tạo mẫu chuẩn |
| P1 | Dọn ảnh theo lịch, hoàn thiện idempotency | Không còn file sau hạn dù không có upload mới, retry không tạo sự kiện trùng |
| P1 | Sửa summary, nối xóa server, sửa luồng tải lỗi | Đúng actor, đúng trẻ, có trạng thái thất bại và thử lại |
| P2 | Chạy lại bộ browser và accessibility | Có script tái lập, kết quả theo viewport, bàn phím, screen reader và mạng chậm |

# 7. Kết luận cuối

| Mức sử dụng | Quyết định |
|---|---|
| Demo kỹ thuật có kiểm soát, dữ liệu giả | 🟢 Có thể |
| Thử nội bộ nhiều gia đình, nhiều trẻ, dùng chung thiết bị | 🔴 Chưa |
| Thử với trẻ thật | 🔴 Chưa |
| Triển khai production | 🔴 Chưa |

**Người A đã xây dựng được nền tảng ứng dụng đáng kể và không cần viết lại từ đầu.** Phần máy trạng thái giao việc, phân quyền cốt lõi và thuật toán hồ sơ có nhiều bằng chứng tốt. Khoảng trống lớn nhất hiện nằm ở sự nhất quán giữa các module, đặc biệt là vòng đời quyền và dữ liệu khi đổi trẻ, thu hồi hoặc xóa.

Nên dành một vòng sửa lỗi P0 và kiểm thử tích hợp độc lập trước khi mở bản thử nội bộ. Không cần đợi Agent Lạc hay voice hoàn thành để xử lý các lỗi này.
