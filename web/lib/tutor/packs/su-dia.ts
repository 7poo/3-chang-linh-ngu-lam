// Lịch sử và Địa lí: chỉ những điều sách giáo khoa đã thống nhất. Chưa có giáo viên duyệt.
import { choice, flow, pack, see, step, table, tap } from "./make.ts";

export const history = [
  pack("hai-ba-trung", "su-dia", "Hai Bà Trưng", [
    "Hai Bà Trưng là ai?", "Kể về khởi nghĩa Hai Bà Trưng", "Hai Bà Trưng khởi nghĩa năm nào", "Con hỏi về Bà Trưng",
  ], [["hai bà trưng", "bà trưng", "trưng trắc", "trưng nhị"]], {
    boards: [flow("moc", "timeline", "Các mốc khởi nghĩa Hai Bà Trưng", [["kho", "Bị nhà Hán đô hộ", "kiem"], ["day", "Hai Bà dựng cờ khởi nghĩa", "co"], ["thang", "Trưng Trắc làm vua", "vua"]])],
    steps: [
      step("boi", "Thời bị đô hộ", "Ngày xưa nước ta bị nhà Hán cai trị, dân phải nộp nhiều thứ và chịu khổ. Theo con, người dân mong gì?", "Đô hộ là nước khác sang cai quản, bắt dân mình làm theo.", {
        board: see("moc", ["kho"]),
        ask: choice("Người dân lúc đó mong gì?", "Được tự do", [
          ["Nộp thêm đồ", "Đang khổ vì phải nộp, không ai muốn nộp thêm."], ["Ở yên chịu đựng", "Chịu khổ mãi thì không ai mong đâu."],
        ], ["Bị người khác ép thì con muốn gì?", "Mong được tự mình làm chủ."]),
      }),
      step("day", "Dựng cờ", "Mùa xuân năm 40, hai chị em Trưng Trắc, Trưng Nhị nổi dậy ở Hát Môn. Nhiều người khắp nơi theo về.", "Khởi nghĩa là cùng nhau đứng lên đánh đuổi kẻ cai trị.", {
        board: see("moc", ["day"]),
        ask: choice("Vì sao nhiều người theo Hai Bà?", "Cùng muốn đuổi giặc", [
          ["Vì được xem hội", "Đây là việc đánh giặc, rất nguy hiểm."], ["Vì bị Hán sai đi", "Họ đi để chống nhà Hán mà."],
        ], ["Người dân đang chịu khổ vì ai?", "Họ có chung một mong muốn."]),
      }),
      step("thang", "Giành thắng lợi", "Nghĩa quân đánh thắng, Trưng Trắc được tôn làm vua, đóng đô ở Mê Linh. Ba năm sau, nhà Hán đem quân đánh lại.", "Hai Bà giữ được nước tự chủ trong khoảng ba năm.", {
        board: see("moc", ["thang"]),
        ask: tap("Chạm vào mốc Hai Bà khởi nghĩa", "moc", ["kho", "day", "thang"], ["day"], ["Tìm ô có lá cờ.", "Mốc đó ở giữa."]),
        after: { say: "Đến nay nhiều nơi có đền thờ Hai Bà để nhớ ơn." },
      }),
    ],
    recap: "Năm 40, Hai Bà Trưng khởi nghĩa chống nhà Hán, giành thắng lợi, Trưng Trắc làm vua.",
  }),

  pack("bach-dang-938", "su-dia", "Trận Bạch Đằng", [
    "Ngô Quyền đánh trận Bạch Đằng thế nào?", "Trận Bạch Đằng năm 938", "Ngô Quyền là ai", "Cọc gỗ trên sông Bạch Đằng để làm gì", "Kể về chiến thắng Bạch Đằng",
  ], [["ngô quyền", "bạch đằng"]], {
    boards: [flow("tran", "chain", "Các bước đánh giặc trên sông Bạch Đằng", [["coc", "Cắm cọc đầu bịt sắt", "song"], ["nhu", "Thủy triều lên, nhử giặc vào", "thuyen"], ["rut", "Triều rút, cọc nhô lên", "nuoc"], ["danh", "Quân ta đánh, giặc thua", "kiem"]])],
    steps: [
      step("coc", "Chuẩn bị dưới sông", "Năm 938, quân Nam Hán đi thuyền sang đánh nước ta. Ngô Quyền cho cắm cọc nhọn bịt sắt dưới lòng sông.", "Cọc nằm ngầm, nước lên thì giặc không nhìn thấy.", {
        board: see("tran", ["coc"]),
        ask: choice("Cắm cọc để làm gì?", "Đâm vào thuyền giặc", [
          ["Để buộc thuyền ta", "Cọc nhọn bịt sắt không dùng để buộc thuyền."], ["Để làm cầu", "Cọc chìm dưới nước, không đi qua được."],
        ], ["Đầu cọc nhọn và cứng.", "Thuyền đi vướng vào sẽ thế nào?"]),
      }),
      step("nhu", "Đợi nước lên", "Cửa sông gần biển nên nước lên xuống theo thủy triều. Lúc nước cao, thuyền nhỏ của ta ra khiêu chiến.", "Nước cao che kín cọc.", {
        board: see("tran", ["nhu"]),
        ask: choice("Sao phải nhử giặc lúc nước cao?", "Để giặc không thấy cọc", [
          ["Để thuyền chìm ngay", "Nước cao thì thuyền nổi qua được cọc."], ["Để giặc bơi", "Giặc đi thuyền, không bơi vào."],
        ], ["Nước cao thì cọc ở đâu?", "Cọc bị che kín."]),
      }),
      step("rut", "Nước rút", "Giặc đuổi theo vào sâu. Con đoán khi nước rút xuống thì sao?", "Nước xuống thấp thì cọc ở gần mặt nước.", {
        board: see("tran", ["rut"]),
        ask: choice("Nước rút, thuyền giặc ra sao?", "Vướng vào cọc", [
          ["Chạy nhanh hơn", "Cọc nhô lên chắn đường rồi."], ["Bay lên", "Thuyền không bay được đâu con."],
        ], ["Cọc lúc này ở đâu?", "Thuyền to đâm vào cọc."]),
        after: { say: "Quân ta đánh mạnh, giặc thua to. Sau đó Ngô Quyền xưng vương.", board: see("tran", ["danh"]) },
      }),
      step("tri", "Cái khéo của ông", "Ngô Quyền thắng nhờ biết rõ sông nước quê mình. Con chỉ lại bước dùng đến sức của biển nhé.", "Nước biển lên xuống giúp giấu cọc rồi lộ cọc.", {
        ask: tap("Chạm vào lúc cọc nhô lên", "tran", ["coc", "nhu", "rut", "danh"], ["rut"], ["Nước phải xuống thấp.", "Ô có chữ triều rút."]),
      }),
    ],
    recap: "Năm 938, Ngô Quyền dùng cọc ngầm và thủy triều trên sông Bạch Đằng đánh thắng quân Nam Hán.",
  }),

  pack("doi-do-1010", "su-dia", "Lý Thái Tổ dời đô", [
    "Vì sao Lý Thái Tổ dời đô?", "Lý Công Uẩn dời đô về Thăng Long", "Thăng Long có từ khi nào", "Kể về việc dời đô năm 1010", "Lý Thái Tổ là ai",
  ], [["dời đô", "lý thái tổ", "lý công uẩn", "thăng long"]], {
    boards: [table("dat", "So sánh Hoa Lư và Đại La", ["Nơi", "Đất thế nào"], [["hoa", "Hoa Lư", "Hẹp, nhiều núi"], ["dai", "Đại La", "Rộng, bằng phẳng"]])],
    steps: [
      step("cu", "Kinh đô cũ", "Lúc Lý Công Uẩn lên làm vua, kinh đô ở Hoa Lư. Nơi đó nhiều núi, dễ giữ nhưng chật.", "Kinh đô là nơi vua ở và lo việc nước.", {
        board: see("dat", ["head", "hoa"]),
        ask: choice("Muốn nước phát triển cần đất thế nào?", "Rộng và dễ đi lại", [
          ["Hẹp và hiểm trở", "Hiểm trở thì dễ giữ, nhưng khó làm ăn."], ["Quanh năm ngập", "Ngập thì dân khó sống."],
        ], ["Đông người thì cần chỗ thế nào?", "Cần bằng phẳng, thuận đường."]),
      }),
      step("moi", "Chọn Đại La", "Vua chọn thành Đại La, đất rộng, bằng, muôn vật tốt tươi. Năm 1010, ông dời đô ra đó.", "Nơi mới giúp dân làm ăn và đi lại dễ hơn.", {
        board: see("dat", ["dai"]),
        ask: tap("Chạm vào nơi vua dời đến", "dat", ["hoa", "dai"], ["dai"], ["Nơi nào đất rộng?", "Không phải nơi nhiều núi."]),
      }),
      step("ten", "Tên mới", "Vua đổi tên Đại La thành một tên mới, nghĩa là rồng bay lên. Ngày nay đó là Hà Nội.", "Tên có chữ long, nghĩa là rồng.", {
        ask: choice("Tên mới là gì?", "Thăng Long", [
          ["Hoa Lư", "Đó là kinh đô cũ."], ["Phú Xuân", "Đó là tên gắn với Huế về sau."],
        ], ["Nghĩa là rồng bay lên.", "Tên bắt đầu bằng chữ Thăng."]),
      }),
    ],
    recap: "Năm 1010, Lý Thái Tổ dời đô từ Hoa Lư ra Đại La, đổi tên là Thăng Long.",
  }),

  pack("khi-hau-bac-nam", "su-dia", "Khí hậu Bắc và Nam", [
    "Khí hậu miền Bắc và miền Nam khác nhau thế nào?", "Vì sao miền Nam không có mùa đông", "Miền Bắc có mùa đông lạnh còn miền Nam thì sao", "Khí hậu nước ta thế nào",
  ], [["khí hậu", "miền nam không có mùa đông", "mùa đông lạnh còn miền nam"]], {
    boards: [table("mien", "Bảng khí hậu hai miền", ["Miền", "Đặc điểm"], [["bac", "Miền Bắc", "Có mùa đông lạnh"], ["nam", "Miền Nam", "Nóng quanh năm, mùa mưa và mùa khô"]])],
    steps: [
      step("ao", "Chuyện áo ấm", "Tháng Một, bạn ở Hà Nội mặc áo ấm, bạn ở Cần Thơ mặc áo cộc. Theo con vì sao?", "Cùng một lúc mà hai nơi nóng lạnh khác nhau.", {
        ask: choice("Vì sao hai bạn mặc khác nhau?", "Thời tiết hai nơi khác nhau", [
          ["Một bạn thích nóng", "Cả thành phố mặc vậy, không chỉ một bạn."], ["Hai nơi khác ngày", "Hai nơi vẫn cùng một ngày."],
        ], ["Ngoài trời mỗi nơi thế nào?", "Một nơi lạnh, một nơi nóng."]),
        after: { board: see("mien", ["head", "bac", "nam"]) },
      }),
      step("gio", "Gió lạnh từ phía Bắc", "Mùa đông có gió lạnh thổi từ phía Bắc xuống. Càng vào Nam, gió càng yếu và ấm dần.", "Gió lạnh đến miền Bắc trước, vào Nam thì bớt lạnh.", {
        ask: choice("Miền nào đón gió lạnh trước?", "Miền Bắc", [
          ["Miền Nam", "Miền Nam ở xa phía gió đến nhất."], ["Cùng một lúc", "Gió đi từ Bắc xuống nên có trước có sau."],
        ], ["Gió đến từ phía nào?", "Miền nằm ở phía đó."]),
      }),
      step("hai_mua", "Hai mùa phương Nam", "Miền Nam nóng quanh năm và chia thành mùa mưa, mùa khô.", "Ở đó người ta phân mùa theo mưa nhiều hay ít.", {
        board: see("mien", undefined, ["nam"]),
        ask: tap("Bạn mặc áo ấm ở miền nào?", "mien", ["bac", "nam"], ["bac"], ["Nơi các bạn hay mặc áo ấm.", "Miền ở phía trên bản đồ."]),
      }),
    ],
    recap: "Miền Bắc có mùa đông lạnh. Miền Nam nóng quanh năm, có mùa mưa và mùa khô.",
  }),

  pack("phuong-huong-ban-do", "su-dia", "Phương hướng trên bản đồ", [
    "Xem phương hướng trên bản đồ thế nào?", "Trên bản đồ hướng Bắc ở đâu", "Làm sao biết hướng Đông Tây Nam Bắc", "Bốn hướng chính là gì",
  ], [["phương hướng", "hướng bắc", "đông tây nam bắc", "bốn hướng"]], {
    boards: [flow("huong", "web", "Bốn hướng trên bản đồ: Bắc trên, Nam dưới, Đông phải, Tây trái", [
      ["giua", "Bản đồ", "ban-do"], ["bac", "Trên: Bắc", "la-ban"], ["dong", "Phải: Đông", "mat-troi"], ["nam", "Dưới: Nam"], ["tay", "Trái: Tây"],
    ])],
    steps: [
      step("moc", "Mặt Trời chỉ đường", "Buổi sáng con thấy Mặt Trời mọc ở một phía, chiều lặn ở phía kia. Phía mọc gọi là hướng gì?", "Sáng sớm nắng đến từ hướng Đông.", {
        ask: choice("Mặt Trời mọc ở hướng nào?", "Đông", [
          ["Tây", "Tây là phía Mặt Trời lặn."], ["Bắc", "Mặt Trời không mọc ở hướng Bắc nước ta."],
        ], ["Câu hay nói: mọc đằng gì?", "Ngược với hướng Tây."]),
      }),
      step("ban_do", "Quy ước bản đồ", "Trên bản đồ thường thì phía trên là Bắc, dưới là Nam. Có mũi tên chỉ Bắc thì con theo mũi tên.", "Đó là quy ước để ai xem cũng hiểu giống nhau.", {
        board: see("huong", ["giua", "bac", "nam"]),
        ask: choice("Đi về phía dưới bản đồ là hướng gì?", "Nam", [
          ["Bắc", "Bắc ở phía trên kia."], ["Đông", "Đông ở bên tay phải."],
        ], ["Phía dưới ngược với phía Bắc.", "Cặp đôi Bắc và gì?"]),
      }),
      step("trai_phai", "Trái và phải", "Bên phải là hướng Đông, bên trái là hướng Tây. Con chỉ thử nhé.", "Nhìn bản đồ: Đông bên tay phải.", {
        board: see("huong", ["dong", "tay"]),
        ask: tap("Chạm vào phía Mặt Trời lặn", "huong", ["bac", "dong", "nam", "tay"], ["tay"], ["Ngược với hướng Đông.", "Bên tay trái."]),
      }),
    ],
    recap: "Bản đồ thường để Bắc ở trên, Nam ở dưới, Đông bên phải, Tây bên trái.",
  }),
];
