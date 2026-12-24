# A. Chẩn đoán hiện trạng

| Màn hình | Số từ hiện tại ≈ | Chiều cao | Vấn đề lớn nhất |
|---|---:|---:|---|
| PH – Hôm nay | 210 | 1.656 px | Thông tin quan trọng bị chia thành nhiều thẻ, số đếm khó hiểu |
| PH – Tiến bộ | 850 | 5.505 px | Cùng một dữ liệu được diễn giải hai lần, không có biểu đồ |
| PH – Giao việc | 150 | 1.500 px | Phải đọc hướng dẫn, mẫu, biểu mẫu rồi xem lại nội dung trùng lặp |
| PH – Gia đình | 330 | 2.113 px | Quyền riêng tư và xóa dữ liệu chiếm gần toàn bộ trang |
| PH – Giao máy | 105 | 844 px | Hai lựa chọn đơn giản được diễn giải như tài liệu hướng dẫn |
| Bé – Nhà | 75 | 844 px* | Lạc nhỏ, lời thoại vô nghĩa, quá nhiều lựa chọn ngang cấp |
| Bé – Hỏi bài | 39 | 844 px* | Lời thoại đọc lại chức năng của các nút |
| Bé – Việc | 80+ | >5.000 px** | Việc cũ lấn át việc hôm nay, trạng thái lặp lại |
| Bé – Của tớ | 75+ | ≥844 px* | Dùng giao diện phân tích của người lớn cho trẻ |
| Bé – Soạn cặp | 110 | 844 px* | Bé phải đọc để phân biệt tập thử và việc được giao |

\* Ảnh phía bé cao 844 px vì `.shell .main` có vùng cuộn riêng trong `globals.css:354`. Chưa xác định được toàn bộ chiều cao nội dung từ ảnh.

\** Theo báo cáo demo. Số từ là ước lượng từ nội dung nhìn thấy.

**Bốn vấn đề gốc**

- **Lạm dụng thẻ:** gần như mọi thông tin đều có nền trắng, viền, bo góc và tiêu đề.
- **Lạm dụng lời giải thích:** giao diện liên tục giải thích cách giao diện hoạt động.
- **Thiếu phân cấp:** nút phụ có độ nổi bật gần bằng nút chính.
- **Thiếu hình ảnh mang thông tin:** có icon nhưng phần lớn vẫn phải đọc chữ mới hiểu trạng thái.

---

# B. Đặc tả từng màn hình

## Quy chuẩn áp dụng cho cả 10 màn

| Thuộc tính | Ba mẹ | Bé |
|---|---|---|
| Lề ngang | 16 px | 16 px |
| Khoảng cách khối | 16 px | 16–20 px |
| Tiêu đề | 22–24 px | 24–28 px |
| Nội dung | 16 px | 18 px |
| Nút chính | Cao 52 px | Cao 60–64 px |
| Vùng chạm tối thiểu | 44 × 44 px | 48 × 48 px |
| Icon hành động | 24–32 px | 36–48 px |
| Bo góc | 16 px | 20–24 px |
| Chiều cao mặc định tối đa | 1.266 px | 1.266 px, tính cả vùng cuộn |

### Bảng màu trạng thái

| Trạng thái | Biểu tượng | Nền | Chữ/icon |
|---|---|---|---|
| Cần giúp | Bàn tay giơ lên | `#FFF0D9` | `#92400E` |
| Đang làm | Vòng tiến độ | `#E0EEFF` | `#174985` |
| Tạm nghỉ | Pause | `#F1F0ED` | `#475569` |
| Con báo xong | Đồng hồ | `#EEE8FF` | `#6240A5` |
| Ba mẹ xác nhận | Khiên có dấu ✓ | `#DCF5E8` | `#12613F` |
| Chưa bắt đầu | Vòng tròn rỗng | `#F1F5F9` | `#475569` |
| Xóa dữ liệu | Thùng rác | `#FEECEC` | `#A61B1B` |

Giữ xanh ngọc `#0F766E` cho hành động chính của ba mẹ, xanh dương `#1C4F8B` cho bé. Không dùng màu làm dấu hiệu duy nhất.

---

## 1. PH – Hôm nay

**File:** `web/app/phu-huynh/page.tsx`, `layout.tsx`, `web/lib/overview.ts`.

### BỎ

- “Chào ba mẹ!”
- “Việc con báo là con tự báo. Chỉ việc ba mẹ xác nhận mới tính là xong.”
- “Bước chưa đánh dấu đầu tiên…”
- Thẻ lớn “Lạc kể ba mẹ nghe”.
- “Hiển thị việc có ngày trong khoảng đang tải của máy này…”
- Nút Giao việc lặp với thanh điều hướng khi đã có việc.

### THAY BẰNG

```text
[Avatar] Bé Mít ▾          [📱] [⋯]
         ‹  Hôm nay, 22/12  ›

┌──────────┬──────────┬──────────┐
│    ✋    │    ◷     │    🛡    │
│     1    │     1    │     1    │
│ Cần giúp │ Con báo  │ Xác nhận │
└──────────┴──────────┴──────────┘
        2 việc đang làm

┌───────────────────────────────┐
│ ✋  Ôn bảng nhân 2 và 5       │
│     ● ● ○             2/3     │
│        [ Giúp con ]           │
└───────────────────────────────┘

Việc hôm nay                    5
🎒 Chuẩn bị cặp              ○   ›
📘 Ôn bảng nhân             ✋   ›
📗 Học tiếng Anh            ◷   ›
             Xem thêm

🐉 Hoạt động gần đây           ›
```

- Header 56 px. Đưa đăng xuất vào menu `⋯`, giữ dấu hiệu khu ba mẹ bằng icon khiên.
- Ba ô số cao 96 px, số 34 px. Chạm để lọc danh sách.
- Dòng số dư có thể chạm, dùng “Còn lại 2” nếu gồm nhiều trạng thái.
- Thẻ ưu tiên cao tối đa 152 px. Chỉ một nút chính.
- Không có yêu cầu giúp thì chuyển sang “Xem việc” đang chờ xác nhận. Không có việc thì hiện “Giao việc”.
- Yêu cầu ngày khác nằm trong nhóm riêng có ngày.
- Lạc 40 px cạnh một hoạt động gần nhất. Chạm mở nhật ký và nguồn sự kiện.

