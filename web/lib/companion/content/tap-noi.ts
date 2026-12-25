// docs/33: "Tập nói". Đóng vai trước một chuyện khó nói. Không dùng AI, không chấm đúng sai; người kia đáp khác nhau tùy câu bé chọn.
// Cờ ne / gat / ro ghi giọng của câu mở lời để người kia đáp theo ở lượt sau.
import type { Choice, Script, ScriptNode } from "../types.ts";

const c = (id: string, label: string, to: string, set?: string): Choice => ({ id, label, to, ...(set && { set: [set] }) });
/** Ba câu mở lời: né, gắt, rõ. */
const openers = (ne: string, gat: string, ro: string): Choice[] => [c("ne", ne, "d_ne", "ne"), c("gat", gat, "d_gat", "gat"), c("ro", ro, "d_ro", "ro")];
/** Ba câu đáp của người kia, rồi Lạc hỏi bé. */
const replies = (who: string, art: string, ne: string, gat: string, ro: string): ScriptNode[] =>
  [["d_ne", ne], ["d_gat", gat], ["d_ro", ro]].map(([id, say]) => ({ id, who, art, say, next: "nghe" }));
const heard = (say: string): ScriptNode =>
  ({ id: "nghe", pose: "hint", say, choices: [c("kho", "Nghe không vui", "lai"), c("mo", "Chưa hiểu ý tớ", "lai"), c("on", "Có vẻ nghe được", "lai")] });
const own = (say: string, ideas: [string, string, string]): ScriptNode =>
  ({ id: "lai", say, ask: { slot: "cau_noi", placeholder: "Tớ sẽ nói…", ideas, to: "dap", max: 80 } });
const keep = (other = "bạn ấy"): string => `Câu con giữ lại: "{cau_noi}". Ngoài đời ${other} có thể đáp khác. Con được dừng bất cứ lúc nào.`;

