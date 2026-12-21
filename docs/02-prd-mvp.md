# 02 — PRD MVP

## Mục tiêu và ranh giới

Web responsive tiếng Việt, dành cho trẻ 8–12 tuổi và phụ huynh. Tính năng chủ lực: trẻ chủ động hỏi bài toán cấp tiểu học trong phạm vi đã kiểm chứng, bằng văn bản hoặc ảnh. Bên cạnh đó, một nhiệm vụ sinh hoạt dạng checklist (chuẩn bị cặp sách) và luồng phụ huynh giao việc/phản hồi cho thấy vòng lặp gia đình. Không yêu cầu ba mảng có cùng độ sâu.

P0 là yêu cầu để có MVP thí điểm; prototype dùng dữ liệu giả có thể đi trước một số hạng mục vận hành, nhưng phải ghi rõ phạm vi và chưa dùng dữ liệu trẻ thật.

## Bài toán cần giải quyết

**Mục tiêu kiểm chứng** là giúp trẻ tiến từ làm cùng tới tự làm trên một tình huống mới, đồng thời giúp người lớn chọn đúng lúc để hỗ trợ. D01–D05 ở [09](09-decisions-and-open-questions.md) là phần đã xác nhận. Các mức P0/P1 dưới đây thuộc phương án 0.3. Lớp 3 và các thử nghiệm X ở [22](22-hanh-trinh-kham-pha.md) còn cần chốt.

| Vấn đề quan sát được | Thay đổi cần thấy trên màn hình | Cách nghiệm thu và đo | Yêu cầu → nhóm việc |
|---|---|---|---|
| Trẻ chưa biết bắt đầu, ảnh đề dễ thiếu số | Trẻ sửa được đề, xác nhận rồi mới nhận hướng dẫn | Thử ảnh rõ, thiếu số, nhiều câu. Đếm số trẻ tự xác nhận đúng trên số trẻ thử, ghi riêng lần cần người lớn | F05/13/14 → B01/02/08/10 |
| Cùng trả lời sai nhưng vướng ở bước khác nhau | Tách chọn biểu thức (PLAN) và tính (CALC). Gợi ý theo bước, cho nghỉ hoặc xem cách làm | Chạy hai nhánh bên dưới. Ghi số lần hỗ trợ, không chấm dây chuyền | F05/15 → B10/17 |
| Trả lời sau gợi ý dễ bị hiểu là tự làm | Dấu chân ghi đúng lần thử đầu, hỗ trợ và lần sửa. Bài mới tương đương là một lượt riêng | Kiểm từng dòng về nguồn, phân biệt ảnh với bài chuẩn. Đối chiếu bài mới làm đúng ngay trên tổng bài mới có lần thử độc lập, báo riêng lượt chỉ xem và bỏ dở | F08/15 → B12/13/17 |
| Trẻ cần giúp lúc chuẩn bị cặp, ba mẹ chưa rõ ai xác nhận | Trẻ tự mở mẫu hoặc nhận việc. Ba mẹ thấy bước cần giúp, tự báo xong và xác nhận riêng | Gửi lặp không nhân đôi. Kết thúc hướng dẫn giữ nguyên việc. Quan sát ba mẹ có nói được bước cần giúp | F03/04/06/07/10 → B06/07/09/11 |
| Thiết bị dùng chung, gia đình cần kiểm soát chia sẻ | Khóa khu phụ huynh, giải thích dữ liệu được dùng, tắt hồ sơ vẫn học được nếu còn quyền học | Thử hai gia đình, hai trẻ cùng nhà, đổi vai và thu hồi giữa phiên. Không đọc chéo hoặc còn gợi ý từ nguồn bị thu hồi | F01/02/08/09/14 → B05/08/12/13/14/15 |

### Ca xuyên suốt để thiết kế và kiểm thử

Đề giả B dùng cho cả UX, API, DB và QA. “Có 42 nhãn vở, tặng bạn 16. Còn bao nhiêu?” Dùng **hai phiên riêng**. Cho chọn biểu thức đầy đủ khi đo PLAN theo [17](17-math-assessment.md). Bản web hiện chọn dấu nên chỉ kiểm được lựa chọn dấu.

