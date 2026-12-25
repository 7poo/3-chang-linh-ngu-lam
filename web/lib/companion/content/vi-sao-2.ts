// docs/33: khuôn "Vì sao?" (đoán, xem, nghĩ tiếp, nói ý mình) và tám câu hỏi về thiên nhiên quanh nhà.
import type { Ask, End, Script, ScriptNode } from "../types.ts";

/** [mã, nhãn bé chạm, câu Lạc đáp riêng cho lựa chọn đó] */
type Pick = [string, string, string];
export type ViSao = {
  id: string; title: string; invite: string; cover: string; scene: string;
  /** Cảnh mở đầu và ba cách đoán. */
  hook: string; guess: Pick[];
  reveal: string; revealArt?: string;
  /** Câu xoáy; câu đáp của mỗi ý kết bằng lời mời bé nói ý mình. */
  twist: string; turn: Pick[];
  placeholder: string; ideas: [string, string, string]; like?: Ask["like"];
  /** Câu kết có {y_con}; `recall` nhắc lại điều bé đoán lúc đầu (theo mã lựa chọn). */
  close: string; recall: Record<string, string>; ai: string;
  end: End;
};

export const viSao = (v: ViSao): Script => {
  const nodes: ScriptNode[] = [
    { id: "mo", say: v.hook, scene: v.scene, art: v.cover, pose: "welcome",
      choices: v.guess.map(([id, label]) => ({ id, label, to: `doan_${id}`, set: [`doan_${id}`] })) },
    ...v.guess.map(([id, , say]): ScriptNode => ({ id: `doan_${id}`, say, pose: "hint", next: "he_lo" })),
    { id: "he_lo", say: v.reveal, art: v.revealArt, next: "xoay" },
    { id: "xoay", say: v.twist, pose: "hint", choices: v.turn.map(([id, label]) => ({ id, label, to: `nghi_${id}` })) },
    ...v.turn.map(([id, , say]): ScriptNode => ({ id: `nghi_${id}`, say, ask: { slot: "y_con", placeholder: v.placeholder, ideas: v.ideas, like: v.like, to: "ket" } })),
    { id: "ket", say: v.close, alt: Object.entries(v.recall).map(([id, say]) => ({ if: `doan_${id}`, say })), pose: "success", ai: v.ai, end: v.end },
  ];
  return { id: `vi-sao-${v.id}`, activity: "vi-sao", title: v.title, invite: v.invite, cover: v.cover, minutes: 3, start: "mo", nodes };
};

