# Đánh giá độc lập phần Người A — Lạc

**Điểm tổng thể: 8,1/10.** Đủ demo kỹ thuật và thử có quan sát với phụ huynh bằng dữ liệu giả trên một thiết bị dùng chung. **Chưa đủ điều kiện triển khai với dữ liệu trẻ thật.**

Mình đã rà soát chỉ đọc trên workspace hiện tại, đối chiếu tài liệu, mã nguồn, báo cáo và các ca kiểm thử. Kết quả chạy do bạn cung cấp được tính là bằng chứng, mình không chạy lại các bộ test trong lượt này. Không tính điểm agent, voice, Reader ảnh hay harness của B/C.

## 1. Kiểm kê 25 task chính thức của A

✅ Xong có bằng chứng · 🟡 Một phần · 🔴 Chưa làm

| Task | Trạng thái | Bằng chứng hoặc phần thiếu |
|---|---|---|
| B01f — Kiểm kê web | ✅ | Có biên bản `B01f-kiem-ke.md` |
| B01i — Vòng gia đình | ✅ | Giao, nhận, báo xong, xác nhận, mở lại |
| B01j — Checklist, trạng thái | 🟡 | Có luồng và kiểm bàn phím, thiếu trình đọc màn hình thật |
| B03b — Kiến trúc, dữ liệu | 🟡 | ADR đã soạn, chưa duyệt |
| B03d — OpenAPI | ✅ | Có YAML, schema, fixture đúng/sai quyền/version |
| B03g — Mock dùng chung | ✅ | `fixtures.test.ts:44–80` |
| B04a — Dự án và DB | 🟡 | Có migration, API, seed, thiếu bằng chứng hai người dựng từ checkout sạch |
| B05a — Danh tính, phiên | ✅ | Có kiểm phiên, đổi vai, thu hồi và quyền |
| B05b — Màn hình vào app | ✅ | Onboarding, tài khoản trẻ, giao máy, đăng nhập |
| B06a — Dịch vụ giao việc | ✅ | `tasks.test.ts:68–178`, gồm cạnh tranh và retry |
| B07a — Nối API gia đình | ✅ | Wiring và hành trình hai vai |
| B08d — Kiểm quyền API | ✅ | Guard trước gọi, ghi và trả |
| B09b — Checklist hỗ trợ | ✅ | Tách tập thử với việc được giao |
| B10i — Kho ảnh, phiên bản đề | ✅ | `media.test.ts:31–214`, gồm TTL, sai trẻ, callback trễ |
| B10c — Luồng hỏi bài | ✅ | Phần tích hợp của A có kiểm thiếu số, nhiều đề, lỗi mạng, dừng |
| B11a — Tóm tắt | ✅ | Có service từ sự kiện, phân biệt tự báo và xác nhận |
| B12a — Lọc ngữ cảnh | ✅ | `context.test.ts:14–66` |
| B13a — Thu hồi, xóa | 🟡 | Có xử lý nội bộ và retry, chưa chứng minh xóa toàn chuỗi |
| B17b — Bằng chứng từng bước | ✅ | `learning.test.ts:63,190,266` |
| B17d — Hồ sơ năng lực | 🟡 | K1–K4 đạt, còn rủi ro thứ tự ghi giữa phiên |
| B17f — Hiển thị tiến bộ | 🟡 | Hai vai đã có, lịch sử và ôn tập chưa nghiệm thu đầy đủ |
| B16c — Seed/reset | 🟡 | Có seed, còn lỗi phạm vi xóa tài khoản |
| T05 — Sự kiện giả | ✅ | Có SB, OP, OC, X3 và kiểm quyền |
| T07 — Dấu chân | ✅ | Có phép chiếu theo phiên và kiểm hồi quy vòng 14 |
| T11 — Kiểm hai nhánh | 🟡 | Có báo cáo 87/87, còn khoảng trống giữa phiên, tải lại và thiết bị |

**Tổng: 17/25 xong, 8/25 một phần, 0/25 hoàn toàn chưa làm.** Đây là mức hoàn thành kỹ thuật theo từng phiếu, chưa phải nghiệm thu sản phẩm.

### Phần UX/UI bổ sung và giáo trình

