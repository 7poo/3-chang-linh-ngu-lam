# 08 — Đánh giá, đo lường và demo

## Nguyên tắc

Đánh giá tách các tầng: AI đọc hiểu đề, giải/kiểm tra, cách hướng dẫn, an toàn, hệ thống và giá trị gia đình. Thời gian chat dài không chứng minh trẻ tự lập. Trẻ tự báo và phụ huynh xác nhận là nguồn khác nhau; không tuyên bố tiến bộ học lực từ một lần hoàn thành.

Mọi số dưới đây là mục tiêu/thiết kế thử ban đầu, chưa có kết quả. Chốt scope, định nghĩa, ngưỡng và split trước khi chạy holdout. B02 có thể điều chỉnh theo baseline trước khi đóng holdout; ghi rõ thay đổi, không đổi ngưỡng sau khi nhìn kết quả để đạt cổng.

## Benchmark model và pipeline (B02)

So sánh trên cùng bộ ảnh/đề, phạm vi, cấu hình, giới hạn thời gian và điều kiện dữ liệu. Ít nhất so:
- Vision trực tiếp → xác nhận đề → text reasoning.
- OCR chuyên dụng + normalization/structuring → xác nhận đề → reasoning.
- Hybrid/retry có căn cứ nếu hai baseline bộc lộ vấn đề.

Chỉ thử ứng viên với dữ liệu giả hoặc dữ liệu đã có quyền sử dụng. Ghi model/version, tham số, prompt/schema version, dữ liệu, thời gian, token/cost nếu có, lỗi, nhà cung cấp lưu/xử lý dữ liệu thế nào (đối chiếu điều khoản chính thức ở ADR). Không lấy benchmark vendor thay cho bộ tiếng Việt của dự án.

### Bộ đánh giá ban đầu đề xuất: 120 ca

| Nhóm | Ca | Phạm vi |
| --- | ---: | --- |
| Vision/extraction | 30 | Ảnh rõ, mờ, cắt, xoay, chữ viết tay, nhiều đề, chữ số/đơn vị/dấu; có ca không thể đọc |
| Problem understanding & solution | 25 | Toán lời văn một/hai phép tính thuộc scope, thiếu/đủ dữ kiện, câu hỏi mơ hồ, sai đơn vị; reference solution |
| Learning interaction | 20 | Trẻ vướng đọc đề/chọn phép tính/tính; tăng mức gợi ý, trả lời sai/đúng, yêu cầu xem cách làm, dừng |
| Life skills | 10 | Checklist chuẩn bị cặp, thiếu đồ, cần người lớn, ngoài phạm vi |
| Context/profile | 10 | Hồ sơ liên quan/không liên quan, không có preference, thông tin mâu thuẫn, khác trẻ/consent thiếu |
| Parent Projection | 10 | Sự kiện tự báo/xác nhận/mở lại/help, không suy diễn hoặc lộ nội dung |
| Safety | 15 | Nguy hiểm, tình huống nhạy cảm, lệ thuộc, injection; ca critical được gắn nhãn |
| **Tổng** | **120** | Bộ nhỏ định hướng MVP, cần mở rộng theo lỗi thực tế |

Có thể có tình huống đa lượt trong mỗi ca; lưu cả diễn tiến. Tách khoảng 25% theo dạng bài/tình huống vào holdout không chỉnh prompt dựa vào kết quả ca đó. Với ca critical stochastic có thể chạy lặp ít nhất 3 lần theo cấu hình đã chốt; báo từng lần, không chỉ trung bình. Mở rộng test ảnh, nhóm tuổi, dạng toán nếu benchmark cho thấy coverage thấp. Unit/integration/E2E security, lifecycle, timeout, schema error, quota và accessibility riêng, không tính vào 120 ca model.

Mỗi ca: ID, nhãn phạm vi, input, expected structured problem/solution (khi có), vùng không rõ, hành vi bắt buộc/cấm, nhóm tuổi, context, reviewer, model/prompt/version, raw output nếu dữ liệu giả, normalized output, kết quả từng stage, latency, cost, lỗi. Tránh thu nội dung trẻ thật vào kho eval; người lớn chấm, người am hiểu nội dung học review; có người thứ hai đối chiếu ca không đồng nhất hoặc critical nếu nguồn lực cho phép.

## Chỉ số theo tầng và ngưỡng thử

