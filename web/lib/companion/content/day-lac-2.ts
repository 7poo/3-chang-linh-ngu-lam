// docs/33: khuôn "Dạy Lạc" (Lạc hiểu sai, bé chỉ chỗ vướng, dạy, xem Lạc làm theo, sửa) và sáu bài đầu.
import type { Script, ScriptNode } from "../types.ts";

/** [mã, nhãn bé chạm, câu Lạc nói sau khi bé chạm] */
type Pick = [string, string, string];
export type DayLac = {
  id: string; title: string; invite: string; cover: string; scene: string;
  /** Lạc khoe cách hiểu sai. */
  brag: string;
  /** Chỗ vướng bé chỉ ra; câu kèm theo dẫn tới phần dạy. */
  flaws: Pick[];
  /** Cách giải thích; câu kèm theo là Lạc làm đúng y lời đó, ra chuyện buồn cười, rồi nhờ bé sửa. */
  how: Pick[];
  placeholder: string; ideas: [string, string, string];
  /** Lạc nói lại lời bé (có {loi_day}) và làm đúng. */
  done: string; ai: string;
  /** Câu khó hơn; mỗi ý dẫn tới một trang kết. */
  hard: string; answers: Pick[];
  end: { title: string; offscreen: string; tease: string; followUp?: string };
};

export const dayLac = (d: DayLac): Script => {
  const [first, ...rest] = d.flaws;
  const nodes: ScriptNode[] = [
    { id: "khoe", say: d.brag, scene: d.scene, art: d.cover, pose: "welcome",
      choices: d.flaws.map(([id, label]) => ({ id, label, to: "day", set: [`vuong_${id}`] })) },
    { id: "day", say: first[2], alt: rest.map(([id, , say]) => ({ if: `vuong_${id}`, say })), pose: "hint",
      choices: d.how.map(([id, label]) => ({ id, label, to: `lam_${id}` })) },
    ...d.how.map(([id, , say]): ScriptNode => ({ id: `lam_${id}`, say, pose: "avatar", ask: { slot: "loi_day", placeholder: d.placeholder, ideas: d.ideas, to: "dung" } })),
    { id: "dung", say: d.done, pose: "success", ai: d.ai, next: "kho" },
    { id: "kho", say: d.hard, pose: "hint", choices: d.answers.map(([id, label]) => ({ id, label, to: `ket_${id}` })) },
    ...d.answers.map(([id, , say]): ScriptNode => ({ id: `ket_${id}`, say, pose: "success", end: d.end })),
  ];
  return { id: `day-lac-${d.id}`, activity: "day-lac", title: d.title, invite: d.invite, cover: d.cover, minutes: 4, start: "khoe", nodes };
};

