// Loạt "Ngọn đèn đảo Sò", 4 tập. Chữ trong truyện: Lạc kể, gọi bé là "con"; nhãn bé chọn xưng "tớ".
import type { Script, ScriptNode } from "../types.ts";

/** Mang sang mọi tập: tên, câu bé nghĩ, bạn đi cùng và món đồ. Dùng chung để tập sau không làm rơi của tập trước. */
const CARRY = ["ten_nhan_vat", "cau_ho", "ten_ban_guong", "loi_nhan", "mon_doi", "loi_rao", "ten_sao", "cach_chia", "co_cua", "co_meo", "co_raica", "co_den", "co_day", "co_sao", "muc_di_cho"];
const series = (no: number) => ({ id: "dao-so", title: "Ngọn đèn đảo Sò", no, carry: CARRY });

// ---------- Tập 1: Đèn tắt ----------
const tap1: ScriptNode[] = [
  { id: "mo", scene: "bien-dem", art: "ong-giu-den", say: "Thuyền chở con cập đảo Sò lúc trời tối mịt. Sóng vỗ ì oạp, gió thơm mùi rong biển. Ngọn hải đăng đáng lẽ phải sáng, vậy mà đen thui.", next: "ten" },
  { id: "ten", who: "Ông giữ đèn", art: "ong-giu-den", say: "Hắt xì! Chào cháu. Ta là người giữ đèn. Tai ta hơi nghễnh ngãng, cháu nói thật to cho ta biết: trong chuyến này cháu tên gì?",
    ask: { slot: "ten_nhan_vat", placeholder: "Tên của tớ trong truyện", ideas: ["Sóng", "Thuyền trưởng Mít", "Đậu Phộng Đi Chân Đất"], to: "ban", max: 24 },
    ai: "Đáp lại cái tên bé đặt bằng một chi tiết vui, giữ nguyên tên." },
  { id: "ban", who: "Ông giữ đèn", say: "{ten_nhan_vat|Bạn nhỏ}! Nghe oai đấy. Đảo đang tối, cháu cần một bạn đi cùng. Có ba đứa đang chen nhau ở cửa kìa.",
    choices: [
      { id: "cua", label: "Rủ cua đá càng to", to: "do", art: "cua-da", set: ["co_cua"] },
      { id: "meo", label: "Rủ mèo mun mắt vàng", to: "do", art: "meo-mun", set: ["co_meo"] },
      { id: "raica", label: "Rủ rái cá ướt nhẹp", to: "do", art: "rai-ca", set: ["co_raica"] },
    ] },
  { id: "do", say: "Ông đặt lên bậc cửa ba món đồ cũ. Con chỉ mang được một món thôi, vì túi áo có hạn.",
    alt: [
      { if: "co_cua", say: "Cua đá gõ càng lách cách ra vẻ sẵn sàng. Ông đặt lên bậc cửa ba món đồ cũ. Con chọn lấy một món mang theo nhé." },
      { if: "co_meo", say: "Mèo mun dụi vào chân con, kêu “meo” một tiếng rất bề trên. Ông đặt lên bậc cửa ba món đồ cũ. Con chọn một món nhé." },
      { if: "co_raica", say: "Rái cá rũ nước tung tóe, ông ướt cả râu. Vừa vuốt râu, ông vừa đặt ra ba món đồ cũ. Con chọn một món nhé." },
    ],
    choices: [
      { id: "den", label: "Lấy đèn lồng giấy đỏ", to: "loi", art: "den-long", set: ["co_den"] },
      { id: "day", label: "Lấy cuộn dây thừng", to: "loi", art: "day-thung", set: ["co_day"] },
      { id: "sao", label: "Lấy cây sáo tre", to: "loi", art: "sao-tre", set: ["co_sao"] },
    ] },
  { id: "loi", scene: "hai-dang-tat", say: "Hải đăng cao lêu nghêu trước mặt. Cửa kêu két một cái. Bên trong là cầu thang xoắn như ruột ốc, bên ngoài là lối đá vòng quanh chân tháp.",
    choices: [
      { id: "thang", label: "Leo cầu thang xoắn", to: "thang" },
      { id: "chan", label: "Đi vòng quanh chân tháp", to: "chan" },
      { id: "gio", label: "Quăng dây, kéo giỏ lên", to: "gio", art: "day-thung", if: "co_day" },
    ] },
  { id: "thang", say: "Bậc bốn mươi, ông thở phì phò. Bậc bảy mươi, ông đếm lại từ đầu vì quên. Lên tới đỉnh, con thấy một đốm đèn thuyền chao đảo ngoài khơi.", next: "khung" },
  { id: "chan", say: "Đá trơn và mát lạnh. Dưới chân tháp có một vệt ướt óng ánh, nhỏ như hạt đậu, chạy thẳng vào khe cửa. Con nhớ kỹ rồi mới đi lên.", next: "khung" },
  { id: "gio", art: "day-thung", say: "Con quăng dây qua lan can, buộc vào giỏ cá. Ông ngồi tót vào giỏ. Kéo một, hai, ba! Ông lên tới đỉnh, cười khoái chí, đòi đi lượt nữa.", next: "khung" },
  { id: "khung", art: "manh-guong", say: "Đỉnh tháp có một khung gương to bằng cái nia, trống trơn. Ông thở dài: gương của đèn mất ba mảnh, nên đèn thắp lên chẳng chiếu được xa.",
    choices: [
      { id: "hoi", label: "Hỏi ông chuyện đêm qua", to: "hoi" },
      { id: "soi", label: "Cúi xuống soi sàn gỗ", to: "soi" },
    ] },
  { id: "hoi", who: "Ông giữ đèn", say: "Đêm qua ta chỉ chợp mắt một tí. Một tí thôi, chừng từ tối tới sáng. Mơ màng nghe tiếng lép nhép, rồi có ai thút thít nữa.", next: "thuyen" },
  { id: "soi", say: "Trên sàn có dấu chân ướt nhỏ xíu, hình như cánh hoa năm cánh. Chúng đi một vòng quanh khung gương, rồi tụt xuống cầu thang.", next: "thuyen" },
  { id: "thuyen", scene: "bien-dem", say: "Tu... tu! Thuyền bác Sáu đang quay vòng ngoài khơi vì không thấy bờ. Phải làm hiệu cho bác ngay.",
    choices: [
      { id: "noi", label: "Gõ nồi thật rộn", to: "h_noi" },
      { id: "vay", label: "Vẫy tấm khăn trắng", to: "h_khan" },
      { id: "den", label: "Giơ đèn lồng lên cao", to: "h_den", art: "den-long", if: "co_den" },
      { id: "sao", label: "Thổi sáo gọi thuyền", to: "h_sao", art: "sao-tre", if: "co_sao" },
    ] },
  { id: "h_noi", say: "Keng! Keng! Cả đảo giật mình. Gà tưởng sáng rồi, gáy ầm lên. Bác Sáu quay mũi thuyền về phía tiếng ồn, nhưng còn lưỡng lự.", next: "ho" },
  { id: "h_khan", say: "Con vẫy khăn mỏi cả tay. Trời tối quá, khăn trắng chỉ lờ mờ như cánh cò. Bác Sáu nhích lại gần một chút rồi dừng.", next: "ho" },
  { id: "h_den", art: "den-long", say: "Đèn lồng đỏ đong đưa trên đỉnh tháp như một quả hồng chín. Bác Sáu thấy rồi! Thuyền quay mũi, nhưng bác chưa biết lối nào tránh đá.", next: "ho" },
  { id: "h_sao", art: "sao-tre", say: "Tò te tí! Tiếng sáo bay là là trên mặt nước. Một con cá nhảy lên nghe ké. Bác Sáu nghiêng tai, quay mũi, nhưng chưa dám vào.", next: "ho" },
  { id: "ho", who: "Ông giữ đèn", say: "Thuyền cần một câu hiệu của đảo. Nghe đúng câu ấy, bác Sáu mới biết là bờ nhà. Cháu nghĩ giúp ta, ta chỉ nghĩ ra mỗi “Ê ê”.",
    ask: { slot: "cau_ho", placeholder: "Câu hiệu của tớ", ideas: ["Về đi, cơm chín rồi!", "Đảo Sò ở đây nè!", "Cá khô nhớ bác lắm!"], to: "dap", max: 40 },
    ai: "Khen đúng một chi tiết trong câu hiệu bé nghĩ, giữ nguyên câu, để bác Sáu hô đáp lại." },
  { id: "dap", art: "ong-giu-den", say: "Con lấy hơi thật sâu rồi hô: “{cau_ho|Đảo Sò ở đây nè}”. Từ ngoài khơi, giọng ồm ồm hô lại y hệt. Thuyền lách qua bãi đá, cập bến cái cạch.",
    choices: [
      { id: "theo", label: "Lần theo dấu chân ướt", to: "theo" },
      { id: "canh", label: "Thức canh bên khung gương", to: "canh" },
    ] },
  { id: "theo", scene: "bai-bien", say: "Dấu chân xuống bãi cát, lẫn vào vỏ sò, rồi dừng trước một cửa hang tròn. Trong hang có tiếng vọng ra: “Của tớ... tớ... tớ...”", next: "ket" },
  { id: "canh", scene: "hai-dang-tat", say: "Con ôm gối ngồi canh. Gần sáng, gió đưa lên tiếng vọng từ cái hang dưới bãi: “Của tớ... tớ... tớ...” Ông giữ đèn thì ngáy khò khò.", next: "ket" },
  { id: "ket", say: "Bác Sáu dúi cho con một con ốc biển làm quà. Đêm đầu tiên ở đảo Sò, nhờ {ten_nhan_vat|bạn nhỏ} mà có một chiếc thuyền về được nhà.",
    end: { title: "Tớ đưa được thuyền bác Sáu về bến", offscreen: "Cùng người nhà nghĩ một câu hiệu gọi nhau ăn cơm.", tease: "Ai đang nói “của tớ” trong hang vỏ ốc?" } },
];