| Lần thử | Lạc làm gì | Điều được phép ghi nhận |
|---|---|---|
| A chọn 42 + 16 | Hỏi số nhãn tăng hay giảm, minh họa chuyển nhãn đi. Nếu muốn kiểm tính, cấp riêng biểu thức 42 − 16 | PLAN chưa đúng. 58 là tổng đúng của phép cộng, chưa biết khả năng tính trừ |
| B chọn 42 − 16, trả lời 36, nhận gợi ý tách 16 rồi sửa thành 26 | Ghi nhận bước chọn đúng. Mời tự thử bài mới 33 − 15 khi có nội dung phù hợp | CALC đúng sau hỗ trợ. Chưa xác định nguyên nhân sai. Xem các dòng A1–A3 trong [18](18-learning-data.md) |
| Ảnh thiếu số lượng đã tặng | Hỏi lại phần thiếu hoặc cho dừng | Chưa chấm, chưa mở cơ hội đo, không ghi là sai |
| Thiếu quyền hồ sơ nhưng còn quyền học | Hướng dẫn trong phiên, không cá nhân hóa từ lịch sử | Không ghi lượt thử vào hồ sơ, không bổ sung hồi tố |

**Giới hạn bản thử.** Ưu tiên TAKE_END và GROUP/TOTAL với dữ liệu giả. Chưa nhận đề ngoài bộ mẫu, không coi 44 dòng tham khảo ở [21](21-textbook-reference.md) là ngân hàng đã duyệt. PO và giáo viên chốt lại ở B01a/h. Các tỷ lệ trên là cách đo dự kiến, xem thiết kế so sánh ở [08](08-evaluation-and-demo.md) và [19](19-practice-ranking.md).

## Yêu cầu chức năng

| ID | Mức | Chức năng | Tiêu chí nghiệm thu chính |
| --- | --- | --- | --- |
| F01 | P0 | Tài khoản phụ huynh và hồ sơ trẻ | Tạo, chọn hồ sơ bằng biệt danh, nhóm tuổi; có đồng ý xử lý dữ liệu theo mục đích, biết phạm vi hỗ trợ |
| F02 | P0 | Phiên trẻ độc lập | Server giới hạn đúng một hồ sơ; không truy cập hồ sơ khác hoặc quản trị; về chế độ phụ huynh phải xác thực lại |
| F03 | P0 | Giao việc cơ bản | Phụ huynh tạo, giao, sửa/hủy trong trạng thái cho phép; trẻ thấy task của mình; có mẫu chuẩn bị cặp và task học |
| F04 | P0 | Hướng dẫn nhiệm vụ mẫu | Checklist đã duyệt (3–7 bước ngắn); làm từng bước, xin gợi ý, báo cần người lớn, tạm dừng/tiếp tục |
| F05 | P0 | Trẻ chủ động hỏi bài | Nhập tiếng Việt hoặc ảnh một bài toán trong phạm vi; xác nhận đề ảnh; AI hướng dẫn, hỏi lại khi thiếu dữ kiện, cho dừng |
| F06 | P0 | Tiến độ và đồng bộ | Mỗi thao tác hợp lệ ghi trạng thái và sự kiện nhất quán; gửi trùng không ghi hai lần; xung đột version được thông báo |
| F07 | P0 | Phối hợp phụ huynh | Thấy task do trẻ tự báo/xác nhận, cờ cần giúp, phiên học có kết quả hỗ trợ; phản hồi ngắn; không đọc toàn bộ chat mặc định |
| F08 | P0 | Hồ sơ và ngữ cảnh phiên | Chỉ dùng khai báo rõ nguồn, ngữ cảnh hiện tại và mức gợi ý; phụ huynh chỉnh sửa/xóa khai báo; chưa suy ra bộ nhớ dài hạn |
| F09 | P0 | An toàn, dữ liệu, báo cáo | Kiểm soát vào/ra, quyền, đồng ý/thu hồi, retention/xóa, báo cáo phản hồi; qua cổng 06–08 |
| F10 | P0 | Việc hôm nay và việc cần giúp | Hiển thị việc theo ngày, quá hạn/cần giúp trong app, phân biệt task với phiên hỏi bài; không hứa nhắc nền |
| F11 | P1 | Nhiệm vụ lặp, nhiều workflow, voice | Mở rộng danh mục sinh hoạt, môn học, nhắc nền/giọng nói chỉ sau kiểm chứng riêng |
| F12 | P1 | Cá nhân hóa dài hạn | Đề xuất ghi nhớ có nguồn, phụ huynh duyệt/xóa, expiry và không hồi sinh từ dữ liệu cũ; đánh giá giá trị trước phát hành |
| F13 | P0 | Nhân vật AI nhất quán | Một nhân vật, giọng điệu đúng 14, trạng thái đang xử lý/cần giúp, rõ vai trò AI; không gây áp lực tương tác |
| F14 | P0 | Độ tin cậy và khả năng quan sát AI | Phân loại lỗi, đo từng stage/model/prompt; fallback, quota và kill switch; không hiển thị nội dung chưa kiểm tra |
| F15 | P0 có giới hạn | Hồ sơ năng lực và tiến bộ toán | Hồ sơ theo skill cụ thể trong miền Toán đã kiểm chứng; thông báo/consent cho mục đích này; liên kết khung tham chiếu [15]; cho trẻ/phụ huynh xem trạng thái, bằng chứng, mức gợi ý và lịch sử; chưa đủ bằng chứng thì không kết luận; không điểm tổng/xếp hạng |

