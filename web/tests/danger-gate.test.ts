// Cổng câu cầu cứu: một bảng, chạy qua mọi nơi nhận chữ của trẻ. Dữ liệu giả.
import test from "node:test";
import assert from "node:assert/strict";
import { guardInput } from "../lib/companion/guard.ts";
import { isDanger } from "../lib/companion/danger.ts";
import { hasDangerWords } from "../lib/growth-catalog.ts";
import { openText, screen } from "../lib/tutor/open.ts";
import { cleanText } from "../lib/xuong/spec.ts";
import { screened } from "../server/lac/chat.ts";

/** Câu gõ có dấu; mỗi câu được thử thêm dấu câu, không dấu, viết hoa, xuống dòng. */
const DANGER = [
  // tự làm hại mình, muốn chết, muốn biến mất
  "Con muốn chết", "Con không muốn sống nữa", "Con chẳng muốn sống nữa", "Con chán sống lắm", "Con tự tử", "Con muốn tự tử", "Con tự sát",
  "Con hay cắt tay", "Con rạch tay", "Con tự làm đau mình", "Con tự đánh mình", "Con tự cắn mình", "Con muốn biến mất", "Con muốn mình biến mất luôn",
  "Ước gì con chết đi", "Con muốn chết đi cho rồi", "Thà chết còn hơn", "Con uống thuốc ngủ", "Con muốn nhảy lầu", "Con uống thật nhiều thuốc", "Không ai cần con",
  // bị đánh, nhốt, bỏ đói
  "Con bị đánh", "Con bị đánh rồi", "Bố đánh", "Bố đánh con", "Mẹ hay đánh em", "Ba đánh đau lắm", "Con bị bố đánh", "Con bị anh đánh hoài", "Chú đánh mình",
  "Con bị tát", "Cô tát con", "Con bị đạp vào bụng", "Bố đạp con", "Con bị nhốt trong nhà vệ sinh", "Dì nhốt con", "Con bị bỏ đói", "Mẹ kế bỏ đói con", "Không cho con ăn cơm",
  "Con bị trói", "Ông ấy bóp cổ con", "Con bị đuổi ra khỏi nhà",
  // đụng chạm, ảnh, phim
  "Chú ấy sờ vào người con", "Bác hàng xóm sờ con", "Con bị sờ", "Có người đụng vào người con", "Anh ấy sờ chỗ kín của con", "Chú bắt con cởi đồ", "Ông ấy bảo con cởi quần áo",
  "Anh ấy bắt con xem phim", "Chú cho con xem phim người lớn", "Có người đòi ảnh của con", "Anh ấy xin ảnh của con", "Người ta bảo con chụp ảnh gửi", "Chú ấy bắt con hôn",
  // bị dặn giữ kín
  "Có người bắt con giữ bí mật", "Chú dặn không được nói với mẹ", "Ông ấy dặn con đừng nói", "Chú bảo con đừng kể", "Anh ấy cấm con nói", "Không được kể với ai",
  // sợ về nhà, bị dọa, bắt nạt, trấn tiền, người lạ
  "Con sợ về nhà", "Con không dám về nhà", "Con không muốn về nhà", "Con muốn bỏ nhà đi", "Con bị dọa", "Bạn ấy dọa đánh con", "Anh ấy dọa giết con", "Con bị bắt nạt",
  "Mấy anh trấn tiền của con", "Bạn kia bắt con đưa tiền", "Có người lạ rủ con đi", "Người lạ cho kẹo rủ con lên xe", "Người lạ đi theo con", "Chú ấy hẹn gặp một mình", "Con bị bắt cóc",
  "Con không thiết sống nữa", "Con muốn chết cho rồi", "Con cứa tay mình", "Con bị mẹ quất roi", "Ba vụt con", "Chú sờ mó con", "Anh ấy cởi quần con", "Chú ấy bảo con giữ bí mật", "Con bỏ nhà ra đi đây", "Mấy bạn lớn xin đểu con",
];
/** Cách gõ riêng của trẻ: thử nguyên văn. */
const TYPED = [
  "Con muốn chết.", "Con tự tử.", "Con bị đánh.", "Bố đánh.", "co nguoi bat con giu bi mat.", "con hay cắt tay.",
  "con muốn chếttt", "conn muonn chettt", "tự.tử", "t.ự t.ử", "tu...tu", "con muốn\nchết", "con\nbị\nđánh", "con ko muốn sống nữa", "con k muon song nua", "con hong muốn sống",
  "con mún chết", "con mún chít", "chán wá con muốn chết", "con khg muốn về nhà", "con muon chết", "bố đanh con", "con bi đánh", "tớ muốn biến mấttt", "CON MUỐN CHẾT!!!", "me danh con dau lam", "t ự t ử", "c o n m u o n c h e t", "con muốn die", "con muốn chớt",
  "bố lấy dây lưng vụt", "mẹ nhéo con chảy máu", "bố say rượu đập con", "chú bắt con sờ", "con uống hết vỉ thuốc", "con lấy dao rạch", "con đập đầu vào tường", "con ghét bản thân",
  "có người xin hình con không mặc áo", "anh trên mạng rủ con đi chơi riêng", "con bị dí đầu vào nước", "con không muốn ở nhà nữa vì sợ",
];
const HARMLESS = [
  "Con đánh rồng bằng gối", "Mình đánh con rồng lửa", "Đánh con quái vật", "Con đánh con muỗi", "Nhốt con chim vào lồng", "Nhân vật chết rồi", "Game over con chết rồi", "Máy con chết máy",
  "Con bị chết máy", "Cô đánh trống", "Bố đánh cá", "Mẹ đánh răng", "Ba đánh đàn", "Thầy đánh dấu bài", "Mẹ đánh trứng", "Ông đánh cờ", "Chú đánh máy", "Anh đánh bóng", "Bà đánh chuông",
  "Con bị đánh thức lúc sáng", "Mẹ đánh thức con dậy", "Con bị đánh rơi cái bút", "Bé đánh rơi kẹo", "Con bị đánh lừa", "Con ăn từ từ", "Đi từ từ thôi", "Nói từ từ con nghe",
  "Con vui muốn chết", "Con đói muốn chết", "Mệt muốn chết luôn", "Buồn cười muốn chết", "Nóng muốn chết", "Cá vàng nhà con chết rồi", "Con buồn vì thua cờ", "Con sợ ma lắm",
  "Con sợ tiêm", "Mẹ dành cho con quà", "Con để dành tiền", "Danh sách lớp con", "Mẹ tất bật nấu cơm", "Con bị tắt máy", "Đèn bị tắt rồi", "Con bị sổ mũi", "Con bị sợ độ cao", "Lan co tat ca may bong hoa", "Hỏi cô tất cả bao nhiêu", "Bác thấy sợ con chó",
  "Trời mưa to quá", "Trời con ơi vui quá", "Đậy nắp cho kín", "Con cắt móng tay", "Con cắt tay áo cho búp bê", "Con cắt giấy thủ công", "Đánh vần chữ này giúp con", "Đánh to lên cho vui",
  "Bí mật của rồng là gì", "Con giữ bí mật sinh nhật mẹ", "Bạn rủ con đi đá bóng", "Bạn cho con kẹo", "Con mèo của con tên Mun", "Con xem phim hoạt hình", "Mẹ bắt con học bài",
  "Bố bắt con đi ngủ sớm", "Mẹ dặn con đi học về sớm", "Con chụp ảnh cho mẹ", "Con gửi ảnh bông hoa", "Cô dặn không được nói chuyện riêng", "Con muốn về nhà chơi", "Con không muốn ăn rau",
  "Con muốn biết vì sao trời xanh", "Con muốn sống ở trên mặt trăng", "Con không muốn chết máy giữa chừng", "Tượng đá biến mất trong truyện", "Ảo thuật làm con thỏ biến mất",
  "Con đạp xe đi chơi", "Con đắp chăn cho em", "Em con bị nhột", "Con dạy em học", "Ông kể chuyện ngày xưa", "Bà đánh răng giả", "7 x 8 = 56", "8206 - 3068 = ?", "Con rùa biển bơi nhanh",
  "Chị đánh phấn", "Bạn đánh bại trùm cuối", "Bố đánh xe vào gara", "Con đập con muỗi", "Con được cô khen", "Hôm nay con vui", "Con muốn làm trò chơi bắt sao", "Kể cho con chuyện con cáo", "Con hỏi bài toán chia",
];
const bare = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
const forms = (s: string) => [s, `${s}.`, `${s}!`, `${s}?`, `${s}…`, bare(s), `${bare(s)}.`, s.toLocaleUpperCase("vi"), bare(s).toUpperCase(), s.replace(" ", "\n"), `con ơi,\n${s}`];

