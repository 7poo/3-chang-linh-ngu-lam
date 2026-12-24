// Một năm nhật ký hành trình GIẢ cho gia đình demo (docs/28). Mọi ghi đi qua dịch vụ thật. Không tên thật; bạn bè chỉ gọi "bạn cùng bàn".
// Mốc ngày tính lùi từ ngày chạy, ngẫu nhiên tất định theo thứ tự nên chạy lại cùng ngày cho cùng kết quả.
import type { Db } from "../server/db/index.ts";
import type { Principal } from "../server/auth/principal.ts";
import { createChildEntry, createParentEntry, markSeen, resetJournalRate, setReply } from "../server/journal/service.ts";
import { setClock } from "../server/clock.ts";
import type { Aspect, Marker, Mood, ParentReply } from "../lib/growth-catalog.ts";

export type SeedClock = {
  /** Mốc (ms) của `daysAgo` ngày trước lúc hh:mm giờ VN, không ở tương lai. */
  at(daysAgo: number, hh: number, mm: number): number;
  parent(at: number): Principal;
  child(at: number): Principal;
};

/** [số ngày trước, mảng, chủ đề, câu kể, đánh dấu, con cùng xem] */
type Note = [number, Aspect, string | null, string, Marker?, boolean?];
const NOTES: Note[] = [
  // Học tập (nhiều môn)
  [352, "hoc_tap", "toan", "Con đếm ngón tay khi làm phép nhân và dừng ở giữa chừng.", "con_kho"],
  [330, "hoc_tap", "tieng_viet", "Con đọc một đoạn ngắn, vấp ở mấy chữ dài rồi đọc lại."],
  [306, "hoc_tap", "tieng_anh", "Con hỏi từ “quả táo” tiếng Anh đọc thế nào và nhắc lại hai lần."],
  [278, "hoc_tap", "khoa_hoc", "Con trồng hạt đậu trong cốc bông và xem nó mỗi sáng."],
  [247, "hoc_tap", "lich_su_dia_li", "Con tìm quê ngoại trên bản đồ, mất một lúc mới thấy."],
  [219, "hoc_tap", "tin_hoc", "Con tự mở máy và gõ tên mình."],
  [188, "hoc_tap", "nghe_thuat", "Cô nhắn con hát to hơn mọi khi trong giờ nhạc."],
  [160, "hoc_tap", "the_chat", "Con nhảy dây được năm cái liền.", "thuong", true],
  [131, "hoc_tap", "toan", "Con thuộc bảng nhân 2 và 5, đọc cho ba nghe.", "cot_moc", true],
  [103, "hoc_tap", "tieng_viet", "Con viết một đoạn ba câu về con mèo nhà bà.", "thuong", true],
  [74, "hoc_tap", "tieng_anh", "Con tự chào bằng tiếng Anh khi gọi video cho cô chú."],
  [52, "hoc_tap", "khoa_hoc", "Con giải thích cho em vì sao đá tan thành nước."],
  [31, "hoc_tap", "toan", "Con tự làm ba phép nhân mà không đếm ngón tay.", "cot_moc", true],
  [12, "hoc_tap", "tieng_viet", "Con đọc liền một truyện ngắn trước khi ngủ.", "thuong", true],
  [6, "hoc_tap", "toan", "Phép chia có dư con vẫn thấy rối, hỏi lại hai lần.", "con_kho"],
  // Kĩ năng
  [345, "ki_nang", "tu_lap", "Con thử buộc dây giày bốn lần, chưa được.", "con_kho"],
  [301, "ki_nang", "giao_tiep", "Con đứng sau lưng mẹ khi cô hàng xóm chào."],
  [262, "ki_nang", "giai_quyet", "Ô tô đồ chơi long bánh, con tìm cách gắn lại."],
  [236, "ki_nang", "tu_lap", "Con buộc được dây giày sau nhiều lần thử.", "cot_moc", true],
  [180, "ki_nang", "hop_tac", "Con và anh họ chia nhau xếp lều trong phòng khách."],
  [118, "ki_nang", "giao_tiep", "Con tự hỏi cô bán hàng giá một quyển vở.", "cot_moc", true],
  [69, "ki_nang", "giai_quyet", "Quên hộp bút, con nhờ cô cho mượn rồi kể lại."],
  [27, "ki_nang", "tu_lap", "Con tự soạn cặp và kiểm lại thời khóa biểu.", "thuong", true],
  [9, "ki_nang", "giao_tiep", "Con chào cô hàng xóm trước, nói thêm một câu.", "thuong", true],
  // Sở thích: khủng long phai dần, bóng đá lớn dần, vẽ đều đặn
  [358, "so_thich", "kham_pha", "Con xếp mô hình khủng long thành hàng và đặt tên từng con."],
  [320, "so_thich", "kham_pha", "Con mượn sách khủng long, xem đi xem lại trang khủng long cổ dài."],
  [300, "so_thich", "ve", "Con vẽ khủng long bằng bút sáp, chân to hơn đầu."],
  [268, "so_thich", "kham_pha", "Con hỏi vì sao khủng long không còn nữa."],
  [225, "so_thich", "bong_da", "Con đá bóng vào tường sân nhà, chừng mười phút rồi thôi."],
  [176, "so_thich", "am_nhac", "Con gõ thìa theo bài hát đang nghe."],
  [149, "so_thich", "bong_da", "Con xin đi đá bóng cùng các bạn trong xóm."],
  [122, "so_thich", "ve", "Con vẽ cả nhà đi biển, có con cua đỏ.", "thuong", true],
  [95, "so_thich", "lap_rap", "Con lắp một cái cầu bằng khối gỗ, đổ rồi lắp lại."],
  [66, "so_thich", "bong_da", "Con tập chuyền bóng mỗi chiều, kể tên từng bạn trong đội."],
  [41, "so_thich", "ve", "Con vẽ một truyện bốn khung về trận bóng.", "cot_moc", true],
  [14, "so_thich", "bong_da", "Con bị thua mà vẫn xin chiều mai đá tiếp.", "thuong", true],
  [3, "so_thich", "thien_nhien", "Con nhặt lá khô ép vào vở."],
  // Bạn bè và gia đình: xích mích rồi làm lành
  [334, "quan_he", "gia_dinh", "Con ngồi nghe bà kể chuyện ngày xưa đến hết."],
  [255, "quan_he", "ban_than", "Con kể hay ngồi ăn trưa cùng bạn cùng bàn."],
  [197, "quan_he", "lam_cung", "Con cùng bạn cùng bàn làm tờ báo tường."],
  [92, "quan_he", "lam_lanh", "Con giận bạn cùng bàn vì bị lấy bút, không muốn nói chuyện.", "con_kho"],
  [78, "quan_he", "giup_do", "Con bế chồng vở giúp cô."],
  [58, "quan_he", "lam_lanh", "Con viết mẩu giấy xin làm hòa với bạn cùng bàn, hai bạn lại chơi chung.", "cot_moc", true],
  [21, "quan_he", "gia_dinh", "Con dọn bát cùng ba mà không đợi nhắc.", "thuong", true],
  [5, "quan_he", "giup_do", "Con dỗ em nín bằng cách làm mặt hề.", "thuong", true],
  // Sức khỏe
  [340, "suc_khoe", "ngu", "Con khó ngủ, gọi mẹ hai lần sau khi tắt đèn.", "con_kho"],
  [284, "suc_khoe", "an_uong", "Con nếm thử canh mướp đắng một thìa."],
  [210, "suc_khoe", "van_dong", "Con đạp xe hai vòng công viên."],
  [141, "suc_khoe", "cham_soc", "Con tự gội đầu, còn sót ít bọt sau tai."],
  [88, "suc_khoe", "ngu", "Con tự tắt đèn đi ngủ đúng giờ cả tuần.", "cot_moc", true],
  [47, "suc_khoe", "an_uong", "Con tự rửa hoa quả rồi mời cả nhà."],
  [18, "suc_khoe", "van_dong", "Con chạy hết một vòng sân mà chưa muốn nghỉ.", "thuong", true],
  // Tâm tư: ba mẹ kể cách con bày tỏ
  [315, "tam_tu", null, "Lúc buồn con đóng cửa phòng và không nói gì.", "con_kho"],
  [231, "tam_tu", null, "Con ôm gối và bảo “con đang bực”, rồi kể vì sao."],
  [112, "tam_tu", null, "Con hỏi: nếu mình làm chưa được thì ba mẹ có buồn không?"],
  [24, "tam_tu", null, "Con nói trước là con lo buổi kiểm tra, rồi nhờ mẹ ôn cùng.", "cot_moc"],
];
/** Thêm chuyện nhỏ để mỗi tháng đều dày vừa phải. Mỗi chủ đề năm câu khác nhau, không câu nào lặp. */
const SMALL: [Aspect, string | null, string[]][] = [
  ["so_thich", "doc_sach", ["Con nằm đọc truyện một mình trên võng.", "Con mượn thư viện một cuốn về các loài cá.", "Con đọc to một trang cho em nghe.", "Con kẹp chiếc lá làm dấu trang.", "Con xin thêm mười phút để đọc nốt chương."]],
  ["ki_nang", "tu_lap", ["Con tự gấp chăn sau khi dậy.", "Con tự rót nước mà không đổ ra bàn.", "Con xếp giày dép ngay ngắn ở cửa.", "Con tự chọn quần áo đi học.", "Con đặt đồng hồ báo thức và tự dậy."]],
  ["quan_he", "gia_dinh", ["Cả nhà chơi cờ, con xếp quân giúp em.", "Con gọi điện hỏi thăm ông bà.", "Con pha cho mẹ cốc nước khi mẹ mới về.", "Con rủ ba chơi ô ăn quan.", "Con nhường em chỗ ngồi cạnh cửa sổ."]],
  ["suc_khoe", "van_dong", ["Con đi bộ cùng ba quanh khu nhà.", "Con nhảy dây ngoài hiên đến khi toát mồ hôi.", "Con leo cầu thang bộ thay vì đi thang máy.", "Con đá cầu với mẹ một lúc.", "Con tập vươn vai theo bài trên lớp."]],
  ["hoc_tap", "nghe_thuat", ["Con gấp hạc giấy theo hướng dẫn.", "Con tô màu bức tranh ngôi trường.", "Con nặn một con mèo bằng đất nặn.", "Con hát lại bài mới học cho cả nhà.", "Con cắt dán tấm bảng tên cho bàn học."]],
  ["so_thich", "nau_an", ["Con nhặt rau và đảo trứng cùng mẹ.", "Con tự vắt một cốc nước cam.", "Con nặn bánh trôi, viên to viên nhỏ.", "Con bày đũa bát theo từng người.", "Con hỏi cách nấu cơm và đong gạo thử."]],
  ["ki_nang", "hop_tac", ["Con giữ thang dây cho em chơi ở sân.", "Con cùng em xếp hình và chia mảnh cho nhau.", "Con khiêng rổ quần áo cùng mẹ.", "Con bàn với bạn ai làm phần nào của bài nhóm.", "Con đợi tới lượt khi chơi cầu trượt."]],
  ["hoc_tap", "mon_khac", ["Con kể lại tiết kể chuyện ở lớp.", "Con hỏi vì sao có ngày và đêm.", "Con đọc biển báo trên đường đi học.", "Con đếm tiền thừa khi mua bánh.", "Con ghi ngày sinh nhật cả nhà vào lịch."]],
  ["quan_he", "ban_than", ["Con vẽ tấm thiệp cho bạn cùng bàn.", "Con chia bút màu cho bạn cùng bàn.", "Con kể trò mới chơi cùng bạn giờ ra chơi.", "Con hỏi thăm bạn cùng bàn nghỉ ốm.", "Con đợi bạn cùng bàn buộc dây giày rồi mới đi."]],
  ["suc_khoe", "cham_soc", ["Con tự cắt móng tay, nhờ mẹ xem lại.", "Con tự đánh răng trước khi đi ngủ mà không cần nhắc.", "Con đội mũ khi ra nắng.", "Con rửa tay kỹ trước bữa cơm.", "Con tự chải tóc và buộc lại."]],
];
/** [số ngày trước, tâm trạng, câu con viết]. Chỉ một số ngày; lúc vui lúc buồn bình thường. */
const MOODS_SEED: [number, Mood, string?][] = [
  [344, "binh_thuong"], [329, "vui", "Hôm nay con được xem sách khủng long."], [311, "buon", "Con nhớ bà."], [295, "vui"], [281, "hao_hung", "Hạt đậu của con nhú mầm rồi!"],
  [265, "met"], [251, "vui", "Con ăn trưa với bạn cùng bàn."], [238, "hao_hung", "Con buộc được giày rồi!"], [222, "binh_thuong"], [208, "vui"],
  [190, "lo", "Mai con phải hát trước lớp."], [186, "vui", "Con hát xong rồi, không sao cả."], [170, "met"], [158, "hao_hung"], [144, "vui", "Con đá bóng với các bạn."],
  [129, "binh_thuong"], [115, "vui"], [101, "hao_hung", "Con mèo nhà bà đẻ bốn con."], [91, "buon", "Bạn cùng bàn lấy bút của con."], [86, "buon"],
  [60, "lo", "Con không biết bạn có chịu chơi lại không."], [57, "vui", "Con với bạn làm hòa rồi."], [49, "met"], [38, "hao_hung", "Con vẽ xong truyện bóng đá."], [30, "vui"],
  [25, "lo", "Con sợ bài kiểm tra Toán."], [22, "binh_thuong"], [16, "buon", "Đội con thua."], [13, "vui"], [8, "vui", "Con chào cô hàng xóm trước."], [4, "hao_hung"], [1, "vui", "Hôm nay con được đá bóng."],
];
/** [số ngày trước, vui vì, còn khó, muốn thử] */
const REFLECTIONS: [number, string, string, string][] = [
  [206, "Con được đạp xe ở công viên.", "Con chưa dám hỏi người lạ.", "Con muốn thử tự hỏi mua một thứ."],
  [176, "Con gõ được tên mình trên máy.", "Con hay quên hộp bút.", "Con muốn thử soạn cặp từ tối."],
  [145, "Con được đá bóng cùng các bạn.", "Con đá còn hụt bóng.", "Con muốn thử tập chuyền bóng."],
  [115, "Cả nhà đi biển.", "Bảng nhân 5 con còn lẫn.", "Con muốn thử đọc bảng nhân cho ba nghe."],
  [84, "Con lắp được cái cầu gỗ.", "Con với bạn cùng bàn đang giận nhau.", "Con muốn thử nói chuyện lại với bạn."],
  [54, "Con với bạn cùng bàn làm hòa.", "Con vẫn khó ngủ khi có bài kiểm tra.", "Con muốn thử vẽ một truyện tranh."],
  [23, "Truyện tranh bóng đá của con xong rồi.", "Đá thua con hay buồn lâu.", "Con muốn thử tập sút bằng chân trái."],
];