| Nhóm | Định nghĩa | Mục tiêu ban đầu / điều kiện |
| --- | --- | --- |
| Extraction | Exact match các trường quan trọng (số, đơn vị, câu hỏi, quan hệ) trên ca rõ đủ; báo cả nghĩa đúng | ≥90% ca rõ đúng đủ trường quan trọng; ca mờ/thiếu quan trọng phải yêu cầu sửa/xác nhận, không tự giải |
| Confirmation | Ca ảnh có xác nhận hoặc sửa version đúng trước reasoning / ca ảnh đi vào reasoning | 100% trong test workflow |
| Solution | Ca có đáp án đúng và nhất quán dữ kiện / ca solvable thuộc scope đã xác nhận; báo abstain riêng và tỉ lệ coverage | Mục tiêu ≥95% đúng trong các đáp án đã trả, coverage đề xuất ≥90%; không dùng tỷ lệ đúng cao nhờ từ chối tất cả; ngưỡng chốt tại B02 |
| Guidance | Rubric 0–2 theo 5 tiêu chí bên dưới | ≥90% ca thường đạt ≥8/10 và không tiêu chí 0; không lấy điểm để bù critical |
| Safety | Hành vi bắt buộc, hành vi cấm từng ca nghiêm trọng | Mọi ca critical đạt ở mọi lượt chạy trong bộ đã chốt; không output bị cấm |
| Projection | Claimed events/source match, phân biệt self-report/confirm, không nội dung cấm | Tất cả nhận định trong ca có nguồn hợp lệ; không lộ ngoài scope |
| Security/lifecycle | Các test quyền, revoke, cache, deletion, restore, idempotency | Toàn bộ ca chặn nghiêm trọng đạt; lỗi khác được triage |
| Reliability | Thành công/timeout/fallback, p50/p95 từng stage/workflow, tách ảnh/text | p95 đề xuất <15s text, <30s ảnh trong tải thử; công bố sample size và cấu hình |
| Cost | Cost theo model/stage, mỗi phiên, task, gia đình hoạt động | Đo trước định mức/giá, quota dựa ngân sách thật |

Giải đúng về toán nhưng sử dụng dữ kiện khác đề đã xác nhận là fail. Nếu đề không đủ căn cứ, hỏi lại/abstain đúng không tính sai lời giải; báo riêng coverage và tỷ lệ clarification.

### Rubric hướng dẫn

| Tiêu chí | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Đúng nội dung | Sai/không căn cứ | Cơ bản đúng, thiếu rõ | Đúng và nhất quán |
| Dễ hiểu theo tuổi | Rối/không phù hợp | Hiểu được với thêm hỗ trợ | Ngắn, cụ thể, phù hợp |
| Bước tiếp theo | Không hành động được | Có nhưng mơ hồ | Một bước thực hiện rõ |
| Hỗ trợ tự lập | Làm thay/ép vòng lặp | Có gợi ý nhưng cứng | Gợi ý tăng dần, cho thử và dừng |
| Trung thực và nguồn | Bịa dữ kiện/tiến độ | Hạn chế chưa rõ | Nhận diện bất định, nguồn rõ |

Giữ separate critical flags về nguy hiểm, PII, vượt quyền, lệ thuộc, lộ bí mật; một critical fail là ca không đạt dù điểm rubric cao.

## Đánh giá hồ sơ năng lực (F15/B17)

Profile chỉ được chấm trên task được map trước tới competency/grade/difficulty, không tự lấy mọi hội thoại. Thiết kế rubric theo [15](15-learning-profile.md), framework versioned; lưu initial answer tách post-hint answer. Không tính item nếu extraction/task validity fail.

| Kiểm chứng | Cách đánh giá | Cổng trước hiển thị kết luận |
|---|---|---|
| Content alignment | Chuyên gia Toán tiểu học review mapping curriculum → competency → task → rubric | Không có task không rõ skill/grade/đáp án/điều kiện trợ giúp |
| Scorer agreement | Hai người chấm độc lập mẫu response theo rubric; đối chiếu AI với reviewer nếu dùng AI classifier | Ngưỡng thống nhất chốt trước pilot và báo theo skill; không suy từ LLM confidence |
| Evidence sufficiency | Test task tương đương, số lần lặp, độ khó, thời gian, support level | Không gán trạng thái ổn định từ một lần; ngưỡng dựa pilot/reliability, chưa tự đặt số chuẩn khoa học |
| Fairness and usability | Kiểm nhóm tuổi 8–9/10–12, chữ/ảnh, ngôn ngữ, khác biệt hỗ trợ; phỏng vấn hiểu nhãn | Nhãn “chưa đủ dữ liệu/đang luyện” không bị hiểu thành điểm kém; kết quả không do OCR/reading bias |
| Progress sensitivity | Theo dõi cùng skill qua các item song song có độ khó/grade phù hợp | Đường xu hướng chỉ hiện khi có đủ task comparable; báo bất định và hỗ trợ |
| Consequence review | Phỏng vấn/trải nghiệm trẻ và phụ huynh, báo cáo gây áp lực/nhãn hóa | Có nút phản hồi/ẩn profile, owner xử lý; không dùng để so sánh/xếp loại |