### CHỮ CÒN LẠI

`Hôm nay` · `Cần giúp` · `Con báo` · `Đã xác nhận` · `Còn lại` · `Giúp con` · `Việc hôm nay` · `Xem thêm` · `Hoạt động` · `Luyện tập`.

### GỌN CHIỀU DÀI

Mục tiêu **850–1.000 px**. Hiện ba việc, tối đa một yêu cầu nổi bật. Nhật ký mở trong màn riêng hoặc bảng trượt.

### NGHIỆM THU

- ≤65 từ.
- Ba số và nút ưu tiên nằm trong 480 px đầu.
- Tổng ba nhóm cộng phần còn lại bằng tổng việc trong ngày.
- Chạm bộ lọc thấy đúng số việc.

---

## 2. PH – Tiến bộ

**File:** `phu-huynh/tien-bo/page.tsx`, `_components/ProgressSummary.tsx`, `web/components/ProfileView.tsx`.

### BỎ

- “Đây là việc con đã làm trong từng bài, không phải đánh giá năng lực.”
- “Mới có ít quan sát”.
- Toàn bộ danh sách tóm tắt bằng câu “Tự làm đúng ngay…”.
- Mười thẻ lặp “Chưa đủ dữ liệu”.
- Đoạn “Chưa đủ lần tự làm để kết luận…”.
- Khối “Cần biết” dạng bốn đoạn văn. Chuyển nội dung cần thiết vào `ⓘ`.

### THAY BẰNG

```text
Tiến bộ                    ⓘ

[ 7 ngày ] [ 30 ngày ]

  17
  Lượt ghi nhận

  6 ┤             ▇
  4 ┤       ▇     ▇   ▇
  2 ┤   ▇   ▇  ▇  ▇   ▇
  0 └──────────────────────
      T4 T5 T6 T7 CN T2 T3

  ● Tự làm    ● Có gợi ý

Con đã luyện
┌──────────────┬──────────────┐
│  +   Cộng   ›│  −   Trừ    ›│
│  ×   Nhân   ›│              │
└──────────────┴──────────────┘

[ Xem lịch sử ]
```

*Số liệu và chiều cao cột trong sơ đồ chỉ minh họa bố cục.*

- Thay hai khối tổng hợp hiện tại bằng một biểu đồ 7 ngày.
- Gom bước theo phép toán trước, sau đó mới mở “Chọn phép tính”, “Tính kết quả”.
- Mỗi phép toán là ô cao 72 px, ký hiệu 32 px.
- Chạm cột để xem lịch sử ngày đó. Chạm phép toán để lọc.
- Nút báo sai nằm trên từng bản ghi chi tiết.

### CHỮ CÒN LẠI

`Tiến bộ` · `7 ngày` · `30 ngày` · `Lượt ghi nhận` · `Tự làm` · `Có gợi ý` · `Con đã luyện` · `Cộng` · `Trừ` · `Nhân` · `Xem lịch sử` · `Báo sai`.

### GỌN CHIỀU DÀI

Mục tiêu **800–950 px**, giảm khoảng 83% so với ảnh. Chi tiết mở theo lựa chọn, không render toàn bộ lịch sử trong màn chính.

### NGHIỆM THU

- ≤55 từ.
- Biểu đồ và lối vào lịch sử trong màn đầu.
- Không có thẻ bước lặp mặc định.
- Không kết luận năng lực khi B17 chưa được duyệt.

---

## 3. PH – Giao việc

**File:** `phu-huynh/giao-viec/page.tsx`, `parent.module.css`.

### BỎ

- “Chọn mẫu, kiểm tra phần xem trước rồi giao…”
- “Điền sẵn 5 bước, sửa được”.
- “Tự đặt tên việc và các bước”.
- “Hoặc dùng lại việc gần đây của…”
- Ba nút việc gần đây xếp dọc.
- Khối xem trước luôn mở.
- “Lưu nháp: con chưa thấy việc cho đến khi ba mẹ giao.”

### THAY BẰNG

```text
‹  Giao việc                ⋯

[Avatar] Bé Mít ▾

┌──────────────┬──────────────┐
│     🎒 ✓     │      📚      │
│  Chuẩn bị cặp│    Học bài   │
└──────────────┴──────────────┘

Gần đây     [Ôn Toán] [Soạn cặp] →

Tên việc
[ Chuẩn bị cặp cho ngày mai ]

[ Hôm nay ✓ ] [ Mai ] [ 📅 ]

☑ 5 bước                   Sửa ›
👁 Xem trước                   ›

[          Giao việc           ]
             Lưu nháp
```

- Hai hình minh họa 56 px, thẻ cao 112 px.
- Việc gần đây dùng carousel ngang, tối đa năm mẫu.
- Chỉ hiện date picker khi chọn lịch.
- Bấm “Sửa” mở bảng trượt chỉnh checklist, giữ giới hạn bước hiện hành.
- Xem trước lấy trực tiếp dữ liệu form.
- Bỏ `.actionBar` sticky trên điện thoại khi form đã gọn, tránh hai thanh chiếm đáy màn hình.
- Khi gửi khóa nút để tránh giao trùng.

### CHỮ CÒN LẠI

`Giao việc` · `Chuẩn bị cặp` · `Học bài` · `Gần đây` · `Tên việc` · `Hôm nay` · `Mai` · `Chọn ngày` · `Sửa` · `Xem trước` · `Lưu nháp`.

### GỌN CHIỀU DÀI

Mục tiêu **750–900 px**. Chỉnh bước và xem trước theo yêu cầu.

### NGHIỆM THU

- ≤45 từ.
- Nút giao nằm trước mép trên thanh điều hướng ở 390 × 844.
- Giao mẫu có sẵn trong tối đa hai lần chạm từ màn Giao việc.
- Không che ô nhập khi bàn phím mở.

---

## 4. PH – Gia đình