// ---------- Tập 2: Hang vỏ ốc ----------
const tap2: ScriptNode[] = [
  { id: "mo", scene: "hang-oc", art: "den-long", say: "Lần trước, {ten_nhan_vat|bạn nhỏ} đã đưa thuyền bác Sáu về bến. Đêm nay con đi tìm tiếng “của tớ” trong hang vỏ ốc, nơi có lẽ giấu một mảnh gương.",
    choices: [
      { id: "goi", label: "Gọi to vào trong hang", to: "v_goi" },
      { id: "ron", label: "Rón rén bước vào", to: "v_ron" },
      { id: "den", label: "Thắp đèn lồng soi đường", to: "v_den", art: "den-long", if: "co_den" },
      { id: "sao", label: "Thổi sáo vào hang", to: "v_sao", art: "sao-tre", if: "co_sao" },
    ] },
  { id: "v_goi", say: "Con hô: “{cau_ho|Có ai ở nhà không}”. Hang đáp lại bảy lần, lần cuối bé tí. Rồi có giọng lạ chen vào: “Không có ai đâu... đâu...”", next: "gap" },
  { id: "v_ron", say: "Vỏ ốc lạo xạo dưới chân, con đi chậm ơi là chậm. Nước nhỏ tí tách. Con nghe có ai thủ thỉ: “Bạn xinh quá. Bạn cũng có tám tay à?”", next: "gap" },
  { id: "v_den", art: "den-long", say: "Ánh đỏ quét lên vách. Hàng ngàn vỏ ốc hồng rực như má em bé. Cuối hang, một cái bóng tám tay giật mình, ôm chặt vật gì lấp lánh.", next: "gap" },
  { id: "v_sao", art: "sao-tre", say: "Tiếng sáo đi vào hang rồi quay ra thành cả dàn nhạc. Từ trong sâu, có ai gõ nhịp bằng tận tám cái tay. Lộp bộp, lộp bộp!", next: "gap" },
  { id: "gap", art: "bach-tuoc", who: "Mực Tím", say: "Ối! Đừng nhìn tớ, tớ đang đỏ mặt. À không, tím mặt. Mảnh gương này tớ không đưa đâu. Trong đó có một bạn bạch tuộc, ngày nào cũng chơi với tớ.",
    choices: [
      { id: "ngoi", label: "Ngồi xuống hỏi chuyện", to: "ngoi" },
      { id: "soi", label: "Ghé đầu soi gương chung", to: "soi" },
      { id: "nho", label: "Nhờ bạn đi cùng làm quen", to: "nho" },
    ] },
  { id: "ngoi", who: "Mực Tím", say: "Hang này rộng lắm. Tớ nói “chào”, chỉ có tiếng của tớ chào lại. Bạn trong gương thì biết vẫy tay, biết nháy mắt. Mỗi tội chưa nói gì bao giờ.", next: "ten_ban" },
  { id: "soi", say: "Trong gương hiện ra hai cái đầu: một cái tím ngắt, một cái của con. Mực Tím giật mình phì mực đầy mũi con. Rồi bạn ấy cười khúc khích, lấy một tay lau cho.", next: "ten_ban" },
  { id: "nho", say: "Một chú ốc mượn hồn bò ra chào giúp con. Chú lịch sự quá, cúi mãi đến lộn nhào. Mực Tím phì cười, chịu thò đầu ra khỏi khe đá.",
    alt: [
      { if: "co_cua", say: "Cua đá giơ càng chào, rồi nhảy điệu đi ngang. Sang trái, sang phải, va cốp vào vách. Mực Tím phì cười, chịu thò đầu ra khỏi khe đá." },
      { if: "co_meo", say: "Mèo mun ngửi thấy mùi mực, liếm mép. Con lườm một cái, mèo đành nằm lăn ra kêu gừ gừ. Mực Tím thích quá, khẽ vuốt tai mèo." },
      { if: "co_raica", say: "Rái cá nằm ngửa trong vũng nước, tung hứng ba viên sỏi trên bụng. Mực Tím ngó ra xem, rồi ném thêm năm viên. Hai đứa thành gánh xiếc." },
    ],
    next: "ten_ban" },
  { id: "ten_ban", who: "Mực Tím", art: "manh-guong", say: "Bạn trong gương chưa có tên. Tớ toàn gọi “này này”. Cậu đặt giúp một cái tên được không?",
    ask: { slot: "ten_ban_guong", placeholder: "Tên bạn trong gương", ideas: ["Bong Bóng", "Tím Em", "Tám Râu Rối Nùi"], to: "goi_ten", max: 24 },
    ai: "Cho Mực Tím thử đọc cái tên bé đặt một cách ngộ nghĩnh, giữ nguyên tên." },
  { id: "goi_ten", say: "“{ten_ban_guong|Bong Bóng} ơi!” Mực Tím gọi, mắt long lanh. Bạn trong gương mấp máy môi theo mà chẳng ra tiếng. Con cần nghĩ cách để Mực Tím có bạn thật.",
    choices: [
      { id: "ve", label: "Vẽ bạn ấy lên vách hang", to: "c_ve" },
      { id: "ru", label: "Rủ Mực Tím đi chợ đêm", to: "c_ru", set: ["muc_di_cho"] },
      { id: "du", label: "Buộc dây làm xích đu", to: "c_du", art: "day-thung", if: "co_day" },
    ] },
  { id: "c_ve", say: "Con lấy đá son vẽ một bạn bạch tuộc to đùng. Mực Tím vẽ thêm nón, thêm ria, thêm bảy đứa em. Vách hang bỗng đông vui như nhà có cỗ.", next: "loi" },
  { id: "c_ru", who: "Mực Tím", say: "Chợ đêm á? Đông lắm! Tớ sẽ tím bầm lên mất. Nhưng mà... nếu đi cạnh cậu, có khi tớ chỉ tím nhạt thôi.", next: "loi" },
  { id: "c_du", art: "day-thung", say: "Con buộc dây ngang hai nhũ đá. Vút! Mực Tím bay qua bay lại, hét vang hang. Lũ cá con kéo tới xếp hàng xin chơi ké.", next: "loi" },
  { id: "loi", say: "Mực Tím ôm mảnh gương, ngập ngừng. Bạn ấy muốn nghe con nói một câu, để chắc là xa gương rồi vẫn vui. Con nói gì?",
    ask: { slot: "loi_nhan", placeholder: "Lời tớ nói với Mực Tím", ideas: ["Mai tớ lại sang chơi", "Cậu vẽ đẹp thật đấy", "Tớ đổi cậu một cái hắt xì"], to: "tra", max: 50 },
    ai: "Cho Mực Tím đáp một câu ngắn đúng theo lời bé, không hứa thay ai." },
  { id: "tra", art: "manh-guong", say: "Con bảo: “{loi_nhan|Mai tớ lại sang chơi}”. Mực Tím nghĩ một lúc, nhả một bong bóng to, rồi đẩy mảnh gương vào tay con. Mát lạnh!",
    choices: [
      { id: "nuoc", label: "Cưỡi ván ra cửa sau", to: "r_nuoc" },
      { id: "khe", label: "Chui qua khe vỏ ốc", to: "r_khe" },
    ] },
  { id: "r_nuoc", scene: "bai-bien", say: "Con ngồi lên tấm ván, Mực Tím đẩy phía sau bằng tám tay. Nhanh quá, gió rít ù tai. Cập bãi, cả hai cười nấc cụt.", next: "ket" },
  { id: "r_khe", scene: "bai-bien", say: "Khe hẹp, con phải nghiêng người như con cá cơm. Mực Tím thì tự ép dẹt như bánh tráng rồi trôi qua, còn quay lại hỏi sao con chậm thế.", next: "ket" },
  { id: "ket", scene: "hai-dang-tat", art: "bach-tuoc", say: "Ông giữ đèn gắn thử mảnh gương vào khung. Vừa khít! Mực Tím vẫy con từ mép nước: bạn ấy giờ có thêm một người bạn biết nói.",
    end: { title: "Tớ làm Mực Tím vui và lấy được mảnh gương", tease: "Mảnh thứ hai đang bị rao bán ở chợ của cua." } },
];

