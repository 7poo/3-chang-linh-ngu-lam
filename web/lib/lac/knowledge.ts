// docs/38: kiến thức đã soạn và đối chiếu trong repo (chép từ bài soạn sẵn khoa học và các câu "Vì sao?"; chưa có giáo viên duyệt).
// Chỉ đưa cho mô hình làm nguồn khi câu của bé khớp CHẮC một chủ đề: thà không đưa còn hơn đưa lạc đề.
import { has, isPlain } from "./words.ts";
import { KHO } from "./vi-sao-kho.ts";

type Entry = { id: string; when: string[][]; facts: string };
export const KNOWLEDGE: Entry[] = [
  {"id":"troi-xanh","when":[["trời xanh","trời màu xanh","bầu trời xanh","bầu trời màu xanh","trời lại xanh","trời có màu xanh"]],"facts":"Nắng trông trắng nhưng trộn nhiều màu. Các hạt không khí tí xíu làm màu xanh văng tứ phía nhiều nhất, như bi nảy khắp sân. Nên ngước đâu con cũng thấy xanh."},
  {"id":"cau-vong","when":[["cầu vồng"]],"facts":"Mỗi giọt nước như viên thủy tinh tí hon. Nắng chui vào, bẻ hướng, dội lại rồi chui ra. Mỗi màu bẻ một chút khác nhau nên tách thành dải."},
  {"id":"meo-ru-ru","when":[["mèo"],["rừ rừ","gừ gừ","grừ"]],"facts":"Hai nếp trong cổ mèo rung rất nhanh khi nó thở, nên tiếng cứ liền một dải. Điều khiển ra sao thì người ta chưa chắc hết, vẫn đang tìm."},
  {"id":"ngap","when":[["ngáp"]],"facts":"Thật ra người ta chưa chắc hết. Ý được nhiều người xét là ngáp làm mát đầu, hoặc giúp người chuyển từ lờ đờ sang tỉnh. Câu hỏi này còn bỏ ngỏ."},
  {"id":"bien-man","when":[["biển"],["mặn"]],"facts":"Mưa ngấm, bào đá và mang theo chút muối, sông chở ra biển. Đáy biển có khe phun thêm chất khoáng. Nước bốc hơi bay lên, muối ở lại, dồn qua hàng triệu năm."},
  {"id":"trang-theo-xe","when":[["trăng"],["đi theo","theo xe","theo mình","chạy theo"]],"facts":"Cột điện gần, xe đi một đoạn là con phải quay đầu nhìn theo. Trăng xa hơn hàng triệu lần, đi mãi mà hướng nhìn gần như y nguyên, nên tưởng nó theo."},
  {"id":"bang-noi","when":[["nước đá","cục đá","đá lạnh","viên đá"],["nổi"]],"facts":"Khi đóng đá, các hạt nước nắm tay nhau giữ khoảng cách, thành khung thưa. Cùng một chỗ mà đá nhẹ hơn nước một chút, nên nổi, chỉ nhô lên khoảng một phần mười."},
  {"id":"tieng-vang","when":[["tiếng vang","tiếng vọng","vọng lại","vang lại"]],"facts":"Tiếng là rung động chạy trong không khí. Gặp vách đá rộng và cứng, nó dội lại như quả bóng đập tường. Vách đủ xa, cỡ mười bảy mét trở lên, tai mới nghe tách riêng."},
  {"id":"la-doi-mau","when":[["lá"],["đổi màu","chuyển đỏ","chuyển vàng","đỏ vàng","lá vàng"]],"facts":"Lá xanh nhờ chất diệp lục, thứ giúp lá làm thức ăn từ nắng. Lá sắp rụng, diệp lục tan dần, màu vàng cam giấu bên dưới lộ ra. Còn màu đỏ nhiều cây mới làm thêm."},
  {"id":"ngon-tay-nhan","when":[["ngón tay","da tay","tay"],["nhăn"]],"facts":"Ở lâu trong nước, dây thần kinh bảo các mạch máu nhỏ ở đầu ngón co lại. Bên trong xẹp bớt, da ngoài còn nguyên nên gấp thành nếp, như ga giường rộng quá."},
  {"id":"kien-hang","when":[["kiến"],["thành hàng","nối đuôi","lạc đường","tìm đường"]],"facts":"Kiến tìm thấy ăn, trên đường về chấm xuống đất chút chất có mùi. Con sau lần theo, lại chấm thêm, đường càng đậm. Hết bánh, không ai chấm nữa, mùi bay mất."},
  {"id":"phai-ngu","when":[["phải ngủ","cần ngủ"]],"facts":"Lúc ngủ, não phát lại nhiều điều mới học để nhớ lâu hơn, người thì hồi sức. Vì sao phải ngủ thì người ta chưa chắc hết. Tuổi con cần khoảng chín đến mười một tiếng."},
  {"id":"khung-long-mau","when":[["khủng long"],["màu gì","màu"]],"facts":"Vài hóa thạch còn giữ những túi màu bé li ti trong lông hay da. Nhìn hình dạng túi, người ta đoán được đen, nâu đỏ, óng ánh. Còn phần lớn khủng long thì chưa biết."},
  {"id":"bong-bong-tron","when":[["bong bóng"],["tròn"]],"facts":"Màng xà phòng như tấm thun mỏng, luôn kéo cho nhỏ lại. Bên trong có không khí nên không co mất được. Bọc chừng ấy khí mà tốn ít màng nhất chính là hình tròn."},
  {"id":"nam-cham-hut","when":[["nam châm"]],"facts":"Trong sắt có vô số vùng tí hon, mỗi vùng như một nam châm con quay lung tung. Nam châm lại gần, chúng quay theo cùng một phía, thế là hút nhau."},
  {"id":"vi-sao-mua","when":[["trời mưa","mưa từ đâu","nước mưa từ đâu","vòng tuần hoàn của nước","vòng tuần hoàn nước","tạo ra mưa","mưa được tạo"]],"facts":"Nước bay hơi, gặp lạnh thành mây, giọt nặng thì rơi thành mưa, rồi lại về sông biển. Nước thành hơi và bay lên, gọi là bay hơi. Rất nhiều giọt li ti tụ lại thành đám mây."},
  {"id":"ngay-dem","when":[["ngày và đêm","ngày đêm","ban ngày và ban đêm"]],"facts":"Trái Đất tự quay. Nửa hướng về Mặt Trời là ngày, nửa khuất nắng là đêm. Trái Đất giống quả bóng, Mặt Trời giống cây đèn. Nửa được chiếu là ban ngày."},
  {"id":"bon-mua","when":[["bốn mùa","các mùa"]],"facts":"Trái Đất nghiêng khi đi quanh Mặt Trời. Nửa nào ngả về nắng thì nửa đó là mùa hè. Hai mùa ở giữa là xuân và thu. Nửa bên kia Trái Đất thì có mùa ngược lại."},
  {"id":"quang-hop","when":[["quang hợp","cây lớn lên","cây lớn nhờ","cây ăn gì","lá cây làm thức ăn","cây cần ánh sáng","cây cần nắng"]],"facts":"Lá dùng ánh sáng, nước và khí các-bô-níc để làm thức ăn cho cây, rồi nhả ra khí ô-xi."},
  {"id":"ba-the-cua-nuoc","when":[["thể của nước","nước có mấy thể","chuyển thể","nước đá tan","thể rắn","thể lỏng","thể khí","đông đặc","ngưng tụ"]],"facts":"Nước có thể rắn, lỏng, khí. Đổi qua lại bằng nóng chảy, đông đặc, bay hơi và ngưng tụ. Rắn thành lỏng gọi là nóng chảy. Cho nước vào tủ đá thì ngược lại, gọi là đông đặc."},
  {"id":"vong-doi-buom","when":[["vòng đời của bướm","vòng đời bướm","vòng đời của con bướm","bướm sinh ra","bướm lớn lên","sâu biến thành bướm","sâu thành bướm","sâu hóa bướm"]],"facts":"Bướm lớn lên qua bốn giai đoạn: trứng, sâu, nhộng, bướm. Bướm lại đẻ trứng."},
  {"id":"chuoi-thuc-an","when":[["chuỗi thức ăn","lưới thức ăn"]],"facts":"Chuỗi thức ăn cho biết ai ăn ai. Mở đầu thường là cây xanh, mất một mắt xích thì con khác bị ảnh hưởng."},
  {"id":"tieu-hoa","when":[["tiêu hóa","thức ăn đi đâu","dạ dày làm"]],"facts":"Thức ăn đi qua miệng, thực quản, dạ dày, ruột non, ruột già. Chất bổ vào máu, bã ra ngoài."},
  {"id":"tim-va-mau","when":[["tim làm việc","tim làm gì","tim và máu","trái tim","tim đập","máu chạy","máu đi khắp","cơ quan tuần hoàn","tuần hoàn máu"]],"facts":"Tim bơm máu. Máu lấy ô-xi ở phổi, về tim, rồi mang ô-xi và chất bổ đi khắp người."},
  {"id":"mach-dien","when":[["mạch điện","công tắc","bóng đèn sáng"]],"facts":"Đèn sáng khi pin, dây, công tắc và bóng đèn nối thành vòng kín. Không nghịch ổ điện. Con chỉ thử bằng pin nhỏ. Đừng bao giờ nghịch ổ điện trong nhà."},
  {"id":"am-thanh","when":[["âm thanh","trống đánh lại kêu","nghe được tiếng"]],"facts":"Vật rung tạo ra âm thanh. Rung động truyền qua không khí, chất lỏng, chất rắn đến tai. Âm thanh sinh ra khi có vật rung."},
];