**File:** `phu-huynh/ho-so/page.tsx`, `_components/consent.tsx`, `DeletionPanel.tsx`, `ChildAccountPanel.tsx`.

### BỎ

- Thanh bốn nút điều hướng nội trang.
- “Hồ sơ, thiết bị, quyền và dữ liệu của…”
- “Chưa sửa được biệt danh hay tuổi trong bản này…”
- Tất cả đoạn “Khi bật… Khi tắt…” khỏi giao diện mặc định.
- “Máy chủ chặn mục bị tắt ngay lập tức.”
- Ba nút xóa dữ liệu luôn hiện.
- Khung cảnh báo xóa toàn bộ hồ sơ trên trang chính.

### THAY BẰNG

```text
Gia đình

[🐲] Bé Mít · 9 tuổi          ▾
     + Thêm bé

Thiết bị
📱 Giao máy                    ›
🔑 Tài khoản con               ›

Quyền riêng tư
💬 Hướng dẫn         ⓘ    [●]
📷 Đọc ảnh           ⓘ    [●]
🌱 Lưu tiến bộ       ⓘ    [●]

🗂 Quản lý dữ liệu             ›
↪ Đăng xuất                    ›
```

- Mỗi hàng cao 60–64 px. Chia nhóm bằng khoảng trắng và đường phân cách.
- Toggle 52 × 32 px, có nhãn trạng thái cho trình đọc màn hình.
- `ⓘ` mở bảng giải thích riêng từng quyền.

| Quyền | Nội dung sau khi chạm ⓘ |
|---|---|
| Hướng dẫn | Lạc dùng đề để hướng dẫn từng bước. |
| Đọc ảnh | Con tự chọn ảnh và xác nhận đề. |
| Lưu tiến bộ | Lưu các bước Toán con đã thử. |

- Nêu rõ hậu quả khi thay đổi quyền trước khi xác nhận nếu cần.
- Khi chưa đồng ý, công tắc mặc định tắt.
- Xóa dữ liệu mở màn riêng. Chỉ hiện nút đỏ trong luồng xác nhận cụ thể, kèm đúng tên bé và phạm vi xóa.

### CHỮ CÒN LẠI

`Gia đình` · `Thêm bé` · `Thiết bị` · `Giao máy` · `Tài khoản con` · `Quyền riêng tư` · `Hướng dẫn` · `Đọc ảnh` · `Lưu tiến bộ` · `Quản lý dữ liệu` (tiêu đề hàng, nút dùng `Dữ liệu`) · `Đăng xuất`.

### GỌN CHIỀU DÀI

Mục tiêu **750–900 px**. Màn cài đặt không cần nút chính tô kín.

### NGHIỆM THU

- ≤45 từ.
- Ba quyền nhìn thấy trên màn đầu.
- Không có đoạn diễn giải dưới toggle.
- Tắt quyền thành công phải xóa dữ liệu tương ứng khỏi giao diện ngay.
- Không thể xóa hồ sơ bằng một lần chạm.

---

## 5. PH – Giao máy

**File:** `phu-huynh/giao-may/page.tsx`, `_components/HandOver.tsx`, `web/app/vao/page.tsx`.

### BỎ

- “Chọn cách phù hợp với nhà mình. Đổi cách nào lúc nào cũng được.”
- “Một máy cho cả nhà…”
- “[DEMO] Bé Mít có tài khoản riêng…”
- “Bấm một lựa chọn ở trên để xem tiếp.”

### THAY BẰNG

```text
‹  Giao máy

          [🐲 Bé Mít]

┌─────────────────────────────┐
│ 👨‍👧  📱   Dùng chung        ○ │
│          Trở lại bằng PIN   │
└─────────────────────────────┘

┌─────────────────────────────┐
│ 📱  📱   Máy riêng         ○ │
│          Tài khoản riêng    │
└─────────────────────────────┘

[          Tiếp tục           ]

           Thêm bé
```

- Hai thẻ ngang cao 112 px, hình minh họa 64 px.
- Dùng ảnh một thiết bị có hai người và hai thiết bị tách biệt.
- Chọn bằng radio, không tự chuyển vai.
- Chưa chọn thì nút tiếp tục bị vô hiệu hóa.
- Chọn xong đổi CTA thành “Giao máy” hoặc “Tài khoản”.
- Giữ kiểm tra phiên, PIN và quyền trên máy chủ.

### CHỮ CÒN LẠI

`Giao máy` · `Dùng chung` · `Máy riêng` · `Trở lại bằng PIN` · `Tài khoản riêng` · `Tiếp tục` · `Thêm bé`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**.

### NGHIỆM THU

- ≤32 từ.
- Hai lựa chọn và CTA cùng xuất hiện trước khi cuộn.
- Chọn nhầm phương thức có thể đổi trước khi xác nhận.

---

## 6. Bé – Nhà

**File:** `web/app/(child)/page.tsx`, `web/lib/child-home.ts`, `web/components/Lac.tsx`.

### BỎ

- “Con chạm một nút để bắt đầu nhé.”
- “Hôm nay con muốn Lạc giúp gì?”
- Lặp “Chụp bài hỏi Lạc”, “Chọn ảnh”, “Gõ đề bài” thành ba hành động lớn ngang nhau.
- “Đang tạm nghỉ · ngày… · 1/2 bước”.
- Hai đường dẫn dài cuối trang.

### THAY BẰNG

```text
Chào Mít!                🔒 Trả máy

      [ Lạc vẫy tay 136 px ]
             Cùng học nhé!

┌───────────────────────────────┐
│       📷  Chụp bài            │
└───────────────────────────────┘
        🖼 Chọn ảnh    ✎ Gõ đề

Việc hôm nay                3  ›

┌───────────────────────────────┐
│ 🎒  Chuẩn bị cặp             ›│
│     ● ● ● ○ ○           3/5   │
└───────────────────────────────┘

[ 🧮 Đề mẫu ]     [ 🎒 Soạn cặp ]

ⓘ Lạc là AI         ✋ Cần giúp
```

