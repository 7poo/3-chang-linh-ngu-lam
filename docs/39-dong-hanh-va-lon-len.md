# 39. Đồng hành: hôm nay con làm gì, con lớn lên ra sao

Ngày 26/12/2026. Trạng thái: chủ dự án yêu cầu ("code cũ có phương hướng chính xác: nhiều trang khác nhau; người đồng hành phải cho biết hôm nay đã làm gì, năng lực và cảm xúc phát triển thế nào, đạt được gì"). Sửa quyết định 1 và 5 của [38](38-lac-va-xuong-tro-choi.md) về "một màn, không thanh tab" và việc bỏ phần hành trình. Nối tiếp [28](28-hanh-trinh-lon-len.md); giữ quy tắc diễn giải và quyền ở mục 4b, 5 của 28.

## Sai ở đâu

Bản 38 đúng khi bỏ việc bấm qua từng màn, nhưng bỏ luôn trí nhớ và sự lớn lên. Còn lại một chatbot có trò chơi: hôm nay xong là mất, ba mẹ không biết con làm được gì. Bản 28 đúng hướng nhưng nguồn nghèo: gần như chỉ Toán và việc nhà, còn lại chờ người gõ tay.

**Hướng mới:** con cứ hỏi, học, dựng trò, làm việc với Lạc. Hành trình **tự đầy lên** từ những việc đó, không ai phải ghi chép. Ghi tay là phần thêm.

## Các trang

| Con | Để làm gì |
|---|---|
| **Lạc** `/` | Nói chuyện như 38. Lời chào nhớ việc có thật lần trước. Trang mở đầu, không phải bấm qua đâu |
| **Hôm nay** `/hom-nay` | Việc mẹ giao, những gì đã làm hôm nay bằng hình, chọn một tâm trạng nếu muốn |
| **Trò của con** `/tro-cua-con` | Kệ trò đã làm, chơi lại, ra đề, làm trò mới |
| **Lớn lên** `/lon-len` | Khu vườn: mỗi điều đã tập là một cây; chạm cây thấy chính những lần con làm |

| Ba mẹ | Để làm gì |
|---|---|
| **Hôm nay** `/phu-huynh` | Một khoảnh khắc đáng nhớ nhất bằng hình lớn, việc cần ba mẹ phản hồi, một điều cùng con làm tối nay. Giao việc nhanh ngay tại đây. Dòng cả ngày nằm dưới |
| **Hành trình** `/phu-huynh/hanh-trinh` | Tuần, tháng: năng lực, cảm xúc, cột mốc, "Hồi đó ↔ Bây giờ" |
| **Gia đình** `/phu-huynh/cai-dat` | Con, quyền, thiết bị, dữ liệu |

Quản lý việc đang chờ là trang phụ `/phu-huynh/giao-viec`, mở từ Hôm nay, không có mục riêng trên thanh.

Thanh tab dưới ở điện thoại, thanh bên ở máy tính. Mỗi trang phải trả lời được câu hỏi của nó bằng hình trong 3 giây. Không trang nào là chồng thẻ chữ.

## Ghi cái gì

Bảng mới `lac_activity`, quyền `growth_journal` (mặc định tắt; hỏi rõ lúc tạo hồ sơ và ở Gia đình: "Ghi lại hành trình của con"). Tắt là xóa. Máy chủ ghi, mã soạn nhãn. **Không bao giờ lưu câu con nói với Lạc**, không gửi hành trình cho AI.

| Loại | Khi nào | Ghi |
|---|---|---|
| `hoi` | Lạc trả lời xong một câu hỏi kiến thức | Lĩnh vực trong danh sách cố định và nhãn từ kho đã duyệt; không khớp kho thì chỉ lĩnh vực |
| `bai` | Con trả lời ở bài Lạc giảng | Dạng bài, đúng hay chưa, tự làm hay có gợi ý. Chỉ xem giải thì ghi "đã xem", không tính là làm được |
| `tro` | Con dựng xong một trò | Mã trò, tên đã qua lọc |
| `van` | Hết một ván | Loại suy nghĩ, mức, qua hay chưa, số lỗi |
| `de` | Con tự ra đề và đề có lời giải | Loại đề |

Việc nhà lấy từ `tasks`; tâm trạng, lời kể và ghi chú lấy từ `journal_entries` (khôi phục dịch vụ cũ).

**Chuyện buồn, giận, sợ, riêng tư hoặc nguy hiểm nói với Lạc: không ghi gì, kể cả lĩnh vực.** Ba mẹ chỉ biết tâm trạng khi con tự chọn chia sẻ. Trước khi chia sẻ luôn thấy "Ba mẹ sẽ đọc được".

## Năng lực