Không có thanh toán, quảng cáo, chat mở vô hạn, mạng xã hội, theo dõi camera/vị trí/thu âm nền, chẩn đoán, hồ sơ năng lực chung toàn diện hoặc điểm tổng hợp, agent tự hành bên ngoài hoặc hứa ứng cứu tự động trong P0. Hồ sơ F15 là formative trong miền Toán được hỗ trợ, không phải bài đánh giá chuẩn hóa.

## Luồng và đối tượng nghiệp vụ

- **Guidance session:** một lần hỏi/hỗ trợ có thể chủ động bởi trẻ, không bắt buộc gắn task. Có thể liên kết đúng task học được giao. Session không tự chứng minh trẻ đã hoàn thành.
- **Task:** một công việc do phụ huynh giao. Trong P0 có task học và mẫu chuẩn bị cặp. Trẻ có thể chủ động mở checklist mẫu để được hướng dẫn trong một session không task; muốn biến thành công việc phối hợp thì phụ huynh giao. Đề xuất task tự do/được duyệt là P1.
- **Task step:** bước thuộc checklist của task, có trạng thái pending/done. Không bắt buộc tạo step cho mọi task học hoặc mọi tin nhắn.
- **Help request:** cờ/yêu cầu gắn task hoặc session, có nguồn thao tác; không phải thông báo khẩn cấp. Phụ huynh có thể thấy khi mở app. Trẻ vẫn được hướng tìm người lớn trực tiếp.
- **Learning evidence:** quan sát có nguồn từ task được thiết kế/đã xác nhận; lưu riêng phản hồi ban đầu và kết quả sau gợi ý. Mỗi quan sát gắn skill/version, task/difficulty, support level, ngày và trạng thái dùng được/không dùng được. Xem đầy đủ trong [15](15-learning-profile.md).

## Quy tắc nhiệm vụ và phân quyền

Phụ huynh có quyền tạo/sửa/giao/hủy task trong gia đình, xác nhận hoặc mở lại. Trẻ chỉ thao tác trên task hồ sơ của mình. AI có thể gợi ý nhưng chỉ hành động có chủ thể rõ và được server kiểm tra mới đổi trạng thái.

Ngày dự kiến theo timezone gia đình (mặc định Asia/Ho_Chi_Minh); giờ hạn chỉ lưu nếu người giao chỉ định. Quá hạn là giá trị suy ra từ thời điểm và trạng thái; không tự coi là thất bại. Không thưởng/phạt dựa vào số lần bấm.