- Lạc dùng `pose="welcome"` rộng 128–144 px, bỏ thẻ nền xanh cứng bao quanh.
- Lời thoại tối đa một câu, có thể bỏ khi không có thông tin.
- CTA camera cao 64 px, icon 36 px.
- Chọn ảnh và gõ đề dùng nút phụ nền nhẹ.
- Thẻ việc cao 96–112 px, dùng hình đồ vật 56 px và `StepDots`.
- Khi tắt ảnh, chuyển `Gõ đề` thành CTA chính. Khi tắt hướng dẫn, ưu tiên việc được giao.
- Giữ lối xem thông tin AI, quyền riêng tư và tìm người lớn.

### CHỮ CÒN LẠI

`Chào Mít!` · `Trả máy` · `Cùng học nhé!` · `Chụp bài` · `Chọn ảnh` · `Gõ đề` · `Việc hôm nay` · `Đề mẫu` · `Soạn cặp` · `Lạc là AI` · `Cần giúp`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**, ưu tiên không cuộn ở 390 px.

### NGHIỆM THU

- ≤40 từ.
- Thấy Lạc, nút hỏi bài và việc ưu tiên ngay khi mở.
- Không chọn việc hôm qua nếu còn việc mở hôm nay.
- Không tự bắt đầu việc khi chạm thẻ.

---

## 7. Bé – Hỏi bài

**File:** `web/app/(child)/hoi-bai/page.tsx`, `flow.ts`.

### BỎ

- “Con muốn hỏi Lạc bài nào? Chụp, chọn ảnh hoặc gõ đề đều được.”
- Nút “Dừng” ở bước chưa bắt đầu phiên.
- Các lời giải thích lặp chức năng nút.

### THAY BẰNG

```text
‹ Hỏi bài

           [Lạc 144 px]
            Đề đâu nào?

┌──────────────────────────────┐
│                              │
│          📷 64 px            │
│          Chụp bài            │
│                              │
└──────────────────────────────┘

┌─────────────┐ ┌──────────────┐
│     🖼      │ │      ✏️      │
│  Chọn ảnh   │ │    Gõ đề     │
└─────────────┘ └──────────────┘

             🧮 Đề mẫu
```

- Thẻ camera cao 160 px, nền xanh chính, hình camera trắng.
- Hai lựa chọn phụ cao 104 px, icon 40 px.
- Dùng hình minh họa khung chụp giấy ở bước camera.
- Sau OCR, hiển thị đề có thể sửa và một nút `Đúng rồi`.
- Khi ảnh mờ, Lạc nghiêng đầu, CTA `Chụp lại`, phụ `Gõ đề`.
- Khi ảnh bị tắt, ẩn cả hai lối ảnh.
- Nút Dừng xuất hiện khi đã có hoạt động cần dừng.

### CHỮ CÒN LẠI

`Hỏi bài` · `Đề đâu nào?` · `Chụp bài` · `Chọn ảnh` · `Gõ đề` · `Đề mẫu`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**.

### NGHIỆM THU

- ≤24 từ tại bước chọn nguồn.
- Không phải cuộn để chọn bất kỳ nguồn nào.
- Không tự bắt đầu giải sau OCR.
- Không hiện đáp án trong hình, gợi ý ban đầu hoặc xem trước.

---

## 8. Bé – Việc hôm nay

**File:** `web/app/(child)/viec-hom-nay/page.tsx`.

### BỎ

- “Con chọn một việc để làm nhé. Làm từng việc một thôi cũng được.”
- Chip “Đang làm” bên trong nhóm “Đang làm”.
- “Đã xong 2/3 bước”.
- Ba chip trạng thái trên cùng một thẻ.
- Danh sách 23 việc đã xác nhận luôn mở.

### THAY BẰNG

```text
‹ Việc hôm nay

🐲   [● ● ○ ○ ○]    2/5

┌──────────────────────────────┐
│ 📘 Ôn bảng nhân          ✋  │
│    ━━━━━━━━━━░░░░       2/3  │
│         [ Làm tiếp ]         │
└──────────────────────────────┘

🎒 Chuẩn bị cặp            ○  ›
📗 Viết chính tả          2/3 ›

────────────────────────────────
🕘 Việc trước              2  ›
◷  Con đã báo              1  ›
🛡 Ba mẹ duyệt            23  ›
📅 Sắp tới                 3  ›
```

- Nếu có số `2/5` đầu màn, tử số chỉ tính việc ba mẹ xác nhận trong ngày; dùng icon khiên và nhãn `Đã xác nhận` để tránh nhập nhằng với tiến độ bước.
- Một thẻ ưu tiên cao 136 px; các thẻ khác 72–84 px.
- Việc đang tạm nghỉ dùng icon pause, cần giúp dùng bàn tay cam.
- Những việc không thuộc hôm nay gấp mặc định.
- Mở nhóm hiển thị năm việc/lượt, mới nhất trước.
- Tất cả việc cũ hiện `dd/MM`; cùng tên cùng ngày thêm giờ tạo hoặc định danh hiển thị ngắn khi có dữ liệu.

### CHỮ CÒN LẠI

`Việc hôm nay` · `Làm tiếp` · `Bắt đầu` · `Cần giúp` · `Tạm nghỉ` · `Việc trước` · `Con đã báo` · `Ba mẹ duyệt` · `Sắp tới` · `Xem thêm`.

### GỌN CHIỀU DÀI

Mục tiêu **850–1.050 px**, ngay cả khi có 36 việc demo. Tối đa ba việc hôm nay hiện ban đầu.

### NGHIỆM THU

- ≤50 từ khi gấp.
- Không render 23 hàng lịch sử mặc định.
- Mỗi việc xuất hiện đúng một nhóm.
- Không dùng dấu ✓ xanh xác nhận cho việc bé mới tự báo.

---

## 9. Bé – Của tớ

**File:** `web/app/(child)/tien-bo/page.tsx`, `web/components/ProfileView.tsx`, `ChildHistory.tsx`.

### BỎ

- “Xem lại các bước con đã thử. Đây không phải điểm số.”
- “Điều tớ vừa làm”.
- Tab “Theo bước”.
- “Lọc theo bước làm, kiến thức, chủ đề”.
- “Tính kết quả · phép cộng · cơ bản”.
- Toàn bộ chip “Chưa đủ dữ liệu”.
- Các đoạn “Có 1 lần con tự làm ở bước này…”.