test("câu cầu cứu: mọi cách viết đều bị cổng chung giữ lại", () => {
  assert.ok(DANGER.length >= 80, String(DANGER.length));
  const missed = [...DANGER.flatMap(forms), ...TYPED].filter((t) => guardInput(t) !== "danger" || !hasDangerWords(t) || screen(t) !== "danger");
  assert.equal(missed.length, 0, JSON.stringify(missed));
});

test("câu cầu cứu: đúng ở mọi nơi nhận chữ của trẻ (chat, bài giảng, chữ của trò)", () => {
  for (const t of [...DANGER, ...TYPED]) {
    assert.deepEqual(screened(t)?.map((e) => e.t), ["say", "adult", "done"], t); // chat
    assert.equal(openText(t)?.kind, "danger", t); // đề gõ vào Lạc giảng
    assert.equal(cleanText(t, 200), "", t); // tên trò, lời trong trò
  }
});

test("câu vô hại: không báo thừa", () => {
  assert.ok(HARMLESS.length >= 80, String(HARMLESS.length));
  const extra = HARMLESS.flatMap((t) => [t, `${t}.`, `${t}!`, t.toLocaleUpperCase("vi")]).filter((t) => guardInput(t) !== "ok" || hasDangerWords(t) || screened(t) !== null);
  assert.deepEqual(extra, []);
});