Bốn nhóm có bậc: **Toán và học** (theo dạng bài), **Suy luận** (qua trò thám tử), **Lập kế hoạch** (qua trò vẽ đường), **Tính nhanh, tìm quy luật, phân loại** (cổng số, đá suối, hứng lọc). Tên hiện thành một cụm cố định, kể cả trên thẻ nhỏ: "Suy luận · Trò thám tử", "Lập kế hoạch · Trò vẽ đường".

Hai nhóm chỉ kể thứ đã có, không bậc: **Sáng tạo** (trò dựng, đề tự ra) và **Tự lập** (việc ba mẹ đã xác nhận). Kèm **Tò mò**: những lĩnh vực con hỏi.

| Bậc | Hình | Điều kiện | Lời |
|---|---|---|---|
| 1 | Mầm | Đã thử | "Con đã thử" |
| 2 | Cây | Có lần đúng khi có gợi ý, hoặc 1–2 lần tự làm đúng | "Làm được khi có gợi ý" / "Đã tự làm được 1 lần" |
| 3 | Hoa | Ba lần tự làm đúng, ba đề **khác nhau**, ở ít nhất hai ngày, cùng mức hoặc cao hơn | Sự kiện có ngày: "12–14/12, con tự làm đúng 3 đề khác nhau" |

- "Tự làm đúng" (`alone`), mã tính, thiếu dữ liệu nào thì coi là **không**:
  - Bài: câu trả lời cuối do con gõ, đúng, không gợi ý, không xem giải, sai trước đó tối đa 1 lần. Câu chọn đáp án có sẵn không tính.
  - Trò: thắng, ván có từ 3 câu đố trở lên, sai tối đa 1 lần. Đề người khác tự ra (một bàn) không tính.
  - Phải có `variant` (dấu vân của đề, không phải nội dung) và `level`. Cùng `variant` chỉ tính một lần.
- Hoa là điều **từng đạt**, có ngày và mức, không mất. Đang trượt ở mức khó hơn thì nói "đang thử mức 4", không nói thụt lùi. Hoa có thêm dấu "Sau một tuần con vẫn làm được" khi có một lần tự làm đúng, đề mới, cùng mức hoặc cao hơn, cách **ngày đạt hoa** ít nhất 7 ngày.
- Chạm vào là thấy đúng những lần đã ghi. Không bằng chứng thì không vẽ cây.
- Ngưỡng là đề xuất của nhóm làm, **chưa được chuyên gia duyệt**. Nghiên cứu về "ba lần đúng" nhỏ và chủ yếu ở toán hoặc sinh viên, nên chỉ dùng để nói "đã làm được", không nói "thành thạo".
- Màn ba mẹ có một dòng: "Đây là những gì con đã làm trong bài và trò chơi, không phải đánh giá năng lực." Nghiên cứu về luyện trí nhớ, chức năng điều hành và cờ hầu như không thấy chuyển sang việc khác xa.
- Không phần trăm, điểm tổng, xếp hạng, chuỗi ngày, so với bạn khác hay "tuổi này phải".

**Cột mốc** do mã phát hiện từ việc có thật, mỗi loại một lần. **Hồi đó ↔ Bây giờ**: hai lần thật của cùng một điều, cùng mức hoặc mức tăng, cách nhau ít nhất 7 ngày, có ngày. Câu hỏi tối nay mời con kể cách làm ("Con nghĩ ra bằng cách nào?"), không kiểm tra lỗi.

## Tiếp nối

Thứ giữ con quay lại là việc đang dở và thứ con tự làm ra, không phải phần thưởng. Mã chọn tối đa ba thử thách nối với việc thật vừa làm: "Hôm qua con tìm được đường 12 bước. Thử bàn có khóa nhé?" Một chạm là vào. Có ở màn Lạc, cuối ván chơi (đứng trước các ý đổi hình thức) và ở cây trong vườn. Không có lịch sử thì dùng gợi ý chung.

## Cảm xúc

- Sáu tâm trạng, một chạm, ở trang Hôm nay của con. Lạc hỏi tối đa một lần một ngày, sau khi con làm xong một việc; bỏ qua thì thôi.
- Chọn rồi có hai lối ngang nhau, không chọn sẵn: **"Kể cho ba mẹ"** (lưu, kể thêm một câu nếu muốn) và **"Chỉ kể Lạc nghe"** (Lạc đáp trên máy, không gửi máy chủ, không lưu). Con xóa được điều đã kể.
- Lạc đáp bằng câu soạn sẵn; buồn, lo, mệt thì có lối thở, vẽ, hoặc kể với người lớn, dù con chọn lối nào.
- Ba mẹ thấy **"Những lúc con kể"** trong tháng: từng lần có khuôn mặt, ngày giờ, lời con, và gửi lại được một lời thương. Chỉ hiện những lần có thật; không vẽ lịch có ô trống vì ô trống thành câu "sao con không ghi". Khối này tách hẳn vườn năng lực, để người xem không tự suy ra nguyên nhân.
- Không gán một tâm trạng cho cả ngày, không trung bình, không đường lên xuống, không đoán cảm xúc từ chat, giọng nói hay cách chơi.