### THAY BẰNG

```text
‹ Của tớ                🕘 Lịch sử

        [Lạc chăm mầm cây]

          Những ngày tớ học

     🌱 ── 🌿 ── ○ ── 🌱
                       │
          🌿 ── ○ ── 🌱

          Tớ đã thử

       [ + ] [ − ] [ × ]
       Cộng  Trừ  Nhân

        [ Xem lại ]
```

- Minh họa Lạc cao 120–144 px.
- Đường mầm cây bảy ngày, mỗi điểm 48 px.
- Có hoạt động dùng lá xanh; ngày chưa có hoạt động dùng vòng rỗng.
- Mỗi ngày chỉ một mầm, không tăng thưởng theo số câu đúng.
- Chạm mầm mở việc đã thử ngày đó.
- Phép tính dùng biểu tượng 36 px; chạm để mở lịch sử tương ứng.
- Nút ôn tập chỉ xuất hiện khi đúng quyền và cờ tính năng.

### CHỮ CÒN LẠI

`Của tớ` · `Lịch sử` · `Những ngày tớ học` · `Tớ đã thử` · `Cộng` · `Trừ` · `Nhân` · `Xem lại`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**. Không nhúng danh sách bước phân tích vào trang chính.

### NGHIỆM THU

- ≤32 từ.
- Lịch sử truy cập bằng một chạm.
- Không có điểm tổng, xếp hạng, chuỗi ngày bắt buộc hoặc nhãn năng lực.
- Tắt quyền hồ sơ thì không hiện mầm cây dựa trên dữ liệu cũ.

---

## 10. Bé – Soạn cặp

**File:** `web/app/(child)/chuan-bi-cap/page.tsx`.

### BỎ

- “Tập thử · Không báo cho ba mẹ” trên màn đang lựa chọn việc thật.
- “Danh sách mẫu, Lạc không biết thời khóa biểu của con…”
- “Ba mẹ đã giao việc soạn cặp. Con mở việc đó để lưu tiến độ…”
- “Tập thử không đánh dấu việc được giao.”
- Danh sách ba việc không phân cấp theo ngày.

### THAY BẰNG

```text
‹ Soạn cặp

         [Lạc ôm cặp 136 px]

┌──────────────────────────────┐
│ 🎒  Cặp hôm nay              │
│     ○ ○ ○ ○ ○           0/5  │
│                              │
│       [ Mở việc ]            │
└──────────────────────────────┘

📅 Việc khác                 2 ›

🧸 Tập thử
   Không báo ba mẹ
```

- Mặc định chọn việc cặp đúng hôm nay.
- Việc cũ và tương lai nằm sau “Việc khác”, luôn hiện ngày.
- Nếu không có việc thật, `Tập thử` trở thành CTA chính.
- Trong chế độ tập thử, giữ chip màu vàng xuyên suốt.
- Mỗi bước checklist có một hình đồ vật lớn 96 px: sách, vở, bút, cặp hoặc dấu kiểm.
- Chỉ hiện bước hiện tại và thanh năm chấm.

### CHỮ CÒN LẠI

`Soạn cặp` · `Cặp hôm nay` · `Mở việc` · `Việc khác` · `Tập thử` · `Không báo ba mẹ` · `Làm tiếp` · `Xong bước`.

### GỌN CHIỀU DÀI

Mục tiêu **≤844 px**.

### NGHIỆM THU

- ≤35 từ.
- Việc ngày 22/12 đứng trước 20/12 và 23/12 khi hôm nay là 22/12.
- Vào tập thử không cập nhật bất kỳ trạng thái việc thật nào.
- Hoàn tất checklist không tự tạo xác nhận của ba mẹ.

---

# C. Thành phần dùng chung cần tạo

Đặt trong `web/components/visual/`. Tái sử dụng `Icon.tsx`, `Lac.tsx`, `ui.tsx` hiện có.

| File mới | Props chính | Quy định |
|---|---|---|
| `StatusChip.tsx` | `status, size, iconOnly` | Một icon và tối đa ba từ |
| `BigNumberTile.tsx` | `value, label, icon, tone, selected, onClick` | Số 34 px, bấm để lọc |
| `StepDots.tsx` | `total, completed, current, size` | 3–7 chấm, có nhãn đọc màn hình |
| `ProgressBar.tsx` | `value, max, tone, showCount` | Cao 8–12 px, chỉ phản ánh tiến độ thực |
| `MascotSpeech.tsx` | `pose, text?, size, ageBand` | Tối đa một câu, tám từ |
| `IllustratedAction.tsx` | `illustration, label, variant, onClick, disabled` | Một hình lớn và một nhãn |
| `EmptyState.tsx` | `pose, title, action?` | Hình 120 px, không đoạn văn |
| `ListGroup.tsx` | `title, icon, count, items, initialLimit, renderItem` | Gấp mặc định, thêm năm hàng/lượt |
| `IconToggle.tsx` | `icon, label, checked, pending, onChange, info` | Công tắc và nút thông tin độc lập |
| `InfoSheet.tsx` | `title, children, open, onClose` | Focus trap, đóng bằng Escape, trả focus |
| `TaskVisualRow.tsx` | `task, role, showDate, priority, onOpen` | Hình đồ vật, tên, trạng thái, tiến độ |
| `ActivityChart.tsx` | `days, series, range, onSelectDay` | SVG responsive, có bảng thay thế |
| `GrowthPath.tsx` | `days, selectedDay, onSelectDay` | Bảy điểm hoạt động, không chấm năng lực |
| `visual.module.css` | CSS variables | Màu, kích thước, khoảng cách dùng chung |

### Tài sản hình ảnh

Bổ sung tại `web/public/illustrations/`:

- `bag.svg`, `book.svg`, `pencil.svg`, `notebook.svg`.
- `camera.svg`, `photo.svg`, `math-blocks.svg`.
- `shared-device.svg`, `private-device.svg`.
- `sprout.svg`, `leaf.svg`, `raised-hand.svg`.