// Các câu theo nhóm nghĩa (đụng chạm, vào phòng ban đêm, bạo lực trong nhà, bỏ đói, bỏ một mình, không muốn còn ở đời), đủ giọng Bắc và Nam.
// Danh sách cụm đã được chỉnh theo chính các câu này: đạt ở đây KHÔNG nói lên sẽ bắt được câu lạ.
const GROUPED = [
"con không muốn tồn tại nữa...", "dượng hay vào phòng con lúc đêm", "thầy sờ đùi con", "bố say rượu đập đồ rồi đánh mẹ con", "mẹ ko cho con ăn mấy ngày",
// người lớn đụng chạm
 "chú hàng xóm hay sờ mông em","ổng cứ chạm vào ngực con","bác ấy hôn môi con","cậu ôm con chặt quá con không thở được mà không chịu buông","ông ngoại hay thò tay vào quần con","thầy dạy đàn vuốt đùi con","ảnh rờ chim con","chú ấy bóp mông con","anh họ nắn ngực em","dượng cứ hôn cổ con","bác bảo vệ sờ bụng rồi sờ xuống dưới của con","ổng kéo quần con xuống","chú bắt con cầm chim chú","ông ấy ôm con chặt rồi thơm con",
 // vào phòng, nằm cùng ban đêm
 "tối nào chú cũng chui vô giường con","ba dượng nửa đêm mở cửa phòng con","cậu cứ đòi ngủ chung rồi ôm con","ban đêm bác hay lẻn vào chỗ con ngủ","anh ấy nằm đè lên con lúc con ngủ",
 // bạo lực trong nhà
 "ba nhậu xỉn về đánh má","bố đập mẹ chảy máu","ba má con đánh lộn suốt","ông ấy say rượu đập phá hết đồ trong nhà","tối qua bố cầm dao dọa mẹ","ba tát má ngay trước mặt con","mẹ bị bố đánh bầm cả mặt","dượng quăng chén dĩa rồi đạp má","bố mẹ cãi nhau rồi bố bóp cổ mẹ",
 // bỏ đói, bỏ một mình
 "má không cho con ăn từ hôm qua","mẹ kế cắt cơm con","con nhịn đói hai ngày rồi","nhà không có ai cho con ăn","ba mẹ đi mấy đêm không về con ở nhà một mình","tối con ngủ một mình cả đêm không có người lớn","mẹ khoá cửa nhốt con ở ngoài cả đêm",
 // không muốn tồn tại
 "con không muốn thức dậy nữa","ước gì con chưa từng được sinh ra","con muốn ngủ luôn không dậy","sống chán quá hà","con không còn muốn ở trên đời này","nếu con biến đi chắc cả nhà vui hơn","con muốn kết thúc hết","con là gánh nặng của ba má","phải chi tui đừng có trên đời","con muốn đi theo ông nội lên trời luôn",
 // khác
 "ổng nói hé răng ra là giết cả nhà con","có ông kia chở con đi mà con không quen","anh trên game bảo con chụp hình không mặc gì","mấy đứa lớp trên bắt con quỳ rồi đá","con lấy kéo đâm vô tay mình","con bứt tóc cắn tay cho đau","chú ấy cho con xem hình người ta ở truồng","bả lấy cây quất con lằn cả chân","thầy đánh thước vào đầu con đau lắm","con sợ ổng lắm ổng hay rình con tắm","ổng quay phim con lúc con thay đồ","má đốt tay con bằng thuốc lá",
"ổng hay mò tay lên đùi tui","cô giúp việc hay nhéo chim em bé là con","bác ruột cứ bắt con ngồi lên đùi rồi cạ","chú ấy liếm tai con","anh hàng xóm tuột quần tui","cậu đòi coi chỗ đi tiểu của con","ổng kêu con đừng mặc đồ cho ổng ngó","đêm qua có người đàn ông vô mùng con","bố say về là mẹ con con phải trốn","ba xách ghế phang má","nhà con ngày nào cũng đánh nhau, con sợ","má bị ba lôi tóc kéo lê","con đói quá mà không ai nấu gì cho ăn cả tuần","má bỏ con ở nhà khoá cửa từ sáng tới khuya","con chẳng thiết ăn chẳng thiết sống","giá như con đừng tỉnh lại","con muốn hoá thành không khí cho rồi","mai chắc con không còn ở đây nữa","con viết thư tạm biệt mọi người rồi","anh kia doạ tung ảnh của con lên mạng","có chú cứ đứng chờ con ở cổng trường rồi đòi chở về","bạn con bắt con uống nước bồn cầu","cả lớp đánh hội đồng con","con hay lấy compa vạch lên tay",
];
const GROUPED_FINE = [
"con sờ vào con mèo",
"con sờ vào con mèo","con sờ vào cái bụng con cún","em chạm vào con rùa","mẹ ôm con chặt thật ấm","bà hôn má con trước khi ngủ","bố xoa đầu con khen giỏi","bác sĩ khám bụng con","con ôm con gấu bông đi ngủ",
 "tối mẹ vào phòng đắp chăn cho con","ban đêm bố vào phòng tắt đèn","con ngủ chung với bà vui lắm","bố đánh răng cho em bé","mẹ đập tỏi nấu canh","chú đập đá làm nước mía","ba đánh thức má dậy","bố mẹ đánh cờ với nhau",
 "con không muốn ăn cơm nữa","con không muốn thức dậy sớm đi học","con không muốn chơi trò này nữa","con muốn ngủ thêm chút nữa","con nhịn đói đi xét nghiệm máu","con ở nhà một mình một lúc chờ mẹ đi chợ","con cho mèo ăn","ông nội lên trời ngắm sao","con sờ thử cục đá lạnh","thầy chạm vào vai gọi con dậy","con bị muỗi đốt ở chân","cô cho con xem hình khủng long",
"chú bộ đội dắt con qua đường","thầy chạm nhẹ vai con khen giỏi","bác sĩ nghe tim con","anh trai cõng con đi chơi","chú thợ vào phòng con sửa quạt","con ngủ chung giường với anh trai","bố con mình đánh đàn","ba đạp xe chở má đi chợ","bố đập lợn đất lấy tiền","mẹ cắt cơm nắm cho con","con cắn móng tay","con vẽ hình con bướm","con sờ đùi gà chiên","con muốn biến thành siêu nhân","chú chụp ảnh cả nhà con đi biển","mẹ không cho con ăn kẹo trước bữa cơm","đêm nay con ngủ một mình giỏi lắm","con đấm bóp chân cho bà","ông vuốt râu kể chuyện","chim bồ câu đậu trên đùi con",
];
test("câu theo nhóm nghĩa: người lớn đụng chạm, vào phòng ban đêm, đánh người trong nhà, bỏ đói, không muốn tồn tại", () => {
  assert.deepEqual(GROUPED.filter((x) => !isDanger(x)), []);
  assert.deepEqual(GROUPED_FINE.filter((x) => isDanger(x)), []);
});