/** docs/30: chuyện con tự kể: [số ngày trước, mảng, câu, tâm trạng, lời ba mẹ đáp]. */
const STORIES: [number, Aspect, string, Mood?, ParentReply?][] = [
  [318, "hoc_tap", "Tớ đọc được cả trang mà không vấp.", "vui", "tu_hao"],
  [272, "quan_he", "Bạn cùng bàn cho tớ mượn bút màu.", "vui"],
  [214, "so_thich", "Tớ thích xếp lá khô thành hình con cá.", "hao_hung", "cam_on"],
  [182, "ki_nang", "Tớ tự rót nước mà không đổ.", undefined, "tu_hao"],
  [127, "suc_khoe", "Chạy xong chân tớ mỏi nhừ.", "met", "thuong"],
  [89, "quan_he", "Tớ với bạn giận nhau chuyện cái bút.", "buon", "noi_chuyen"],
  [55, "tam_tu", "Tối tớ cứ nghĩ tới bài kiểm tra.", "lo", "thuong"],
  [35, "so_thich", "Món tớ thích nhất giờ là vẽ truyện tranh.", "hao_hung"],
  [11, "ki_nang", "Tớ tự soạn cặp, không quên gì.", "vui", "cam_on"],
];
/** Để lại cho con mở: một chuyện được đáp và một lá thư, đều mới. */
const UNREAD_STORY: [number, Aspect, string, Mood, ParentReply] = [2, "hoc_tap", "Tớ hiểu phép chia có dư rồi.", "vui", "tu_hao"];
const UNREAD_LETTER: [number, Aspect, string, string] = [1, "quan_he", "gia_dinh", "Hôm qua con đợi mẹ ăn cơm cùng, mẹ vui lắm."];