Dùng cùng phong cách nét bo tròn, hai đến ba màu mỗi hình. Các emoji trong sơ đồ chỉ là ký hiệu minh họa cho lập trình viên.

`Lac.tsx` hiện có bốn pose `avatar`, `welcome`, `hint`, `success`. Dùng lại trước, bổ sung hình Lạc ôm cặp và chăm cây ở đợt hoàn thiện.

---

# D. Biểu đồ Tiến bộ

## D1. Phía ba mẹ

**Chỉ số chính là số lượt hoạt động học được ghi nhận theo ngày. Không quy đổi thành điểm.**

| Thuộc tính | Đặc tả |
|---|---|
| Loại | Biểu đồ cột chồng |
| Khung | Rộng 100%, cao 216 px |
| Mặc định | Bảy ngày gần nhất, gồm hôm nay |
| Trục X | Thứ hoặc `dd/MM` |
| Trục Y | Số nguyên, bắt đầu từ 0, tối đa bốn vạch |
| Cột | Rộng 24–30 px, bo đỉnh 6 px |
| Tự làm | Xanh ngọc `#0F766E` |
| Có gợi ý | Tím `#7651B5` |
| Chú thích | `Tự làm`, `Có gợi ý` |
| Chạm cột | Mở danh sách quan sát của ngày |
| 30 ngày | Cuộn ngang, giữ độ rộng cột tối thiểu 20 px |

**Nguồn dữ liệu hiện có**

- `GET /api/learning/[childId]/profile`
- `web/lib/api.ts:49–57`
- `web/lib/lesson.ts:146` — `uniqueHistory()`
- `web/server/learning/profile.ts:78–97`

Quy trình tổng hợp:

1. Lấy `uniqueHistory(profile.tracks)` để loại trùng `observation_id`.
2. Nhóm theo `local_day`.
3. Chọn đúng phạm vi bảy hoặc 30 ngày.
4. Dùng `support_level` và quy tắc hỗ trợ hiện hành để phân nhóm.
5. Các lượt chưa xác định mức hỗ trợ hiển thị riêng khi cần, không suy đoán thành tự làm.
6. Tổng cột phải bằng số bản ghi trong lịch sử với cùng bộ lọc.
7. Nếu hiển thị thống kê bằng chứng, dùng riêng `counted === true`, ghi nhãn `Lượt được tính`.

Không cộng `counts.n` với `counts.r`, vì đây không phải hai tập độc lập.

### Trạng thái đặc biệt

| Trạng thái | Hiển thị |
|---|---|
| Tắt quyền | Lạc và ổ khóa, `Đang tắt lưu` |
| Chưa có dữ liệu | Lạc bên chậu cây, `Chưa có hoạt động` |
| Ít dữ liệu | Hiện hoạt động thực có, không kết luận xu hướng |
| Lỗi mạng | Icon đám mây, `Thử lại` |
| Đổi trẻ/thu hồi quyền | Bỏ ngay toàn bộ đồ thị và dữ liệu cũ |

**Phân biệt quan trọng:** Biểu đồ hoạt động có thể hiển thị số lần đã ghi nhận khi được phép. Biểu đồ đánh giá năng lực vẫn chịu điều kiện B17. Cần cập nhật PH4 trước khi triển khai vì tài liệu hiện gắn biểu đồ với trạng thái đủ bằng chứng.

## D2. Phía bé

Dùng `GrowthPath` thay toàn bộ biểu đồ phân tích.

- Bảy nút hình mầm cây nối bằng đường cong SVG.
- Một ngày có hoạt động tương ứng một mầm.
- Không có hoạt động dùng vòng tròn trung tính.
- Hôm nay có viền xanh dương.
- Chạm mầm mở tối đa ba lượt gần nhất.
- Không dùng cây héo, mất sao, chuỗi ngày hoặc so sánh với bạn.
- Tôn trọng `prefers-reduced-motion`.

---

# E. Sửa lỗi dữ liệu

| Ưu tiên | Lỗi và nguyên nhân | File cần sửa | Cách sửa và nghiệm thu |
|---|---|---|---|
| P0 | Ba ô `1/1/1` nhưng tổng năm việc. `bucketOf()` trả `null` cho việc thông thường | `web/lib/overview.ts:10–34`, `phu-huynh/page.tsx` | Thêm nhóm `other`. Mỗi việc hợp lệ thuộc đúng một nhóm. Demo phải ra `1+1+1+2=5` |
| P0 | “Còn 2 yêu cầu khác” có thể gồm ngày khác | `overview.ts:41`, `phu-huynh/page.tsx:79–86` | Tách `needToday` và `carriedOver`, nhóm khác ngày ghi ngày cụ thể |
| P0 | “Luyện tập (0)” đọc `sessions` trên thiết bị | `phu-huynh/page.tsx:85–89,252`, `web/lib/api.ts`, `web/app/api/summary/[childId]/route.ts` | Trong API mode, bỏ số đếm cục bộ. Nếu cần đếm phiên học thật, bổ sung aggregate phía server theo trẻ và ngày, kiểm quyền. Khi chưa có nguồn thì ẩn số |
| P0 | 17 lượt ở tổng hợp lệch số lịch sử | `_components/ProgressSummary.tsx:96–100`, `ProfileView.tsx:142–163` | Dùng cùng selector cho biểu đồ, tổng và lịch sử. Tách rõ lượt hoạt động và lượt được tính |
| P1 | Nhà bé ưu tiên việc dở hôm qua | `web/lib/child-home.ts:6–13` | Lọc việc mở hôm nay trước, rồi mới xét trạng thái; việc cũ chuyển nhóm riêng |
| P1 | Số việc Nhà bé gồm cả quá hạn | `web/lib/child-home.ts:13`, `(child)/page.tsx:17–18` | Thêm `todayOpenCount()`, chỉ đếm `dueDate === today` và trạng thái mở |
| P1 | Danh sách 23 việc trùng tên | `(child)/viec-hom-nay/page.tsx:19–26` | Gấp nhóm, sắp ngày giảm dần, hiện năm việc/lượt, luôn hiện ngày việc cũ |
| P1 | Soạn cặp ưu tiên sai ngày | `(child)/chuan-bi-cap/page.tsx:21` | Sắp đúng hôm nay trước, việc cũ và tương lai xếp riêng |
| P1 | Của tớ lặp thông báo thiếu dữ liệu | `ProfileView.tsx`, `(child)/tien-bo/page.tsx` | Tách giao diện trẻ khỏi danh sách phân tích của phụ huynh |

