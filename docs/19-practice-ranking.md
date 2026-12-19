# 19 — Tổng hợp hồ sơ và chọn bài ôn

**Đề xuất ADR-007/008.** Chọn thuật toán **lọc theo nội dung, xếp thứ tự bằng luật và ôn cách quãng** cho bản đầu. Một hàm thuần chạy ở backend trên dữ liệu [18](18-learning-data.md), cùng đầu vào phải trả cùng kết quả. Không gọi LLM, không dùng hành vi của trẻ khác. Mục tiêu là làm được một bài tương đương mới sau một khoảng nghỉ, có thể giải thích vì sao bài được chọn.

## 1. Vì sao chọn cách này

| Cách | Giải quyết được | Khi nào cân nhắc |
|---|---|---|
| Lọc nội dung + luật + lịch ôn | Khởi đầu bằng ngân hàng nhỏ, truy được bằng chứng và lỗi xếp thứ tự | Baseline cần triển khai và đo đầu tiên |
| Bayesian Knowledge Tracing (BKT) | Ước lượng trạng thái tiềm ẩn theo chuỗi trả lời từng kỹ năng | Khi có đủ chuỗi độc lập cùng chỉ báo, tách được gợi ý, đo hiệu chỉnh dự báo và so với baseline |
| Item Response Theory (IRT) | Hiệu chỉnh độ khó item trên dữ liệu trả lời có liên kết | Khi có thiết kế đề neo, mẫu đủ và kiểm định giả định. Không dùng để tự gán độ khó cho ảnh bất kỳ |
| Collaborative filtering | Khai thác hành vi tương tự giữa người học | Không chọn cho lát cắt này do ít lịch sử, quyền dữ liệu và khó giải thích mục tiêu sư phạm |

Ôn cách quãng dựa trên nguyên tắc phân bố cơ hội học theo thời gian trong [hướng dẫn IES/WWC](https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/20072004.pdf). **Mốc 1, 3, 7 ngày, số lượng bài và ngưỡng dưới đây là tham số thử nghiệm**, không phải lịch chuẩn đã chứng minh cho trẻ Việt Nam. Mọi thay đổi tạo rule_version mới. Chưa có dữ liệu cho thấy phương án này hiệu quả hơn phương án khác trong sản phẩm.

## 2. Chuẩn hóa đầu vào và tính hồ sơ

Đầu vào gồm as_of UTC cố định, timezone, lớp, grant, epochs, release, phiên bản profile/rank và tập quan sát. Chạy sau mỗi phiên hoàn tất, khi đọc nếu quá hạn hoặc sau thay đổi nguồn. Các bước được tính lại từ dữ liệu gốc trong cửa sổ. Không cộng dồn vào điểm cũ.

1. Lọc S, grant hiện hành, thời gian (as_of − 28 ngày, as_of], expires_at > as_of, revision hiện hành, nguồn và release còn được phép, đúng lớp và track đã duyệt. Tách supporting khỏi valid_bank. Chỉ hiện trong lịch sử các mục có quyền xem. Không gộp dữ liệu khác phiên bản nếu thiếu mapping tương đương được duyệt.
2. Với từng track, xếp theo observed_at rồi id tăng dần. Để hạn chế việc thuộc đề, xét cơ hội hợp lệ đầu tiên của mỗi item_key trong cửa sổ, kể cả khi lần đầu có gợi ý. Giữ cơ hội đầu của mỗi variant_group. Lấy tối đa 6 cơ hội gần nhất còn lại. Phản hồi lặp vẫn có trong lịch sử, không tăng mẫu. Lưu lý do loại trong kết quả chạy thử.
3. **N** là số cơ hội có initial correct hoặc incorrect. **C** là số correct trong N. **R** là số initial incorrect sau đó correct với orientation/concrete_hint, chưa lộ mẫu hay lời giải. **A** là số chỉ có kết quả sau hỗ trợ. Số đã xem lời giải tách riêng qua mức hỗ trợ. N = 0 thì tỉ lệ độc lập là null. Không cộng R vào C. distinct_days đếm ngày khác nhau trong N. distinct_items đếm item trong mẫu giữ lại kể cả A. Lưu refs theo [18](18-learning-data.md).
4. **Trạng thái hiển thị** mặc định insufficient_evidence. Chỉ khi profile_rule đã được duyệt và bật, có ít nhất 4 lượt độc lập từ 3 ngày, bộ so sánh hợp lệ và không có tranh chấp ảnh hưởng, thử quy tắc sau trên 4 lượt độc lập gần nhất. Ít nhất 3 đúng và hai lượt cuối đúng → demonstrated_recently. Ít nhất 3 sai và hai lượt cuối sai → practicing. Các trường hợp khác → insufficient_evidence với lý do mixed, sparse, assisted_only hoặc not_validated. Đây là luật ứng viên cho replay, chưa được bật bằng việc merge code.
5. **Xu hướng** mặc định tắt. Muốn hiển thị phải có quy tắc riêng đã đánh giá, hai cửa sổ không chồng lấn, cùng track, cùng cách chọn mẫu, đủ ngày và số cơ hội độc lập ở cả hai, không trùng item hay biến thể. Chỉ so sánh những quan sát có nguồn còn hạn tại ngày xem. Không đủ thì hiển thị timeline. Không suy khác biệt dài hạn từ hai snapshot dùng chung bằng chứng.

