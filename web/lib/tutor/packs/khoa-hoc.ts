// Khoa học lớp 3–5. Chưa có giáo viên duyệt.
import { choice, flow, mini, pack, see, step, table, tap } from "./make.ts";

const WHY = ["vì sao", "tại sao", "sao", "do đâu", "nhờ đâu", "thế nào"];

export const science = [
  pack("vi-sao-mua", "khoa-hoc", "Mưa từ đâu ra", [
    "Vì sao trời mưa?", "Tại sao trời mưa hả Lạc", "Mưa từ đâu mà có?", "Vòng tuần hoàn của nước là gì", "Giải thích vòng tuần hoàn nước cho con", "Nước mưa từ đâu ra",
  ], [["trời mưa", "mưa từ đâu", "nước mưa từ đâu", "vòng tuần hoàn của nước", "vòng tuần hoàn nước", "tạo ra mưa", "mưa được tạo"]], {
    not: ["cầu vồng"],
    boards: [flow("vong", "cycle", "Vòng đi của nước: nước trên mặt đất, hơi nước, mây, mưa", [
      ["nuoc", "Nước ở sông, biển", "bien"], ["hoi", "Hơi nước bay lên", "mat-troi"], ["may", "Mây", "may"], ["mua", "Mưa rơi xuống", "mua"],
    ])],
    steps: [
      step("phoi", "Quần áo ướt đi đâu", "Con phơi áo ướt ngoài nắng, lúc sau áo khô. Theo con, nước trong áo đi đâu?", "Nước không mất đi. Nó đổi thành thứ mắt mình không thấy.", {
        board: see("vong", ["nuoc"]),
        ask: choice("Nước trong áo đi đâu?", "Bay lên không khí", [
          ["Biến mất hẳn", "Nước không tự mất đâu. Nó chỉ đổi dạng thôi."], ["Chui vào trong vải", "Nếu nước còn trong vải thì áo vẫn ướt đó con."],
        ], ["Áo khô rồi, vậy nước phải rời khỏi áo.", "Nắng nóng làm nước thành hơi và đi vào không khí."]),
        after: { say: "Đúng rồi. Nước thành hơi và bay lên, gọi là bay hơi.", board: see("vong", ["hoi"]) },
      }),
      step("may", "Lên cao thì lạnh", "Ở sông, biển cũng vậy, hơi nước bay lên cao. Trên cao lạnh hơn, giống thành cốc nước đá.", "Cốc nước đá để ngoài sẽ đọng giọt. Đó là hơi nước gặp lạnh.", {
        board: see("vong", ["hoi"], ["hoi"]),
        ask: choice("Hơi nước gặp lạnh thì sao?", "Thành giọt nước li ti", [
          ["Thành lửa", "Lạnh thì không thể ra lửa được."], ["Vẫn y như cũ", "Nhớ cốc nước đá nhé: ngoài cốc có đọng gì không?"],
        ], ["Nghĩ đến bên ngoài cốc nước đá.", "Hơi gặp lạnh thì đọng lại thành nước."]),
        after: { say: "Rất nhiều giọt li ti tụ lại thành đám mây.", write: "hơi nước gặp lạnh → ngưng tụ", board: see("vong", ["may"]) },
      }),
      step("roi", "Giọt nước nặng dần", "Trong mây, các giọt nhỏ gộp vào nhau nên to và nặng hơn. Con đoán chuyện gì xảy ra?", "Giọt nước quá nặng thì không lơ lửng được nữa.", {
        board: see("vong", ["may"], ["may"]),
        ask: choice("Giọt nước nặng quá thì sao?", "Rơi xuống thành mưa", [
          ["Bay cao mãi", "Vật nặng thì khó bay lên cao hơn đó."], ["Nằm yên trên trời", "Nặng quá thì không khí không đỡ nổi nữa."],
        ], ["Con thả một vật nặng thì nó đi đâu?", "Giọt nặng sẽ đi xuống đất."]),
        after: { board: see("vong", ["mua"]) },
      }),
      step("lai", "Vòng lại từ đầu", "Mưa chảy vào suối, sông, rồi ra biển. Nắng lên, nước lại bay hơi và đi tiếp một vòng nữa.", "Nước đi thành vòng tròn: lên trời rồi lại về đất.", {
        board: see("vong", ["nuoc"]),
        ask: tap("Chạm vào chỗ Mặt Trời làm nước bay lên", "vong", ["nuoc", "hoi", "may", "mua"], ["hoi"], ["Tìm ô có hình Mặt Trời.", "Đó là ô nói về hơi nước."]),
        help: { split: mini("Một: nước bay hơi.", "Hai: hơi gặp lạnh thành mây.", "Ba: giọt nặng rơi xuống thành mưa.") },
      }),
    ],
    recap: "Nước bay hơi, gặp lạnh thành mây, giọt nặng thì rơi thành mưa, rồi lại về sông biển.",
  }),

  pack("ngay-dem", "khoa-hoc", "Vì sao có ngày đêm", [
    "Vì sao có ngày và đêm?", "Tại sao có ngày đêm", "Sao lại có ban ngày và ban đêm", "Ngày và đêm do đâu mà có", "Vì sao trời lại tối",
  ], [["ngày và đêm", "ngày đêm", "ban ngày và ban đêm", "ban đêm", "trời lại tối"], WHY], {
    boards: [flow("dat", "cycle", "Trái Đất quay: chỗ mình ở lần lượt là sáng, trưa, chiều, tối", [
      ["sang", "Sáng", "trai-dat"], ["trua", "Trưa", "mat-troi"], ["chieu", "Chiều", "trai-dat"], ["dem", "Đêm", "mat-trang"],
    ])],
    steps: [
      step("den", "Quả bóng và đèn", "Con thử tưởng tượng chiếu đèn pin vào quả bóng trong phòng tối. Cả quả bóng có sáng không?", "Đèn chỉ rọi được mặt quả bóng quay về phía nó.", {
        ask: choice("Đèn chiếu sáng phần nào?", "Chỉ nửa phía đèn", [
          ["Cả quả bóng", "Ánh sáng đi thẳng nên không vòng ra sau được."], ["Không chỗ nào", "Đèn đang bật mà, phải có chỗ sáng chứ."],
        ], ["Mặt sau quả bóng có thấy đèn không?", "Chỉ mặt nào nhìn thấy đèn mới sáng."]),
        after: { say: "Trái Đất giống quả bóng, Mặt Trời giống cây đèn. Nửa được chiếu là ban ngày.", board: see("dat", ["trua"]) },
      }),
      step("quay", "Trái Đất tự quay", "Trái Đất không đứng yên mà tự quay như con quay. Nó đưa chỗ con ở ra nắng rồi lại vào bóng tối.", "Con ngồi trên ghế xoay: lúc nhìn thấy đèn, lúc quay lưng lại đèn.", {
        board: see("dat", ["sang", "chieu", "dem"]),
        ask: tap("Chạm vào lúc chỗ con khuất nắng", "dat", ["sang", "trua", "chieu", "dem"], ["dem"], ["Tìm lúc không thấy Mặt Trời.", "Đó là ô có hình Mặt Trăng."]),
      }),
      step("lap", "Vì sao cứ lặp lại", "Trái Đất quay đều, hết vòng này sang vòng khác. Vậy ngày và đêm thay nhau mãi.", "Một vòng quay của Trái Đất là một ngày một đêm.", {
        board: see("dat", undefined, ["sang", "trua", "chieu", "dem"]),
        ask: choice("Một ngày một đêm là do gì?", "Trái Đất quay một vòng", [
          ["Mặt Trời tắt rồi bật", "Mặt Trời vẫn sáng. Lúc con ngủ, nó đang chiếu nơi khác."], ["Mây che kín trời", "Trời nhiều mây vẫn là ban ngày mà con."],
        ], ["Nhớ quả bóng và cây đèn.", "Cái quay là Trái Đất, không phải đèn."]),
      }),
    ],
    recap: "Trái Đất tự quay. Nửa hướng về Mặt Trời là ngày, nửa khuất nắng là đêm.",
  }),

  pack("bon-mua", "khoa-hoc", "Vì sao có bốn mùa", [
    "Vì sao có bốn mùa?", "Tại sao có các mùa trong năm", "Sao mùa hè nóng mà mùa đông lạnh", "Bốn mùa do đâu mà có", "Vì sao mùa đông lạnh",
  ], [["bốn mùa", "các mùa", "mùa hè nóng", "mùa đông lạnh"], WHY], {
    not: ["miền bắc", "miền nam"],
    boards: [flow("mua", "cycle", "Trái Đất nghiêng đi quanh Mặt Trời, nửa phía Bắc lần lượt qua bốn mùa", [
      ["xuan", "Xuân", "hoa"], ["he", "Hè", "mat-troi"], ["thu", "Thu", "la"], ["dong", "Đông", "gio"],
    ])],
    steps: [
      step("nghieng", "Trái Đất đứng nghiêng", "Trái Đất vừa quay vừa đi vòng quanh Mặt Trời. Nó không đứng thẳng mà hơi nghiêng một bên.", "Giống cái đầu con hơi nghiêng, và cứ nghiêng về đúng một hướng.", {
        board: see("mua", ["he"]),
        ask: choice("Đi quanh Mặt Trời hết bao lâu?", "Khoảng một năm", [
          ["Một ngày", "Một ngày là lúc Trái Đất tự quay một vòng thôi."], ["Một tuần", "Một tuần ngắn quá, chưa kịp đổi mùa đâu."],
        ], ["Đủ bốn mùa thì mới hết một vòng.", "Sinh nhật con bao lâu lại đến một lần?"]),
      }),
      step("tia", "Nắng thẳng, nắng xiên", "Con rọi đèn thẳng xuống bàn thấy đốm sáng nhỏ và gắt. Nghiêng đèn đi thì đốm sáng loang rộng, nhạt hơn.", "Cùng một cây đèn, chiếu xiên thì ánh sáng phải chia cho chỗ rộng hơn.", {
        ask: choice("Kiểu nắng nào làm đất nóng hơn?", "Nắng chiếu thẳng", [
          ["Nắng chiếu xiên", "Nắng xiên trải rộng ra nên mỗi chỗ ấm ít hơn."], ["Hai kiểu như nhau", "Con nhớ đốm đèn: một cái gắt, một cái nhạt."],
        ], ["Đốm sáng nào gắt hơn?", "Ánh sáng dồn vào chỗ nhỏ thì nóng hơn."]),
      }),
      step("he_dong", "Mùa hè, mùa đông", "Lúc nửa mình ở ngả về phía Mặt Trời, nắng chiếu thẳng hơn và ngày dài hơn. Ngả ra xa thì ngược lại.", "Ngả về phía nắng thì được sưởi nhiều, ngả ra xa thì được ít.", {
        board: see("mua", ["dong"]),
        ask: tap("Chạm vào mùa nửa mình ngả về nắng", "mua", ["he", "dong"], ["he"], ["Mùa nào nắng gắt, ngày dài?", "Đó là mùa con được nghỉ, trời nóng."]),
        after: { say: "Hai mùa ở giữa là xuân và thu. Nửa bên kia Trái Đất thì có mùa ngược lại.", board: see("mua", ["xuan", "thu"]) },
      }),
      step("xa_gan", "Có phải do gần xa", "Nhiều người nghĩ mùa đông là lúc Trái Đất ở xa Mặt Trời. Thật ra không phải vậy.", "Khi bên mình là mùa đông thì bên kia Trái Đất đang là mùa hè.", {
        ask: choice("Có bốn mùa chủ yếu là vì sao?", "Trái Đất đứng nghiêng", [
          ["Lúc gần, lúc xa", "Nếu do xa thì cả Trái Đất phải lạnh cùng một lúc."], ["Mặt Trời lúc to lúc nhỏ", "Mặt Trời không đổi theo mùa đâu con."],
        ], ["Nhớ bước đầu tiên mình nói.", "Trái Đất không đứng thẳng."]),
      }),
    ],
    recap: "Trái Đất nghiêng khi đi quanh Mặt Trời. Nửa nào ngả về nắng thì nửa đó là mùa hè.",
  }),

  pack("quang-hop", "khoa-hoc", "Cây lớn nhờ đâu", [
    "Cây lớn lên nhờ đâu?", "Quang hợp là gì", "Cây ăn gì để lớn", "Lá cây làm thức ăn thế nào", "Giải thích quang hợp cho con", "Tại sao cây cần ánh sáng",
  ], [["quang hợp", "cây lớn lên", "cây lớn nhờ", "cây ăn gì", "lá cây làm thức ăn", "cây cần ánh sáng", "cây cần nắng"]], {
    boards: [flow("cay", "web", "Lá cây nhận nắng, nước và khí các-bô-níc để tạo thức ăn và nhả khí ô-xi", [
      ["la", "Lá cây", "la"], ["nang", "Ánh nắng", "mat-troi"], ["nuoc", "Nước", "nuoc"], ["khi", "Khí các-bô-níc", "gio"], ["an", "Thức ăn cho cây", "cay"], ["oxi", "Khí ô-xi", "gio"],
    ])],
    steps: [
      step("bep", "Cây tự nấu ăn", "Con đói thì ăn cơm, còn cây không có miệng. Theo con, phần nào của cây làm ra thức ăn?", "Phần xanh, mỏng, xòe ra đón nắng là bếp của cây.", {
        ask: choice("Bộ phận nào làm ra thức ăn?", "Lá", [
          ["Rễ", "Rễ hút nước và chất khoáng, chưa phải chỗ nấu."], ["Hoa", "Hoa lo việc tạo quả và hạt."],
        ], ["Phần nào xanh và đón nắng nhiều nhất?", "Mùa thu nó hay đổi màu rồi rụng."]),
        after: { board: see("cay", ["la"]) },
      }),
      step("nguyen_lieu", "Nguyên liệu nấu ăn", "Lá cần nước do rễ hút lên và khí các-bô-níc trong không khí. Còn cần một thứ để nấu nữa.", "Có nguyên liệu rồi còn cần năng lượng, giống bếp cần lửa.", {
        board: see("cay", ["nuoc", "khi"]),
        ask: choice("Thứ còn thiếu là gì?", "Ánh sáng", [
          ["Bóng tối", "Để cây trong tủ tối lâu thì lá vàng và yếu."], ["Đường kính", "Cây tự làm ra đường, không cần mình cho."],
        ], ["Vì sao người ta để chậu cây cạnh cửa sổ?", "Thứ đó đến từ Mặt Trời."]),
        after: { board: see("cay", ["nang"]) },
      }),
      step("ra", "Nấu xong được gì", "Lá tạo ra chất bột đường để nuôi cây, việc đó gọi là quang hợp. Đồng thời lá nhả ra một loại khí.", "Cây giữ thức ăn, còn trả lại không khí một thứ mình rất cần.", {
        board: see("cay", ["an"], ["la"]),
        ask: choice("Quang hợp nhả ra khí gì?", "Khí ô-xi", [
          ["Khí các-bô-níc", "Khí đó cây lấy vào để nấu, không phải nhả ra."], ["Khói", "Cây không đốt gì nên không có khói đâu."],
        ], ["Đó là khí mình hít để sống.", "Tên khí này ngắn, bắt đầu bằng chữ ô."]),
        after: { board: see("cay", ["oxi"]) },
      }),
      step("chi", "Chỉ vào nguyên liệu", "Giờ con là đầu bếp của lá. Chỉ cho mình thứ rễ gửi lên nhé.", "Rễ ở dưới đất, việc chính là hút nước.", {
        board: see("cay"),
        ask: tap("Chạm vào thứ rễ hút lên", "cay", ["nang", "nuoc", "khi"], ["nuoc"], ["Con tưới gì cho cây?", "Đó là thứ ở dạng lỏng."]),
        help: { example: mini("Chậu đậu để gần cửa sổ, được tưới nước, lá xanh tốt.", "Chậu đậu bị úp kín, thiếu nắng, lá vàng dần.") },
      }),
    ],
    recap: "Lá dùng ánh sáng, nước và khí các-bô-níc để làm thức ăn cho cây, rồi nhả ra khí ô-xi.",
  }),

  pack("ba-the-cua-nuoc", "khoa-hoc", "Ba thể của nước", [
    "Ba thể của nước là gì?", "Nước có mấy thể", "Sự chuyển thể của nước", "Nước đá tan gọi là gì", "Nước ở thể rắn lỏng khí",
  ], [["thể của nước", "nước có mấy thể", "chuyển thể", "nước đá tan", "thể rắn", "thể lỏng", "thể khí", "đông đặc", "ngưng tụ"]], {
    boards: [table("the", "Bảng ba thể của nước và ví dụ", ["Thể", "Ví dụ"], [["ran", "Rắn", "Nước đá"], ["long", "Lỏng", "Nước uống"], ["khi", "Khí", "Hơi nước"]])],
    steps: [
      step("ba", "Nước có ba dạng", "Con đã gặp nước đá, nước uống và hơi nước. Cả ba đều là nước, chỉ khác dạng.", "Cùng là nước nhưng có lúc cứng, lúc chảy, lúc bay.", {
        board: see("the", ["head", "ran", "long", "khi"]),
        ask: tap("Chạm vào thể cầm được thành cục", "the", ["ran", "long", "khi"], ["ran"], ["Thể nào không chảy?", "Đó là viên trong tủ đá."]),
      }),
      step("da", "Đá ra khỏi tủ", "Con lấy viên đá ra để trên đĩa. Đoán xem lát nữa thế nào?", "Ngoài tủ ấm hơn trong tủ nhiều.", {
        ask: choice("Đá để ngoài sẽ ra sao?", "Tan thành nước", [
          ["Cứng thêm", "Muốn cứng thêm phải lạnh hơn, ngoài này lại ấm."], ["Cháy lên", "Đá gặp ấm thì không cháy đâu."],
        ], ["Con từng thấy kem để lâu chưa?", "Đá gặp ấm thì chảy ra."]),
        after: { say: "Rắn thành lỏng gọi là nóng chảy. Cho nước vào tủ đá thì ngược lại, gọi là đông đặc.", write: "rắn ⇄ lỏng: nóng chảy, đông đặc" },
      }),
      step("soi", "Nồi nước đang sôi", "Mẹ đun nước lâu thì nồi cạn bớt. Nước đã thành hơi bay đi, hơi nước thì mắt không thấy được.", "Làn trắng trên nồi là giọt nước li ti. Hơi nước thật thì trong suốt.", {
        board: see("the", undefined, ["long", "khi"]),
        ask: choice("Lỏng thành khí gọi là gì?", "Bay hơi", [
          ["Đông đặc", "Đông đặc là khi nước hóa đá."], ["Ngưng tụ", "Ngưng tụ là chiều ngược lại, hơi thành nước."],
        ], ["Nước bay lên thành hơi.", "Tên gọi có chữ bay."]),
      }),
      step("dong", "Giọt trên nắp nồi", "Con mở nắp nồi canh thấy nhiều giọt bám dưới nắp. Chúng từ đâu ra?", "Hơi bốc lên, chạm nắp mát hơn nên đọng lại.", {
        ask: choice("Hơi gặp mát thành giọt nước gọi là gì?", "Ngưng tụ", [
          ["Nóng chảy", "Nóng chảy là đá tan ra nước."], ["Bay hơi", "Bay hơi là chiều đi lên, còn đây là đọng lại."],
        ], ["Đây là chiều ngược của bay hơi.", "Tên gọi có chữ tụ."]),
      }),
    ],
    recap: "Nước có thể rắn, lỏng, khí. Đổi qua lại bằng nóng chảy, đông đặc, bay hơi và ngưng tụ.",
  }),

  pack("vong-doi-buom", "khoa-hoc", "Vòng đời của bướm", [
    "Vòng đời của bướm như thế nào?", "Con bướm sinh ra từ đâu", "Sâu biến thành bướm thế nào", "Bướm lớn lên ra sao", "Vòng đời bướm",
  ], [["vòng đời của bướm", "vòng đời bướm", "vòng đời của con bướm", "bướm sinh ra", "bướm lớn lên", "sâu biến thành bướm", "sâu thành bướm", "sâu hóa bướm"]], {
    boards: [flow("doi", "cycle", "Vòng đời bướm: trứng, sâu, nhộng, bướm", [
      ["trung", "Trứng", "trung"], ["sau", "Sâu", "sau"], ["nhong", "Nhộng", "nhong"], ["buom", "Bướm", "buom"],
    ])],
    steps: [
      step("trung", "Bắt đầu từ trứng", "Bướm mẹ đẻ những quả trứng nhỏ xíu trên lá cây. Con đoán trứng nở ra gì?", "Trứng bướm không nở ra bướm ngay đâu.", {
        board: see("doi", ["trung"]),
        ask: choice("Trứng bướm nở ra gì?", "Con sâu", [
          ["Bướm con", "Con non của bướm chưa có cánh đâu."], ["Con ong", "Bướm mẹ đẻ thì con không thể là ong."],
        ], ["Con thấy gì bò trên lá rau?", "Con non này không có cánh, chỉ bò."]),
        after: { board: see("doi", ["sau"]) },
      }),
      step("sau", "Sâu ăn thật nhiều", "Sâu gặm lá suốt ngày nên lớn rất nhanh. Lớn đủ rồi, nó tìm chỗ bám và bọc mình lại.", "Sâu ăn để dành sức cho lần biến hình.", {
        board: see("doi", ["sau"], ["sau"]),
        ask: choice("Sâu bọc mình lại thì gọi là gì?", "Nhộng", [
          ["Trứng", "Trứng là lúc đầu tiên, do bướm mẹ đẻ ra."], ["Tổ chim", "Đây vẫn là chính con sâu đó thôi."],
        ], ["Tên này bắt đầu bằng chữ nh.", "Đó là giai đoạn nằm yên, ngay sau sâu."]),
        after: { board: see("doi", ["nhong"]) },
      }),
      step("buom", "Chui ra có cánh", "Trong nhộng, cơ thể đổi dần. Một hôm vỏ nứt ra và bướm chui ra, rồi lại đi đẻ trứng.", "Bên ngoài nhộng nằm yên, bên trong đang thay đổi rất nhiều.", {
        board: see("doi", ["buom"]),
        ask: tap("Chạm vào lúc bướm ăn lá nhiều nhất", "doi", ["trung", "sau", "nhong", "buom"], ["sau"], ["Lúc nào biết bò và gặm lá?", "Đó là ngay sau khi trứng nở."]),
      }),
    ],
    recap: "Bướm lớn lên qua bốn giai đoạn: trứng, sâu, nhộng, bướm. Bướm lại đẻ trứng.",
  }),

  pack("chuoi-thuc-an", "khoa-hoc", "Chuỗi thức ăn", [
    "Chuỗi thức ăn là gì?", "Cho con hỏi về chuỗi thức ăn", "Vẽ chuỗi thức ăn thế nào", "Mũi tên trong chuỗi thức ăn nghĩa là gì",
  ], [["chuỗi thức ăn", "lưới thức ăn"]], {
    boards: [flow("chuoi", "chain", "Chuỗi thức ăn: lúa, châu chấu, ếch, rắn", [
      ["lua", "Lúa", "cay"], ["chau", "Châu chấu", "sau"], ["ech", "Ếch"], ["ran", "Rắn"],
    ])],
    steps: [
      step("dau", "Ai ăn lúa", "Ngoài ruộng, cây lúa lớn lên nhờ nắng và nước. Có một con nhảy tanh tách hay gặm lá lúa.", "Con này màu xanh, chân sau dài, nhảy rất giỏi và ăn lá.", {
        board: see("chuoi", ["lua"]),
        ask: choice("Con nào gặm lá lúa?", "Châu chấu", [
          ["Rắn", "Rắn ăn thịt, không ăn lá lúa."], ["Đại bàng", "Đại bàng săn con vật, không gặm lá."],
        ], ["Đó là một loài côn trùng ăn cỏ.", "Tên con này có hai chữ ch."]),
        after: { board: see("chuoi", ["chau"]) },
      }),
      step("tiep", "Ai ăn châu chấu", "Ếch ngồi bờ ruộng đớp châu chấu. Rồi rắn lại bắt ếch.", "Con đứng sau ăn con đứng ngay trước nó.", {
        board: see("chuoi", ["ech", "ran"]),
        ask: tap("Chạm vào sinh vật tự làm ra thức ăn", "chuoi", ["lua", "chau", "ech", "ran"], ["lua"], ["Ai không phải đi săn hay đi gặm?", "Đó là cây, sống nhờ quang hợp."]),
      }),
      step("ten", "Mũi tên nói gì", "Mũi tên đi từ cái bị ăn đến con ăn nó. Chuỗi thức ăn thường bắt đầu từ cây xanh.", "Đọc mũi tên là: bị con đứng sau ăn.", {
        write: "lúa → châu chấu → ếch → rắn",
        ask: choice("Nếu hết châu chấu, ếch ra sao?", "Ếch thiếu thức ăn", [
          ["Ếch nhiều lên", "Bớt đồ ăn thì ếch khó mà đông thêm."], ["Ếch không sao cả", "Trong chuỗi này ếch sống nhờ châu chấu đó."],
        ], ["Ếch đang ăn gì trong chuỗi này?", "Mất món ăn thì ếch bị đói."]),
      }),
    ],
    recap: "Chuỗi thức ăn cho biết ai ăn ai. Mở đầu thường là cây xanh, mất một mắt xích thì con khác bị ảnh hưởng.",
  }),

  pack("tieu-hoa", "khoa-hoc", "Thức ăn đi đâu", [
    "Thức ăn đi đâu sau khi ăn?", "Tiêu hóa là gì", "Cơ quan tiêu hóa gồm những gì", "Dạ dày làm việc gì", "Hệ tiêu hóa hoạt động thế nào",
  ], [["tiêu hóa", "thức ăn đi đâu", "dạ dày làm"]], {
    boards: [flow("duong", "chain", "Đường đi của thức ăn: miệng, thực quản, dạ dày, ruột non, ruột già", [
      ["mieng", "Miệng", "rang"], ["quan", "Thực quản"], ["day", "Dạ dày", "da-day"], ["non", "Ruột non"], ["gia", "Ruột già"],
    ])],
    steps: [
      step("mieng", "Bắt đầu ở miệng", "Con cắn một miếng cơm. Răng nghiền nhỏ, còn một thứ nước làm cơm mềm ra.", "Lúc thèm ăn, trong miệng con ứa ra thứ nước đó.", {
        board: see("duong", ["mieng"]),
        ask: choice("Nước gì làm mềm thức ăn?", "Nước bọt", [
          ["Nước mắt", "Nước mắt ở mắt, không trộn vào cơm đâu."], ["Mồ hôi", "Mồ hôi ra ngoài da, không ở trong miệng."],
        ], ["Nước này có sẵn trong miệng.", "Tên có chữ bọt."]),
      }),
      step("xuong", "Xuống dạ dày", "Con nuốt, cơm đi qua ống thực quản xuống dạ dày. Dạ dày co bóp, trộn thức ăn với dịch tiêu hóa.", "Dạ dày như cái túi biết nhào trộn.", {
        board: see("duong", ["quan", "day"]),
        ask: tap("Chạm vào chỗ nhào trộn như cái túi", "duong", ["mieng", "quan", "day"], ["day"], ["Chỗ nào ở sau thực quản?", "Nó có hình cái túi."]),
      }),
      step("ruot", "Lấy chất bổ", "Tiếp theo là ruột non, một ống rất dài. Ở đây phần lớn chất bổ được hút vào máu.", "Ruột non giống đường dài, đủ chỗ để nhặt chất bổ.", {
        board: see("duong", ["non"]),
        ask: choice("Chất bổ đi vào đâu?", "Vào máu", [
          ["Vào phổi", "Phổi lo việc thở, không nhận thức ăn."], ["Ra ngoài ngay", "Ra ngay thì cơ thể không được gì cả."],
        ], ["Cái gì chạy khắp người để đem đồ đi?", "Đó là thứ màu đỏ."]),
      }),
      step("cuoi", "Phần còn lại", "Phần không dùng được xuống ruột già. Ruột già hút bớt nước, phần bã sau đó ra ngoài.", "Cơ thể giữ cái có ích và bỏ cái thừa.", {
        board: see("duong", ["gia"]),
        ask: tap("Chạm vào nơi hút bớt nước từ bã", "duong", ["day", "non", "gia"], ["gia"], ["Đó là đoạn cuối cùng.", "Tên đoạn này có chữ già."]),
      }),
    ],
    recap: "Thức ăn đi qua miệng, thực quản, dạ dày, ruột non, ruột già. Chất bổ vào máu, bã ra ngoài.",
  }),

  pack("tim-va-mau", "khoa-hoc", "Tim và máu", [
    "Tim làm việc gì?", "Tim và máu hoạt động thế nào", "Vì sao tim đập", "Máu chạy trong người thế nào", "Cơ quan tuần hoàn là gì",
  ], [["tim làm việc", "tim làm gì", "tim và máu", "trái tim", "tim đập", "máu chạy", "máu đi khắp", "cơ quan tuần hoàn", "tuần hoàn máu"]], {
    boards: [flow("mau", "cycle", "Máu đi vòng: tim, phổi, tim, khắp cơ thể", [
      ["tim", "Tim", "tim"], ["phoi", "Phổi", "phoi"], ["ve", "Về tim", "tim"], ["than", "Đi khắp cơ thể", "nguoi"],
    ])],
    steps: [
      step("bop", "Cái bơm trong ngực", "Con đặt tay lên ngực sẽ thấy thình thịch. Đó là tim đang co bóp không nghỉ.", "Tim giống cái bơm bóp rồi thả, đẩy máu đi.", {
        board: see("mau", ["tim"]),
        ask: choice("Tim làm việc gì?", "Bơm máu đi", [
          ["Nghiền thức ăn", "Nghiền thức ăn là việc của răng và dạ dày."], ["Giúp con nghĩ", "Suy nghĩ là việc của não."],
        ], ["Tim giống cái máy bơm nước.", "Thứ được bơm có màu đỏ."]),
      }),
      step("phoi", "Ghé phổi lấy ô-xi", "Máu từ tim sang phổi. Ở đó máu nhận khí ô-xi con vừa hít vào.", "Con hít vào là phổi có khí mới cho máu lấy.", {
        board: see("mau", ["phoi", "ve", "than"]),
        ask: tap("Chạm vào chỗ máu nhận ô-xi", "mau", ["tim", "phoi", "than"], ["phoi"], ["Chỗ nào chứa không khí con hít?", "Đó là phổi."]),
      }),
      step("khap", "Đi giao hàng", "Máu về tim rồi được bơm đi khắp người. Nó mang ô-xi và chất bổ đến từng chỗ.", "Máu như người giao hàng đi theo đường ống gọi là mạch máu.", {
        board: see("mau", ["than"]),
        ask: choice("Con chạy nhanh thì tim thế nào?", "Đập nhanh hơn", [
          ["Đập chậm đi", "Chạy cần nhiều ô-xi hơn, nên tim không chậm lại."], ["Ngừng nghỉ", "Tim không bao giờ nghỉ đâu con."],
        ], ["Lúc chạy xong, ngực con ra sao?", "Cơ cần thêm ô-xi nên tim làm gấp."]),
      }),
    ],
    recap: "Tim bơm máu. Máu lấy ô-xi ở phổi, về tim, rồi mang ô-xi và chất bổ đi khắp người.",
  }),

  pack("troi-xanh", "khoa-hoc", "Vì sao trời xanh", [
    "Vì sao bầu trời màu xanh?", "Tại sao trời xanh", "Sao bầu trời lại xanh", "Bầu trời có màu xanh do đâu",
  ], [["bầu trời màu xanh", "bầu trời xanh", "bầu trời lại xanh", "bầu trời có màu xanh", "trời xanh", "trời màu xanh"], WHY], {
    boards: [flow("nang", "chain", "Nắng nhiều màu đi qua không khí, màu xanh bị tỏa ra khắp nơi", [
      ["troi", "Nắng: nhiều màu", "mat-troi"], ["khi", "Gặp không khí", "gio"], ["toa", "Màu xanh tỏa khắp trời", "mat"],
    ])],
    steps: [
      step("mau", "Nắng có nhiều màu", "Nắng nhìn trắng nhưng thật ra gồm nhiều màu trộn lại. Con từng thấy chúng tách ra chưa?", "Sau mưa, nắng tách thành nhiều màu trên trời.", {
        board: see("nang", ["troi"]),
        ask: choice("Khi nào con thấy đủ màu của nắng?", "Khi có cầu vồng", [
          ["Khi trời tối", "Tối thì không có nắng để tách màu."], ["Khi nhắm mắt", "Nhắm mắt thì đâu thấy màu nào."],
        ], ["Nó cong cong sau cơn mưa.", "Tên gọi có chữ cầu."]),
      }),
      step("va", "Gặp không khí", "Không khí gồm những hạt cực nhỏ mắt không thấy. Nắng đụng vào chúng, màu xanh bị hắt tứ tung nhiều hơn màu đỏ.", "Giống bi nhỏ va vào vật cản rồi văng đi. Ánh xanh văng nhiều nhất trong hai màu đó.", {
        board: see("nang", ["khi"]),
        ask: choice("Màu nào bị hắt đi nhiều hơn?", "Màu xanh", [
          ["Màu đỏ", "Ánh đỏ đi khá thẳng, ít bị hắt ra."], ["Không màu nào", "Nếu vậy trời sẽ tối đen như ngoài vũ trụ."],
        ], ["Con nhìn lên trời thấy màu gì?", "Màu văng khắp nơi là màu bầu trời."]),
        after: { board: see("nang", ["toa"]) },
      }),
      step("nhin", "Nhìn đâu cũng xanh", "Ánh xanh bay đến mắt con từ mọi phía trên trời. Hiện tượng hắt ra đó gọi là tán xạ.", "Trời không sơn màu. Màu xanh là ánh sáng bị không khí hắt lại.", {
        board: see("nang", undefined, ["toa"]),
        ask: choice("Trời xanh là do đâu?", "Không khí tán xạ ánh sáng", [
          ["Biển in lên trời", "Chỗ xa biển bầu trời vẫn xanh mà con."], ["Trời được sơn xanh", "Trên cao không có gì để sơn đâu."],
        ], ["Nghĩ đến ánh xanh bị hắt đi.", "Nhờ những hạt trong không khí."]),
      }),
    ],
    recap: "Nắng gồm nhiều màu. Không khí hắt ánh xanh ra khắp nơi nên nhìn đâu trên trời cũng thấy xanh.",
  }),

  pack("cau-vong", "khoa-hoc", "Cầu vồng", [
    "Vì sao có cầu vồng?", "Cầu vồng từ đâu ra", "Tại sao sau mưa có cầu vồng", "Cầu vồng có mấy màu", "Cầu vồng là gì",
  ], [["cầu vồng"]], {
    boards: [flow("vong", "chain", "Nắng chiếu vào giọt mưa, tách thành nhiều màu, đến mắt người", [
      ["nang", "Nắng sau lưng", "mat-troi"], ["giot", "Giọt nước phía trước", "nuoc"], ["tach", "Ánh sáng tách màu", "mua"], ["mat", "Đến mắt con", "mat"],
    ])],
    steps: [
      step("khi", "Cần những gì", "Con hay thấy cầu vồng khi vừa mưa xong. Lúc đó trong không khí còn gì?", "Mưa vừa tạnh, vẫn còn nước nhỏ lơ lửng và nắng đã ló.", {
        board: see("vong", ["nang"]),
        ask: choice("Cầu vồng cần nắng và gì nữa?", "Giọt nước", [
          ["Khói bếp", "Khói không tách được nắng thành cầu vồng."], ["Gió to", "Gió không làm ra màu được."],
        ], ["Mưa để lại gì trên không?", "Thứ đó làm ướt áo con."]),
        after: { board: see("vong", ["giot"]) },
      }),
      step("tach", "Giọt nước tách màu", "Nắng chui vào giọt nước thì bị bẻ cong, dội lại rồi đi ra. Mỗi màu bẻ một chút khác nhau.", "Vì mỗi màu lệch một kiểu nên chúng rời nhau ra.", {
        board: see("vong", ["tach", "mat"]),
        ask: choice("Sao các màu tách ra được?", "Mỗi màu lệch khác nhau", [
          ["Giọt nước có sơn", "Nước trong suốt, không có sơn."], ["Mắt con tự vẽ", "Máy ảnh cũng chụp được cầu vồng đó con."],
        ], ["Nhớ chữ bẻ cong.", "Các màu không đi cùng một đường."]),
      }),
      step("dung", "Đứng thế nào", "Muốn thấy cầu vồng, Mặt Trời phải ở sau lưng con. Phía trước là màn nước.", "Nắng từ sau con chiếu tới giọt nước rồi dội về mắt.", {
        board: see("vong", ["nang"], ["nang"]),
        ask: tap("Chạm vào thứ phải ở sau lưng con", "vong", ["nang", "giot"], ["nang"], ["Thứ nào chiếu sáng?", "Đó là nắng."]),
        help: { example: mini("Lấy vòi phun sương khi có nắng.", "Đứng quay lưng về nắng, con có thể thấy cầu vồng nhỏ.") },
      }),
    ],
    recap: "Nắng đi vào giọt nước, bẻ cong rồi dội ra, các màu tách nhau thành cầu vồng.",
  }),

  pack("nam-cham", "khoa-hoc", "Nam châm hút gì", [
    "Nam châm hút được những gì?", "Nam châm là gì", "Cực nam châm hút đẩy thế nào", "Sao hai nam châm đẩy nhau", "Cho con hỏi về nam châm",
  ], [["nam châm"]], {
    boards: [
      table("vat", "Bảng đồ vật thử với nam châm", ["Đồ vật", "Làm bằng"], [["kep", "Kẹp giấy", "Sắt, thép"], ["thuoc", "Thước kẻ", "Nhựa"], ["dua", "Đũa", "Gỗ"]]),
      table("cuc", "Bảng hai cực đặt gần nhau", ["Lần thử", "Hai cực"], [["cung", "Một", "Bắc và Bắc"], ["khac", "Hai", "Bắc và Nam"]]),
    ],
    steps: [
      step("thu", "Thử với đồ vật", "Con đưa nam châm lại gần kẹp giấy, thước nhựa và đũa gỗ. Đoán xem cái nào chạy theo?", "Nam châm thích đồ có sắt.", {
        board: see("vat", ["head", "kep", "thuoc", "dua"]),
        ask: tap("Chạm vào vật bị nam châm hút", "vat", ["kep", "thuoc", "dua"], ["kep"], ["Vật nào là kim loại có sắt?", "Vật nhỏ con dùng để giữ giấy."]),
        after: { say: "Nam châm hút sắt, thép. Không phải kim loại nào cũng hút, như đồng và nhôm thì không." },
      }),
      step("hai_cuc", "Hai đầu khác nhau", "Mỗi nam châm có hai cực, gọi là cực Bắc và cực Nam. Con đưa hai cực giống nhau lại gần.", "Cực giống nhau thì không chịu ở gần nhau.", {
        board: see("cuc", ["head", "cung"], ["cung"]),
        ask: choice("Bắc gặp Bắc thì sao?", "Đẩy nhau", [
          ["Hút nhau", "Hút nhau là khi hai cực khác tên."], ["Không sao cả", "Con sẽ thấy tay bị cản lại đó."],
        ], ["Con thấy như có gì cản giữa hai đầu.", "Giống nhau thì tránh nhau."]),
      }),
      step("khac", "Đổi đầu thử lại", "Giờ con quay một thanh lại để cực Bắc gặp cực Nam. Đoán tiếp nhé.", "Lần này hai cực khác tên.", {
        board: see("cuc", ["khac"], ["khac"]),
        ask: choice("Bắc gặp Nam thì sao?", "Hút nhau", [
          ["Đẩy nhau", "Đẩy nhau là khi hai cực cùng tên."], ["Vỡ ra", "Nam châm không vỡ vì gặp nhau đâu."],
        ], ["Ngược với lúc hai cực giống nhau.", "Chúng dính lại."]),
        after: { write: "cùng cực đẩy, khác cực hút" },
      }),
    ],
    recap: "Nam châm hút sắt, thép. Hai cực cùng tên đẩy nhau, khác tên hút nhau.",
  }),

  pack("mach-dien", "khoa-hoc", "Mạch điện thắp đèn", [
    "Mạch điện đơn giản là gì?", "Làm sao cho bóng đèn sáng", "Lắp mạch điện với pin thế nào", "Vì sao bật công tắc đèn sáng", "Vật dẫn điện là gì",
  ], [["mạch điện", "dòng điện", "dẫn điện", "cách điện", "công tắc", "bóng đèn sáng"]], {
    boards: [flow("mach", "cycle", "Mạch kín: pin, dây, công tắc, bóng đèn", [
      ["pin", "Pin", "pin"], ["day", "Dây dẫn"], ["tac", "Công tắc"], ["den", "Bóng đèn", "bong-den"],
    ])],
    steps: [
      step("do", "Đồ cần có", "Trong đèn pin có pin, dây dẫn, công tắc và bóng đèn. Thứ nào đẩy dòng điện đi?", "Đèn pin hết sáng thì mình thay thứ này.", {
        board: see("mach", ["pin", "day", "tac", "den"]),
        ask: tap("Chạm vào nguồn điện", "mach", ["pin", "day", "tac", "den"], ["pin"], ["Thứ nào dùng lâu thì hết?", "Nó có đầu cộng và đầu trừ."]),
      }),
      step("kin", "Đường phải kín", "Điện chỉ chạy khi đường đi nối thành vòng liền từ pin qua đèn rồi về pin. Công tắc mở thì vòng bị đứt.", "Giống đường chạy vòng tròn, đứt một khúc là không chạy hết vòng được.", {
        board: see("mach", undefined, ["tac"]),
        ask: choice("Dây bị đứt một chỗ thì đèn sao?", "Đèn tắt", [
          ["Đèn sáng hơn", "Đường đứt thì điện không qua được."], ["Vẫn sáng", "Điện cần vòng liền mới chạy."],
        ], ["Vòng còn kín không?", "Không kín thì không có dòng điện."]),
      }),
      step("dan", "Vật nào cho điện qua", "Kim loại như đồng cho điện đi qua. Nhựa thì không, nên dây điện được bọc nhựa.", "Lõi dây để dẫn điện, vỏ để che cho an toàn.", {
        ask: choice("Vỏ dây bọc nhựa để làm gì?", "Giữ an toàn", [
          ["Cho điện chạy nhanh", "Điện chạy trong lõi, vỏ nhựa không giúp chạy."], ["Để đèn đổi màu", "Vỏ dây không làm đèn đổi màu."],
        ], ["Tay chạm vào vỏ có sao không?", "Nhựa không cho điện đi qua."]),
        after: { say: "Con chỉ thử bằng pin nhỏ. Đừng bao giờ nghịch ổ điện trong nhà." },
      }),
    ],
    recap: "Đèn sáng khi pin, dây, công tắc và bóng đèn nối thành vòng kín. Không nghịch ổ điện.",
  }),

  pack("am-thanh", "khoa-hoc", "Âm thanh từ đâu", [
    "Âm thanh từ đâu mà có?", "Vì sao mình nghe được tiếng", "Âm thanh là gì", "Âm thanh truyền đi thế nào", "Sao trống đánh lại kêu",
  ], [["âm thanh", "trống đánh lại kêu", "nghe được tiếng"]], {
    boards: [flow("tieng", "chain", "Vật rung, không khí rung, tai nghe", [
      ["rung", "Vật rung", "loa"], ["khi", "Không khí rung theo", "gio"], ["tai", "Tai nhận được", "tai"],
    ])],
    steps: [
      step("co", "Sờ vào cổ họng", "Con đặt tay lên cổ rồi kêu a thật dài. Tay con thấy gì?", "Lúc nói, trong cổ có hai dây nhỏ đang rung.", {
        ask: choice("Tay con thấy gì khi kêu?", "Cổ rung rung", [
          ["Cổ lạnh đi", "Kêu lên thì cổ không lạnh đi đâu."], ["Không có gì", "Con thử lại, kêu to hơn và để tay nhẹ nhé."],
        ], ["Giống lúc chạm vào điện thoại đang đổ chuông.", "Có gì đó đang chuyển động rất nhanh."]),
        after: { say: "Đúng rồi. Âm thanh sinh ra khi có vật rung.", board: see("tieng", ["rung"]) },
      }),
      step("truyen", "Tiếng đi đến tai", "Vật rung làm không khí bên cạnh rung theo, lan dần đến tai con. Gỗ và nước cũng truyền được tiếng.", "Giống ném đá xuống ao, gợn nước lan ra xa.", {
        board: see("tieng", ["khi", "tai"]),
        ask: tap("Chạm vào thứ đem tiếng đến tai", "tieng", ["rung", "khi", "tai"], ["khi"], ["Cái gì ở giữa trống và tai?", "Đó là thứ con đang thở."]),
      }),
      step("tat", "Làm sao hết kêu", "Con gõ trống rồi đặt tay áp lên mặt trống. Đoán xem tiếng thế nào?", "Tay giữ lại thì mặt trống không rung được.", {
        ask: choice("Giữ mặt trống lại thì sao?", "Tiếng tắt", [
          ["Kêu to hơn", "Muốn to thì phải rung mạnh, tay lại đang giữ."], ["Kêu mãi", "Hết rung thì cũng hết tiếng."],
        ], ["Tiếng cần điều gì mới có?", "Không rung thì không kêu."]),
      }),
    ],
    recap: "Vật rung tạo ra âm thanh. Rung động truyền qua không khí, chất lỏng, chất rắn đến tai.",
  }),
];