const ASKS = ["vì sao", "tại sao", "sao", "do đâu", "nhờ đâu", "từ đâu", "thế nào", "ra sao", "là gì", "màu gì", "như nào", "để làm gì", "hút gì", "làm sao", "bằng cách nào", "như thế nào", "gì", "đâu", "phải không"];

/** Đoạn kiến thức khớp chắc, hoặc null (không khớp, khớp hai chủ đề, hay câu dài dòng như đề bài).
 * Kho đã đối chiếu nguồn (vi-sao-kho) đứng trước đoạn chép từ bài soạn sẵn. */
export function knownFacts(text: string): string | null {
  if (text.split(/\s+/).length > 22) return null;
  const plain = isPlain(text);
  const has1 = (w: string) => has(text, w, plain);
  if (!ASKS.some(has1) && !(has1("có") && has1("không"))) return null;
  const match = <T>(list: T[], when: (e: T) => string[][]) => list.filter((e) => when(e).every((group) => group.some(has1)));
  // Hai mục cùng trúng thì mục đòi nhiều điều kiện hơn thắng ("cốc đổ mồ hôi" không phải mồ hôi người).
  const all = match(KHO, (e) => e.khi), most = Math.max(0, ...all.map((e) => e.khi.length));
  const sure = all.filter((e) => e.khi.length === most);
  if (sure.length) return sure.length === 1 ? `${sure[0].dung} (Hiểu nhầm cần tránh: ${sure[0].nham})${sure[0].chuaChac ? " Bắt buộc nói cho con biết là người ta chưa chắc." : ""}` : null;
  const hit = match(KNOWLEDGE, (e) => e.when);
  return hit.length === 1 ? hit[0].facts : null;
}
