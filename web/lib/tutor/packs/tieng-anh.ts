// Tiếng Anh tiểu học, giảng bằng tiếng Việt. Chưa có giáo viên duyệt.
import { choice, mini, pack, see, sentence, step, table, tap } from "./make.ts";

export const english = [
  pack("a-an", "tieng-anh", "Khi nào dùng a, an", [
    "Khi nào dùng a khi nào dùng an?", "Phân biệt a/an thế nào", "A và an khác nhau gì", "Mạo từ a an trong tiếng Anh",
  ], [["a an", "a hay an", "a và an", "dùng a khi nào", "mạo từ a", "khi nào dùng an"]], {
    boards: [table("vd", "Bảng ví dụ a và an", ["Dùng a", "Dùng an"], [["mot", "a cat", "an apple"], ["hai", "a dog", "an egg"]])],
    steps: [
      step("mieng", "Đọc thử cho thuận", "Con đọc to: a apple rồi an apple. Cách nào trơn miệng hơn?", "Hai âm a đứng sát nhau nghe bị vấp.", {
        ask: choice("Cách nào đọc trơn hơn?", "an apple", [["a apple", "Đọc thế bị vấp giữa hai âm a."]], ["Thử đọc nhanh cả hai.", "Âm n giúp nối sang chữ sau."]),
        after: { say: "Cả a và an đều nghĩa là một. An dùng trước nguyên âm.", board: see("vd", ["head", "mot", "hai"]) },
      }),
      step("am", "Nghe âm đầu", "Nguyên âm thường là các chữ a, e, i, o, u. Còn lại thì dùng a.", "Nghe âm đầu tiên của từ đứng sau.", {
        write: "an + a, e, i, o, u (âm)",
        ask: choice("___ orange: điền gì?", "an", [["a", "Orange bắt đầu bằng âm o, là nguyên âm."]], ["Âm đầu của orange là gì?", "Chữ o là nguyên âm."]),
      }),
      step("banana", "Thử từ khác", "Giờ đến banana, quả chuối. Âm đầu là âm bờ.", "Âm bờ không phải nguyên âm.", {
        ask: choice("___ banana: điền gì?", "a", [["an", "Banana mở đầu bằng âm bờ nên không cần an."]], ["B có phải nguyên âm không?", "Phụ âm thì dùng từ ngắn hơn."]),
        help: { example: mini("a pen: âm pờ, dùng a.", "an ant: âm a, dùng an.") },
      }),
      step("h", "Chú ý âm, không phải chữ", "Chữ hour viết h nhưng h câm, đọc như âm ao. Vì vậy mình nhìn âm chứ không nhìn chữ.", "Cái tai quyết định, không phải con mắt.", {
        ask: choice("___ hour: điền gì?", "an", [["a", "Chữ h ở đây không đọc, âm đầu là nguyên âm."]], ["Đọc hour lên nghe âm gì trước?", "H câm."]),
      }),
    ],
    recap: "Trước nguyên âm dùng an, trước phụ âm dùng a. Nghe âm, đừng chỉ nhìn chữ.",
  }),

  pack("so-nhieu", "tieng-anh", "Số nhiều thêm s, es", [
    "Số nhiều trong tiếng Anh thêm s hay es?", "Khi nào thêm es", "Cách viết số nhiều tiếng Anh", "Thêm s es thế nào", "Viết số nhiều trong tiếng Anh",
  ], [["số nhiều", "thêm s hay es", "thêm es", "s es"], ["tiếng anh", "thêm s", "thêm es", "s es", "plural"]], {
    boards: [table("quy", "Bảng thêm s và es", ["Số một", "Số nhiều"], [["cat", "cat", "cats"], ["box", "box", "boxes"], ["watch", "watch", "watches"]])],
    steps: [
      step("s", "Thường thêm s", "Một con mèo là a cat. Hai con mèo thì thêm đuôi vào cuối từ.", "Từ hai cái trở lên, tiếng Anh đổi đuôi từ.", {
        ask: choice("Two ___: điền gì?", "cats", [["cat", "Có hai con nên từ phải đổi đuôi."], ["cates", "Cat chỉ cần thêm một chữ s."]], ["Thêm một chữ cái vào cuối.", "Chữ s."]),
        after: { board: see("quy", ["head", "cat"]) },
      }),
      step("es", "Khi nào thêm es", "Từ kết thúc bằng s, x, ch, sh thì thêm es. Vì thêm mỗi s sẽ rất khó đọc.", "Đuôi es tạo thêm một tiếng để đọc được.", {
        ask: choice("One box, two ___", "boxes", [["boxs", "Đuôi x gặp s rất khó đọc."], ["box", "Có hai cái thì phải đổi đuôi."]], ["Box kết thúc bằng chữ gì?", "Đuôi x thì thêm hai chữ cái."]),
        after: { board: see("quy", ["box", "watch"]) },
      }),
      step("tu", "Con phân loại", "Trong ba từ cat, box, watch, có từ chỉ thêm s. Con tìm nhé.", "Xem chữ cuối của mỗi từ.", {
        board: see("quy"),
        ask: tap("Chạm từ chỉ thêm s", "quy", ["cat", "box", "watch"], ["cat"], ["Từ nào không kết thúc bằng x hay ch?", "Con vật kêu meo."]),
        after: { say: "Vài từ đổi hẳn như child thành children. Những từ đó con nhớ riêng." },
      }),
    ],
    recap: "Đa số thêm s. Đuôi s, x, ch, sh thêm es. Vài từ đổi riêng, như child thành children.",
  }),

  pack("he-she-it", "tieng-anh", "He, she, it", [
    "Khi nào dùng he she it?", "He she it khác nhau thế nào", "He và she là gì", "Phân biệt he she it",
  ], [["he she", "he she it", "he và she", "she it", "he hay she"]], {
    boards: [table("dai", "Bảng he, she, it", ["Từ thay tên"], [["he", "he"], ["she", "she"], ["it", "it"]]), sentence("cau", "Lan is my friend. She is kind.", [["p0", "Lan", "A"], ["p1", "friend", "B"], ["p2", "She", "C"]])],
    steps: [
      step("thay", "Từ thay tên", "Nói mãi tên một người thì mệt. Tiếng Anh dùng he, she, it để thay tên.", "Tiếng Việt cũng nói cậu ấy, cô ấy, nó.", {
        board: see("dai", ["head", "he", "she", "it"]),
        ask: tap("Bạn trai tên Nam, chạm từ thay", "dai", ["he", "she", "it"], ["he"], ["Từ này dành cho con trai, đàn ông.", "Từ chỉ có hai chữ cái, bắt đầu bằng h."]),
      }),
      step("nu", "Cho con gái, phụ nữ", "Mẹ con, cô giáo, bạn gái đều là nữ. Mình chọn từ nào để thay?", "Nữ dùng một từ riêng, có ba chữ cái.", {
        ask: choice("My mother. ___ is a doctor.", "She", [["He", "He dành cho nam."], ["It", "It dùng cho đồ vật, con vật."]], ["Mẹ là nam hay nữ?", "Từ bắt đầu bằng chữ s."]),
      }),
      step("vat", "Đồ vật, con vật", "Cái bàn, quyển sách, con cá thì dùng it. Thú cưng thân thiết có khi được gọi he hoặc she.", "It giống chữ nó trong tiếng Việt.", {
        board: see("dai", undefined, ["it"]),
        ask: choice("I have a book. ___ is new.", "It", [["He", "Quyển sách không phải người nam."], ["She", "Quyển sách không phải người nữ."]], ["Sách là người hay vật?", "Từ có hai chữ cái, bắt đầu bằng i."]),
      }),
      step("tim", "Ai được thay", "Trong câu Lan is my friend, she is kind, từ she đang thay cho ai?", "Nhìn lại câu trước để tìm người nữ.", {
        board: see("cau", ["text", "p0", "p1", "p2"]),
        ask: tap("Chạm tên được She thay", "cau", ["p0", "p1", "p2"], ["p0"], ["Tìm tên riêng.", "Tên đứng đầu câu."]),
      }),
    ],
    recap: "He cho nam, she cho nữ, it cho đồ vật và con vật.",
  }),

  pack("gio-tieng-anh", "tieng-anh", "Nói giờ tiếng Anh", [
    "Cách nói giờ trong tiếng Anh?", "Hỏi giờ tiếng Anh thế nào", "What time is it trả lời sao", "Đọc giờ tiếng Anh", "Mấy giờ tiếng Anh nói thế nào",
  ], [["nói giờ", "hỏi giờ", "đọc giờ", "xem giờ", "mấy giờ", "what time"], ["tiếng anh", "what time", "english"]], {
    boards: [table("gio", "Bảng cách nói giờ", ["Kim dài chỉ", "Cách nói"], [["dung", "số mười hai", "o'clock"], ["hon", "số ba", "quarter past"], ["ruoi", "số sáu", "half past"], ["kem", "số chín", "quarter to"]])],
    steps: [
      step("hoi", "Câu hỏi giờ", "Muốn hỏi mấy giờ, con nói What time is it? Trả lời bắt đầu bằng It's.", "Time là giờ, what là gì.", {
        ask: choice("Câu nào hỏi giờ?", "What time is it?", [["What is it?", "Câu này hỏi cái gì đó, chưa hỏi giờ."], ["How are you?", "Câu này hỏi thăm sức khỏe."]], ["Tìm chữ time.", "Time nghĩa là giờ."]),
      }),
      step("dung", "Giờ đúng", "Kim dài chỉ số mười hai là giờ đúng. Con nói số giờ rồi thêm o'clock.", "O'clock chỉ dùng khi không có phút lẻ.", {
        board: see("gio", ["head", "dung"]),
        ask: choice("Bảy giờ đúng nói sao?", "It's seven o'clock", [["It's half past seven", "Half past là rưỡi."], ["It's seven past", "Giờ đúng không có chữ past."]], ["Giờ đúng đi với chữ gì?", "Chữ có dấu phẩy trên, o'..."]),
      }),
      step("ruoi", "Rưỡi và mười lăm phút", "Half past là rưỡi. Quarter past là qua mười lăm phút, quarter to là kém mười lăm.", "Past là đã qua giờ đó, to là sắp tới giờ đó.", {
        board: see("gio", ["hon", "ruoi", "kem"]),
        ask: tap("Chạm cách nói giờ rưỡi", "gio", ["dung", "hon", "ruoi", "kem"], ["ruoi"], ["Half là một nửa.", "Kim dài chỉ số sáu."]),
      }),
      step("thu", "Con thử nói", "Đồng hồ chỉ tám giờ rưỡi. Chú ý nói số giờ đã qua.", "Rưỡi thì nói half past rồi đến số giờ.", {
        ask: choice("Tám giờ rưỡi là gì?", "half past eight", [["half past nine", "Chưa đến chín giờ, giờ đã qua là tám."], ["eight o'clock", "Đó là tám giờ đúng."]], ["Đã qua mấy giờ?", "Nửa tiếng sau tám giờ."]),
        help: { example: mini("Hai giờ rưỡi: half past two.", "Ba giờ kém mười lăm: quarter to three.") },
      }),
    ],
    recap: "Giờ đúng dùng o'clock, rưỡi dùng half past, hơn mười lăm quarter past, kém quarter to.",
  }),

  pack("there-is-are", "tieng-anh", "There is, there are", [
    "Khi nào dùng there is there are?", "There is và there are khác gì", "Cách dùng there is", "Cấu trúc there are",
  ], [["there is", "there are"]], {
    boards: [table("vd", "Bảng there is và there are", ["Có mấy", "Nói thế nào"], [["mot", "một", "There is a book."], ["nhieu", "nhiều", "There are two books."]])],
    steps: [
      step("co", "Nói có gì đó", "Con muốn nói trên bàn có đồ gì. Tiếng Anh mở đầu bằng there is hoặc there are.", "Cả hai đều nghĩa là có.", {
        ask: choice("There is, there are nghĩa là gì?", "có", [["ở đâu", "Hỏi ở đâu dùng where."], ["của tôi", "Của tôi là my."]], ["Mình đang kể trên bàn thế nào?", "Một chữ ngắn để nói đồ vật tồn tại."]),
      }),
      step("dem", "Đếm trước khi nói", "Một thứ thì dùng is. Từ hai thứ trở lên thì dùng are.", "Đếm xem một hay nhiều rồi mới chọn.", {
        board: see("vd", ["head", "mot", "nhieu"]),
        ask: tap("Chạm câu nói về một quyển", "vd", ["mot", "nhieu"], ["mot"], ["Câu nào dùng chữ a?", "A nghĩa là một."]),
      }),
      step("thu", "Con thử điền", "Trong phòng có ba cái ghế. Con điền vào: There ___ three chairs.", "Ba cái là nhiều.", {
        ask: choice("There ___ three chairs.", "are", [["is", "Is chỉ dùng cho một thứ."]], ["Ba cái là một hay nhiều?", "Nhiều thì dùng từ ba chữ cái."]),
        after: { write: "There are three chairs." },
      }),
      step("mot", "Một thứ", "Thêm một câu: There ___ a cat under the bed. Con đếm mấy con mèo?", "Chữ a cho biết chỉ một.", {
        ask: choice("There ___ a cat.", "is", [["are", "Chỉ có một con mèo thôi."]], ["Chữ a nghĩa là mấy?", "Một thì dùng từ hai chữ cái."]),
      }),
    ],
    recap: "There is cho một thứ, there are cho nhiều thứ.",
  }),
];