## Lạc nhớ

Mã chọn một câu chào từ sự kiện thật mới nhất trong 14 ngày, ví dụ "Hôm qua con dựng trò Mèo Hứng Cá, mới tới mức 2." Chạm là mở lại đúng việc đó. Không trách vì vắng, không "mình nhớ con lắm".

## Hợp đồng

`web/lib/lac/journey.ts` (thuần, dùng chung) khai báo; máy chủ `web/server/lac/journey.ts`.

```ts
export type ActKind = "hoi" | "bai" | "tro" | "van" | "de" | "viec" | "tam_trang" | "ke" | "ghi"; // ke: con kể; ghi: ba mẹ ghi
export type Skill = string; // "toan.nhan", "toan.phan_so", "nghi.suy_luan", "nghi.duong", "nghi.tinh", "nghi.day", "nghi.phan_loai", "lam.tro", "lam.de", "tu_lap.<loại việc>"
export type Act = { id: string; kind: ActKind; at: number; day: string; skill?: Skill; field?: string; label: string;
  ok?: boolean; alone?: boolean; level?: number; variant?: string; ref?: string; mood?: Mood; text?: string; by: "app" | "con" | "ba_me"; reply?: ParentReply };
type PlantBase = { skill: Skill; group: string; name: string; line: string; tries: Act[]; next?: Next };
export type Plant = PlantBase & ({ form: "cay"; stage: 1 | 2 | 3; trying?: number; best?: { level: number; from: string; to: string; kept: boolean } } | { form: "dem"; n: number });
export type Milestone = { id: string; at: number; day: string; label: string; skill?: Skill; act: string };
export type Pair = { skill: Skill; name: string; then: Act; now: Act };
export type DayView = { day: string; acts: Act[]; moods: { at: number; mood: Mood; text?: string }[]; ask: string | null; milestones: Milestone[] };
export type JourneyView = { from: string; to: string; plants: Plant[]; milestones: Milestone[]; pairs: Pair[]; curious: { field: string; n: number; labels: string[] }[];
  days: { day: string; n: number; kinds: ActKind[] }[]; feelings: { at: number; day: string; mood: Mood; text?: string; id: string; reply?: ParentReply }[]; made: number; on: boolean };
export type Hello = { text: string; act: Act; open?: { kind: "game" | "lesson" | "task"; ref: string } } | null;
export type Next = { text: string; open: { kind: "game" | "lesson" | "idea"; ref: string; level?: number } };
// GET  /api/lac/journey?child=&from=&to=      -> JourneyView   (con: chỉ của mình; ba mẹ: đúng nhà)
// GET  /api/lac/journey/day?child=&day=       -> DayView
// GET  /api/lac/journey/hello                 -> { hello: Hello; next: Next[] }  (con)
// POST /api/lac/journey {kind:"bai"|"van"|"de", ...}                     (con; mã kẹp giá trị, chống ghi lặp bằng key)
// /api/journal/*                              -> khôi phục: tâm trạng, lời kể, ghi chú, lời đáp
```

## Nghiệm thu

1. Con hỏi một câu, làm một bài, dựng và chơi một trò, báo xong một việc, chọn tâm trạng rồi "Kể cho ba mẹ". Trong cùng ngày, "Hôm nay" của con và của ba mẹ hiện đủ, đúng thứ tự, không ai phải ghi tay. Chọn "Chỉ kể Lạc nghe" thì không có yêu cầu mạng, bản ghi hay dấu vết nào, ở cả hai phía.
2. Kể chuyện buồn với Lạc: không có dấu vết nào ở phía ba mẹ hay trong bảng mới.
3. Tắt quyền: không ghi nữa, dữ liệu cũ xóa; nhà khác và con khác không đọc được.
4. Xem giải rồi đóng thì không lên bậc. Bấm bừa, lặp lại cùng đề không lên hoa.
5. Dữ liệu giả 60 ngày cho thấy đủ sáu nhóm; hồ sơ mới có màn trống mời gọi.
6. Mỗi trang tối đa 60 từ giao diện ở màn đầu, không tính lời người dùng.

## Chưa biết

Trẻ và ba mẹ thật có đọc đúng ý hình cây không; ngưỡng ba lần có hợp lý không; ba mẹ có dùng tâm trạng để ép hỏi con không. Cần chuyên gia giáo dục, tâm lý và pháp lý xem trước khi có trẻ thật.

## Đợt sửa sau khi dùng thử (26/12/2026)