export const scripts: Script[] = [
  viSao({
    id: "troi-xanh", title: "Trời xanh vì đâu?", invite: "Không khí trong veo, sao trời lại xanh nhỉ?", cover: "mat-troi", scene: "san-nha",
    hook: "Con phơi áo giúp mẹ, ngẩng lên thấy trời xanh ngắt. Không ai quét sơn lên đó cả. Con đoán màu xanh ở đâu ra?",
    guess: [
      ["bien", "Biển soi màu xanh lên trời", "Nghe có lý vì biển cũng xanh. Nhưng giữa đất liền, xa biển lắm, trời vẫn xanh. Vậy màu ấy phải đến từ chỗ khác."],
      ["khi", "Không khí có màu xanh sẵn", "Con nhìn đúng chỗ rồi, chuyện nằm ở không khí. Có điều không khí không nhuộm màu. Múc một cốc không khí, nó vẫn trong veo."],
      ["nang", "Ánh nắng gặp không khí", "Con lần ra đúng đầu mối rồi: nắng và không khí gặp nhau. Giờ xem chúng làm gì với nhau nhé."],
    ],
    reveal: "Nắng trông trắng nhưng trộn nhiều màu. Các hạt không khí tí xíu làm màu xanh văng tứ phía nhiều nhất, như bi nảy khắp sân. Nên ngước đâu con cũng thấy xanh.",
    twist: "Chiều xuống, mặt trời sát chân trời, nắng phải chui qua lớp không khí dài hơn nhiều. Con đoán trời bên đó ra sao?",
    turn: [
      ["dam", "Càng xanh đậm hơn", "Mình hiểu, đi qua nhiều khí thì tưởng nhiều xanh. Nhưng xanh văng đi gần hết dọc đường, còn lại cam và đỏ. Con tả hoàng hôn con thích đi?"],
      ["do", "Ngả sang cam đỏ", "Đúng như hoàng hôn thật. Đường xa nên xanh văng đi gần hết, cam đỏ còn lại đến mắt con. Con tả hoàng hôn con thích đi?"],
    ],
    placeholder: "Hoàng hôn tớ thích…", ideas: ["Đỏ như quả hồng", "Cam, có mấy đám mây tím", "Hồng nhạt sau mái nhà"],
    close: "Con tả là “{y_con}”. Lần sau thấy trời chiều, con biết đó là phần nắng đi đường xa còn lại.",
    recall: { bien: "Con tả là “{y_con}”. Lúc đầu con nghĩ tại biển, giờ con biết là tại nắng gặp không khí.", nang: "Con tả là “{y_con}”. Ngay từ đầu con đã ngờ là nắng gặp không khí, đúng đầu mối đó." },
    ai: "Đón câu tả hoàng hôn của con, nhắc ngắn rằng ánh xanh đã tản đi trên đường xa.",
    end: { title: "Tớ biết vì sao trời xanh", offscreen: "Ra sân so màu trời trên đầu và sát chân trời. Đừng nhìn mặt trời.", tease: "Lần sau: bảy sắc trên trời chui ra từ đâu?", followUp: "lam_thu" },
  }),
  viSao({
    id: "cau-vong", title: "Cầu vồng từ đâu ra?", invite: "Mưa vừa tạnh, bảy màu từ đâu chui ra nhỉ?", cover: "cau-vong", scene: "san-nha",
    hook: "Mưa vừa tạnh, nắng hửng. Em bé kéo áo con chỉ lên trời: cầu vồng kìa! Con đoán mấy màu ấy từ đâu ra?",
    guess: [
      ["may", "Mây đổ màu xuống", "Mây đúng là vừa ở đó. Nhưng mây chỉ toàn trắng với xám, lấy đâu ra đỏ với tím. Thủ phạm là thứ mưa để lại."],
      ["nuoc", "Nắng chui qua giọt mưa", "Con chạm đúng chỗ ngộ rồi. Mưa vừa tạnh mà nắng đã lên, hai thứ gặp nhau giữa trời."],
      ["cau", "Trên trời có vòng sơn sẵn", "Trông nó giống nét vẽ thật. Nhưng nắng tắt là nó biến mất, sơn thì đâu chịu thế. Nó cần nắng và nước."],
    ],
    reveal: "Mỗi giọt nước như viên thủy tinh tí hon. Nắng chui vào, bẻ hướng, dội lại rồi chui ra. Mỗi màu bẻ một chút khác nhau nên tách thành dải.", revealArt: "giot-nuoc",
    twist: "Nếu con chạy thật nhanh về phía chân cầu vồng, chuyện gì xảy ra?",
    turn: [
      ["toi", "Tớ sẽ sờ được nó", "Ai cũng muốn thế. Nhưng cầu vồng là ánh sáng từ nhiều giọt đến mắt con, con đi thì nó cũng dời. Nếu sờ được, con muốn nó thế nào?"],
      ["lui", "Nó lùi ra xa mãi", "Đúng kiểu vậy. Con đi tới đâu thì ánh sáng từ những giọt khác đến mắt con, nên chẳng bao giờ tới chân. Nếu sờ được, con muốn nó thế nào?"],
    ],
    placeholder: "Tớ muốn nó…", ideas: ["Mềm như khăn bông", "Trượt xuống được", "Thơm mùi kẹo"],
    close: "“{y_con}” nghe thích quá. Cầu vồng thật thì chỉ để ngắm, và chỉ hiện khi nắng ở sau lưng con.",
    recall: { may: "“{y_con}” nghe thích quá. Lúc đầu con ngờ mây, giờ con biết là nắng sau lưng và giọt nước trước mặt.", nuoc: "“{y_con}” nghe thích quá. Con đoán trúng nắng và giọt mưa ngay từ đầu đấy." },
    ai: "Đón ý tưởng của con về cầu vồng, nhắc nắng phải ở sau lưng.",
    end: { title: "Tớ biết cầu vồng từ đâu ra", offscreen: "Cùng người lớn xịt sương ngoài nắng, quay lưng về phía mặt trời.", tease: "Lần sau: sao trăng cứ bám theo xe con?", followUp: "lam_thu" },
  }),
  viSao({
    id: "meo-ru-ru", title: "Mèo kêu rừ rừ", invite: "Trong bụng mèo có cái máy nhỏ hay sao?", cover: "con-meo", scene: "phong-ngu",
    hook: "Con vuốt lưng mèo, nó nhắm tịt mắt, người rung rừ rừ như có máy nhỏ bên trong. Con đoán tiếng ấy phát ra từ đâu?",
    guess: [
      ["bung", "Từ cái bụng đang sôi", "Đặt tay lên bụng thấy rung thật. Nhưng cái rung lan khắp người, còn bụng sôi thì ọc ọc từng đợt. Chỗ phát ra ở cao hơn."],
      ["hong", "Từ trong cổ họng", "Con chỉ gần đúng chỗ nhất theo những gì người ta biết. Mèo có hai nếp nhỏ trong cổ để kêu."],
      ["mui", "Từ mũi thở phì phò", "Mèo thở ra hít vào đều rừ được, nên con để ý hơi thở là hay. Nhưng tiếng không chỉ từ mũi, nó rung từ trong cổ."],
    ],
    reveal: "Hai nếp trong cổ mèo rung rất nhanh khi nó thở, nên tiếng cứ liền một dải. Điều khiển ra sao thì người ta chưa chắc hết, vẫn đang tìm.",
    twist: "Nếu một con mèo đang đau mà vẫn kêu rừ rừ, con nghĩ sao?",
    turn: [
      ["vui", "Chắc nó đang vui", "Thường thì mèo rừ lúc thoải mái. Nhưng lúc đau hay sợ nó cũng rừ, có lẽ để tự dỗ. Con sẽ xem thêm gì để biết nó ổn không?"],
      ["do", "Chắc nó đang tự dỗ mình", "Nhiều người cũng nghĩ vậy: mèo rừ cả lúc đau hay sợ, có lẽ để tự dỗ. Con sẽ xem thêm gì để biết nó ổn không?"],
    ],
    placeholder: "Tớ sẽ xem…", ideas: ["Nó có chịu ăn không", "Nó có trốn một chỗ không", "Tai với đuôi nó thế nào"],
    close: "Con sẽ xem: “{y_con}”. Nghe tiếng rừ thôi chưa đủ, phải nhìn cả con mèo. Thấy lạ thì báo người lớn.",
    recall: { bung: "Con sẽ xem: “{y_con}”. Tiếng rừ không phải bụng sôi, và muốn hiểu mèo thì phải nhìn cả người nó." },
    ai: "Đón điều con định quan sát ở con mèo, nhắc thấy mèo lạ thì báo người lớn.",
    end: { title: "Tớ nghe mèo bằng cả mắt", offscreen: "Đặt tay lên cổ, ngân “ừ” thật dài, xem cổ con rung thế nào.", tease: "Lần sau: sao ngáp lại lây từ người này sang người kia?", followUp: "lam_thu" },
  }),
  viSao({
    id: "ngap", title: "Sao mình lại ngáp?", invite: "Mới nhắc chữ ngáp đã muốn ngáp rồi, lạ chưa?", cover: "em-be", scene: "lop-hoc",
    hook: "Tiết cuối, bạn bên cạnh há miệng ngáp một cái thật to. Vài giây sau con cũng ngáp. Con đoán cơ thể ngáp để làm gì?",
    guess: [
      ["khi", "Để hút thêm không khí", "Nhiều người lớn cũng nghĩ vậy. Nhưng người ta đã thử cho hít thêm khí ô-xi, người vẫn ngáp y như cũ. Vậy chắc còn lý do khác."],
      ["mat", "Để làm mát cái đầu", "Đây là một ý các nhà khoa học đang nghiêng về. Há to, hít sâu có thể giúp đầu mát bớt."],
      ["tinh", "Để người tỉnh hơn", "Ý này cũng có người theo: con hay ngáp lúc sắp ngủ, mới dậy hay đang chán. Cả người vươn ra một cái."],
    ],
    reveal: "Thật ra người ta chưa chắc hết. Ý được nhiều người xét là ngáp làm mát đầu, hoặc giúp người chuyển từ lờ đờ sang tỉnh. Câu hỏi này còn bỏ ngỏ.",
    twist: "Thấy người khác ngáp là mình ngáp theo. Đọc chữ “ngáp” cũng thế. Con nghĩ vì sao?",
    turn: [
      ["chuoc", "Tại mình bắt chước", "Đúng là giống bắt chước, mà bắt chước không cần cố. Người thân ngáp còn dễ lây hơn. Con thử đoán thêm xem nó lây để làm gì?"],
      ["khi", "Tại phòng hết không khí", "Phòng bí thì khó chịu thật, nhưng ra sân thoáng, thấy người ngáp con vẫn có thể ngáp. Vậy con thử đoán nó lây để làm gì?"],
    ],
    placeholder: "Tớ đoán là…", ideas: ["Để cả nhóm cùng tỉnh", "Để hiểu người kia đang mệt", "Chắc chẳng để làm gì"],
    close: "Giả thuyết của con: “{y_con}”. Chưa ai biết chắc, nên con đoán cũng là một cách làm khoa học.",
    recall: { khi: "Giả thuyết của con: “{y_con}”. Con vừa đổi từ ý hút không khí sang ý mới, nhà khoa học cũng đổi ý như thế." },
    ai: "Đón giả thuyết của con, nói rõ là người ta vẫn chưa biết chắc.",
    end: { title: "Tớ đoán chuyện ngáp lây", offscreen: "Ngáp thật to trước mặt người nhà, rồi đếm xem ai ngáp theo.", tease: "Lần sau: ai bỏ muối vào biển?", followUp: "lam_thu" },
  }),
  viSao({
    id: "bien-man", title: "Ai bỏ muối vào biển?", invite: "Sông ngọt chảy ra biển, sao biển lại mặn?", cover: "con-ca", scene: "bai-bien",
    hook: "Con nhảy sóng, lỡ nuốt một ngụm, mặn chát cả lưỡi. Trong khi nước sông đổ ra biển lại ngọt. Con đoán muối ở đâu ra?",
    guess: [
      ["ca", "Cá tôm làm biển mặn", "Cá sống đầy trong đó nên nghi cũng phải. Nhưng muối có trong biển chủ yếu do đá, cá chỉ sống chung với nó."],
      ["da", "Nước bào đá mang muối ra", "Con nói trúng nguồn lớn nhất rồi. Mưa gặm đá từng chút một, sông chở đi."],
      ["ruong", "Người ta đổ muối xuống", "Ngược lại mới đúng: người ta lấy nước biển phơi ra muối. Muối đã ở trong biển từ rất lâu trước đó."],
    ],
    reveal: "Mưa ngấm, bào đá và mang theo chút muối, sông chở ra biển. Đáy biển có khe phun thêm chất khoáng. Nước bốc hơi bay lên, muối ở lại, dồn qua hàng triệu năm.",
    twist: "Sông cũng chở muối, sao múc nước sông lên lại không thấy mặn?",
    turn: [
      ["it", "Muối ít quá, mưa thay nước", "Đúng vậy. Mỗi lúc sông chỉ mang chút xíu, mưa lại đổ nước mới vào. Biển thì giữ lại. Con ví chuyện này giống cái gì ở nhà?"],
      ["loc", "Sông tự lọc hết muối", "Sông không có lưới lọc đâu. Muối vẫn đi theo, chỉ ít quá nên lưỡi không thấy, mưa lại thêm nước mới. Con ví chuyện này giống cái gì ở nhà?"],
    ],
    placeholder: "Nó giống…", ideas: ["Nồi canh đun cạn thì mặn", "Heo đất bỏ dần thì đầy", "Góc bàn bụi bám lâu ngày"],
    close: "Con ví: “{y_con}”. Chuyện của biển là thế đó: từng chút một, rất lâu, thành nhiều.",
    recall: { ruong: "Con ví: “{y_con}”. Người phơi nước biển lấy muối ra, còn muối vào biển là nhờ đá và khe đáy biển.", ca: "Con ví: “{y_con}”. Cá không làm biển mặn, muối đến dần dần từ đá và đáy biển." },
    ai: "Đón phép so sánh của con, chỉ ra ngắn gọn chỗ giống: tích lại dần.",
    end: { title: "Tớ biết muối biển từ đâu", offscreen: "Hòa muối vào đĩa nước, để bên cửa sổ vài ngày, xem còn gì.", tease: "Lần sau: trăng có đang đi theo xe con không?", followUp: "lam_thu" },
  }),
  viSao({
    id: "trang-theo-xe", title: "Trăng đi theo xe", invite: "Xe chạy tới đâu, trăng bám tới đó. Sao thế?", cover: "mat-trang", scene: "con-duong",
    hook: "Tối, con ngồi sau xe của ba. Cột điện vụt qua hết, riêng ông trăng cứ bám bên vai, chạy theo mãi. Con đoán vì sao?",
    guess: [
      ["theo", "Trăng bay theo xe mình", "Nhìn đúng là thế. Nhưng người đi xe ngược chiều cũng thấy trăng theo họ. Một ông trăng sao theo được cả hai?"],
      ["xa", "Tại trăng ở xa lắm", "Con chạm đúng chìa khóa rồi. Gần với xa làm mắt mình thấy khác hẳn nhau."],
      ["to", "Tại trăng to quá", "Trăng to thật đấy. Nhưng tòa nhà to đứng sát đường vẫn vụt qua ngay. Còn một điều nữa ngoài chuyện to."],
    ],
    reveal: "Cột điện gần, xe đi một đoạn là con phải quay đầu nhìn theo. Trăng xa hơn hàng triệu lần, đi mãi mà hướng nhìn gần như y nguyên, nên tưởng nó theo.",
    twist: "Nếu trăng treo thấp ngay bằng ngọn cây bên đường, xe chạy qua thì sao?",
    turn: [
      ["vut", "Nó vụt lại phía sau", "Đúng thế. Ở gần thì nó cũng tuột lại như cái cây, hết bám theo con. Ngoài trăng, con thấy thứ gì xa cũng chịu đi theo?"],
      ["theo", "Vẫn bám theo như cũ", "Thử nghĩ về ngọn cây xem: ngay cả cây cũng tụt lại phía sau. Trăng mà gần thế cũng tụt thôi. Ngoài trăng, con thấy thứ gì xa cũng đi theo?"],
    ],
    placeholder: "Tớ thấy…", ideas: ["Ngọn núi xa tít", "Đám mây cuối trời", "Ngôi sao sáng nhất"],
    close: "Con kể: “{y_con}”. Cứ thứ nào thật xa thì đi một đoạn đường cũng chưa đổi hướng nhìn bao nhiêu.",
    recall: { theo: "Con kể: “{y_con}”. Lúc đầu con tưởng trăng bay theo, thật ra nó quá xa nên hướng nhìn gần như đứng yên.", xa: "Con kể: “{y_con}”. Con đoán đúng từ đầu: tại xa, nên hướng nhìn gần như đứng yên." },
    ai: "Đón thứ con kể, nhắc ngắn rằng càng xa thì càng như đứng yên.",
    end: { title: "Tớ hiểu vì sao trăng bám theo", offscreen: "Giơ ngón tay sát mặt, nhắm từng mắt, so với vật ở xa.", tease: "Lần sau: cục đá nặng thế sao vẫn nổi?", followUp: "lam_thu" },
  }),
  viSao({
    id: "bang-noi", title: "Đá nổi trên nước", invite: "Đá cứng và nặng, sao thả vào cốc lại nổi?", cover: "bang-da", scene: "bep",
    hook: "Trời nóng, con thả cục đá vào cốc nước. Nó không chìm mà ngoi lên, lắc lư. Đá cũng là nước thôi, con đoán sao nó nổi?",
    guess: [
      ["khi", "Đá có bọt khí bên trong", "Con nhìn kỹ đấy, cục đá hay có đốm trắng là bọt khí. Nhưng đá trong vắt không bọt vẫn nổi. Bọt chỉ giúp thêm thôi."],
      ["no", "Nước đóng đá thì phình ra", "Con nói đúng điều mấu chốt. Cùng chừng ấy nước mà đá chiếm chỗ rộng hơn."],
      ["nhe", "Vì đá nhỏ nên nhẹ", "Cục nhỏ thì nhẹ thật. Nhưng ngoài biển có tảng băng to như cả dãy nhà vẫn nổi. Vậy không phải chuyện to nhỏ."],
    ],
    reveal: "Khi đóng đá, các hạt nước nắm tay nhau giữ khoảng cách, thành khung thưa. Cùng một chỗ mà đá nhẹ hơn nước một chút, nên nổi, chỉ nhô lên khoảng một phần mười.", revealArt: "giot-nuoc",
    twist: "Nếu đá chìm thay vì nổi, cái ao mùa đông ở xứ lạnh sẽ ra sao?",
    turn: [
      ["day", "Đông cứng từ đáy lên", "Đúng là nguy vậy: đá cứ chìm, ao có thể đặc dần từ đáy. Nhờ đá nổi, nó thành cái nắp, cá ở dưới còn nước. Con nhắn gì cho cá?"],
      ["khong", "Cũng chẳng khác gì", "Khác nhiều đấy. Đá nổi làm thành cái nắp che, nước bên dưới lâu đóng băng, cá còn chỗ bơi. Đá mà chìm thì mất nắp. Con nhắn gì cho cá?"],
    ],
    placeholder: "Cá ơi…", ideas: ["Ở dưới sâu cho ấm nhé", "May mà đá biết nổi", "Đợi xuân lên chơi nhé"],
    close: "Lời nhắn “{y_con}” đã gửi xuống đáy ao. Một chuyện nhỏ trong cốc nước mà giữ chỗ ở cho cả đàn cá.",
    recall: { no: "Lời nhắn “{y_con}” đã gửi xuống đáy ao. Con đoán đúng chuyện nước phình ra ngay từ đầu đấy." },
    ai: "Đón lời con nhắn cho cá, nhắc lớp đá nổi che cho ao.",
    end: { title: "Tớ biết vì sao đá nổi", offscreen: "Thả đá vào cốc nước, nhìn ngang xem phần nào nhô lên.", tease: "Lần sau: ai nhại lại giọng con trong núi?", followUp: "lam_thu" },
  }),
  viSao({
    id: "tieng-vang", title: "Ai nhại tiếng con?", invite: "Hú một tiếng, núi hú lại. Ai ở đó vậy?", cover: "qua-nui", scene: "rung",
    hook: "Đi chơi vùng núi, con hú thật to: “A lô!”. Một lát sau, từ vách đá có tiếng “A lô” đáp lại. Con đoán ai trả lời?",
    guess: [
      ["ai", "Có người trốn nhại lại", "Nghe giống hệt người nhại thật. Nhưng nó nhại đúng giọng con, đúng từng chữ. Chính là tiếng của con đi rồi về."],
      ["doi", "Tiếng con đập vào rồi dội", "Con nói trúng rồi. Tiếng đi ra, gặp vách cứng thì quay về."],
      ["gio", "Gió mang tiếng đi vòng", "Gió có đẩy tiếng đi thật. Nhưng trời lặng gió, vách đá vẫn đáp lại. Cái làm nó quay về là vách."],
    ],
    reveal: "Tiếng là rung động chạy trong không khí. Gặp vách đá rộng và cứng, nó dội lại như quả bóng đập tường. Vách đủ xa, cỡ mười bảy mét trở lên, tai mới nghe tách riêng.",
    twist: "Trong phòng tắm con hát nghe oang oang, mà không nghe ai nhại. Vì sao?",
    turn: [
      ["gan", "Tường gần, dội về quá nhanh", "Đúng vậy. Tiếng dội về tức thì, chập vào tiếng con đang hát nên nghe dày lên. Con thử nghĩ: chỗ nào nói chuyện chẳng dội chút nào?"],
      ["khong", "Phòng tắm không dội tiếng", "Có dội đấy, còn dội nhiều lần. Tường gần quá nên tiếng về tức thì, nhập làm một với tiếng con. Chỗ nào theo con chẳng dội chút nào?"],
    ],
    placeholder: "Chỗ…", ideas: ["Trong chăn trùm kín", "Phòng đầy gối với rèm", "Giữa cánh đồng rộng"],
    close: "Con chọn: “{y_con}”. Đồ mềm thì nuốt bớt tiếng, còn chỗ trống không có gì chắn thì tiếng đi luôn.",
    recall: { ai: "Con chọn: “{y_con}”. Người nhại lúc đầu hóa ra là chính tiếng con dội về.", doi: "Con chọn: “{y_con}”. Con đoán đúng chuyện tiếng dội ngay từ đầu." },
    ai: "Đón chỗ con chọn, nói ngắn vì sao chỗ mềm hoặc chỗ trống ít dội tiếng.",
    end: { title: "Tớ biết tiếng vang là gì", offscreen: "Vỗ tay trong phòng trống, rồi phòng nhiều chăn gối, nghe khác không.", tease: "Lần sau: lá bàng xanh đi đâu hết rồi?", followUp: "lam_thu" },
  }),
];