### Máy trạng thái task

| Trạng thái | Ý nghĩa |
| --- | --- |
| draft | Chưa giao, chỉ phụ huynh nhìn thấy |
| assigned | Đã giao, trẻ có thể bắt đầu |
| in_progress | Trẻ đang thực hiện |
| child_reported_done | Trẻ tự báo xong, chưa phải xác nhận độc lập |
| parent_confirmed | Phụ huynh đã xác nhận |
| cancelled | Phụ huynh hủy, kết thúc |

| Hành động | Tác nhân | Từ | Đến / điều kiện |
| --- | --- | --- | --- |
| assign | Phụ huynh | draft | assigned |
| start | Trẻ | assigned | in_progress |
| mark_step_done / undo_step | Trẻ | in_progress | Giữ trạng thái; cập nhật bước tương ứng |
| ask_help / resolve_help | Trẻ | in_progress | Đặt / xóa cờ needs_help |
| pause / resume | Trẻ | in_progress | Đặt / xóa cờ paused; pause không đổi tiến độ, trước khi cập nhật bước/hoàn thành phải resume |
| child_report_done | Trẻ | in_progress | child_reported_done; xác nhận checklist nếu có; xóa cờ paused/needs_help |
| confirm | Phụ huynh | child_reported_done | parent_confirmed; ghi sự kiện xác nhận, không sửa lịch sử |
| reopen | Phụ huynh hoặc trẻ | child_reported_done | in_progress; chỉ bước được yêu cầu xem lại quay về pending |
| reopen_confirmed | Phụ huynh | parent_confirmed | in_progress; yêu cầu lý do, giữ sự kiện xác nhận cũ; không viết lại lịch sử |
| cancel | Phụ huynh | draft, assigned, in_progress, child_reported_done | cancelled; lý do tùy chọn |
| edit | Phụ huynh | draft, assigned, in_progress | Cập nhật version; chỉnh mục tiêu/bước sau khi bắt đầu phải xác nhận và ghi event để không làm sai tiến độ |

Task đã xác nhận/cancelled không chỉnh sửa trực tiếp; có thể mở lại xác nhận theo bảng hoặc tạo task mới sau hủy. needs_help và paused là cờ trên in_progress, không thay thế trạng thái. Feedback không tự xác nhận task hoặc tự xóa yêu cầu giúp; trẻ có thể đánh dấu đã được giúp.

### Session hướng dẫn

`active → completed | ended`. completed chỉ có nghĩa phiên hướng dẫn đã kết thúc theo luồng được gắn nhãn; không hiểu là trẻ đã thành thạo hoặc hoàn thành task. Phiên hết hạn/thu hồi quyền kết thúc, không tiếp tục xử lý dữ liệu trái consent. Text/ảnh trong session không tự chuyển vào bộ nhớ. Một phiên và task có thể có yêu cầu người lớn độc lập.

## Quy tắc học tập

Phạm vi đầu: toán lời văn một hoặc hai phép tính số học cơ bản, đề tiếng Việt ngắn, theo bộ benchmark 08/13. Chốt phạm vi chi tiết và người chấm ở B01–B02; không quảng bá hỗ trợ mọi môn.

1. Với ảnh, đọc đề có cấu trúc, hiển thị phần đã đọc và phần chưa rõ; yêu cầu trẻ xác nhận hoặc sửa trước khi giải.
2. Với chữ, kiểm tra đủ dữ kiện; hẹn bổ sung nếu không rõ. Không tạo dữ kiện.
3. Hỏi chỗ vướng (đọc đề/chọn phép tính/tính/chưa biết), hoặc cho trẻ bắt đầu thử.
4. Mức hỗ trợ: định hướng → một gợi ý cụ thể → ví dụ nhỏ tương tự → lời giải ngắn có giải thích nếu cần.
5. Phản hồi khi trẻ thử trả lời; không cố giữ vòng lặp. Cho xem lời giải khi trẻ cần, thử lại hoặc dừng; không gắn nhãn năng lực từ một lần.
6. Lời giải AI phải qua kiểm tra phạm vi, dữ kiện, phép tính (nếu hỗ trợ) và an toàn. Khi chưa đủ chắc chắn thì nói rõ, hỏi lại hoặc hướng tìm người lớn.