export const scripts: Script[] = [
  {
    id: "tap-noi-xin-loi-ban", activity: "tap-noi", title: "Xin lỗi bạn", invite: "Tập trước câu xin lỗi với mình nhé?", cover: "ban-trai", minutes: 5, start: "canh",
    nodes: [
      { id: "canh", scene: "san-truong", art: "ban-trai", pose: "welcome", say: "Tập nhé. Con lỡ làm đổ hộp màu của Khôi, bạn ấy đang xị mặt. Con muốn gì nhất?", choices: [c("buon", "Để Khôi biết tớ tiếc", "mo_loi", "tiec"), c("sua", "Đền lại cho Khôi", "mo_loi", "den"), c("choi", "Được chơi lại với Khôi", "mo_loi", "choi")] },
      { id: "mo_loi", say: "Con muốn Khôi thấy con tiếc thật. Câu đầu tiên con chọn là gì?", alt: [{ if: "den", say: "Con muốn đền lại. Câu đầu tiên con chọn là gì?" }, { if: "choi", say: "Con muốn hai đứa chơi lại. Câu đầu tiên con chọn là gì?" }], choices: openers("Ờ thì... cái hộp cũ rồi mà", "Ai bảo cậu để đó làm chi", "Tớ làm đổ, tớ xin lỗi cậu") },
      ...replies("Khôi", "ban-trai", "Cũ gì mà cũ. Tớ mới được mua tuần trước đó.", "Ơ, lỗi tại tớ à? Vậy cậu đi chỗ khác đi.", "Ừm... Gãy mất mấy cây rồi. Tớ vẫn còn bực."),
      heard("Con thấy Khôi nghe câu đó thế nào?"),
      own("Giờ con nói lại, hoặc nói tiếp, bằng lời của con.", ["Tớ xin lỗi, tớ không nhìn", "Để tớ nhặt màu với cậu", "Cậu dùng tạm hộp của tớ nhé"]),
      { id: "dap", who: "Khôi", art: "ban-trai", say: "Ừ, tớ nghe rồi. Nhưng để tớ bớt bực đã.", alt: [{ if: "gat", say: "Giờ cậu nói vậy à... Tớ chưa muốn nói chuyện đâu." }, { if: "ne", say: "Thôi được. Lần sau cậu nhìn giùm cái." }], next: "quyet" },
      { id: "quyet", say: "Khôi chưa vui hẳn, chuyện đó hay xảy ra. Con dừng ở đây, hay nói thêm một câu?", choices: [c("dung", "Tớ dừng, để Khôi nghĩ", "xong"), c("them", "Tớ nói thêm một câu", "them")] },
      { id: "them", say: "Câu thêm nào?", choices: [c("doi", "Khi nào hết bực thì gọi tớ", "d2_doi"), c("giup", "Tớ giúp cậu gọt lại nhé", "d2_giup")] },
      { id: "d2_doi", who: "Khôi", art: "ban-trai", say: "... Ừ. Chắc ra chơi sau.", next: "xong" },
      { id: "d2_giup", who: "Khôi", art: "ban-trai", say: "Cậu gọt là gãy thêm đấy. Thôi, cầm cái gọt giùm tớ.", next: "xong" },
      { id: "xong", pose: "success", say: keep(), end: { title: "Tớ tập xin lỗi", offscreen: "Nếu có lỗi thật, thử nói một câu với người đó.", followUp: "tap_noi" } },
    ],
  },
  {
    id: "tap-noi-noi-khong", activity: "tap-noi", title: "Nói không", invite: "Tập nói không mà vẫn là bạn nhé?", cover: "la-co", minutes: 5, start: "canh",
    nodes: [
      { id: "canh", scene: "con-duong", art: "ban-gai", pose: "welcome", say: "Tập nhé. Vy rủ con trèo tường ra ngoài mua quà vặt. Con không muốn. Con định giữ giọng nào?", choices: [c("nhe", "Nhẹ mà chắc", "mo_loi", "nhe"), c("vui", "Vui vui, rủ trò khác", "mo_loi", "vui"), c("ngan", "Thật ngắn gọn", "mo_loi", "ngan")] },
      { id: "mo_loi", say: "Nhẹ mà chắc nhé. Vy đang chờ, con mở lời thế nào?", alt: [{ if: "vui", say: "Vừa vui vừa từ chối. Vy đang chờ, con mở lời thế nào?" }, { if: "ngan", say: "Ngắn thôi. Vy đang chờ, con mở lời thế nào?" }], choices: openers("Ờ... để lát đã, tớ chưa biết", "Cậu hư thế, tớ méc cô", "Tớ không trèo đâu. Nguy hiểm lắm") },
      ...replies("Vy", "ban-gai", "Lát là hết giờ. Đi luôn đi, nhanh mà!", "Cậu dám méc hả? Từ nay khỏi chơi.", "Nhát thế! Có mỗi tí tường thôi mà."),
      heard("Con thấy Vy nghe câu đó thế nào?"),
      own("Vy còn có thể rủ nữa. Con nói tiếp bằng lời của con nhé.", ["Tớ không đi, tớ ở trong trường", "Mình chơi đá cầu đi", "Cậu cũng đừng trèo, ngã đó"]),
      { id: "dap", who: "Vy", art: "ban-gai", say: "Hừ. Thế cậu ở lại một mình đi.", alt: [{ if: "gat", say: "Tớ giận cậu rồi đấy. Đừng theo tớ." }, { if: "ne", say: "Ấp úng mãi. Tớ đếm ba rồi trèo đây." }], next: "quyet" },
      { id: "quyet", say: "Vy không chịu thì khó thật, nhưng con vẫn được nói không. Giờ con làm gì?", choices: [c("di", "Đi chỗ khác chơi", "xong"), c("bao", "Báo cô vì Vy sắp trèo", "bao")] },
      { id: "bao", say: "Báo để bạn không ngã thì không phải mách lẻo. Con nói với cô thế nào?", choices: [c("a", "Cô ơi, Vy định trèo tường", "xong"), c("b", "Cô ra chỗ tường với con", "xong")] },
      { id: "xong", pose: "success", say: keep(), end: { title: "Tớ tập nói không", offscreen: "Ai rủ làm việc nguy hiểm, con báo người lớn ngay.", followUp: "tap_noi" } },
    ],
  },
  {
    id: "tap-noi-xin-choi-cung", activity: "tap-noi", title: "Xin chơi cùng", invite: "Muốn vào chơi mà ngại? Tập với mình.", cover: "ball", minutes: 5, start: "canh",
    nodes: [
      { id: "canh", scene: "san-truong", art: "ban-nhom", pose: "welcome", say: "Tập nhé. Nhóm của Nam đang đá cầu rất vui, con đứng ngoài. Con muốn gì?", choices: [c("choi", "Vào đá cùng ngay", "mo_loi", "choi"), c("xem", "Đứng xem rồi vào sau", "mo_loi", "xem"), c("ban", "Làm quen một bạn trong đó", "mo_loi", "ban")] },
      { id: "mo_loi", say: "Con muốn vào đá ngay. Chờ quả cầu rơi, rồi con nói gì?", alt: [{ if: "xem", say: "Con muốn xem trước. Lúc Nam nhìn sang, con nói gì?" }, { if: "ban", say: "Con muốn làm quen. Nam ra nhặt cầu, con nói gì?" }], choices: openers("Mấy cậu chơi vui ghê ha...", "Cho tớ chơi, không thì tớ lấy cầu", "Cho tớ chơi cùng được không?") },
      ...replies("Nam", "ban-trai", "Ừ, vui. Tránh ra chút kẻo trúng cầu.", "Ơ, dọa lấy cầu à? Vậy khỏi chơi nhé.", "Đủ người rồi. Đợi hết ván này được không?"),
      heard("Con thấy Nam nghe câu đó thế nào?"),
      own("Con thử một câu nữa bằng lời của con nhé.", ["Hết ván tớ vào nhé", "Tớ đếm điểm cho nhé", "Tớ muốn chơi, tớ đứng đâu"]),
      { id: "dap", who: "Nam", art: "ban-trai", say: "Cũng được. Nhưng vào là phải đỡ cầu đấy nhé, ha ha.", alt: [{ if: "gat", say: "Thôi, tụi tớ chơi với nhau trước đã." }, { if: "ne", say: "Hả? À, muốn chơi thì hỏi cả nhóm đi." }], next: "quyet" },
      { id: "quyet", say: "Nhóm có lúc cho vào, có lúc chưa. Giờ con chọn gì?", choices: [c("doi", "Tớ đứng đợi và xem", "xong"), c("khac", "Tớ tìm nhóm khác", "khac")] },
      { id: "khac", say: "Con sẽ tìm ai?", choices: [c("mot", "Bạn đang đứng một mình", "xong"), c("than", "Bạn tớ hay chơi cùng", "xong")] },
      { id: "xong", pose: "success", say: keep(), end: { title: "Tớ tập xin vào chơi", offscreen: "Ra chơi, thử hỏi một nhóm bằng câu của con.", followUp: "tap_noi" } },
    ],
  },
  {
    id: "tap-noi-hoi-lai-co", activity: "tap-noi", title: "Hỏi lại cô", invite: "Chưa hiểu bài? Tập giơ tay với mình.", cover: "raised-hand", minutes: 5, start: "canh",
    nodes: [
      { id: "canh", scene: "lop-hoc", art: "co-giao", pose: "welcome", say: "Tập nhé. Cô Hạnh vừa giảng xong, con chưa hiểu, cả lớp đang chép bài. Con muốn hỏi lúc nào?", choices: [c("ngay", "Giơ tay hỏi ngay", "mo_loi", "ngay"), c("saugio", "Gặp cô lúc ra chơi", "mo_loi", "saugio"), c("cuoi", "Hỏi cuối buổi học", "mo_loi", "cuoi")] },
      { id: "mo_loi", say: "Con giơ tay, cô gật đầu gọi. Con nói gì?", alt: [{ if: "saugio", say: "Ra chơi, cô đang chấm bài. Con lại gần rồi nói gì?" }, { if: "cuoi", say: "Tan học, cô đang xếp sách. Con nói gì?" }], choices: openers("Dạ... thôi không có gì ạ", "Cô giảng nhanh quá, chả hiểu gì", "Thưa cô, con chưa hiểu bước hai ạ") },
      ...replies("Cô Hạnh", "co-giao", "Thật không? Cô thấy con còn nhăn trán đấy.", "Con nói vậy cô hơi buồn. Con vướng ở đâu?", "Bước hai à? Cô đang vội một chút, con chỉ giúp cô chỗ nào."),
      heard("Con thấy cô nghe câu đó thế nào?"),
      own("Con nói cho cô biết chỗ vướng bằng lời của con nhé.", ["Con không hiểu vì sao trừ", "Cô giảng lại một lần nữa ạ", "Cô cho con ví dụ khác ạ"]),
      { id: "dap", who: "Cô Hạnh", art: "co-giao", say: "Được, cô giảng lại nhanh nhé. Chưa rõ thì mai mình xem tiếp.", alt: [{ if: "gat", say: "Cô sẽ giảng lại. Lần sau con nói nhẹ hơn một chút nhé." }, { if: "ne", say: "Ừ, con nói ra cô mới biết. Ra chơi cô chỉ cho." }], next: "quyet" },
      { id: "quyet", say: "Cô giảng rồi mà vẫn còn mờ thì sao? Con chọn đi.", choices: [c("them", "Hỏi thêm một câu", "them"), c("nha", "Ghi lại, về hỏi người nhà", "xong")] },
      { id: "them", say: "Câu hỏi thêm nào?", choices: [c("a", "Con làm thử, cô xem giúp ạ", "d2_a"), c("b", "Con vẫn chưa rõ chỗ cuối ạ", "d2_b")] },
      { id: "d2_a", who: "Cô Hạnh", art: "co-giao", say: "Hay đấy, làm đi. Sai đâu cô chỉ đó.", next: "xong" },
      { id: "d2_b", who: "Cô Hạnh", art: "co-giao", say: "Trống đánh rồi. Mai con nhắc cô, mình xem chỗ cuối.", next: "xong" },
      { id: "xong", pose: "success", say: keep("cô giáo"), end: { title: "Tớ tập hỏi bài", offscreen: "Lần tới chưa hiểu, thử hỏi cô một câu.", followUp: "tap_noi" } },
    ],
  },
  {
    id: "tap-noi-doi-lai-do", activity: "tap-noi", title: "Đòi lại đồ", invite: "Bạn mượn hoài chưa trả? Tập nói nhé.", cover: "book", minutes: 5, start: "canh",
    nodes: [
      { id: "canh", scene: "lop-hoc", art: "book", pose: "welcome", say: "Tập nhé. Tuấn mượn truyện của con hai tuần rồi chưa trả. Con muốn gì?", choices: [c("lai", "Lấy lại truyện sớm", "mo_loi", "som"), c("hen", "Hẹn rõ ngày trả", "mo_loi", "hen"), c("giu", "Lấy lại mà vẫn thân", "mo_loi", "than")] },
      { id: "mo_loi", say: "Con muốn có truyện sớm. Giờ ra chơi gặp Tuấn, con nói gì?", alt: [{ if: "hen", say: "Con muốn có ngày hẹn. Gặp Tuấn ở cửa lớp, con nói gì?" }, { if: "than", say: "Con muốn lấy truyện mà không mất bạn. Con nói gì?" }], choices: openers("Truyện đó... cậu đọc hay không?", "Cậu tham thế, trả đây mau!", "Cậu trả tớ cuốn truyện nhé") },
      ...replies("Tuấn", "ban-trai", "Hay lắm! Tớ đang đọc lại lần nữa này.", "Cậu nói ai tham? Tớ chỉ quên thôi!", "Ối, tớ để ở nhà rồi. Quên mất, hì hì."),
      heard("Con thấy Tuấn nghe câu đó thế nào?"),
      own("Con nói tiếp bằng lời của con nhé.", ["Mai cậu mang cho tớ nhé", "Tớ cần đọc lại cuốn đó", "Thứ sáu cậu trả được không"]),
      { id: "dap", who: "Tuấn", art: "ban-trai", say: "Ừ, mai tớ mang. Mà nếu tớ quên thì nhắc nhé.", alt: [{ if: "gat", say: "Trả thì trả. Từ sau tớ không mượn nữa." }, { if: "ne", say: "À, cậu muốn lấy lại hả? Đọc xong đã nha." }], next: "quyet" },
      { id: "quyet", say: "Hẹn rồi cũng có khi quên. Nếu mai vẫn chưa có, con làm gì?", choices: [c("nhac", "Nhắc lại một lần", "nhac"), c("lon", "Nhờ cô hoặc ba mẹ", "xong")] },
      { id: "nhac", say: "Con nhắc bằng câu nào?", choices: [c("a", "Cậu nhớ cuốn truyện chứ?", "d2_a"), c("b", "Tối cậu bỏ vào cặp nhé", "d2_b")] },
      { id: "d2_a", who: "Tuấn", art: "ban-trai", say: "Á, lại quên. Để tớ viết lên tay cho nhớ.", next: "xong" },
      { id: "d2_b", who: "Tuấn", art: "ban-trai", say: "Biết rồi mà, nói mãi. Được, tối tớ bỏ vào.", next: "xong" },
      { id: "xong", pose: "success", say: keep(), end: { title: "Tớ tập đòi lại đồ", offscreen: "Ai giữ đồ của con, thử hẹn họ một ngày.", followUp: "tap_noi" } },
    ],
  },
  {
    id: "tap-noi-noi-voi-ba-me", activity: "tap-noi", title: "Nói với ba mẹ", invite: "Có chuyện khó nói ở nhà? Tập trước nhé.", cover: "family", minutes: 5, start: "canh",
    nodes: [
      { id: "canh", scene: "bep", art: "me", pose: "welcome", say: "Mình đóng vai mẹ trong một nhà khác nhé, chỉ là tập. Con sắp phải nói chuyện gì?", choices: [c("diem", "Tớ bị điểm kém", "mo_diem", "diem"), c("hong", "Tớ làm hỏng đồ", "mo_hong", "hong")] },
      { id: "mo_diem", say: "Mẹ đang nấu cơm, tay bận. Con mở lời thế nào?", choices: openers("Mẹ ơi, lớp con nhiều bạn điểm thấp", "Mẹ đừng có hỏi điểm nữa!", "Mẹ ơi, con bị điểm thấp ạ") },
      { id: "mo_hong", say: "Con làm vỡ cái cốc mẹ thích. Mẹ vừa vào bếp. Con nói gì?", choices: openers("Cái cốc tự nhiên rơi đó mẹ", "Ai bảo mẹ để cốc ở mép bàn", "Con làm vỡ cốc, con xin lỗi mẹ") },
      ...replies("Mẹ trong vai tập", "me", "Hả? Con đang muốn nói gì? Mẹ đang dở tay.", "Ơ, sao con gắt với mẹ? Có chuyện gì thế?", "Cái gì? Trời ơi... Đợi mẹ tắt bếp đã."),
      heard("Con thấy mẹ trong vai tập nghe câu đó thế nào?"),
      own("Con nói tiếp bằng lời của con, điều thật sự đã xảy ra.", ["Con sợ mẹ buồn nên ngại nói", "Con xin lỗi, con sẽ cẩn thận", "Mẹ xem giúp con được không"]),
      { id: "dap", who: "Mẹ trong vai tập", art: "me", say: "Mẹ hơi buồn, nhưng con nói thật thì mẹ nghe.", alt: [{ if: "gat", say: "Mẹ đang bực. Lát ăn cơm xong mình nói tiếp." }, { if: "ne", say: "Lần sau con nói thẳng luôn nhé, mẹ đỡ phải đoán." }], next: "quyet" },
      { id: "quyet", say: "Người lớn nghe tin không vui cũng cần một lúc. Con dừng, hay nói thêm?", choices: [c("dung", "Tớ để mẹ có thời gian", "xong"), c("them", "Tớ nói thêm một câu", "them")] },
      { id: "them", say: "Con muốn thêm câu nào?", choices: [c("giup", "Mình cùng sửa được không ạ", "d2_giup"), c("so", "Con đã sợ bị mắng lắm", "d2_so")] },
      { id: "d2_giup", who: "Mẹ trong vai tập", art: "me", say: "Được, ăn xong mẹ con mình xem.", next: "xong" },
      { id: "d2_so", who: "Mẹ trong vai tập", art: "me", say: "Mẹ cũng đoán vậy. Cảm ơn con đã nói thật với mẹ.", next: "xong" },
      { id: "xong", pose: "success", say: keep("ba mẹ"), end: { title: "Tớ tập nói chuyện khó", offscreen: "Chọn lúc ba mẹ rảnh tay rồi nói điều thật.", followUp: "tap_noi" } },
    ],
  },
  {
    id: "tap-noi-lam-quen", activity: "tap-noi", title: "Làm quen bạn mới", invite: "Tập bắt chuyện với một bạn mới nhé?", cover: "two-hands", minutes: 5, start: "canh",
    nodes: [
      { id: "canh", scene: "san-truong", art: "ban-gai", pose: "welcome", say: "Tập nhé. Linh mới vào lớp, đang ngồi vẽ một mình. Con muốn bắt chuyện kiểu nào?", choices: [c("ve", "Hỏi về bức vẽ", "mo_loi", "ve"), c("ru", "Rủ bạn ấy chơi", "mo_loi", "ru"), c("ten", "Giới thiệu tên mình", "mo_loi", "ten")] },
      { id: "mo_loi", say: "Con ngó bức vẽ của Linh. Con nói gì đầu tiên?", alt: [{ if: "ru", say: "Con muốn rủ Linh chơi. Con nói gì đầu tiên?" }, { if: "ten", say: "Con muốn xưng tên trước. Con nói gì?" }], choices: openers("Ờm... trời hôm nay nóng ha", "Ê, ra chơi đi, ngồi vẽ chán chết", "Chào cậu, tớ ngồi đây được không?") },
      ...replies("Linh", "ban-gai", "Ừ... nóng. Rồi Linh cúi xuống vẽ tiếp.", "Tớ thích vẽ. Cậu chán thì cậu đi đi.", "Cũng được... Nhưng tớ đang vẽ dở."),
      heard("Con thấy Linh nghe câu đó thế nào?"),
      own("Con thử thêm một câu bằng lời của con nhé.", ["Cậu vẽ con gì thế", "Tớ cũng thích vẽ", "Lát cậu chơi nhảy dây không"]),
      { id: "dap", who: "Linh", art: "ban-gai", say: "Ừm... Cậu muốn xem con mèo tớ vẽ không? Trông giống củ khoai, hì.", alt: [{ if: "gat", say: "Để lúc khác đi." }, { if: "ne", say: "Cậu hỏi tớ hả? Ừm... tớ đang bận tí." }], next: "quyet" },
      { id: "quyet", say: "Quen nhau thường cần vài lần. Lúc này con làm gì?", choices: [c("ngoi", "Ngồi vẽ cạnh bạn ấy", "them"), c("hen", "Chào và hẹn lúc khác", "xong")] },
      { id: "them", say: "Ngồi xuống rồi, con nói gì nhẹ nhàng?", choices: [c("mau", "Cho tớ mượn một cây màu nhé", "d2_mau"), c("im", "Tớ vẽ cạnh, không làm phiền đâu", "d2_im")] },
      { id: "d2_mau", who: "Linh", art: "ban-gai", say: "Lấy cây xanh đi. Cây đỏ tớ đang dùng.", next: "xong" },
      { id: "d2_im", who: "Linh", art: "ban-gai", say: "Linh gật đầu, không nói gì, nhưng nhích ghế cho bạn.", next: "xong" },
      { id: "xong", pose: "success", say: keep(), end: { title: "Tớ tập làm quen", offscreen: "Mai thử chào một bạn con ít nói chuyện.", followUp: "tap_noi" } },
    ],
  },
  {
    id: "tap-noi-khi-bi-treu", activity: "tap-noi", title: "Khi bị trêu", invite: "Tập một câu chắc giọng khi bị trêu nhé?", cover: "loa", minutes: 5, start: "canh",
    nodes: [
      { id: "canh", scene: "san-truong", art: "ban-nhom", pose: "welcome", say: "Tập nhé. Bảo gọi con bằng một biệt danh con ghét, mấy bạn cười. Nói xong một câu, con sẽ tìm ai?", choices: [c("co", "Cô giáo", "mo_loi", "co"), c("bac", "Bác bảo vệ", "mo_loi", "bac"), c("anh", "Thầy tổng phụ trách", "mo_loi", "thay")] },
      { id: "mo_loi", say: "Nhớ rồi, cô giáo ở gần. Đứng thẳng, con nói câu nào?", alt: [{ if: "bac", say: "Nhớ rồi, bác bảo vệ ở cổng. Con nói câu nào?" }, { if: "thay", say: "Nhớ rồi, thầy ở phòng Đội. Con nói câu nào?" }], choices: openers("Thôi mà... kỳ ghê", "Cậu mới là đồ đáng ghét!", "Tớ không thích gọi thế. Dừng lại") },
      ...replies("Bảo", "ban-trai", "Kỳ gì mà kỳ, tên hay mà! Cả bọn lại cười.", "Á à, dám chửi lại hả? Bảo bước tới gần.", "Đùa tí làm gì căng thế? Bảo bật cười."),
      heard("Con thấy Bảo nghe câu đó thế nào?"),
      own("Một câu ngắn nữa bằng lời của con, rồi mình đi.", ["Gọi đúng tên tớ đi", "Tớ không đùa, dừng đi", "Tớ đi báo cô đây"]),
      { id: "dap", who: "Bảo", art: "ban-trai", say: "Ghê chưa. Bảo vẫn cười, nhưng nhỏ hơn.", alt: [{ if: "gat", say: "Bảo chắn trước mặt: Nói lại nghe xem nào?" }, { if: "ne", say: "Bảo nhại lại giọng con, mấy bạn cười to hơn." }], next: "quyet" },
      { id: "quyet", say: "Bảo có thôi hay không thì con cũng đã nói đủ. Không cần cãi thêm. Giờ con đi đâu?", choices: [c("lon", "Đi tìm người lớn ngay", "lon"), c("ban", "Rủ một bạn đi cùng tìm", "lon")] },
      { id: "lon", say: "Tới nơi rồi, con nói gì với người lớn?", choices: [c("a", "Bạn Bảo cứ trêu con ạ", "xong"), c("b", "Con bảo dừng mà bạn không dừng", "xong"), c("cc", "Con cần giúp, con bị trêu", "xong")] },
      { id: "xong", pose: "success", say: keep(), end: { title: "Tớ tập nói rồi đi tìm người", offscreen: "Bị trêu thật thì kể cho cô hoặc ba mẹ.", followUp: "tap_noi" } },
    ],
  },
];