export const scripts: Script[] = [
  dayLac({
    id: "chia-pizza", title: "Một phần tư to lắm?", invite: "Mình vừa chọn được miếng bánh to lắm. Xem không?", cover: "banh-pizza", scene: "bep",
    brag: "Hai cái bánh bằng nhau. Mình lấy một phần tư, chừa bạn một phần hai. Bốn to hơn hai, nên miếng mình to hơn. Hời quá!",
    flaws: [
      ["mieng", "Nhìn hai miếng đi, Lạc", "Ơ, miếng mình bé tí, miếng kia bằng nửa cái bánh. Vậy số bốn ở đâu ra? Con dạy mình đi."],
      ["so", "Số bốn không phải cỡ bánh", "Không phải cỡ bánh á? Vậy số bốn ấy đếm cái gì? Con dạy mình đi."],
    ],
    how: [
      ["dem", "Số dưới là số miếng cắt", "Số dưới là số miếng cắt, rõ! Mình cắt bốn nhát lung tung: một miếng khổng lồ, ba miếng vụn. Mình lấy miếng khổng lồ, vẫn gọi một phần tư nhé?"],
      ["nho", "Số càng to, miếng càng bé", "Số to thì bé, rõ! Mình ăn ba phần tư bánh, bảo là bé hơn một nửa vì có số bốn. Ơ, bụng no căng. Sai chỗ nào nhỉ?"],
    ],
    placeholder: "Lạc ơi, nhớ là…", ideas: ["Phải cắt các miếng bằng nhau", "Cắt càng nhiều, mỗi miếng càng bé", "Số trên là số miếng lấy"],
    done: "“{loi_day}”. Mình nhẩm thế, cắt một bánh làm hai, một bánh làm bốn, miếng nào cũng đều. Đặt chồng lên: một phần hai to hơn hẳn.",
    ai: "Nói lại điều con dạy, rồi tả Lạc đặt hai miếng chồng lên nhau và thấy một phần hai to hơn.",
    hard: "Câu khó nhé: một phần tư cái bánh khổng lồ và một phần hai cái bánh tí hon, miếng nào to hơn?",
    answers: [
      ["tu", "Phần tư bánh khổng lồ", "Có thể lắm, nếu bánh to đủ. Vậy so phân số thì phải xem hai cái bánh bằng nhau không. Mình suýt quên."],
      ["hai", "Luôn là phần hai", "Để mình thử: nửa cái bánh bằng nắp chai thì bé xíu. Phần hai chỉ chắc thắng khi hai bánh bằng nhau."],
      ["tuy", "Còn tùy bánh to cỡ nào", "Ừ, chưa biết bánh thì chưa so được. Mình ghi thêm: so phân số phải cùng một cỡ bánh."],
    ],
    end: { title: "Tớ dạy Lạc so một phần tư", offscreen: "Gập hai tờ giấy bằng nhau làm hai và làm bốn, so thử.", tease: "Lần sau mình đọc đồng hồ, hy vọng không trễ.", followUp: "lam_thu" },
  }),
  dayLac({
    id: "doc-gio", title: "Mấy giờ rồi Lạc?", invite: "Mình vừa tự học xem đồng hồ. Con kiểm tra nhé?", cover: "dong-ho", scene: "phong-ngu",
    brag: "Kim dài chỉ số ba, kim ngắn chỉ số mười hai. Anh kim dài oai nhất nên nó nói giờ: bây giờ ba giờ! Mình đi ngủ trưa đây.",
    flaws: [
      ["nguoc", "Kim ngắn mới chỉ giờ", "Ủa, anh lùn mới làm sếp giờ á? Vậy hai anh kim chia việc thế nào? Con dạy mình đi."],
      ["gio", "Giờ đó đâu phải ba giờ", "Không phải ba giờ? Vậy mình đọc nhầm anh kim rồi. Con dạy mình phân biệt đi."],
    ],
    how: [
      ["ngan", "Kim ngắn chỉ giờ", "Kim ngắn chỉ giờ, rõ! Kim ngắn ở giữa số ba và bốn, mình bảo là ba giờ. Còn kim dài mình bỏ qua luôn. Mình trễ nửa tiếng. Thiếu gì nhỉ?"],
      ["dai", "Kim dài đếm phút theo số", "Kim dài đếm phút theo số, rõ! Nó chỉ số sáu, mình bảo sáu phút. Bạn chờ mình nửa tiếng đồng hồ. Sao thế nhỉ?"],
    ],
    placeholder: "Lạc ơi, kim dài…", ideas: ["Kim dài chỉ phút, mỗi số năm phút", "Đọc kim ngắn trước, kim dài sau", "Kim dài chỉ số sáu là rưỡi"],
    done: "“{loi_day}”. Mình nhớ rồi: kim ngắn cho giờ, kim dài cho phút, mỗi số trên mặt là năm phút. Kim dài ở số sáu tức là ba mươi phút.",
    ai: "Nói lại điều con dạy, rồi Lạc đọc đúng ba giờ rưỡi.",
    hard: "Đố khó: lúc ba giờ rưỡi, kim ngắn đứng đúng số ba hay ở đâu?",
    answers: [
      ["giua", "Ở giữa số ba và bốn", "À, nó cũng nhích dần, đi được nửa đường sang số bốn. Kim ngắn không nhảy cóc. Giờ mình hiểu sao lúc nãy trễ."],
      ["ba", "Đúng ngay số ba", "Mình quay thử: kim dài đi nửa vòng thì kim ngắn cũng nhích nửa đường sang bốn. Nó đứng giữa ba và bốn đấy."],
    ],
    end: { title: "Tớ dạy Lạc xem đồng hồ", offscreen: "Hỏi người nhà mấy giờ, rồi tự xem đồng hồ kiểm lại.", tease: "Lần sau mình tập qua đường, con dắt mình nhé.", followUp: "lam_thu" },
  }),
  dayLac({
    id: "qua-duong", title: "Lạc qua đường", invite: "Mình có mẹo qua đường siêu nhanh. Nghe thử không?", cover: "den-giao-thong", scene: "con-duong",
    brag: "Mẹo của mình: nhắm mắt chạy thật nhanh. Chạy nhanh thì xe chưa kịp tới. Nhắm mắt cho đỡ run. Thiên tài chưa?",
    flaws: [
      ["mat", "Nhắm mắt thì không thấy xe", "Ơ đúng, nhắm mắt thì xe tới mình cũng chẳng hay. Vậy qua đường kiểu gì? Con dạy mình đi."],
      ["chay", "Chạy bất ngờ xe tránh không kịp", "Mình quên mất người lái xe cũng cần thấy mình từ trước. Vậy qua đường kiểu gì? Con dạy mình đi."],
    ],
    how: [
      ["nhin", "Nhìn hai bên rồi đi", "Nhìn hai bên rồi đi, rõ! Mình nhìn trái, nhìn phải một lần, rồi cúi nhặt lá giữa đường mười phút. Xe bấm còi inh ỏi. Mình thiếu gì?"],
      ["den", "Đèn xanh cho người đi bộ", "Đèn xanh là đi, rõ! Đèn vừa xanh mình lao ngay, chẳng nhìn, suýt đụng chiếc xe cố vượt. May là đang tập. Thêm gì đây?"],
    ],
    placeholder: "Lạc ơi, qua đường thì…", ideas: ["Dừng lại, nhìn trái, phải rồi mới đi", "Đi đều, vừa đi vừa nhìn xe", "Đi cùng người lớn ở vạch kẻ"],
    done: "“{loi_day}”. Mình thêm vào bài: dừng ở mép đường, tìm vạch kẻ, nhìn trái, nhìn phải, nhìn trái, rồi đi đều, mắt vẫn trông xe.",
    ai: "Nói lại điều con dạy, rồi Lạc đi qua đúng cách, không chạy.",
    hard: "Câu khó: đèn đã xanh cho người đi bộ nhưng có xe máy vẫn lao tới. Mình làm gì?",
    answers: [
      ["cho", "Đứng chờ xe qua đã", "Ừ, đèn cho mình quyền đi, nhưng xe lao tới thì quyền không đỡ được mình. Chờ cho chắc đã."],
      ["di", "Cứ đi vì đèn xanh", "Mình thử nghĩ: đèn đúng là của mình, nhưng nếu xe không dừng thì mình vẫn bị đụng. Mình sẽ chờ xe dừng hẳn."],
      ["lon", "Nắm tay người lớn, đứng chờ", "Đúng là an toàn hơn cả: đứng cùng người lớn, chờ xe dừng hẳn rồi mới bước."],
    ],
    end: { title: "Tớ dạy Lạc qua đường", offscreen: "Lần qua đường tới, chỉ cho người lớn các bước con vừa dạy.", tease: "Lần sau mình tập xin lỗi, có chuyện rồi.", followUp: "lam_thu" },
  }),
  dayLac({
    id: "xin-loi", title: "Lạc xin lỗi", invite: "Mình xin lỗi giỏi lắm, nói một hơi là xong.", cover: "trai-tim-am", scene: "san-truong",
    brag: "Mình làm đổ tháp gỗ của bạn. Mình hét: “Xinlỗinhé!” rồi chạy đi chơi. Nhanh nhất trường! Sao bạn ấy vẫn xị mặt?",
    flaws: [
      ["chay", "Nói xong chạy mất tiêu", "Mình tưởng chạy nhanh là lịch sự, đỡ làm phiền. Vậy nói xong nên làm gì? Con dạy mình đi."],
      ["that", "Nghe như nói cho có", "Nói cho có á? Vậy xin lỗi thật thì khác ở đâu? Con dạy mình đi."],
    ],
    how: [
      ["to", "Nói chậm, nhìn vào bạn", "Nói chậm, nhìn bạn, rõ! Mình dí sát mặt, nhìn không chớp, nói “xiiin lỗiii” một phút. Bạn lùi ra sau ghế. Thiếu gì nữa?"],
      ["sao", "Nói rõ mình lỗi gì", "Nói lỗi gì, rõ! “Xin lỗi vì tháp của cậu đổ. Tại cậu xây cao quá!” Bạn càng giận. Ơ, mình nói sai đoạn nào?"],
    ],
    placeholder: "Lạc ơi, xin lỗi là…", ideas: ["Nói mình làm gì, đừng đổ tại bạn", "Hỏi bạn muốn mình giúp gì", "Cùng bạn xây lại cái tháp"],
    done: "“{loi_day}”. Mình làm lại: đến gần vừa đủ, bảo “Mình làm đổ tháp của cậu, xin lỗi cậu”, rồi ngồi xuống nhặt gỗ giúp bạn.",
    ai: "Nói lại điều con dạy, rồi Lạc xin lỗi và giúp sửa.",
    hard: "Câu khó: mình xin lỗi thật rồi mà bạn vẫn chưa muốn chơi lại. Mình làm gì?",
    answers: [
      ["cho", "Cho bạn thêm thời gian", "Ừ, xin lỗi là phần của mình, hết giận lúc nào là phần của bạn. Mình chờ, vẫn đối tốt với bạn."],
      ["ep", "Nói mãi đến khi bạn chịu", "Mình thử rồi: nói đến lần thứ mười, bạn bịt tai. Có lẽ để bạn thở một chút thì hơn."],
      ["nho", "Nhờ cô giúp", "Nếu khó quá thì nhờ cô cũng được. Còn lúc này, mình cho bạn chút thời gian trước đã."],
    ],
    end: { title: "Tớ dạy Lạc xin lỗi cho thật", offscreen: "Kể người nhà nghe một lần con thấy được xin lỗi thật lòng.", tease: "Lần sau mình rửa tay, nhanh như chớp.", followUp: "hoi_nha" },
  }),
  dayLac({
    id: "rua-tay", title: "Rửa tay chớp nhoáng", invite: "Mình rửa tay mất đúng một giây. Sạch bóng!", cover: "xa-phong", scene: "bep",
    brag: "Nghịch đất xong, mình vẩy hai đầu ngón qua vòi nước, chùi vào áo. Một giây! Tay trông sạch rồi, ăn bánh thôi.",
    flaws: [
      ["xa", "Chưa có xà phòng", "Nước thôi chưa đủ à? Nhưng tay mình trông sạch mà. Con dạy mình rửa đi."],
      ["ban", "Vi khuẩn đâu nhìn thấy được", "Bé quá không thấy được á? Vậy “trông sạch” chưa chắc là sạch. Con dạy mình rửa đi."],
    ],
    how: [
      ["xat", "Xát xà phòng vào tay", "Xát xà phòng, rõ! Mình xát đúng hai lòng bàn tay rồi ăn bánh, còn mu tay với kẽ ngón vẫn đen sì. Mình sót chỗ nào?"],
      ["lau", "Rửa lâu thật lâu", "Lâu thật lâu, rõ! Mình đứng ngâm tay dưới vòi cả tiết, không xà phòng, không chà. Nước ngập sàn mà móng vẫn đen. Thiếu gì?"],
    ],
    placeholder: "Lạc ơi, rửa tay thì…", ideas: ["Xát cả mu tay, kẽ ngón, móng", "Chà xà phòng chừng hai mươi giây", "Xả sạch rồi lau khăn khô"],
    done: "“{loi_day}”. Mình làm cho đủ: ướt tay, xà phòng, chà lòng, mu, kẽ, ngón cái, đầu móng chừng hai mươi giây, xả sạch, lau khô.",
    ai: "Nói lại điều con dạy, rồi Lạc rửa đủ các chỗ và đếm hai mươi giây.",
    hard: "Câu khó: lúc nào nhất định phải rửa tay, dù trông chẳng bẩn?",
    answers: [
      ["an", "Trước khi ăn", "Đúng, tay sờ đủ thứ rồi mới cầm bánh. Thêm sau khi đi vệ sinh nữa, mình ghi cả hai."],
      ["vs", "Sau khi đi vệ sinh", "Đúng quá. Thêm trước khi ăn nữa nhé, hai lúc đó mình không được quên."],
      ["meo", "Sau khi chơi với mèo", "Ừ, vuốt mèo xong cũng nên rửa. Cả trước khi ăn và sau khi đi vệ sinh nữa."],
    ],
    end: { title: "Tớ dạy Lạc rửa tay", offscreen: "Rửa tay đủ hai mươi giây, vừa rửa vừa hát một đoạn.", tease: "Lần sau mình đi tìm mặt trời mọc.", followUp: "lam_thu" },
  }),
  dayLac({
    id: "bong-nang", title: "Mặt trời mọc đằng nào?", invite: "Mình có la bàn riêng: cái bóng của mình. Tin không?", cover: "mat-troi", scene: "san-truong",
    brag: "Sáng nay bóng mình đổ dài phía trước. Bóng chỉ đâu thì mặt trời mọc ở đó. Vậy mình đi theo bóng để đón bình minh!",
    flaws: [
      ["sau", "Mặt trời ở phía ngược bóng", "Ngược á? Mình cứ đuổi theo bóng mãi nên chẳng gặp ai. Con dạy mình đi."],
      ["sao", "Bóng đâu phải mũi tên", "Bóng không phải mũi tên chỉ tới mặt trời à? Vậy nó nói gì? Con dạy mình đi."],
    ],
    how: [
      ["chan", "Người chắn nắng tạo ra bóng", "Chắn nắng tạo bóng, rõ! Mình giương ô che kín đầu, đi khắp sân tìm mặt trời trong ô. Chỉ thấy ô. Vậy nó ở phía nào so với bóng?"],
      ["dong", "Mặt trời mọc đằng đông", "Mọc đằng đông, rõ! Mình không biết đông ở đâu, nên chỉ đại cái tủ sách. Cả lớp nhìn mình. Con chỉ cách tìm đông đi?"],
    ],
    placeholder: "Lạc ơi, bóng thì…", ideas: ["Bóng nằm ngược phía mặt trời", "Sáng sớm bóng chỉ về hướng tây", "Sáng ra, quay lưng với bóng là đông"],
    done: "“{loi_day}”. Mình nhớ: nắng từ một phía tới, bóng ngả về phía kia. Sáng mặt trời ở đông, bóng ngả sang tây. Mình quay lại, không nhìn thẳng nắng.",
    ai: "Nói lại điều con dạy, rồi Lạc quay lưng với bóng để biết phía đông.",
    hard: "Câu khó: đến chiều, cái bóng của mình sẽ ngả về đâu?",
    answers: [
      ["dong", "Ngả về phía đông", "Đúng rồi: chiều mặt trời sang phía tây, bóng liền ngả ngược lại, về đông. Bóng đổi phe trong một ngày."],
      ["tay", "Vẫn về phía tây", "Chiều mặt trời đã sang tây rồi, mà bóng luôn ngược nắng. Thế nên nó ngả về đông đấy."],
    ],
    end: { title: "Tớ dạy Lạc nhìn bóng tìm hướng", offscreen: "Đánh dấu bóng một cái cột lúc sáng và lúc chiều, so hướng.", tease: "Lần sau mình làm quen bạn mới, hồi hộp ghê.", followUp: "lam_thu" },
  }),
];