### Ba chiều hiển thị, một nguồn đếm

| Câu hỏi của gia đình | Cách truy vấn | Ví dụ trả lời |
|---|---|---|
| Con vướng bước nào? | Lọc skill, tách track theo format và D | “Con chọn đúng phép tính ở hai bài, cùng luyện bước tính.” |
| Cần ôn kiến thức nào? | Lọc target_concept của indicator, không dùng required_concept_ids | “Thử thêm phép trừ có mượn.” |
| Chủ đề nào cần luyện? | Lọc topic qua template rồi nhóm theo dạng và bước | “Trong dạng tìm phần còn lại, con đã dùng gợi ý ở bước tính.” |

Một observation hiện trong ba bộ lọc vẫn chỉ là một bằng chứng. Hiển thị từng hàng con, số bài riêng biệt và ngày. Nếu gộp đếm hoạt động dùng distinct theo cơ hội hoặc theo bài, ghi rõ đơn vị. Không lấy trung bình phần trăm của các track, không cộng thành ba lần phạt, không kết luận yếu cả chủ đề từ một dạng. Thiếu dữ liệu ở chủ đề khác chỉ là chưa quan sát.

## 3. Sinh ứng viên và lịch ôn (rank-v1)

**Đầu vào hợp lệ.** Chỉ chọn item và step đã phát hành, đúng lớp, ngôn ngữ, scope, evaluator, format, có đáp án và hint duyệt, không bị thu hồi. Bước phải mở được độc lập hoặc có ngữ cảnh đúng format. Loại item_key và variant_group đã được đưa cho trẻ trong 7 ngày, kể cả phiên bỏ dở. Lấy dấu vết từ presented_at của cơ hội đã hiển thị trong phiên có quyền sử dụng. Áp bộ lọc này cho bài ngân hàng, không dùng ID đề riêng của ảnh để so với variant_group. Không coi bấm bỏ qua là làm sai. Loại line đã bỏ qua và biến thể của nó tới hết ngày. Không có đủ dữ liệu hợp lệ về lịch sử thì không ngầm đọc lịch sử trước grant.

**Tín hiệu độc lập.** Trên mẫu ở mục 2, lấy các lượt có initial quan sát được, mới nhất trước. Tính streak là số lượt đúng liên tiếp từ mới nhất cho đến sai đầu tiên. Lần sai đặt lại streak. Nếu mới nhất đúng, due_day = ngày làm gần nhất + (1 nếu streak=1, 3 nếu streak=2, 7 nếu streak≥3). Nếu mới nhất sai thì đến hạn ngay. Không có lượt độc lập thì due_day = null. Chỉ tính ngày lịch theo timezone gia đình. Không phạt trẻ vì bỏ lỡ lịch.

Mỗi hàng sau sinh tối đa một đích cho mỗi track nguồn. Áp dụng hàng đầu tiên khớp. Một ảnh mới có bước cần kiểm chỉ xét nếu chưa có quan sát ngân hàng mới hơn cho cùng đích. Ảnh phải map được track và còn hạn, lấy tối đa một ảnh mới nhất mỗi track trong 7 ngày. Chỉ đề nghị kiểm tra, không tự hạ mức.

