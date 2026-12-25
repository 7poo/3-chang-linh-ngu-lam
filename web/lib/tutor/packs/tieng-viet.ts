// Tiếng Việt lớp 3–5. Chưa có giáo viên duyệt. Bài văn: chỉ gợi ý, không viết hộ.
import { choice, flow, mini, pack, see, sentence, step, table, tap } from "./make.ts";

const ABC = (id: string, text: string, quotes: string[]) => sentence(id, text, quotes.map((q, i) => [`p${i}`, q, "ABC"[i] ?? "D"]));

export const vietnamese = [
  pack("chu-ngu-vi-ngu", "tieng-viet", "Chủ ngữ và vị ngữ", [
    "Chủ ngữ và vị ngữ là gì?", "Làm sao tìm chủ ngữ", "Cách xác định vị ngữ", "Tìm chủ ngữ vị ngữ trong câu thế nào", "Chủ vị là gì",
  ], [["chủ ngữ", "vị ngữ", "chủ vị"]], {
    boards: [sentence("mau", "Con mèo đang ngủ trên ghế.", [["chu", "Con mèo", "chủ ngữ"], ["vi", "đang ngủ trên ghế", "vị ngữ"]]), ABC("thu", "Bạn Lan tưới cây ngoài sân.", ["Bạn Lan", "tưới cây ngoài sân"])],
    steps: [
      step("ai", "Câu nói về ai", "Đọc câu: Con mèo đang ngủ trên ghế. Câu này đang nói về ai, con gì?", "Tìm nhân vật chính của câu, cái mà cả câu kể về.", {
        board: see("mau", ["text"]),
        ask: choice("Câu nói về con gì?", "Con mèo", [
          ["Cái ghế", "Ghế chỉ là chỗ mèo nằm thôi."], ["Đang ngủ", "Đó là việc làm, chưa phải con gì."],
        ], ["Ai đang ngủ?", "Con vật kêu meo meo."]),
        after: { say: "Phần trả lời câu hỏi ai, con gì, cái gì là chủ ngữ.", board: see("mau", ["chu"]) },
      }),
      step("lam", "Nó làm gì", "Biết con mèo rồi, mình hỏi tiếp: con mèo làm gì? Phần trả lời đó là vị ngữ.", "Vị ngữ kể việc làm, đặc điểm, hoặc cho biết là ai, là gì.", {
        board: see("mau", ["chu"]),
        ask: choice("Con mèo làm gì?", "đang ngủ trên ghế", [
          ["Con mèo", "Đó là chủ ngữ mình vừa tìm rồi."], ["trên", "Một chữ này chưa nói được mèo làm gì."],
        ], ["Lấy cả phần sau chữ mèo.", "Phần đó bắt đầu bằng chữ đang."]),
        after: { board: see("mau", ["vi"]) },
      }),
      step("thu", "Con thử một câu", "Giờ câu mới: Bạn Lan tưới cây ngoài sân. Con hỏi: ai tưới cây?", "Đặt câu hỏi ai trước, phần trả lời là chủ ngữ.", {
        board: see("thu", ["text", "p0", "p1"]),
        ask: tap("Chạm vào chủ ngữ", "thu", ["p0", "p1"], ["p0"], ["Ai là người làm việc?", "Đó là tên một bạn."]),
        help: { example: mini("Câu: Chim hót.", "Con gì hót? Chim là chủ ngữ.", "Chim làm gì? Hót là vị ngữ.") },
      }),
    ],
    recap: "Chủ ngữ trả lời Ai, Con gì, Cái gì. Vị ngữ trả lời Làm gì, Thế nào, Là gì.",
  }),

  pack("danh-tu", "tieng-viet", "Danh từ", [
    "Danh từ là gì?", "Làm sao biết từ nào là danh từ", "Cho con ví dụ danh từ", "Tìm danh từ trong câu thế nào",
  ], [["danh từ"]], {
    boards: [ABC("cau", "Em bé cầm quả bóng đỏ.", ["Em bé", "cầm", "quả bóng", "đỏ"])],
    steps: [
      step("ten", "Từ gọi tên", "Trong phòng con có bàn, sách, mẹ. Những từ gọi tên người, vật như thế là danh từ.", "Cái gì con gọi tên được thì từ đó thường là danh từ.", {
        ask: choice("Từ nào là danh từ?", "bút", [
          ["chạy", "Chạy là việc làm, đó là động từ."], ["xanh", "Xanh tả màu, đó là tính từ."],
        ], ["Từ nào chỉ một đồ vật?", "Con dùng nó để viết."]),
      }),
      step("nhieu", "Không chỉ đồ vật", "Danh từ còn gọi hiện tượng như mưa, nắng, và đơn vị như ngày, con, cái.", "Người, vật, hiện tượng, đơn vị đều có thể là danh từ.", {
        ask: choice("Từ nào chỉ hiện tượng?", "cơn bão", [
          ["học bài", "Đó là việc con làm."], ["chăm chỉ", "Đó là tính nết của một người."],
        ], ["Cái gì xảy ra ngoài trời?", "Nó có gió rất to và mưa."]),
      }),
      step("tim", "Tìm trong câu", "Đọc câu: Em bé cầm quả bóng đỏ. Con tìm hai phần gọi tên người và vật.", "Hỏi: trong câu có ai, có cái gì?", {
        board: see("cau", ["text", "p0", "p1", "p2", "p3"]),
        ask: tap("Chạm hai danh từ", "cau", ["p0", "p1", "p2", "p3"], ["p0", "p2"], ["Một phần chỉ người, một phần chỉ đồ chơi.", "Ai cầm? Cầm cái gì?"]),
      }),
    ],
    recap: "Danh từ là từ chỉ người, vật, hiện tượng, đơn vị.",
  }),

  pack("dong-tu", "tieng-viet", "Động từ", [
    "Động từ là gì?", "Làm sao biết từ nào là động từ", "Cho con ví dụ động từ", "Tìm động từ trong câu thế nào",
  ], [["động từ"]], {
    boards: [ABC("cau", "Bà kể chuyện, bé lắng nghe.", ["Bà", "kể", "bé", "lắng nghe"])],
    steps: [
      step("lam", "Từ chỉ việc làm", "Sáng con thức dậy, đánh răng, đi học. Những từ chỉ việc làm ấy là động từ.", "Cái gì con làm được bằng người thì thường là động từ.", {
        ask: choice("Từ nào là động từ?", "nhảy dây", [
          ["sân trường", "Đó là tên một nơi, là danh từ."], ["vui vẻ", "Từ này tả tâm trạng ra sao."],
        ], ["Từ nào là việc con làm lúc ra chơi?", "Chân con bật lên qua sợi dây."]),
      }),
      step("trong", "Việc diễn ra bên trong", "Có việc không nhìn thấy như nhớ, lo, thích. Chúng chỉ trạng thái và cũng là động từ.", "Con nhớ bà, con thích vẽ. Nhớ và thích là động từ.", {
        ask: choice("Trong câu Em nhớ bà, động từ là gì?", "nhớ", [
          ["Em", "Em là người, là từ gọi người."], ["bà", "Bà cũng là từ gọi người."],
        ], ["Từ nào nói điều em đang cảm thấy?", "Từ đứng giữa câu."]),
      }),
      step("tim", "Tìm trong câu", "Đọc câu: Bà kể chuyện, bé lắng nghe. Ai đang làm việc gì?", "Hỏi: bà làm gì, bé làm gì?", {
        board: see("cau", ["text", "p0", "p1", "p2", "p3"]),
        ask: tap("Chạm hai động từ", "cau", ["p0", "p1", "p2", "p3"], ["p1", "p3"], ["Một việc của bà, một việc của bé.", "Miệng bà làm gì? Tai bé làm gì?"]),
      }),
    ],
    recap: "Động từ là từ chỉ hoạt động hoặc trạng thái của người, vật.",
  }),

  pack("tinh-tu", "tieng-viet", "Tính từ", [
    "Tính từ là gì?", "Làm sao biết từ nào là tính từ", "Cho con ví dụ tính từ", "Tìm tính từ trong câu thế nào",
  ], [["tính từ"]], {
    boards: [ABC("cau", "Cây bàng cao tỏa bóng mát.", ["Cây bàng", "cao", "tỏa bóng", "mát"])],
    steps: [
      step("ta", "Từ để tả", "Quả cam tròn, vàng, ngọt. Những từ tả hình dáng, màu sắc, mùi vị là tính từ.", "Hỏi vật đó thế nào, câu trả lời thường là tính từ.", {
        ask: choice("Từ nào là tính từ?", "mềm mại", [
          ["con thỏ", "Đó là tên con vật."], ["gặm cỏ", "Đó là việc con vật làm."],
        ], ["Từ nào cho biết sờ vào thấy thế nào?", "Lông thỏ sờ vào ra sao?"]),
      }),
      step("tinh", "Tả cả tính nết", "Người cũng có đặc điểm: hiền, chăm chỉ, nhanh nhẹn. Đó cũng là tính từ.", "Tính nết là một kiểu đặc điểm.", {
        ask: choice("Câu Bạn Nam rất hiền, tính từ là gì?", "hiền", [
          ["Nam", "Nam là tên bạn ấy."], ["rất", "Rất chỉ mức độ, chưa tả được gì."],
        ], ["Bạn Nam thế nào?", "Từ đứng ở cuối câu."]),
      }),
      step("tim", "Tìm trong câu", "Đọc câu: Cây bàng cao tỏa bóng mát. Từ nào tả cây, từ nào tả bóng?", "Hỏi: cây thế nào, bóng thế nào?", {
        board: see("cau", ["text", "p0", "p1", "p2", "p3"]),
        ask: tap("Chạm hai tính từ", "cau", ["p0", "p1", "p2", "p3"], ["p1", "p3"], ["Một từ về chiều cao, một từ về cảm giác.", "Cây thế nào? Bóng thế nào?"]),
      }),
    ],
    recap: "Tính từ là từ tả đặc điểm, tính chất của người, vật, hoạt động.",
  }),

  pack("tu-dong-nghia", "tieng-viet", "Từ đồng nghĩa", [
    "Từ đồng nghĩa là gì?", "Đồng nghĩa là sao", "Tìm từ đồng nghĩa thế nào", "Cho con ví dụ từ đồng nghĩa",
  ], [["đồng nghĩa"]], {
    boards: [table("cap", "Bảng cặp từ gần nghĩa", ["Từ", "Gần nghĩa"], [["cham", "chăm chỉ", "siêng năng"], ["to", "to", "lớn"], ["vui", "vui", "mừng"]])],
    steps: [
      step("giong", "Khác chữ, giống nghĩa", "Mẹ khen con chăm chỉ, cô khen con siêng năng. Hai lời khen đó thế nào với nhau?", "Đổi từ này sang từ kia, ý câu gần như giữ nguyên.", {
        ask: choice("Chăm chỉ và siêng năng thế nào?", "Nghĩa giống nhau", [
          ["Nghĩa ngược nhau", "Ngược với chăm chỉ là lười biếng cơ."], ["Không liên quan", "Cả hai đều khen người chịu làm việc."],
        ], ["Hai lời khen có khác ý không?", "Cả hai đều nói con chịu khó."]),
        after: { say: "Những từ nghĩa giống hoặc gần giống nhau là từ đồng nghĩa.", board: see("cap", ["head", "cham", "to", "vui"]) },
      }),
      step("thu", "Thử đổi chỗ", "Muốn kiểm tra, con thay từ này bằng từ kia trong câu. Ý không đổi nhiều là được.", "Ngôi nhà to đổi thành ngôi nhà lớn, ý vẫn vậy.", {
        board: see("cap", ["to"], ["to"]),
        ask: choice("Từ nào đồng nghĩa với đẹp?", "xinh", [
          ["xấu", "Xấu có nghĩa ngược lại với đẹp."], ["cao", "Cao nói về chiều, không nói đẹp."],
        ], ["Bé gái đáng yêu thường được khen là gì?", "Từ bắt đầu bằng chữ x."]),
      }),
      step("chon", "Chọn từ hợp câu", "Đồng nghĩa nhưng không phải lúc nào cũng thay được. Con chọn từ hợp nhất nhé.", "Có từ trang trọng hơn, có từ thân mật hơn.", {
        ask: choice("Lời mời bà ăn cơm, chọn từ nào?", "Cháu mời bà xơi cơm", [
          ["Bà đớp cơm đi", "Từ này dùng cho con vật, nói với bà là vô lễ."], ["Bà chén đi", "Từ này suồng sã, không hợp với bà."],
        ], ["Với người lớn mình nói lễ phép.", "Câu có chữ mời."]),
      }),
    ],
    recap: "Từ đồng nghĩa có nghĩa giống hoặc gần giống. Chọn từ hợp người, hợp cảnh.",
  }),

  pack("tu-trai-nghia", "tieng-viet", "Từ trái nghĩa", [
    "Từ trái nghĩa là gì?", "Trái nghĩa là sao", "Tìm từ trái nghĩa thế nào", "Cho con ví dụ từ trái nghĩa",
  ], [["trái nghĩa"]], {
    boards: [table("cap", "Bảng cặp từ ngược nghĩa", ["Từ", "Ngược lại"], [["cao", "cao", "thấp"], ["som", "sớm", "muộn"], ["mo", "mở", "đóng"]])],
    steps: [
      step("nguoc", "Hai đầu ngược nhau", "Đèn có bật thì có tắt. Hai từ nghĩa ngược nhau gọi là từ trái nghĩa.", "Cái này ở đầu bên này, cái kia ở đầu bên kia.", {
        ask: choice("Từ nào trái nghĩa với nóng?", "lạnh", [
          ["ấm", "Ấm vẫn gần với nóng, chưa ngược hẳn."], ["to", "To nói về cỡ, không nói nhiệt độ."],
        ], ["Nước đá cho con cảm giác gì?", "Từ bắt đầu bằng chữ l."]),
        after: { board: see("cap", ["head", "cao", "som", "mo"]) },
      }),
      step("cung", "Phải cùng một loại", "Cặp trái nghĩa nói về cùng một điều: cùng chiều cao, cùng thời gian. Khác loại thì không ghép.", "Cao đi với thấp vì cùng nói chiều cao.", {
        board: see("cap", undefined, ["cao", "som"]),
        ask: choice("Trái nghĩa với sớm là gì?", "muộn", [
          ["nhanh", "Nhanh nói tốc độ, sớm nói giờ giấc."], ["sáng", "Sáng là buổi, chưa ngược với sớm."],
        ], ["Đi học không kịp giờ là đi thế nào?", "Từ bắt đầu bằng chữ m."]),
      }),
      step("tu", "Trong câu tục ngữ", "Ông bà hay nói: Gần mực thì đen, gần đèn thì sáng. Câu này đặt hai thứ ngược nhau.", "Đặt ngược nhau để người nghe thấy rõ sự khác.", {
        ask: choice("Cặp trái nghĩa trong câu là gì?", "đen và sáng", [
          ["mực và đèn", "Đó là hai đồ vật, không ngược nghĩa nhau."], ["gần và thì", "Hai từ này không ngược nhau."],
        ], ["Tìm hai từ tả màu, ánh sáng.", "Một từ tối, một từ rực."]),
      }),
    ],
    recap: "Từ trái nghĩa có nghĩa ngược nhau trên cùng một điều.",
  }),

  pack("so-sanh", "tieng-viet", "Phép so sánh", [
    "Phép so sánh là gì?", "Biện pháp so sánh là gì", "Đặt câu so sánh thế nào", "Tìm hình ảnh so sánh trong câu", "So sánh là gì trong tiếng Việt",
  ], [["phép so sánh", "biện pháp so sánh", "câu so sánh", "hình ảnh so sánh", "so sánh là gì", "từ so sánh", "so sánh và nhân hóa"]], {
    not: ["phân số", "số thập phân", "so sánh hai số", "lớn hơn", "bé hơn"],
    boards: [sentence("mau", "Trăng tròn như quả bóng.", [["a", "Trăng", "được so sánh"], ["tu", "như", "từ so sánh"], ["b", "quả bóng", "đem ra so"]]), ABC("thu", "Lá bàng đỏ như lửa.", ["Lá bàng", "như", "lửa"])],
    steps: [
      step("giong", "Thấy điểm giống", "Đêm rằm, con nhìn trăng và nhớ quả bóng. Hai thứ giống nhau ở chỗ nào?", "Con nghĩ về hình dáng của trăng và bóng.", {
        ask: choice("Trăng giống quả bóng ở đâu?", "Cùng tròn", [
          ["Cùng biết nảy", "Trăng đâu có nảy được."], ["Cùng nằm trên sân", "Trăng ở trên trời mà."],
        ], ["Nhìn hình dáng hai thứ.", "Không có góc cạnh nào."]),
      }),
      step("phan", "Ba phần chính", "Câu: Trăng tròn như quả bóng. Có vật được tả, từ so sánh, và vật đem ra so.", "Trăng được tả, quả bóng giúp con hình dung.", {
        board: see("mau", ["text", "a", "b"]),
        ask: choice("Từ so sánh trong câu là gì?", "như", [
          ["tròn", "Tròn là điểm giống nhau."], ["Trăng", "Trăng là vật được tả."],
        ], ["Từ đứng ngay trước quả bóng.", "Từ có ba chữ cái."]),
        after: { say: "Ngoài như, còn có là, giống, tựa, hơn, kém.", board: see("mau", ["tu"]) },
      }),
      step("thu", "Con tìm thử", "Câu mới: Lá bàng đỏ như lửa. Vật nào được đem ra so?", "Vật đem ra so đứng sau từ như.", {
        board: see("thu", ["text", "p0", "p1", "p2"]),
        ask: tap("Chạm vào vật đem ra so", "thu", ["p0", "p1", "p2"], ["p2"], ["Nhìn phía sau chữ như.", "Thứ đó nóng và đỏ."]),
        help: { example: mini("Bé cười tươi như hoa.", "Được tả: bé cười. Đem ra so: hoa.") },
      }),
    ],
    recap: "So sánh là đối chiếu hai thứ có điểm giống, thường có từ như, là, giống, hơn.",
  }),

  pack("nhan-hoa", "tieng-viet", "Phép nhân hóa", [
    "Nhân hóa là gì?", "Biện pháp nhân hóa là gì", "Đặt câu nhân hóa thế nào", "Tìm câu có nhân hóa",
  ], [["nhân hóa"]], {
    not: ["so sánh"],
    boards: [sentence("mau", "Chị gió thì thầm với hàng cây.", [["goi", "Chị", "gọi như người"], ["lam", "thì thầm", "việc của người"]]), ABC("thu", "Ông mặt trời cười tươi.", ["Ông", "mặt trời", "cười tươi"])],
    steps: [
      step("nguoi", "Vật mà như người", "Trong truyện, con nghe gió thì thầm, hoa mỉm cười. Ai mới thật sự biết thì thầm?", "Thì thầm là nói nhỏ bằng miệng.", {
        ask: choice("Ai thật sự biết thì thầm?", "Con người", [
          ["Cơn gió", "Gió chỉ thổi, không nói thật được."], ["Cái cây", "Cây không có miệng để nói."],
        ], ["Ai có miệng và biết nói?", "Con cũng làm được."]),
        after: { say: "Tả vật bằng từ vốn dùng cho người gọi là nhân hóa." },
      }),
      step("cach", "Nhận ra hai cách", "Câu: Chị gió thì thầm với hàng cây. Gió được gọi là chị, lại còn biết thì thầm.", "Một là gọi vật như gọi người. Hai là cho vật làm việc của người.", {
        board: see("mau", ["text", "goi", "lam"]),
        ask: choice("Gọi gió là chị để làm gì?", "Cho gió gần gũi", [
          ["Cho biết gió là người", "Gió vẫn là gió, chỉ được tả như người."], ["Cho câu dài ra", "Mục đích là cho hay và thân thiết."],
        ], ["Con gọi chị khi thấy thân hay lạ?", "Cách gọi đó ấm áp hơn."]),
      }),
      step("thu", "Con tìm thử", "Câu mới: Ông mặt trời cười tươi. Phần nào là việc chỉ người mới làm?", "Tìm hành động mà mặt con làm được khi vui.", {
        board: see("thu", ["text", "p0", "p1", "p2"]),
        ask: tap("Chạm vào việc của người", "thu", ["p0", "p1", "p2"], ["p2"], ["Đó là một hành động.", "Khi vui con làm gì?"]),
        help: { example: mini("Bác trống nằm im trên giá.", "Trống được gọi là bác: đó là nhân hóa.") },
      }),
    ],
    recap: "Nhân hóa là gọi hoặc tả vật bằng từ dùng cho người, làm vật gần gũi, sinh động.",
  }),

  pack("dau-phay", "tieng-viet", "Dấu phẩy", [
    "Dấu phẩy dùng để làm gì?", "Khi nào dùng dấu phẩy", "Cách đặt dấu phẩy trong câu", "Đặt dấu phẩy ở đâu",
  ], [["dấu phẩy"]], {
    not: ["thập phân"],
    boards: [ABC("ke", "Mẹ mua cam táo và chuối.", ["cam", "táo", "chuối"]), sentence("trang", "Sáng nay, em đến lớp sớm.", [["tn", "Sáng nay", "lúc nào"], ["chinh", "em đến lớp sớm", "ai làm gì"]])],
    steps: [
      step("ke", "Kể nhiều thứ", "Khi kể nhiều thứ liền nhau, mình ngăn chúng bằng dấu phẩy. Đọc đến đó nghỉ một chút.", "Không có dấu phẩy thì các tên dính vào nhau, khó đọc.", {
        board: see("ke", ["text", "p0", "p1", "p2"]),
        ask: choice("Mẹ mua cam táo và chuối. Đặt phẩy ở đâu?", "Sau chữ cam", [
          ["Sau chữ Mẹ", "Mẹ là người mua, không phải món được kể."], ["Sau chữ và", "Chữ và đã nối hai món rồi."],
        ], ["Ngăn hai món không có chữ và.", "Giữa cam và táo."]),
        after: { write: "Mẹ mua cam, táo và chuối." },
      }),
      step("lucnao", "Phần nói lúc nào", "Câu: Sáng nay, em đến lớp sớm. Phần nói lúc nào, ở đâu đứng đầu thì thêm dấu phẩy sau nó.", "Phần thêm vào đầu câu được ngăn với phần chính.", {
        board: see("trang", ["text", "chinh", "tn"]),
        ask: tap("Chạm vào phần nói lúc nào", "trang", ["tn", "chinh"], ["tn"], ["Phần nào trả lời câu hỏi khi nào?", "Đó là hai chữ đầu câu."]),
      }),
      step("thu", "Con thử đặt", "Thêm một câu nhé: Ngoài vườn hoa nở rộ. Con nghĩ dấu phẩy đứng đâu?", "Tìm phần nói ở đâu rồi ngăn nó ra.", {
        ask: choice("Chọn câu đặt dấu đúng", "Ngoài vườn, hoa nở rộ.", [
          ["Ngoài, vườn hoa nở rộ.", "Ngoài vườn phải đi liền nhau, chỉ chỗ nào đó."], ["Ngoài vườn hoa nở, rộ.", "Nở rộ là một cụm, đừng tách ra."],
        ], ["Phần nào nói ở đâu?", "Ngăn sau hai chữ chỉ nơi chốn."]),
      }),
    ],
    recap: "Dấu phẩy ngăn các thứ được kể liền nhau và ngăn phần phụ đầu câu với phần chính.",
  }),

  pack("hoi-nga", "tieng-viet", "Mẹo dấu hỏi, ngã", [
    "Phân biệt dấu hỏi dấu ngã thế nào?", "Khi nào viết dấu hỏi khi nào viết dấu ngã", "Mẹo hỏi ngã", "Con hay viết sai hỏi ngã",
  ], [["hỏi ngã", "dấu hỏi dấu ngã", "dấu ngã", "hỏi hay ngã"]], {
    boards: [table("nhom", "Hai nhóm thanh đi cùng nhau trong từ láy", ["Đi với hỏi", "Đi với ngã"], [["ngang", "không dấu", "huyền"], ["sac", "sắc", "nặng"], ["hoi", "hỏi", "ngã"]])],
    steps: [
      step("lay", "Mẹo cho từ láy", "Mẹo này dùng cho từ láy, là từ có tiếng lặp âm như vui vẻ. Thanh hai tiếng hay đi theo nhóm.", "Từ láy nghe lặp lại: vui vẻ, lạnh lẽo.", {
        ask: choice("Từ nào là từ láy?", "mát mẻ", [
          ["bàn ghế", "Hai tiếng này là hai đồ vật, không lặp âm."], ["ăn cơm", "Hai tiếng này không lặp âm."],
        ], ["Tìm hai tiếng cùng âm đầu.", "Cả hai tiếng bắt đầu bằng m."]),
      }),
      step("nhom", "Hai nhóm thanh", "Không dấu và sắc đi với hỏi. Huyền và nặng đi với ngã.", "Nhớ câu: ngang sắc hỏi, huyền nặng ngã.", {
        write: "ngang, sắc → hỏi · huyền, nặng → ngã",
        board: see("nhom", ["head", "ngang", "sac", "hoi"]),
        ask: choice("Vui vẻ hay vui vẽ?", "vui vẻ", [
          ["vui vẽ", "Vui không dấu nên đi cùng dấu hỏi."],
        ], ["Tiếng vui có dấu gì?", "Không dấu thì theo nhóm hỏi."]),
      }),
      step("thu", "Nhóm còn lại", "Giờ đến tiếng lạnh, có dấu nặng. Tiếng đứng sau lạnh viết thế nào?", "Nặng thuộc nhóm đi với ngã.", {
        ask: choice("Chọn từ đúng", "lạnh lẽo", [["lạnh lẻo", "Lạnh có dấu nặng, thuộc nhóm đi với ngã."]], ["Dấu nặng đi với dấu nào?", "Nhóm huyền, nặng."]),
        after: { say: "Mẹo này có ngoại lệ và không dùng cho từ ghép. Chưa chắc thì con tra từ điển nhé." },
      }),
    ],
    recap: "Trong từ láy: ngang, sắc đi với hỏi; huyền, nặng đi với ngã. Có ngoại lệ.",
  }),

  pack("kieu-cau", "tieng-viet", "Bốn kiểu câu", [
    "Phân biệt câu kể, câu hỏi, câu cảm, câu khiến", "Câu cảm là gì", "Câu khiến là gì", "Câu kể là gì", "Có mấy kiểu câu",
  ], [["câu kể", "câu cảm", "câu khiến", "câu cầu khiến", "câu cảm thán", "kiểu câu", "câu hỏi là gì"]], {
    boards: [table("bon", "Bảng bốn kiểu câu", ["Kiểu câu", "Để làm gì"], [["ke", "Câu kể", "Kể, tả"], ["hoi", "Câu hỏi", "Hỏi điều chưa biết"], ["cam", "Câu cảm", "Bày tỏ cảm xúc"], ["khien", "Câu khiến", "Nhờ, bảo, đề nghị"]])],
    steps: [
      step("bon", "Nói để làm gì", "Mình nói để kể, để hỏi, để khen chê hay để nhờ. Mỗi việc ứng với một kiểu câu.", "Muốn biết kiểu câu, hỏi: người nói muốn gì?", {
        board: see("bon", ["head", "ke", "hoi", "cam", "khien"]),
        ask: tap("Con nhờ bạn đưa bút. Đó là kiểu nào?", "bon", ["ke", "hoi", "cam", "khien"], ["khien"], ["Con đang muốn bạn làm giúp.", "Dòng có chữ nhờ."]),
      }),
      step("cam", "Câu bật ra cảm xúc", "Con thấy bông hoa đẹp quá và thốt lên. Câu cảm hay có ôi, quá, thật và dấu chấm than.", "Câu cảm cho người nghe biết con đang cảm thấy gì.", {
        ask: choice("Câu nào là câu cảm?", "Ôi, hoa đẹp quá!", [
          ["Hoa này màu đỏ.", "Câu này chỉ kể màu hoa."], ["Hoa này tên gì?", "Câu này đang hỏi."],
        ], ["Câu nào có chữ ôi?", "Câu kết thúc bằng dấu chấm than."]),
      }),
      step("hoi", "Nhìn dấu cuối câu", "Câu kể thường có dấu chấm, câu hỏi có dấu chấm hỏi. Câu khiến dùng chấm than hoặc chấm.", "Dấu câu gợi ý, nhưng vẫn phải xem người nói muốn gì.", {
        ask: choice("Em đi học lúc bảy giờ. Kiểu câu gì?", "Câu kể", [
          ["Câu hỏi", "Câu này không hỏi ai cả."], ["Câu khiến", "Câu này không nhờ ai làm gì."],
        ], ["Câu này đang cho biết một việc.", "Cuối câu là dấu chấm."]),
      }),
    ],
    recap: "Câu kể để kể, câu hỏi để hỏi, câu cảm để bày tỏ, câu khiến để nhờ hoặc bảo.",
  }),

  pack("dan-y-van-ta", "tieng-viet", "Lập dàn ý văn tả", [
    "Lập dàn ý bài văn tả thế nào?", "Giúp con làm dàn ý", "Bài văn tả con vật viết thế nào", "Cách làm bài văn miêu tả", "Bài văn tả cây cối gồm mấy phần",
  ], [["dàn ý", "bài văn tả", "bài văn miêu tả", "văn miêu tả", "văn tả"]], {
    not: ["viết thư"],
    boards: [flow("y", "chain", "Ba phần của bài văn tả", [["mo", "Mở bài: tả ai, cái gì", "sach"], ["than", "Thân bài: tả chi tiết", "mat"], ["ket", "Kết bài: tình cảm của con", "tim"]])],
    steps: [
      step("chon", "Chọn thứ con biết rõ", "Mình không viết hộ, mình giúp con tìm ý nhé. Con nên tả thứ nào thì dễ?", "Thứ con nhìn, sờ, chơi cùng mỗi ngày sẽ có nhiều điều để kể.", {
        ask: choice("Nên chọn gì để tả?", "Thứ con quan sát được", [
          ["Thứ con chưa thấy", "Chưa thấy thì khó tả đúng và thật."], ["Thứ trong bài mẫu", "Chép mẫu thì không phải điều của con."],
        ], ["Cái gì con biết rõ nhất?", "Thứ ở ngay quanh con."]),
      }),
      step("ba", "Ba phần của bài", "Mở bài giới thiệu, thân bài tả, kết bài nói tình cảm. Con xếp ý vào đúng phần.", "Giống đón khách: chào, dẫn đi xem, rồi tạm biệt.", {
        board: see("y", ["mo", "than", "ket"]),
        ask: tap("Ý tả bộ lông mềm đặt ở đâu?", "y", ["mo", "than", "ket"], ["than"], ["Đây là ý tả chi tiết.", "Phần ở giữa bài."]),
      }),
      step("quan", "Hỏi để tìm ý", "Thân bài hãy hỏi: trông thế nào, sờ ra sao, kêu gì, hay làm gì? Con trả lời vài từ cho mỗi câu.", "Dùng mắt, tai, tay để hỏi.", {
        board: see("y", undefined, ["than"]),
        ask: choice("Ý nào tả sinh động hơn?", "Đuôi cong như dấu hỏi", [
          ["Nó có một cái đuôi", "Câu này đúng nhưng chưa cho thấy đuôi ra sao."], ["Con thích nó", "Đó là tình cảm, hợp để ở kết bài."],
        ], ["Câu nào giúp nhắm mắt cũng hình dung được?", "Câu có so sánh."]),
        help: { example: mini("Mắt: tròn, xanh.", "Tiếng: kêu nhỏ lúc đói.", "Thói quen: ngủ cạnh cửa sổ.") },
      }),
      step("ket", "Kết bài của con", "Cuối bài, con nói thật cảm xúc và điều muốn làm cho nó. Giờ con viết dàn ý vào vở nhé.", "Chỉ cần ghi vài gạch đầu dòng cho mỗi phần.", {
        board: see("y", undefined, ["ket"]),
        ask: choice("Câu nào hợp để kết bài?", "Em sẽ chăm nó mỗi ngày", [
          ["Nhà em có một chú chó", "Câu giới thiệu nên để ở mở bài."], ["Chân nó ngắn", "Đây là ý tả, để ở thân bài."],
        ], ["Câu nào nói tình cảm, việc con sẽ làm?", "Câu có chữ sẽ."]),
      }),
    ],
    recap: "Chọn thứ con biết rõ. Mở bài giới thiệu, thân bài tả bằng giác quan, kết bài nói tình cảm.",
  }),

  pack("viet-thu", "tieng-viet", "Cách viết thư", [
    "Cách viết thư thế nào?", "Con muốn viết thư cho bà", "Một bức thư gồm mấy phần", "Viết thư cho bạn ở xa", "Bài văn viết thư lớp 4",
  ], [["viết thư cho", "cách viết thư", "viết một bức thư", "viết bức thư", "bức thư", "văn viết thư"]], {
    boards: [flow("thu", "chain", "Ba phần của bức thư", [["dau", "Đầu thư: nơi, ngày, chào", "nha"], ["than", "Nội dung: hỏi thăm, kể", "but"], ["cuoi", "Cuối thư: chúc, ký tên", "tim"]])],
    steps: [
      step("ai", "Viết cho ai", "Trước hết con nghĩ xem viết cho ai và để làm gì. Lời xưng hô đổi theo người nhận.", "Viết cho bà thì xưng cháu, viết cho bạn thì xưng mình.", {
        ask: choice("Viết cho bà, mở đầu thế nào?", "Bà kính yêu!", [
          ["Chào cậu!", "Cậu là cách gọi bạn bè, không dùng với bà."], ["Ê bà!", "Gọi thế thiếu lễ phép."],
        ], ["Chọn lời lễ phép, thương yêu.", "Câu có chữ kính."]),
      }),
      step("ba", "Ba phần của thư", "Đầu thư ghi nơi, ngày, lời chào. Giữa thư hỏi thăm, kể chuyện, cuối thư chúc và ký tên.", "Chào trước, trò chuyện, rồi tạm biệt.", {
        board: see("thu", ["dau", "than", "cuoi"]),
        ask: tap("Lời hỏi thăm sức khỏe đặt ở đâu?", "thu", ["dau", "than", "cuoi"], ["than"], ["Đó là phần trò chuyện.", "Phần ở giữa."]),
      }),
      step("than", "Kể gì trong thư", "Hỏi thăm người nhận trước, rồi mới kể về con. Con chọn một chuyện thật vừa xảy ra.", "Người nhận thích nghe chuyện thật của con.", {
        board: see("thu", undefined, ["than"]),
        ask: choice("Câu nào nên viết trước?", "Dạo này bà có khỏe không?", [
          ["Cháu cần quà ạ.", "Đòi quà ngay làm bà buồn."], ["Cháu ký tên đây.", "Ký tên để ở cuối thư."],
        ], ["Mình quan tâm ai trước?", "Đó là một câu hỏi thăm."]),
      }),
    ],
    recap: "Thư có đầu thư, nội dung và cuối thư. Hỏi thăm trước, kể sau, chúc và ký tên.",
  }),
];