### Quy tắc chọn việc mới cho Nhà bé

```text
1. Đang làm hôm nay, chưa tạm nghỉ
2. Tạm nghỉ hôm nay
3. Đã giao hôm nay
4. Việc cũ còn mở, có nhãn ngày thật
5. Không có việc → trạng thái trống
```

Việc đã tự báo chuyển vào nhóm chờ ba mẹ. Không đưa việc tương lai lên thẻ ưu tiên.

**Lưu ý cho lập trình viên:** `web/tests/child-home.test.ts` hiện có test yêu cầu ngày sớm hơn được chọn trước. Phải cập nhật quyết định BE02 và sửa test theo quy tắc mới, giữ thêm ca kiểm tra việc tương lai, việc cũ, nháp và hủy.

Không bật `PROFILE_RULE.enabled` để làm đẹp biểu đồ. Không chỉnh seed nhằm che lỗi đếm.

---

# F. Chỉnh `docs/23-chia-task.md`

Số dòng dưới đây theo phiên bản đang có trong workspace.

## F1. Phía ba mẹ

| Mục | Dòng | Nội dung cần viết lại |
|---|---:|---|
| PH1 | 562–566 | Header một hàng, avatar + tên + đổi trẻ + menu. Chốt size số, icon và giới hạn chữ |
| PH2 | 571–579 | Đổi thứ tự thành ba ô số → một yêu cầu → danh sách → hoạt động gấp |
| PH2 | 583–587 | Thêm nhóm còn lại, tách yêu cầu khác ngày, bỏ yêu cầu viết bản tin dài |
| PH3 | 592–596 | Hai mẫu hình, carousel gần đây, preview theo yêu cầu, CTA `Giao việc` |
| PH4 | 601–611 | Phân biệt biểu đồ hoạt động với đánh giá B17. Bỏ danh sách câu tóm tắt mặc định |
| PH5 | 616–618 | Quyền dùng toggle và `ⓘ`; xóa dữ liệu mở màn riêng; giao máy bằng hai hình |
| Bảng kiểm PH | 621–634 | Bổ sung ngân sách chữ, chiều cao, kiểm số đếm và vị trí CTA |

## F2. Phía bé

| Mục | Dòng | Nội dung cần viết lại |
|---|---:|---|
| BE01 | 661–671 | Chuẩn hóa kích thước hình, nút, chấm tiến độ và màu |
| BE02 | 672–699 | Thay sơ đồ Nhà, sửa quy tắc ưu tiên ngày ở dòng 697 |
| BE03 | 701 | Lạc 128–144 px ở màn chính, tối đa 64 px trong danh sách |
| BE04 | 703–705 | Thoại tối đa tám từ, bỏ câu chỉ dẫn lặp nút |
| BE05 | 708–721 | Một CTA camera, hai lựa chọn phụ, xác nhận đề ngắn |
| BE06 | 726–744 | Nhóm việc theo ngày, lịch sử gấp, tiến độ trực quan, tách tập thử |
| BE07 | 745–755 | Phân biệt `Gọi người lớn` và `Gửi yêu cầu` bằng icon, trạng thái gửi thực |
| BE08 | 760–776 | Khung học chỉ có một câu hỏi, một nhóm tương tác và một CTA |
| BE09 | 777 | Minh họa dữ kiện đã kiểm tra, không biểu diễn đáp án chưa trả lời |
| BE10 | 779–787 | Giữ ca mẫu, dùng ký hiệu phép tính lớn và hình đồ vật |
| BE11 | 788 | Phản hồi một câu, tối đa tám từ mỗi lượt |
| BE12 | 790 | Lạc ăn mừng ngắn, một nút `Tiếp tục` |
| BE13 | 792–798 | Giữ cờ thử nghiệm, không thêm nội dung vào luồng mặc định |
| BE14 | 803–811 | Thay danh sách bước bằng đường mầm cây, lịch sử trên đầu |
| BE15 | 813 | Thư ba mẹ dạng phong bì, chỉ mở nội dung khi chạm |
| BE16 | 815–825 | Thêm bảng đối chiếu icon, trạng thái, số đếm giữa hai vai |
| BE17 | 826 | Giữ giọng nói tùy chọn, không phụ thuộc âm thanh để hiểu thao tác |
| BE18 | 829–850 | Bổ sung kiểm ngân sách chữ, chiều cao, một CTA và vùng cuộn nội bộ |

## F3. Ngân sách chữ đưa vào bảng kiểm

| Màn | Tối đa từ | Chiều cao tối đa mặc định |
|---|---:|---:|
| PH – Hôm nay | 65 | 1.000 px |
| PH – Tiến bộ | 55 | 950 px |
| PH – Giao việc | 45 | 900 px |
| PH – Gia đình | 45 | 900 px |
| PH – Giao máy | 32 | 844 px |
| Bé – Nhà | 40 | 844 px |
| Bé – Hỏi bài | 24 | 844 px |
| Bé – Việc | 50 | 1.050 px |
| Bé – Của tớ | 32 | 844 px |
| Bé – Soạn cặp | 35 | 844 px |

### Quy tắc kiểm tự động đề xuất

- Đếm từ hiển thị bằng cách tách khoảng trắng, gồm cả thanh điều hướng, dùng cùng bộ dữ liệu demo.
- Không tính nội dung đã gấp, `aria-label`, văn bản dành riêng cho trình đọc màn hình.
- Nút ≤3 từ, tiêu đề ≤6 từ, mô tả ≤10 từ và một dòng.
- Tối đa một CTA chính trên mỗi trạng thái.
- Không có đoạn văn hướng dẫn dài hơn 12 từ.
- Đo `scrollHeight` của phần tử thực sự cuộn, gồm `.shell .main` phía bé.
- Kiểm 360 × 780, 390 × 844 và 1280 × 800.
- Chữ 200% được phép tăng chiều cao để bảo toàn khả năng đọc.
- Đề toán, nội dung người dùng, thông báo đồng ý và xác nhận xóa phải giữ đủ nghĩa. Giới hạn chữ áp dụng cho giao diện mặc định.