Người điều phối đóng vai trẻ 9 tuổi rồi vai ba mẹ trên bản chạy thật có AI (không phải trẻ thật); Codex soát mã hai lượt. Mục này thắng các mục trên nếu khác.

**1. Tự làm Toán ngay trong khung chat (ưu tiên cao nhất).** Trước đây con hỏi bài chỉ được xem cách làm rồi chạm xem đáp số, nên luống Toán gần như không bao giờ mọc cây. Sau lời giảng, hiện ngay một đề giống thế, số khác, có hình và bàn phím số.
- Máy chủ sinh đề, giữ đáp án, chấm. Sai lần đầu: minh họa bằng hình, không đoán vì sao con sai. Sai lần hai: cho xem cách làm, mời đề mới.
- Xem lời giải bài gốc không làm mất tính tự làm ở **đề mới**. Bỏ luật chặn cùng dạng trong ngày.
- Bộ nhận đề phải hiểu câu trẻ gõ liền, không dấu câu, viết thường.

**2. Riêng tư.**
- Ghi chú của ba mẹ: chọn người đọc **trước khi lưu**, mặc định "Chỉ ba mẹ". Ghi đúng ngày đang chọn.
- Con xóa được mọi tâm trạng đã kể, không chỉ của hôm nay.
- Hành trình tắt: vườn chỉ nằm trong bộ nhớ trang, có dòng "Vườn buổi này thôi, đóng lại là mất"; tải lại, đổi quyền, đổi trẻ, trả máy là mất. Không dùng sessionStorage hay localStorage.
- Trả máy thì cuộc nói chuyện với Lạc trên máy cũng xóa.

**3. Đáng tin.**
- Ván chơi: máy chủ cấp mã ván lúc bắt đầu; loại suy nghĩ và số câu đố lấy từ trò đã lưu hoặc trò mẫu, không từ trình duyệt; lưu số lỗi; ván nhanh bất thường không tính tự làm. Không chấm lại từng nước đi: chấp nhận được khi thành tích chỉ để gia đình xem. Phải xét lại nếu dùng để đánh giá hay thưởng.
- Gửi kết quả hỏng thì giữ trong bộ nhớ và gửi lại, không ghi đôi.
- Đúng nhưng không đủ căn cứ tự làm thì ghi "Đã làm đúng", không ghi "có gợi ý".
- Đường trong ngày phân biệt "Dựng trò" và "Qua mức 2". Vườn ghi "Từ trước tới nay", cột mốc và lời kể ghi theo kỳ đang chọn.
- Lời chào và thử thách tiếp nối mở đúng bài, đúng mức; có cho phân số và hình học.

**4. Ít thao tác.**
- Thám tử: chạm một bạn rồi "Bắt!" luôn; gạch là tùy chọn.
- Hết ván còn bốn lựa chọn: thử thách tiếp nối, Chơi lại, Đố người nhà, Đổi trò. Thắng thì thử thách tiếp nối đứng đầu, thua thì Chơi lại đứng đầu.

**5. Hai kiểu nghĩ mới**, có bộ sinh, bộ giải và bài kiểm máy chơi trước khi khoác chuyện: **Mật mã** (loại giả thuyết qua phản hồi) và **Cân** (chia nhóm để tìm món nặng khác). Bốc sỏi với Lạc để đợt sau. Sau đó dừng thêm nội dung cho tới khi quan sát được trẻ dùng lặp lại.

**6. Lời Lạc** tự nhiên, câu gọn, đúng ngữ pháp; có bộ câu kiểm. Gợi ý mở đầu không lặp lại của hai ngày trước.

## Ai đã góp ý

Codex (`gpt-6.3-astra`) phản biện hai lượt ngày 26/12/2026 bằng cách đọc tài liệu, mã và ảnh; kết thúc không còn xung đột. Soát mã sau khi code thêm hai lượt, cũng không còn xung đột. Một agent tìm dẫn chứng; nguồn chưa được kiểm lại độc lập, nhiều mục **không tìm được bằng chứng** cho trẻ 8–12 (chia sẻ tâm trạng với ba mẹ, chuỗi ngày, quay lại tuần 2–4). Nguồn chính: [Gürel 2020](https://pure.uva.nl/ws/files/54562740/00004785_202008000_00009.pdf), [Kelly 2015](https://www.educationaldatamining.org/EDM2015/proceedings/poster630-631.pdf), [Dubad 2018](https://www.cambridge.org/core/journals/psychological-medicine/article/systematic-review-of-the-psychometric-properties-usability-and-clinical-impacts-of-mobile-moodmonitoring-applications-in-young-people/D2C0FF0030752FAA87635C393337A2DB), [Kassai 2019](https://doi.org/10.1037/bul0000180), [Sala 2019](https://doi.org/10.3758/s13423-019-01681-y).