| Nhóm | Đánh giá thực tế |
|---|---|
| PH1–PH3 | ✅ Khung, Hôm nay, giao việc và phản hồi |
| PH4 | 🟡 Tiến bộ còn giới hạn dữ liệu |
| PH5 | 🟡 Tài khoản và giao máy đã có, thiếu kiểm hai máy thật |
| PH06–PH19 | ✅ Có triển khai và bằng chứng e2e trong phạm vi prototype |
| PH20 | 🟡 Có địa chỉ và hướng dẫn, chưa xác minh hai thiết bị thật |
| BE01–04, BE06–07 | ✅ Nhà, điều hướng, việc, soạn cặp |
| BE05, BE08–13 | ✅ Phần giao diện và luồng của A trong phạm vi đã kiểm |
| BE14–17 | 🟡 Lịch sử và tiến bộ còn phụ thuộc giới hạn B17 |
| BE18 | 🟡 Có kiểm tự động, thiếu kiểm tiếp cận và quan sát trẻ thật |
| TB01, TB02, TB03, TB04 | 🟡 Thiếu một số chỉ số, phạm vi thời gian và biểu đồ theo thiết kế |
| TB05 | 🟡 Chỉ dựng lại được thứ tự trong từng bước |
| TB06, TB07, TB08 | 🟡 Giới hạn ngày, duyệt ngôn ngữ, đối chiếu nguồn chưa phủ hết |
| Toán 3 | 🟡 44 bài tập một, 12 bài ứng viên `appReady`, thiếu tập hai |

TB giai đoạn 2–3 chưa triển khai đầy đủ và còn phụ thuộc quyết định sản phẩm. Không tính chúng thành lỗi trễ của A.

### Những chỗ tài liệu dễ gây hiểu nhầm

- **B03b đã tích xong** nhưng `docs/adr/ADR-003-005-kien-truc.md:3` vẫn ghi **ĐỀ XUẤT**.
- **B16c đã tích xong** nhưng seed vẫn có thể tác động tài khoản ngoài gia đình demo.
- **PH20 ghi đã làm** chỉ chứng minh được giao diện và mô phỏng trình duyệt. Chính tài liệu cũng thừa nhận chưa thử hai máy thật.
- **TB07–08** chưa đủ bằng chứng cho tuyên bố đã đo mọi mẫu câu. Xem `docs/reports/danh-gia-codex-hanh-trinh-cua-con-vong7.md:36`.
- Chiều ngược lại, B05a/b, B07a, B10i/c, B17b và một số phiếu khác chưa tích dù mã và test đã tiến xa hơn bảng phân công.

## 2. Kiểm tra bất biến

| Bất biến | Kết luận |
|---|---|
| Quyền do server quyết định | ✅ `web/server/auth/guard.ts:15–38` |
| Đồng ý đúng mục đích, thu hồi giữa lượt | ✅ Có kiểm lại phiên, epoch, purpose và phiên bản đề |
| Chuyển trạng thái tất định | ✅ `web/server/tasks/service.ts:231–250` |
| LLM không xác nhận hoàn thành | ✅ Actor lấy từ phiên, chỉ phụ huynh được xác nhận |
| Không đọc chéo trẻ/gia đình | ✅ Có kiểm âm tính task, media, learning. Chưa phát hiện đường đọc chéo trong phần đã rà |
| Dữ liệu giả | ✅ Fixture và seed có nhãn demo |
| Không tác động dữ liệu gia đình khác | ⚠️ Ngoại lệ trong script seed |
| Xóa và lưu giữ toàn chuỗi | 🟡 Chưa đủ bằng chứng |

Không phát hiện P0 trong luồng sử dụng bình thường đã rà. Đây là kết quả review mã và bằng chứng kiểm thử, chưa phải kiểm toán bảo mật toàn hệ thống.

## 3. Lỗi còn lại theo ưu tiên

### P0 — 0 phát hiện

### P1 — Cần xử lý trước khi mở rộng sử dụng

| Vị trí | Vấn đề |
|---|---|
| `web/scripts/seed-demo.ts:18–20,36` | Xóa `child_accounts` theo login mà không giới hạn gia đình demo. Nếu trùng tên, tài khoản trẻ khác có thể bị xóa. Cần giới hạn phạm vi và kiểm hồi quy. |
| `web/server/learning/service.ts:124–126,219–223` | Hồ sơ tổng hợp có nguy cơ phụ thuộc thứ tự gửi giữa hai phiên. R15-01 từng tái hiện, chưa thấy bằng chứng đóng lỗi tương ứng. Xếp P1 nếu dùng kết quả để nhận định năng lực. |
| `web/server/consent/purge.ts:28,41–43` | Bước provider luôn trả `unconfirmed`. Chưa đủ điều kiện cam kết xóa toàn chuỗi khi dùng dữ liệu thật. |
| `web/lib/curriculum.ts:4,72` | Chưa hoàn thiện giáo trình Toán 3 cả năm. Thiếu tập hai, chưa duyệt phạm vi sử dụng chính thức. |

### P2 — Hoàn thiện trải nghiệm

- `web/app/phu-huynh/_components/ProgressSummary.tsx:72–83` — thống kê có thể bỏ sót sự kiện mới của việc có hạn quá 50 ngày trước.
- `web/app/phu-huynh/_components/JourneyPanel.tsx:91–96` — ba phạm vi thời gian dễ gây nhầm.
- `docs/reports/hanh-trinh-phu-huynh-moi.md:261,279` — lựa chọn thiết bị còn lưu cục bộ, chưa sửa tuổi chính xác.
- `docs/reports/T11-kich-ban-kiem.md:42–47` — thiếu bằng chứng tiếp tục bài sau tải lại, kiểm hai thiết bị, ôn tập và trình đọc màn hình.