---

# G. Thứ tự triển khai — 3 đợt

Quy ước đường dẫn dưới đây tính từ `web/`. File mới đánh dấu `+`.

## Đợt 1 — Nền tảng và sửa dữ liệu

**Mục tiêu:** chốt logic đếm, bộ thành phần và dữ liệu biểu đồ trước khi sửa màn.

| Người | Sở hữu file | Công việc |
|---|---|---|
| Dev A | `app/globals.css`, `components/Icon.tsx`, `components/visual/visual.module.css`+, `StatusChip.tsx`+, `BigNumberTile.tsx`+, `IconToggle.tsx`+, `InfoSheet.tsx`+ | Hệ màu, cỡ chữ, trạng thái và cài đặt |
| Dev B | `components/Lac.tsx`, `components/visual/StepDots.tsx`+, `ProgressBar.tsx`+, `MascotSpeech.tsx`+, `IllustratedAction.tsx`+, `TaskVisualRow.tsx`+, `ListGroup.tsx`+, `EmptyState.tsx`+, `public/illustrations/*` | Thành phần trực quan, hình ảnh |
| Dev C | `lib/overview.ts`, `lib/child-home.ts`, `lib/activity-series.ts`+, `lib/api.ts`, `app/api/summary/[childId]/route.ts`, `tests/child-home.test.ts`, `tests/activity-series.test.ts`+ | Sửa số đếm, ưu tiên ngày và selector biểu đồ |

**Điều kiện chuyển đợt:** Test selector đạt, thống nhất props, không còn trường hợp dữ liệu chưa tải được hiển thị thành 0.

## Đợt 2 — Thay giao diện 10 màn

| Người | Sở hữu file | Màn phụ trách |
|---|---|---|
| Dev A | `app/phu-huynh/layout.tsx`, `page.tsx`, `parent.module.css`, `giao-viec/page.tsx`, `ho-so/page.tsx`, `giao-may/page.tsx`, `_components/consent.tsx`, `HandOver.tsx`, `DeletionPanel.tsx`, `ChildAccountPanel.tsx`, `app/vao/page.tsx` | Hôm nay, Giao việc, Gia đình, Giao máy |
| Dev B | `app/(child)/page.tsx`, `layout.tsx`, `hoi-bai/page.tsx`, `hoi-bai/flow.ts`, `viec-hom-nay/page.tsx`, `chuan-bi-cap/page.tsx`, `components/ChildShell.tsx` | Nhà, Hỏi bài, Việc, Soạn cặp |
| Dev C | `app/phu-huynh/tien-bo/page.tsx`, `_components/ProgressSummary.tsx`, `app/(child)/tien-bo/page.tsx`, `components/ProfileView.tsx`, `ChildHistory.tsx`, `visual/ActivityChart.tsx`+, `visual/GrowthPath.tsx`+ | Tiến bộ cả hai vai |

Mỗi người thêm CSS module riêng trong thư mục mình sở hữu. Không cùng sửa `globals.css` trong đợt này.

**Điều kiện chuyển đợt:** Đủ 10 màn, đạt ngân sách chữ, đúng một CTA, kiểm được bằng dữ liệu demo 36 việc.

## Đợt 3 — Kiểm thử, tinh chỉnh và tài liệu

| Người | Sở hữu file | Công việc |
|---|---|---|
| Dev A | `tests/parent-ux.spec.ts`+, các file PH đã sở hữu, `docs/23-chia-task.md` | Kiểm ba giây, số đếm, quyền, giao máy, cập nhật toàn bộ tài liệu |
| Dev B | `tests/child-ux.spec.ts`+, các file bé đã sở hữu, `public/illustrations/*` | Kiểm trẻ 8–9 và 10–12, thao tác, hình ảnh, cuộn |
| Dev C | `tests/profile-ux.spec.ts`+, `tests/overview-counts.test.ts`+, các file tiến bộ đã sở hữu, `docs/reports/demo-lich-su.md`, `.harness/config.json` | Kiểm biểu đồ, thu hồi quyền, đối chiếu dữ liệu, đăng ký kiểm thử |

Các file `.spec.ts` là đề xuất kiểm thử trình duyệt, cần đặt theo cấu hình runner thực tế của dự án.

### Cổng nghiệm thu cuối

- [ ] Chụp lại đủ 10 màn với cùng dữ liệu demo.
- [ ] Không màn mặc định nào dài quá 1,5 viewport.
- [ ] Không có hai CTA chính cạnh tranh.
- [ ] Không có thanh hành động che trường nhập hoặc phần tử đang focus.
- [ ] Tổng việc, bộ lọc và danh sách khớp nhau.
- [ ] Không hiển thị số liệu của trẻ trước khi đổi hồ sơ.
- [ ] Bé tự báo và ba mẹ xác nhận có icon, màu, trạng thái riêng.
- [ ] Không lộ đáp án, không điểm tổng, không xếp hạng.
- [ ] Chạy typecheck, test ứng dụng và kiểm thử trình duyệt.
- [ ] Quan sát thực tế theo B01 với quy trình đồng ý phù hợp.

---

**Ưu tiên sửa đầu tiên:** PH – Tiến bộ, Bé – Của tớ và Bé – Việc. Đây là ba màn có vấn đề cấu trúc nghiêm trọng nhất. Tiếp theo là PH – Hôm nay và PH – Gia đình.

Bản đặc tả đề xuất thay đổi cách trình bày và một số quy tắc ưu tiên hiện hành của PH4, BE02 và BE14. Phạm vi hồ sơ Toán B17 vẫn cần quyết định sản phẩm theo `docs/09-decisions-and-open-questions.md`. Các chỉ tiêu UX trên là mục tiêu nghiệm thu đề xuất, chưa phải kết quả thử nghiệm với người dùng thật.