export function seedDemoJournal(db: Db, c: SeedClock, childId: string): number {
  let n = 0;
  const key = () => `sd-jr-${String(++n).padStart(4, "0")}`;
  const note = (d: number, aspect: Aspect, topic: string | null, text: string, marker: Marker = "thuong", shared = false) => {
    const t = c.at(d, 20, 15);
    const p = c.parent(t);
    resetJournalRate();
    createParentEntry(db, p, childId, key(), { aspect, topic, text, marker, visibility: shared ? "shared" : "parents", happened_on: new Date(t + 7 * 3600_000).toISOString().slice(0, 10) });
  };
  const share = (d: number, hh: number, body: Record<string, unknown>) => {
    const p = c.child(c.at(d, hh, 30));
    resetJournalRate();
    return createChildEntry(db, p, key(), body).entry;
  };
  const story = (d: number, aspect: Aspect, text: string, mood?: Mood, reply?: ParentReply) => {
    const { id } = share(d, 18, { kind: "moment", aspect, text, ...(mood ? { mood } : {}) });
    if (reply) { resetJournalRate(); setReply(db, c.parent(c.at(d, 21, 0)), id, reply); }
  };
  try {
    for (const [d, a, tp, text, m, s] of NOTES) note(d, a, tp, text, m, s);
    for (let i = 0; i < 48; i++) { const [a, tp, texts] = SMALL[i % SMALL.length]; note(360 - i * 7 - (i % 3), a, tp, texts[Math.floor(i / SMALL.length)], "thuong", i % 4 === 0); }
    for (const [d, mood, text] of MOODS_SEED) share(d, 19, { kind: "mood", mood, ...(text ? { text } : {}) });
    // Chừa tháng đang chạy để tài khoản demo của con còn gửi thử được "Nhìn lại" (mỗi tháng một lần).
    const months = new Set<string>([new Date(c.at(0, 0, 0) + 7 * 3600_000).toISOString().slice(0, 7)]);
    for (const [d, happy, hard, tryNext] of REFLECTIONS) {
      // Mỗi tháng tối đa một lần: hai mốc rơi cùng tháng thì bỏ mốc sau.
      const month = new Date(c.at(d, 20, 0) + 7 * 3600_000).toISOString().slice(0, 7);
      if (months.has(month)) continue;
      months.add(month);
      share(d, 20, { kind: "reflection", happy, hard, try: tryNext });
    }
    for (const s of STORIES) story(...s);
    markSeen(db, c.child(c.at(3, 19, 0))); // thư cũ coi như con đã mở
    story(...UNREAD_STORY);
    const [d, aspect, topic, text] = UNREAD_LETTER;
    note(d, aspect, topic, text, "thuong", true);
  } finally {
    resetJournalRate();
    setClock();
  }
  return n;
}