// ---------- Tập 3: Chợ đêm của cua ----------
const tap3: ScriptNode[] = [
  { id: "mo", scene: "cho-dem", art: "cua-da", say: "Lần trước, {ten_nhan_vat|bạn nhỏ} đặt tên {ten_ban_guong|Bong Bóng} cho bạn trong gương và lấy về mảnh đầu tiên. Đêm nay chợ cua mở, nghe đồn có người rao bán mảnh thứ hai.",
    alt: [{ if: "muc_di_cho", say: "Lần trước, {ten_nhan_vat|bạn nhỏ} rủ Mực Tím đi chợ và lấy về mảnh gương đầu tiên. Đêm nay bạn ấy đi thật, người tím nhạt, níu vạt áo con nhìn quanh." }],
    choices: [
      { id: "dao", label: "Dạo một vòng quanh chợ", to: "dao" },
      { id: "thang", label: "Hỏi đường tới quầy gương", to: "hoi_duong" },
    ] },
  { id: "dao", say: "Chợ thơm mùi ngô nướng và rong rang. Quầy dép bán từng chiếc, cua nào cũng mua tám. Ốc rao bán nhà cũ, còn mới lắm. Ở cuối dãy, có thứ gì lóe sáng.", next: "cang" },
  { id: "hoi_duong", who: "Cua bán dép", say: "Quầy gương hả? Đi ngang, đi ngang, rồi lại đi ngang. Thấy ông nào càng to, miệng càng to hơn, là tới.", next: "cang" },
  { id: "cang", who: "Ông Càng", say: "Gương thần đây! Giá rẻ bất ngờ: một trăm cái kẹo, hai cái ô, và một con voi. Voi nhỏ cũng được! Không có à? Thế cháu làm ra được gì?",
    ask: { slot: "mon_doi", placeholder: "Thứ tớ tự làm để đổi", ideas: ["Một bài hát ru cua", "Một chiếc thuyền lá", "Một điệu nhảy đau bụng"], like: { key: "mon_an", idea: "Một mâm {} tự nấu" }, to: "mac_ca", max: 36 },
    ai: "Cho ông Càng ngạc nhiên rồi mặc cả thật buồn cười về đúng món bé nghĩ ra." },
  { id: "mac_ca", who: "Ông Càng", say: "Món “{mon_doi|một bài hát ru cua}” á? Ít quá! Ta đòi hai lần. Không, ba lần! Không, một lần rưỡi! Ơ, ta vừa tự giảm giá à?",
    choices: [
      { id: "nguoc", label: "Mặc cả ngược cho vui", to: "nguoc" },
      { id: "can", label: "Hỏi ông đang cần gì", to: "can" },
      { id: "ban", label: "Nhờ bạn đi cùng xem hàng", to: "xem" },
    ] },
  { id: "nguoc", who: "Ông Càng", say: "Cháu đòi trả bốn lần? Ta chỉ lấy hai! Trả năm? Ta lấy một thôi, đừng ép ta! Khoan... ai đang thắng thế này? Thôi, nói thật: quầy ta ế quá.", next: "e" },
  { id: "can", who: "Ông Càng", say: "Cần gì á? Ba đêm nay chẳng ai ghé quầy. Chợ thì tối, giọng ta thì khàn, biển hiệu thì rơi. Ta bán gương để mua... ta cũng quên rồi.", next: "e" },
  { id: "xem", say: "Một chị cá ghé tai con: quầy ông Càng ế ba đêm rồi. Tối om, biển hiệu rơi, nên chẳng ai dừng chân. Ông đòi giá cao vì đang rầu.",
    alt: [
      { if: "co_cua", say: "Cua đá nói chuyện với ông bằng tiếng càng: lách, cách, cạch. Rồi cua ra hiệu cho con: biển hiệu rơi, quầy tối, ba đêm nay ông chẳng bán được gì." },
      { if: "co_meo", say: "Mèo mun chui xuống gầm quầy, lôi ra tấm biển gãy phủ đầy cát. Ông Càng đỏ cả mai: ba đêm nay quầy tối, chẳng ai thèm ghé." },
      { if: "co_raica", say: "Rái cá mò dưới chậu nước, vớt lên tấm biển hiệu sũng nước của ông. Ông Càng xịu càng: ba đêm nay quầy tối, chẳng ai ghé cả." },
    ],
    next: "e" },
  { id: "e", say: "Đổi mà một bên còn rầu thì chưa vui. Con định đưa ông món đã hứa, rồi giúp thêm một tay cho quầy đông khách.",
    choices: [
      { id: "bien", label: "Vẽ lại tấm biển hiệu", to: "g_bien" },
      { id: "den", label: "Treo đèn lồng trên quầy", to: "g_den", art: "den-long", if: "co_den" },
      { id: "day", label: "Căng dây treo hàng lên", to: "g_day", art: "day-thung", if: "co_day" },
      { id: "don", label: "Lau sạch cả quầy hàng", to: "g_don" },
    ] },
  { id: "g_bien", say: "Con vẽ một con cua cười toe, giơ hai càng. Ông Càng ngắm mãi rồi bảo: “Đẹp trai y hệt ta, chỉ thiếu cái nốt ruồi.” Con chấm thêm cho ông.", next: "rao" },
  { id: "g_den", art: "den-long", say: "Đèn đỏ vừa treo lên, đống vỏ sò của ông bỗng hồng rực. Mấy chị ốc trầm trồ, bò lại gần. Chậm thôi, nhưng đang bò tới thật!", next: "rao" },
  { id: "g_day", art: "day-thung", say: "Con căng dây ngang hai cọc, treo dép, treo lược, treo chuông vỏ ốc. Gió thổi leng keng. Cả dãy chợ quay đầu nhìn sang.", next: "rao" },
  { id: "g_don", say: "Con lau, con phủi, con xếp. Dưới lớp cát, ông Càng tìm lại được chiếc kính lão mất từ năm ngoái. Ông mừng quá, kẹp nhầm kính lên râu.", next: "rao" },
  { id: "rao", who: "Ông Càng", say: "Còn thiếu câu rao! Ta chỉ biết hét “Mua đi, không mua ta kẹp”. Khách chạy hết. Cháu nghĩ cho ta một câu khác.",
    ask: { slot: "loi_rao", placeholder: "Câu rao của tớ", ideas: ["Ghé đây ngắm, cười miễn phí!", "Vỏ sò đẹp, giá mềm như bún!", "Ông Càng hứa không kẹp ai!"], to: "dong", max: 40 },
    ai: "Cho ông Càng tập rao câu của bé, giữ nguyên chữ, thêm một phản ứng vui của khách." },
  { id: "dong", art: "manh-guong", say: "“{loi_rao|Ghé đây ngắm, cười miễn phí}” Ông rao vang cả chợ. Khách bu đen. Ông dúi mảnh gương vào tay con: đổi thế này, hai bên cùng lời.",
    alt: [{ if: "co_sao", say: "Con thổi sáo đệm, ông rao: “{loi_rao|Ghé đây ngắm, cười miễn phí}”. Khách bu đen. Ông dúi mảnh gương vào tay con: đổi thế này, hai bên cùng lời." }],
    choices: [
      { id: "mo", label: "Ở lại phụ ông bán hàng", to: "phu" },
      { id: "ve", label: "Mang gương về hải đăng", to: "ve" },
    ] },
  { id: "phu", say: "Con gói hàng, ông thối tiền bằng sỏi. Có bác ốc già kể: đêm đèn tắt, bác thấy một đốm nhỏ ôm vật lấp lánh, vừa đi vừa thút thít.", next: "ket" },
  { id: "ve", scene: "con-duong", say: "Đường về tối om. Mảnh gương trong tay hắt một vệt trăng. Sau bụi cỏ, có ai rất nhỏ khẽ xuýt xoa, rồi lép nhép chạy mất.", next: "ket" },
  { id: "ket", scene: "hai-dang-tat", say: "Mảnh thứ hai gắn vào khung, khít cái cạch. Chỉ còn một chỗ trống. Ông giữ đèn pha cho con ly nước me, khen chuyến đổi hàng khéo hơn ông đổi hồi trẻ.",
    end: { title: "Tớ đổi được mảnh gương mà hai bên cùng vui", offscreen: "Cùng người nhà chơi đổi đồ, xem ai cũng vui chưa.", tease: "Ai nhỏ xíu đang ôm mảnh gương cuối cùng?" } },
];