| Ưu tiên | Điều kiện | Đích và reason_code |
|---|---|---|
| 0 | Hai lượt độc lập gần nhất đều sai | Nếu có cạnh prerequisite và chính track nền gần nhất cũng sai, chọn nền CHECK_BASE. Nếu không, chọn cạnh easier đã duyệt EASIER_STEP. Nếu không có, dùng cùng track với gợi ý tùy chọn RETRY_STEP |
| 1 | Lượt độc lập mới nhất sai | Cùng track, bài khác RETRY_STEP, kể cả khi sau đó trẻ sửa đúng nhờ gợi ý |
| 2 | Ảnh/text mới có initial sai hoặc cần trợ giúp trước khi thử | Kiểm tra tương đương bằng bài chuẩn CHECK_PHOTO. Chỉ lấy một bước cần kiểm trên mỗi đề theo thứ tự phụ thuộc |
| 3 | Có lượt đúng và hôm nay ≥ due_day | Cùng track, bài mới SPACED_REVIEW |
| 4 | Chưa có lượt độc lập và có bằng chứng chỉ sau hỗ trợ | Cơ hội thử không gợi ý trước TRY_INDEPENDENT |
| 5 | Đã bật thử thách, trẻ chọn thử, ba lượt độc lập mới nhất đúng ở ít nhất hai ngày, chưa đến hạn ôn | Một cạnh next đã duyệt CHALLENGE. Kết quả ghi ở track mới |
| 6 | Chưa có bằng chứng đủ điều kiện trong lớp và biết lớp | Bài nhập môn D1 trong danh mục khởi đầu đã duyệt STARTER |

Với hàng 2, kiểm tra sự tồn tại của lượt bank mới hơn trên toàn bộ lịch sử hợp lệ trước khi loại mẫu lặp. Với hàng 6, cold_start nghĩa là không có lượt bank và cũng không có tín hiệu ảnh cần kiểm. Có thể mời chọn chủ đề trong tập starter. Không tự coi chủ đề chưa từng làm là yếu.

Không suy thiếu kiến thức nền từ việc sai bài nâng cao. Xét các cạnh theo priority tăng rồi mã track, chọn cạnh đầu có bài hợp lệ. Không duyệt đệ quy. Không có bài phù hợp ở hàng 0 thì thử chính track, hết thì bỏ. Không tự mở nội dung ngoài lớp. Nếu tất cả đều đúng và chưa đến hạn, có thể trả not_due kèm ngày tiếp theo. Không ép hoàn thành chuỗi. Sau hai bài liên tiếp cùng đích cần hỗ trợ trong một ngày, nghỉ đích đó đến ngày sau, cho phép trẻ xem lại hướng dẫn. Không đổi trạng thái hồ sơ vì nghỉ.

### Thứ tự và đa dạng

```text
rank(context, observations, bank, limit):
    require current_scope_and_grants(context)
    tracks = summarize(observations, context)
    candidates = []
    for source in sorted(tracks including supporting-only targets):
        target, reason, bucket = first_matching_rule(source, tracks, context)
        if no target: continue
        for step in eligible_steps(target, bank, context):
            key = (bucket, -days_overdue, -recent_misses,
                   -last_signal_time, target.code, step.item_key, step.step_key, source.track_id)
            candidates.append(key, target, step, reason, source.refs)
    if cold_start: add_approved_starters(candidates)
    sort candidates ascending by key
    for topic_cap in [1, 2]:
        for candidate in candidates:
            skip if track, item_key or variant_group already selected
            skip if count_for_topic >= topic_cap
            append candidate
            if size == limit: return selected
    return selected or explicit_empty_reason
```

days_overdue = max(0, hôm nay − due_day) theo số ngày của track nguồn, null lấy 0. recent_misses là số sai ban đầu trong ba lượt độc lập gần nhất của nguồn. last_signal_time là epoch mili giây của quan sát dùng cho hàng đó, thiếu lấy 0. Dùng thứ tự mã ổn định, phá hòa bằng source.track_id ở cuối khóa. Track.code là mã chuẩn ghép các chiều của track, không dùng label dịch. Starter dùng bucket 6 với các thành phần số còn lại bằng 0. clamp limit trong 1–3. Ưu tiên chủ đề khác ở lượt quét đầu. Đích trùng chỉ giữ đề xuất thắng, không ghi một observation thành hai lần lỗi. Ghi rank_tuple và reason để kiểm tra. Không có mục tiêu phù hợp → no_match, chưa biết lớp → grade_required, hết bài → bank_exhausted. Với ngân hàng nhỏ, tra steps theo track rồi sắp M ứng viên tốn O(M log M) sau lọc. Không cần vector DB.