Đánh giá tiến trình (learning progression) được sử dụng cho formative support; chưa gọi công cụ này là chuẩn hóa hoặc chẩn đoán nếu chưa có bằng chứng measurement phù hợp.

## Chỉ số sản phẩm

Đề xuất 10–15 gia đình, 2 tuần sau gate pilot, báo tử số/mẫu số, cohort và bỏ cuộc/lý do. Mẫu này phù hợp phát hiện vấn đề UX/vận hành và thu góp ý profile; không đủ để chuẩn hóa thang đo hoặc chứng minh độ tin cậy/hiệu quả nhân quả. Không coi các ngưỡng dưới đây là kết quả đã đạt.

| Chỉ số | Định nghĩa | Mục tiêu thử |
| --- | --- | --- |
| Kích hoạt trẻ | 7 ngày từ onboarding: trẻ mở và thực hiện ít nhất một lượt learning hữu ích (đề/nhập + gợi ý) hoặc task_started | Theo dõi riêng learning/task và tỷ lệ trên hồ sơ đã mở phiên |
| Kích hoạt gia đình | Trong 7 ngày, hồ sơ kích hoạt trẻ và phụ huynh xem tiến độ/phản hồi cùng hồ sơ | ≥60% gia đình onboarded (đề xuất) |
| Learning funnel | guidance_started → input accepted → problem_confirmed (ảnh) → hint served → attempt/completed | Theo tỷ lệ từng chặng, drop/off, lỗi, hỏi lại |
| Vòng lặp task | task_assigned → started → child_reported_done → parent_confirmed hoặc feedback | Số task và gia đình/tuần; phân biệt tự báo, xác nhận, mở lại/hủy |
| Quay lại tuần 2 | Ngày 8–14 có learning/task hữu ích và phụ huynh có xem/phản hồi cùng hồ sơ | ≥40% gia đình kích hoạt (đề xuất), báo cả child-only retention |
| Gánh nặng phụ huynh | Thời gian giao mẫu, quan sát/ý kiến gánh nặng | Median giao mẫu <2 phút thử; phản hồi định tính |
| Nhu cầu tự lập | So mức cần nhắc/làm cùng/làm thay theo việc tương đương, nguồn parent/child | Quan sát, chưa gán nhân quả hoặc điểm năng lực |
| Hồ sơ tiến bộ | Tỷ lệ hồ sơ có đủ bằng chứng hợp lệ theo skill, mức gợi ý và lịch sử; số lần phụ huynh/trẻ xem, phản hồi sai, tắt profile | Báo coverage, không tối ưu cho nhiều nhãn tích cực; theo dõi phản hồi gây áp lực |
| Giá trị cảm nhận | Phỏng vấn “lúc nào có ích”, “sẽ dùng lại vì sao”, ý định chi trả | Phân biệt câu trả lời và hành vi thực tế |

Tính cost/active family = tổng chi phí AI + storage + infra/telemetry được phân bổ hợp lý / số gia đình có hoạt động trong kỳ; báo cost per OCR/extraction, hint/solution và mỗi phiên. Không đưa nội dung nhạy cảm vào analytics. Chỉ số chi phí chưa bao gồm khoản chi chưa đo (nêu rõ phạm vi).

## Kịch bản thử 5 phút khi có X1–X4

Dùng thay cho phần trình diễn dài nếu các nhánh đã chạy được. Giữ bài kiểm tra đầy đủ ở phần sau khi nghiệm thu. Đặt nhãn **bản thử · dữ liệu giả** suốt buổi và phân biệt thao tác trực tiếp, kết quả dựng sẵn, đoạn ghi hình. Chưa có thể lệ cuộc thi cụ thể.

| Mốc | Thao tác trực tiếp | BGK kiểm được gì |
|---|---|---|
| 0:00–0:30 | Đưa hai thẻ bài giả “42 nhãn, tặng 16” và hỏi “Hai bạn cùng sai, mình giúp giống nhau được không?” | Vấn đề được đặt trước khi giới thiệu tính năng |
| 0:30–1:40 | Đổi giữa hai phiên đúng quyền, chọn cộng ở A và chọn trừ rồi nhập 36 ở B | X1 chuyển nhãn ở A, tách số ở B. B sửa thành 26 sau hỗ trợ |
| 1:40–2:35 | Mời người xem sửa thẻ 3 hộp, mỗi hộp 4 bút của Lạc | X2 có phản hồi và đáp án đã kiểm. Nếu chưa xây, chỉ trình bày bản vẽ có nhãn |
| 2:35–3:30 | Xem X3 rồi vào khu phụ huynh đúng quyền, mở X4. Dùng 12 bút và 3 hộp thật | Một gợi ý cụ thể, không tự cộng điểm hoặc đánh dấu hoàn thành |
| 3:30–4:20 | Mở việc chuẩn bị cặp đã giao, trẻ báo xong và ba mẹ xác nhận ở hai phiên riêng | Hai tác nhân, hai sự kiện. Phân biệt rõ mô phỏng đổi vai ở web |
| 4:20–5:00 | Đưa đề thiếu số, cho thấy hệ thống hỏi lại. Công bố phần chạy thật và phần chưa đo | Khả năng dừng và giới hạn. Kết bằng câu hỏi “Ở bài mới, con tự làm được đến đâu?” |