// ---------- Tập 4: Thắp lại ----------
const tap4: ScriptNode[] = [
  { id: "mo", scene: "troi-sao", art: "manh-guong", say: "Lần trước, {ten_nhan_vat|bạn nhỏ} đổi được mảnh gương thứ hai ở chợ cua. Chỉ còn một mảnh, và kẻ giữ nó để lại những dấu chân ướt bé xíu.",
    choices: [
      { id: "dau", label: "Lần theo dấu chân ướt", to: "t_dau" },
      { id: "tat", label: "Tắt đèn rồi ngồi chờ", to: "t_cho" },
      { id: "den", label: "Xách đèn lồng đi tìm", to: "t_den", art: "den-long", if: "co_den" },
      { id: "sao", label: "Thổi sáo rồi lắng nghe", to: "t_sao", art: "sao-tre", if: "co_sao" },
    ] },
  { id: "t_dau", scene: "bai-bien", say: "Dấu chân đi quanh gốc dừa, qua chiếc dép bỏ quên, vòng hai vòng vì lạc. Cuối cùng chui vào một chiếc thuyền úp. Dưới đó le lói chút sáng.", next: "thay" },
  { id: "t_cho", say: "Tối đen. Con nghe sóng, nghe dế, nghe bụng ông giữ đèn sôi ùng ục. Rồi dưới chiếc thuyền úp ngoài bãi, một đốm sáng run run hiện ra.", next: "thay" },
  { id: "t_den", art: "den-long", say: "Con vừa đi vừa đung đưa đèn. Từ dưới chiếc thuyền úp, một đốm sáng cũng đung đưa theo, như muốn chào mà còn ngại.", next: "thay" },
  { id: "t_sao", art: "sao-tre", say: "Con thổi một câu sáo rồi nín thở. Dưới chiếc thuyền úp có tiếng hít mũi, rồi một giọng bé tí hát theo, lạc hết cả nhịp.", next: "thay" },
  { id: "thay", scene: "bai-bien", art: "star", say: "Dưới thuyền là một bạn sao biển bé bằng cái cúc áo, ôm mảnh gương hứng ánh trăng. Bạn ấy run run: “Tớ sợ tối. Cái này cho tớ một tí sáng.” Con muốn gọi bạn ấy là gì?",
    ask: { slot: "ten_sao", placeholder: "Tên bạn sao biển", ideas: ["Đốm", "Cúc Áo", "Năm Chân Lon Ton"], to: "quen", max: 24 },
    ai: "Cho sao biển thích thú với cái tên bé đặt, giữ nguyên tên." },
  { id: "quen", who: "Sao biển", say: "“{ten_sao|Đốm}” là tớ hả? Tớ chưa có tên bao giờ. Đêm ấy tớ chỉ định mượn gương một lát. Nhưng trời cứ tối hoài, nên tớ chưa trả được.",
    choices: [
      { id: "ngoi", label: "Chui vào ngồi cạnh bạn", to: "a_ngoi" },
      { id: "ke", label: "Kể chuyện thuyền bác Sáu", to: "a_ke" },
      { id: "ban", label: "Gọi bạn bè tới chơi", to: "a_ban" },
    ] },
  { id: "a_ngoi", say: "Con nằm sấp, ghé đầu vào gầm thuyền. Mùi gỗ ẩm, cát mát rượi. Một lúc sau, bạn sao biển đặt một chân lên ngón tay con: “Có cậu thì tối bớt tối.”", next: "nghi" },
  { id: "a_ke", say: "Con kể đêm bác Sáu quay vòng ngoài khơi, chẳng thấy bờ đâu. Bạn sao biển im rất lâu. “Ngoài đó cũng tối à? Bác ấy cũng cần đèn giống tớ.”", next: "nghi" },
  { id: "a_ban", say: "Bạn của {ten_nhan_vat|bạn nhỏ} kéo tới: Mực Tím, ông Càng, cả chú ốc mượn hồn. Ai cũng chen đầu vào gầm thuyền. Chật quá, bạn sao biển cười khanh khách.",
    alt: [
      { if: "co_cua", say: "Cua đá dựng hai càng làm cái lều nhỏ, Mực Tím và ông Càng cũng kéo tới. Được vây quanh, bạn sao biển hết run, còn đòi cưỡi lên mai cua." },
      { if: "co_meo", say: "Mèo mun cuộn tròn thành cái gối ấm, mắt vàng sáng như hai hạt bắp. Mực Tím và ông Càng cũng kéo tới. Bạn sao biển rúc vào lông mèo, hết run." },
      { if: "co_raica", say: "Rái cá đặt bạn sao biển lên bụng, đung đưa như nằm võng. Mực Tím và ông Càng cũng kéo tới hát ru lạc giọng. Bạn sao biển cười, hết run." },
    ],
    next: "nghi" },
  { id: "nghi", art: "star", say: "Thuyền ngoài khơi cần gương. {ten_sao|Đốm} cần chút sáng. Ông giữ đèn gãi đầu bí quá. Con nghĩ cách nào để cả hai đều có ánh sáng?",
    ask: { slot: "cach_chia", placeholder: "Cách chia sáng của tớ", ideas: ["Cho bạn ngủ cạnh đèn", "Làm cho bạn một đèn con", "Nhờ mặt trăng làm thêm giờ"], to: "lam", max: 60 },
    ai: "Cho ông giữ đèn thử làm đúng cách bé nghĩ, giữ nguyên lời bé, thêm một chi tiết vui. Không chê cách nào." },
  { id: "lam", who: "Ông giữ đèn", scene: "hai-dang-tat", say: "Cách của cháu là “{cach_chia|cho bạn ngủ cạnh đèn}”. Ta giữ đèn bốn mươi năm mà chưa nghĩ ra. Làm luôn! Ta còn mảnh vỏ trai bóng, để mài thành gương tí hon cho bạn ấy.",
    choices: [
      { id: "tu", label: "Để sao biển tự gắn gương", to: "g_sao" },
      { id: "cung", label: "Cùng sao biển gắn gương", to: "g_cung" },
      { id: "day", label: "Thả dây đón bạn lên", to: "g_day", art: "day-thung", if: "co_day" },
    ] },
  { id: "g_sao", art: "manh-guong", say: "Bạn sao biển ôm mảnh gương, leo từng tí một. Ai cũng nín thở. Cạch! Vừa khít. Bạn ấy đứng trên khung, ưỡn ngực, oai như thuyền trưởng.", next: "sang" },
  { id: "g_cung", art: "manh-guong", say: "Con giữ một mép, bạn sao biển giữ mép kia. Một, hai, ba! Cạch! Vừa khít. Cả hai đập tay, à không, đập chân, à mà đập cả hai.", next: "sang" },
  { id: "g_day", art: "day-thung", say: "Con thả dây, buộc chiếc vỏ sò làm ghế. Bạn sao biển ngồi lên, ôm gương, được kéo vút lên đỉnh tháp. “Nữa đi!” Rồi cạch, gương vào khung.", next: "sang" },
  { id: "sang", scene: "hai-dang", art: "den-long", say: "Ông quẹt diêm. Phừng! Luồng sáng quét một vòng ra tận chân trời. Ngoài khơi, cả đoàn thuyền bóp còi tu tu. Con muốn đón họ thế nào?",
    choices: [
      { id: "ho", label: "Hô lại câu hiệu cũ", to: "d_ho" },
      { id: "rao", label: "Mở tiệc ngay trên bến", to: "d_tiec" },
    ] },
  { id: "d_ho", scene: "bien-dem", say: "“{cau_ho|Đảo Sò ở đây nè}” Con hô, cả đảo hô theo. Bác Sáu đáp lại từ mũi thuyền. Mực Tím vẫy đủ tám tay, gọi cả bạn {ten_ban_guong|Bong Bóng} ra xem.", next: "ket" },
  { id: "d_tiec", scene: "le-hoi", say: "Ông Càng rao: “{loi_rao|Ghé đây ngắm, cười miễn phí}”. Bến đầy bánh ngô. Ông khoe khắp nơi món “{mon_doi|một bài hát ru cua}” được tặng. Mực Tím và bạn {ten_ban_guong|Bong Bóng} vỗ tay.", next: "ket" },
  { id: "ket", scene: "hai-dang", art: "ong-giu-den", say: "Khuya, {ten_sao|Đốm} ngủ khò bên gương tí hon. Trên cửa tháp, ông khắc một dòng: “{ten_nhan_vat|Bạn nhỏ} thắp lại đèn đảo Sò.” Ngoài khơi không còn ai lạc đường.",
    end: { title: "Tớ thắp lại ngọn đèn đảo Sò" } },
];

export const daoSo: Script[] = [
  { id: "dao-so-1", activity: "phieu-luu", title: "Đèn tắt", invite: "Hải đăng đảo Sò tắt ngóm, có thuyền đang lạc. Đi không?", cover: "ong-giu-den", minutes: 6, series: series(1), start: "mo", nodes: tap1 },
  { id: "dao-so-2", activity: "phieu-luu", title: "Hang vỏ ốc", invite: "Trong hang có ai tám tay đang ôm mảnh gương.", cover: "bach-tuoc", minutes: 6, series: series(2), start: "mo", nodes: tap2 },
  { id: "dao-so-3", activity: "phieu-luu", title: "Chợ đêm của cua", invite: "Có ông cua đòi một con voi mới chịu đổi gương.", cover: "cua-da", minutes: 6, series: series(3), start: "mo", nodes: tap3 },
  { id: "dao-so-4", activity: "phieu-luu", title: "Thắp lại", invite: "Ai nhỏ xíu đang giữ mảnh gương cuối? Đi tìm nào.", cover: "manh-guong", minutes: 6, series: series(4), start: "mo", nodes: tap4 },
];