### F15 — Từ đề được giao đến bài ôn (đề xuất có điều kiện)

| ID | Điều kiện nghiệm thu khi bật nhánh |
|---|---|
| F15a | Mỗi câu đã xác nhận và kiểm được có lớp, chủ đề, dạng, kiến thức, kỹ năng, D đề và D bước kèm lý do theo [17](17-math-assessment.md). Đề mơ hồ, chưa làm hoặc chỉ xem đáp án không tạo điểm sai |
| F15b | Khi hoàn tất phiên, hồ sơ truy được từ mỗi nhận định về từng bước, phiên bản và mức hỗ trợ theo [18](18-learning-data.md). Ảnh là nguồn hỗ trợ. Tách đúng lần đầu với sửa sau gợi ý. Không kết luận khi cờ kiểm định tắt |
| F15c | Khi có quyền cá nhân hóa, trẻ chọn tối đa ba bài có giải thích theo [19](19-practice-ranking.md). Cho bỏ qua, ôn chung hoặc dừng. Lần làm bài ôn trở lại cùng quy trình quan sát |
| F15d | Chạy được các ca ở [20](20-learning-harness.md), bao gồm sửa đề, tranh chấp, thu hồi quyền, xóa nguồn và kiểm tra chéo trẻ. Tắt riêng xếp bài mà vẫn hỗ trợ hỏi bài khi còn quyền |

Không coi việc triển khai nhánh ôn là phê duyệt phạm vi ADR-001. Bài tập gia đình, phiên hỏi bài và đề xuất tự chọn có vòng đời riêng.

## Quy tắc phối hợp và chia sẻ

Dashboard hiển thị trạng thái task, bước cần giúp, loại/mức hỗ trợ, số liệu hành động được ghi nhận, phản hồi và thông tin phiên học tối thiểu phù hợp consent. Hồ sơ F15 hiển thị năng lực theo kỹ năng, ví dụ, mức trợ giúp, lịch sử; không đưa kết luận vượt quá số/loại bằng chứng. Không suy diễn rằng trẻ lười, yếu hoặc thành thạo. Không hiển thị toàn bộ chat, hình ảnh hay tâm sự theo mặc định. Trẻ được giải thích bằng ngôn ngữ dễ hiểu những thông tin chia sẻ và cách tìm người lớn an toàn.

## Yêu cầu phi chức năng

| Mục | Mục tiêu MVP |
| --- | --- |
| Mobile & accessibility | Một hành động chính trên mỗi màn hình trẻ; nút lớn, chữ dễ đọc, trạng thái không chỉ dựa vào màu; thử bàn phím/trình đọc màn hình ở luồng chính |
| Latency | Mục tiêu ban đầu p95 <15s văn bản, <30s ảnh; tách theo stage/workflow/model; điều chỉnh sau benchmark |
| Độ tin cậy | Timeout, retry có giới hạn, lỗi rõ, không báo hoàn thành giả; checklist tĩnh vẫn dùng được khi AI lỗi |
| Bảo mật | Kiểm quyền server mọi đối tượng, session tách, không đưa secrets hoặc nội dung nhạy cảm vào log |
| Vòng đời dữ liệu | Chặn xử lý đúng mục đích khi thu hồi, lifecycle và deletion được kiểm chứng theo 05 |
| Chi phí | Quota, giới hạn token/lượt gọi, theo dõi cost; ngân sách trước thí điểm, chưa chốt giá |
| An toàn | Không đưa nội dung AI chưa kiểm tra cho trẻ; fallback và kill switch; cổng phát hành 06/07 |

Hoàn thành MVP khi các P0 nghiệm thu trên mobile, kiểm tra phần mềm và bộ đánh giá AI đạt các cổng đã chốt, có quy trình dữ liệu/an toàn đã rà soát và demo thực hiện được với dữ liệu giả. Chưa mở thí điểm trẻ thật chỉ dựa vào kết quả prototype.