## 4. Điểm chất lượng

| Hạng mục | Điểm |
|---|---:|
| Backend, API, phân quyền | 8,7 |
| Luồng gia đình hai vai | 9,0 |
| UX/UI phụ huynh | 8,6 |
| UX/UI trẻ em | 8,3 |
| Responsive điện thoại/tablet/desktop | 8,2 |
| Tiến bộ và lịch sử | 7,6 |
| Giáo trình Toán 3 | 6,5 |
| Xóa dữ liệu và khả năng triển khai | 6,8 |
| **Tổng thể phần A** | **8,1/10** |

Các kết quả **424/424 unit, 21/21 wiring, 362/362 phụ huynh, 49/49 hành trình**, cùng text200, parent_ux và progress_ux là bằng chứng tốt về độ ổn định của phạm vi đã kiểm. Chúng chưa chứng minh trẻ thật sử dụng dễ dàng hoặc giáo trình đã đầy đủ.

## 5. Phán quyết bàn giao

| Mức | Phán quyết |
|---|---|
| Demo kỹ thuật, dữ liệu giả, DB riêng | 🟢 **Duyệt** |
| Thử có quan sát với 5 phụ huynh, một máy chung, dữ liệu giả | 🟢 **Duyệt** |
| Thử với trẻ thật hoặc hai thiết bị riêng | 🟡 **Có điều kiện** |
| Pilot nhiều gia đình, dữ liệu thật | 🔴 **Chưa duyệt** |
| Production | 🔴 **Chưa duyệt** |

**Cần mã**

1. Sửa phạm vi xóa của seed và kiểm hồi quy R15-01.
2. Hoàn thiện bằng chứng xóa, lưu giữ và khôi phục dữ liệu.
3. Hoàn thiện giáo trình Toán 3 và các giới hạn TB01–08.
4. Đồng bộ checklist tài liệu với bằng chứng hiện tại.

**Cần người thật/máy thật**

1. Thử iPhone Safari, Android Chrome, tablet, bàn phím ảo, chữ 200%, VoiceOver/TalkBack.
2. Thử hai máy qua HTTPS, đổi quyền giữa lượt, hết phiên và đổi trẻ.
3. Quan sát phụ huynh mới và hai nhóm trẻ 8–9, 10–12 sau khi có đồng ý phù hợp.
4. Duyệt ADR, quyền riêng tư, giáo trình và cách diễn giải năng lực theo `docs/09-decisions-and-open-questions.md:34–55,94–104`.

**Kết luận cuối:** Người A đã xây dựng được một prototype tích hợp có chất lượng tốt, đủ chuyển sang vòng kiểm chứng trải nghiệm có kiểm soát. Phần cần ưu tiên tiếp theo là tính toàn vẹn dữ liệu, giáo trình và kiểm chứng sử dụng thực tế. Chưa nên tuyên bố hoàn thiện 100% hoặc sẵn sàng triển khai.

---
## Ghi chú của người duyệt (Claude) sau đánh giá toàn bộ

- **Đã sửa ngay P1 phạm vi seed:** `web/scripts/seed-demo.ts` nay chỉ xóa tài khoản bé trùng tên đăng nhập khi nó thuộc gia đình `is_demo = 1`; thuộc gia đình thật thì từ chối (`không phải demo`), không xóa. Test hồi quy mới trong `web/tests/server-child-account.test.ts`. `npm run typecheck` sạch; `npm test` 425 test, 424 đạt, 0 lỗi, 1 bỏ qua (bài bundle cần build).
- **Chưa sửa (nêu thật):** R15-01 thứ tự ghi giữa hai phiên (P1 nếu dùng hồ sơ để nhận định năng lực; `PROFILE_RULE.enabled=false` đang chặn kết luận); bước provider của purge luôn `unconfirmed` (cần B/C/hạ tầng); giáo trình Toán 3 thiếu tập hai (cần nội dung được duyệt); ADR-003..005 còn "ĐỀ XUẤT" (cần người duyệt); B03b/B16c/PH20 ghi "xong" chưa khớp bằng chứng (đồng bộ checklist là việc tiếp).
- **Cần người thật/máy thật:** hai thiết bị qua HTTPS, iPhone Safari/Android Chrome/tablet, bàn phím ảo, chữ 200%, VoiceOver/TalkBack, B01e (5 phụ huynh + hai nhóm tuổi bé).
- Phán quyết Astra: 8,1/10; duyệt demo kỹ thuật và thử có quan sát 5 phụ huynh (dữ liệu giả, một máy); pilot dữ liệu thật và production chưa duyệt.