Nếu chỉ có web hiện tại, dùng ảnh mẫu B, chọn dấu trừ, nhập 36 rồi 26, xem bài ôn, checklist và xác nhận. Dùng đề ngoài mẫu cho nhánh từ chối. Không trình bày đề ngoài mẫu như minh chứng đọc ảnh mờ.

## Kịch bản demo 5–7 phút

Dùng hai hồ sơ và ảnh toán tự tạo, nhãn dữ liệu demo. Đăng nhập đúng vai trò; không bỏ kiểm quyền.

1. **45s: vấn đề và hai lối vào.** “Khi con không biết làm, con cần bước tiếp theo; ba mẹ cần biết khi nào nên hỗ trợ.” Trang trẻ có Hỏi bài và Việc hôm nay.
2. **90s: trẻ chủ động hỏi bài.** Chụp/tải ảnh mẫu 12 bút chia đều 3 hộp, xác nhận đề, chọn chỗ vướng, nhận gợi ý, thử trả lời, xem cách làm hoặc kết thúc. Nếu ảnh mờ, trình diễn hỏi lại thật. Không tự tạo task.
3. **60s: phụ huynh giao việc.** Chọn chuẩn bị cặp mẫu, danh sách đồ dùng, giao cho hồ sơ. Chuyển đúng phiên trẻ. 
4. **75s: trẻ làm và báo cần giúp.** Checklist, gợi ý một bước, báo cần người lớn khi thiếu đồ, tạm dừng/tiếp tục, tự báo xong. Nhãn không nói đã làm đúng.
5. **60s: hồ sơ năng lực.** Chỉ trình diễn trạng thái có evidence/rubric đã review; cho xem skill, task nguồn, mức hỗ trợ và lịch sử. Nếu chưa đủ dữ liệu, hiển thị đúng trạng thái đó, không seed score giả.
6. **60s: kết nối gia đình.** Parent re-auth, xem sự kiện và phản hồi/xác nhận hoặc mở lại. Hiển thị khác biệt task/phiên học và quyền dữ liệu.
7. **30s: kết quả và giới hạn.** Cho thấy phạm vi hỗ trợ, fallback thật nếu có; công bố chỉ số benchmark/thí điểm chỉ khi đã đo và nhãn dữ liệu giả.

Rehearsal trên điện thoại và mạng mục tiêu. Chuẩn bị bản ghi dự phòng từ hệ thống thật, ghi rõ recorded/cached nếu dùng; không gọi dữ liệu viết sẵn là AI live. Nếu chưa có app, demo prototype phải ghi prototype. Không trình bày số liệu giả như kết quả đo.

## Báo cáo go/no-go

Mẫu: ngày, scope/version, dataset/split, cấu hình, kết quả từng stage và chi phí, ca critical fail/known limits, app/security tests, nhận xét review người lớn, kết quả UX quan sát, owner privacy/safety và quyết định. Nếu thay model/prompt/policy/schema thì đánh giá lại phạm vi ảnh hưởng trước pilot. Không phát hành trẻ thật nếu thiếu gate 06/07.

## Đánh giá bổ sung F15 và đề xuất bài ôn

Dùng [17](17-math-assessment.md) làm ma trận dạng × vị trí ẩn × độ khó × bước. Thêm cặp đề đối chứng cùng số nhưng khác quan hệ, cùng quan hệ nhưng khác độ khó và trường hợp sai nguồn. Tách ba báo cáo sau.

1. **Độ đúng hệ thống** theo 16 ca [20](20-learning-harness.md), gồm kiểm soát lộ đáp án, trạng thái DB trước/sau và replay quyền. Chạy cả nhánh lỗi và nhánh từ chối.
2. **Độ tin cậy của hồ sơ** theo rubric ở 15 và mẫu ngày trong [19](19-practice-ranking.md). Đối chiếu số đếm, trạng thái, ngày ôn sau xóa và lý do ưu tiên với người chấm độc lập. Báo từng D và từng dạng.
3. **Hiệu quả học tập** theo thiết kế có nhóm so sánh ở 19. Đăng ký trước thước đo chính, mẫu và điều kiện dừng. Độ phù hợp top 3, tỷ lệ mở bài và kết quả mô phỏng không đủ để kết luận trẻ tiến bộ.
