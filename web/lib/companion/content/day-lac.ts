// docs/33: "Dạy Lạc". Khuôn và sáu bài đầu ở day-lac-2.ts. Câu bé dạy nằm ở ô `loi_day`.
import type { Script } from "../types.ts";
import { dayLac, scripts as first } from "./day-lac-2.ts";

export const scripts: Script[] = [
  ...first,
  dayLac({
    id: "ban-moi", title: "Làm quen bạn mới", invite: "Lớp có bạn mới. Mình có cách làm quen độc lắm.", cover: "ban-trai", scene: "lop-hoc",
    brag: "Cách của mình: đứng trước bạn mới, đọc liền hai mươi điều về mình, không nghỉ. Biết hết về mình là thân ngay!",
    flaws: [
      ["noi", "Bạn ấy chưa được nói câu nào", "Ơ, mình nói kín cả giờ ra chơi. Vậy phải chừa chỗ cho bạn kiểu gì? Con dạy mình đi."],
      ["ngop", "Nghe một lèo ngợp lắm", "Ngợp á? Bảo sao bạn ấy nhìn ra cửa. Vậy bắt đầu thế nào cho nhẹ? Con dạy mình đi."],
    ],
    how: [
      ["hoi", "Hỏi bạn mấy câu", "Hỏi bạn, rõ! “Tên gì? Nhà đâu? Thích gì? Sao chuyển trường? Được mấy điểm?” Bạn ấy tưởng bị hỏi cung. Sửa sao đây?"],
      ["ru", "Rủ bạn chơi cùng", "Rủ chơi, rõ! Mình kéo tay bạn chạy ra sân, không hỏi một câu, bắt bạn làm thủ môn. Bạn ấy đứng ngơ ngác. Thiếu gì?"],
    ],
    placeholder: "Lạc ơi, làm quen thì…", ideas: ["Chào, nói tên rồi chờ bạn", "Hỏi một câu, nghe bạn trả lời", "Rủ chơi, bạn không muốn thì thôi"],
    done: "“{loi_day}”. Mình làm chậm lại: “Chào cậu, mình là Lạc. Cậu thích chơi gì?” Rồi mình im, chờ, nghe cho hết.",
    ai: "Nói lại điều con dạy, rồi Lạc chào, hỏi một câu và chờ bạn.",
    hard: "Câu khó: bạn mới chỉ gật đầu rồi cúi xuống, không nói gì. Mình làm sao?",
    answers: [
      ["ngai", "Chắc bạn ngại, cứ từ từ", "Ừ, mới đến chỗ lạ ai cũng có thể ngại. Mình ngồi gần, mai chào tiếp, không ép."],
      ["ghet", "Chắc bạn ghét mình", "Mình cũng suýt nghĩ thế. Nhưng mới gặp một lần thì chưa biết được, có thể bạn đang ngại. Mai mình chào lại."],
      ["ru", "Rủ bạn ngồi vẽ cạnh mình", "Hay đấy, vẽ cạnh nhau không cần nói nhiều. Bạn muốn thì nói, chưa muốn cũng được."],
    ],
    end: { title: "Tớ dạy Lạc làm quen", offscreen: "Mai chào một bạn con ít nói chuyện, hỏi một câu.", tease: "Lần sau mình đo cái bàn, con trông nhé.", followUp: "tap_noi" },
  }),
  dayLac({
    id: "gang-tay", title: "Bàn dài mấy gang?", invite: "Mình đo bàn được tám gang, bạn đo ra sáu!", cover: "ban-tay", scene: "lop-hoc",
    brag: "Mình đo bàn được tám gang. Bạn đo được sáu gang. Vậy cái bàn co lại khi bạn chạm vào! Mình phát hiện ra bàn thần kỳ.",
    flaws: [
      ["tay", "Tay hai bạn to nhỏ khác nhau", "Ơ, tay mình bé hơn tay bạn thật. Vậy con số đo nói điều gì? Con dạy mình đi."],
      ["ban", "Cái bàn đâu có co", "Bàn không co á? Vậy sao ra hai số? Con dạy mình đi."],
    ],
    how: [
      ["tay", "Ai tay to thì ra số nhỏ", "Tay to số nhỏ, rõ! Mình đặt đóng bàn mới “tám gang”. Bác thợ tay to làm ra cái bàn dài gấp rưỡi, không lọt cửa. Sửa sao?"],
      ["mot", "Cùng dùng một người đo", "Một người đo, rõ! Bạn ấy là máy đo duy nhất. Bạn ấy nghỉ ốm, cả lớp không đo được gì. Có cách nào không cần bạn ấy?"],
    ],
    placeholder: "Lạc ơi, muốn đo thì…", ideas: ["Dùng thước, ai đo cũng giống nhau", "Gang khác nhau nên số khác nhau", "Nói rõ đo bằng gang của ai"],
    done: "“{loi_day}”. Mình nghĩ ra rồi: gang tay để đoán nhanh thì được, còn muốn ai cũng hiểu như nhau thì lấy thước đo bằng xăng-ti-mét.",
    ai: "Nói lại điều con dạy, rồi Lạc lấy thước đo cái bàn.",
    hard: "Câu khó: ra bãi không có thước, mình cần biết cái hố cát rộng cỡ nào. Làm sao?",
    answers: [
      ["buoc", "Đếm bước, rồi đo một bước", "Khéo thật: đếm bước tại chỗ, về nhà đo một bước dài bao nhiêu là tính ra được."],
      ["gang", "Cứ đo bằng gang của tớ", "Được, miễn mình nhớ đó là gang của con. Muốn kể cho người khác thì về đo gang ấy bằng thước."],
      ["que", "Lấy một cái que làm thước", "Hay quá, cái que không đổi cỡ. Đếm mấy que ở bãi, về đo cái que một lần là xong."],
    ],
    end: { title: "Tớ dạy Lạc vì sao cần thước", offscreen: "Đo bàn ăn bằng gang của con và của người lớn, so số.", tease: "Lần sau mình đi chợ, tiền nong rối lắm.", followUp: "lam_thu" },
  }),
  dayLac({
    id: "lam-tron-tien", title: "Lạc đi chợ", invite: "Mình ước tiền đi chợ siêu nhanh. Nhưng hơi thiếu.", cover: "ba", scene: "cho-dem",
    brag: "Rau mười chín nghìn, cá bốn mươi tám nghìn. Mình bỏ hết số lẻ: mười cộng bốn mươi, mang năm mươi nghìn là đủ!",
    flaws: [
      ["thieu", "Mang năm mươi là thiếu tiền", "Thiếu á? Mình đã cộng rất cẩn thận mà. Sai ở bước bỏ số lẻ sao? Con dạy mình đi."],
      ["gan", "Mười chín gần hai mươi hơn", "Ơ, mười chín đứng sát hai mươi, mình lại kéo nó về tận mười. Con dạy mình làm tròn đi."],
    ],
    how: [
      ["gan", "Lấy số chục gần nhất", "Số chục gần nhất, rõ! Kẹo hai mươi tư nghìn, mình làm tròn hai mươi, mang đúng hai mươi. Cô bán hàng chờ mãi bốn nghìn. Sao nhỉ?"],
      ["len", "Cứ làm tròn lên", "Tròn lên, rõ! Cái tăm một nghìn mình tính thành một trăm nghìn, vác cả ví đi mua tăm. Tròn lên tới đâu thì vừa?"],
    ],
    placeholder: "Lạc ơi, đi chợ thì…", ideas: ["Làm tròn lên chục gần nhất", "Ước cho dư, đừng để thiếu", "Ước xong phải đếm lại thật"],
    done: "“{loi_day}”. Mình tính lại: mười chín thành hai mươi, bốn mươi tám thành năm mươi, cộng bảy mươi nghìn. Giá thật sáu mươi bảy, đủ rồi còn dư.",
    ai: "Nói lại điều con dạy, rồi Lạc ước bảy mươi nghìn và so với sáu mươi bảy nghìn.",
    hard: "Câu khó: ba món, mỗi món hai mươi hai nghìn, mang sáu mươi nghìn đủ không?",
    answers: [
      ["khong", "Không đủ, thiếu sáu nghìn", "Đúng, ba lần hai mươi hai là sáu mươi sáu. Làm tròn xuống ở đây là hụt, đi chợ nên tròn lên."],
      ["du", "Đủ, vì tròn là sáu mươi", "Mình cộng thật: hai hai, bốn bốn, sáu sáu. Sáu mươi thì hụt sáu nghìn. Trả tiền thì nên ước dư ra."],
    ],
    end: { title: "Tớ dạy Lạc ước tiền đi chợ", offscreen: "Đi chợ cùng người lớn, ước tổng tiền trước khi trả.", tease: "Lần sau mình đọc tin lạ trên mạng, hú hồn.", followUp: "lam_thu" },
  }),
  dayLac({
    id: "tin-that-bia", title: "Tin lạ trên mạng", invite: "Mình vừa đọc tin: có mèo biết bay! Nghe không?", cover: "loa", scene: "phong-ngu",
    brag: "Trên mạng có ảnh mèo mọc cánh, chữ to, ba chấm than, nghìn người thích. Vậy là thật! Mình gửi cho cả lớp ngay đây.",
    flaws: [
      ["thich", "Nhiều người thích chưa chắc thật", "Nghìn người thích mà vẫn sai được á? Vậy xem cái gì mới biết? Con dạy mình đi."],
      ["anh", "Ảnh cũng làm giả được", "Ảnh chế được á? Mình tưởng có ảnh là có thật. Vậy kiểm kiểu gì? Con dạy mình đi."],
    ],
    how: [
      ["ai", "Xem ai là người đăng", "Xem người đăng, rõ! Người đăng tên “Sự Thật Trăm Phần Trăm”, tên uy tín quá, mình tin liền. Còn phải xem gì nữa?"],
      ["hoi", "Hỏi thêm người khác", "Hỏi người khác, rõ! Mình hỏi bạn Tí, Tí đọc đúng bài đó nên bảo thật. Hai đứa cùng tin. Hỏi ai, tìm đâu mới được?"],
    ],
    placeholder: "Lạc ơi, gặp tin lạ thì…", ideas: ["Chưa chắc thì đừng gửi tiếp", "Hỏi người lớn và tìm báo tin cậy", "Nghĩ xem chuyện đó có thể không"],
    done: "“{loi_day}”. Mình giữ tay lại, chưa gửi. Mình xem ai đăng, tìm ở báo đáng tin, hỏi người lớn. Chẳng nơi nào có mèo bay cả.",
    ai: "Nói lại điều con dạy, rồi Lạc dừng gửi và đi kiểm.",
    hard: "Câu khó: tin đó do bạn thân gửi cho con. Mình tin luôn được chưa?",
    answers: [
      ["kiem", "Vẫn phải kiểm lại", "Ừ, bạn thân không nói dối nhưng bạn cũng có thể bị lừa. Kiểm tin chứ không phải nghi bạn."],
      ["tin", "Được, bạn không nói dối tớ", "Bạn không định dối, nhưng nếu bạn đọc nhầm thì bạn chuyển nhầm. Mình vẫn kiểm rồi mới tin."],
      ["lon", "Hỏi người lớn cho chắc", "Chắc ăn đấy. Nhất là tin làm mình sợ hay giục gửi ngay, càng nên đưa người lớn xem."],
    ],
    end: { title: "Tớ dạy Lạc nghi tin lạ", offscreen: "Cùng người lớn chọn một tin lạ, tìm xem ai nói đầu tiên.", tease: "Lần sau mình xếp hàng, hay là chen nhỉ?", followUp: "hoi_nha" },
  }),
  dayLac({
    id: "xep-hang", title: "Sao phải xếp hàng?", invite: "Mình có cách lấy nước trước cả lớp. Muốn biết không?", cover: "ban-nhom", scene: "san-truong",
    brag: "Bình nước có một vòi. Mình luồn qua nách mọi người, lên đầu trước. Ai cũng làm thế thì ai cũng được uống nhanh!",
    flaws: [
      ["ca", "Ai cũng chen thì tắc hết", "Cả lớp cùng luồn lên đầu thì… đâu còn đầu nào nữa. Vậy làm sao cho công bằng? Con dạy mình đi."],
      ["sau", "Bạn đến trước phải chờ thêm", "Mình không nghĩ tới bạn đứng từ đầu. Mình uống sớm thì bạn uống muộn. Con dạy mình xếp đi."],
    ],
    how: [
      ["truoc", "Ai đến trước dùng trước", "Đến trước dùng trước, rõ! Mình đến từ sáu giờ sáng, đứng giữ vòi cả ngày vì mình trước nhất. Cả lớp khát khô. Thêm gì đây?"],
      ["luot", "Mỗi người một lượt", "Mỗi người một lượt, rõ! Lượt của mình mình đổ đầy hai mươi chai, hết cả giờ ra chơi. Một lượt thì dài bao nhiêu?"],
    ],
    placeholder: "Lạc ơi, xếp hàng là…", ideas: ["Mỗi lượt chỉ lấy vừa đủ", "Đến sau thì đứng cuối hàng", "Ai cũng được một lượt như nhau"],
    done: "“{loi_day}”. Mình đứng vào cuối hàng, tới lượt lấy đúng một chai rồi nhường. Hàng chạy đều, không ai bị đẩy, cả bạn bé cũng uống được.",
    ai: "Nói lại điều con dạy, rồi Lạc xếp cuối hàng và lấy vừa đủ.",
    hard: "Câu khó: bạn đứng sau bị chảy máu cam, cần nước gấp. Hàng thì sao?",
    answers: [
      ["nhuong", "Nhường bạn ấy lên trước", "Ừ, hàng để công bằng, mà lúc có người gấp thật thì nhường mới đúng. Nhớ gọi thầy cô giúp bạn nữa."],
      ["hang", "Hàng là hàng, chờ đi", "Luật giúp mọi người, không phải để bỏ mặc ai. Người cần gấp thì mình nhường, rồi gọi thầy cô."],
      ["co", "Gọi thầy cô, rồi nhường", "Đủ cả hai việc: người lớn lo cho bạn, hàng thì nhường một chỗ. Mình ghi vào bài."],
    ],
    end: { title: "Tớ dạy Lạc chờ đến lượt", offscreen: "Tìm ở nhà một thứ hay tranh nhau, cùng đặt luật lượt.", tease: "Lần sau mình kể chuyện con cá, khó hiểu lắm.", followUp: "hoi_nha" },
  }),
  dayLac({
    id: "cau-ro-nghia", title: "Con cá ăn", invite: "Mình nói ba tiếng mà cả nhà hiểu lung tung.", cover: "con-ca", scene: "bep",
    brag: "Mình báo: “Con cá ăn!”. Ý mình là mình muốn ăn cá. Mẹ Tí lại chạy ra cho cá cảnh ăn. Câu mình rõ thế cơ mà!",
    flaws: [
      ["ai", "Không biết ai ăn ai", "Ơ, “con cá ăn” thì cá là đứa ăn, hay bị ăn? Nói sao cho khỏi lẫn? Con dạy mình đi."],
      ["gi", "Câu còn thiếu mất chữ", "Thiếu chữ á? Ba tiếng mình thấy đủ no rồi. Thiếu cái gì? Con dạy mình đi."],
    ],
    how: [
      ["ai", "Nói rõ ai ăn", "Nói ai ăn, rõ! “Mình ăn!”. Mẹ Tí hỏi ăn gì, mình bảo “Mình ăn!”. Mẹ đưa cả rổ rau sống. Câu còn thiếu gì?"],
      ["gi", "Nói rõ ăn cái gì", "Nói ăn gì, rõ! “Ăn cá!”. Con mèo tưởng mời nó, nhảy lên bàn chén luôn. Câu còn thiếu ai nhỉ?"],
    ],
    placeholder: "Lạc ơi, nói là…", ideas: ["Con muốn ăn cá ạ", "Nói đủ ai, làm gì, cái gì", "Đặt người ăn lên đầu câu"],
    done: "“{loi_day}”. Mình ráp lại: ai, làm gì, cái gì. “Mình muốn ăn cá rán.” Mẹ Tí hiểu ngay, cá cảnh thở phào.",
    ai: "Nói lại điều con dạy, rồi Lạc đặt một câu đủ ai, làm gì, cái gì.",
    hard: "Câu khó: “Mèo đuổi chuột” và “Chuột đuổi mèo” cùng ba chữ. Khác gì nhau?",
    answers: [
      ["thutu", "Đổi chỗ là đổi người đuổi", "Đúng là chữ y nguyên mà chuyện lộn ngược. Chữ đứng trước là đứa đang đuổi. Thứ tự quan trọng ghê."],
      ["giong", "Giống nhau thôi", "Mình diễn thử: câu đầu chuột chạy, câu sau mèo chạy. Đổi chỗ hai chữ là đổi luôn đứa phải chạy."],
    ],
    end: { title: "Tớ dạy Lạc nói cho rõ", offscreen: "Đổi chỗ chữ trong một câu, đố người nhà nghĩa mới.", tease: "Lần sau mình lại hiểu nhầm chuyện khác cho xem.", followUp: "lam_thu" },
  }),
];