### Trường hợp đi xuyên hệ thống

| Ngày ở Việt Nam | Sự kiện giả lập | Kết quả phải thấy |
|---|---|---|
| 01/12 | Ảnh B, TAKE_END, chọn 42 − 16 đúng. Tính 36, nhận concrete_hint rồi sửa 26 | Hai supporting, N chuẩn bằng 0. Gợi ý CHECK_PHOTO cho CALC.SUB_REGROUP D2. Không hạ PLAN |
| 02/12 | Bài chuẩn K1 cùng track, 33 − 15, trả 28 rồi sửa 18 sau orientation | N=1, C=0, R=1. RETRY_STEP, không chọn lại K1 |
| 03/12 | K2, 51 − 24, tự tính 27 | N=2, C=1, R=1, streak=1. Hẹn 04/12 |
| 04/12 | K3, 62 − 35, tự tính 27 | N=3, C=2, streak=2. Hẹn 07/12 |
| 07/12 | K4, 74 − 28, tự tính 46 | N=4, C=3, R=1, streak=3. Hẹn 14/12. Giữ insufficient_evidence khi chưa bật luật kết luận |
| 08/12 | Phát hiện K2 có lỗi, loại nguồn | N=3, C=2, streak=2. Hạn mới 10/12. Run cũ không còn dùng được |

K1–K4 là các đề lời văn khác nhóm biến thể, cùng rubric CALC_GIVEN và cùng nhóm tương đương giả lập. Bảng rút gọn tới phép tính cần quan sát. Không dùng ngày cố định này để kiểm TTL nếu không đặt đồng hồ giả tương ứng.

## 4. Đo hiệu quả trước khi chọn thuật toán tiếp theo

- **Offline.** Đóng băng release và thời điểm, so A (bài cùng lớp theo thứ tự cố định), B (luật [prototype](../prototype/math.js) trên phạm vi chung) và C (rank-v1). Tất cả dùng chung bộ lọc quyền, phạm vi và chất lượng. Không đưa lượt làm tương lai vào input. Báo coverage = số yêu cầu có ít nhất một bài / yêu cầu đủ quyền, tỉ lệ trùng, trống theo lý do, p95, chi phí, và số bài phù hợp trong top 3 theo hai reviewer chia cho số bài thực trả. Báo cả kích thước danh sách để tránh che thiếu bài. Replay chỉ kiểm logic và sự phù hợp, không chứng minh tác động học tập.
- **Thử có kiểm soát sau phê duyệt.** Chốt trước cỡ mẫu, khoảng nghỉ, mức cải thiện tối thiểu và tiêu chí dừng. Phân nhóm theo gia đình, cân bằng lớp và mức ban đầu. Cùng thời lượng, ngân hàng, mức hỗ trợ và đề kiểm độc lập chưa thấy. So C với A. Mỗi trẻ có bài trước, sau và bài tương đương trì hoãn 7 ngày (cửa sổ ±1 ngày). Không dùng bài kiểm làm bài luyện. Đo chính là chênh lệch thay đổi tỉ lệ đúng lần đầu không gợi ý từ trước đến bài trì hoãn, tính theo trẻ, báo khoảng bất định có xét nhóm gia đình. Tách thiếu follow-up, không gán là sai. Báo riêng số được phân nhóm và số có kết quả.
- **Rào chắn.** Theo dõi yêu cầu trợ giúp, bỏ dở, hiểu sai lời giải, chênh lệch nhóm tuổi, ảnh/chữ, báo sai và quá tải. Không tối ưu lượt bấm hay thời gian dùng làm mục tiêu học lực. Vi phạm quyền, đề sai hoặc lộ đáp án nghiêm trọng thì tắt nhánh. Nếu mẫu chưa đủ hoặc không vượt ngưỡng đã đăng ký, giữ baseline và báo chưa đủ bằng chứng.
