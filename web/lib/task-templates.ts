// Thư viện mẫu việc (docs/27 mục 4): gợi ý mặc định và dự phòng khi không dùng mô hình. Thuần, an toàn cho client:
// không import server, không mạng, không lưu gì. Cùng đầu vào luôn cho cùng kết quả.
// Các bước không chứa đáp án bài học. Việc có rủi ro do needsAdult() nhận diện bằng từ khóa, không do mô hình.
import { SUGGEST_LIMITS, type StepDraft, type TaskCategory, type TaskSuggestion } from "./task-catalog.ts";

// ---- Chuẩn hóa và so khớp theo từ ---------------------------------------------------------------------------------

/** Chữ thường, NFC, thống nhất chỗ đặt dấu (hoá -> hóa, thuý -> thúy). */
export const normalizeVi = (s: string): string => toneStyle(s.normalize("NFC").toLowerCase());
export function toneStyle(s: string): string {
  return s
    .replace(/oá/g, "óa").replace(/oà/g, "òa").replace(/oả/g, "ỏa").replace(/oã/g, "õa").replace(/oạ/g, "ọa")
    .replace(/oé/g, "óe").replace(/oè/g, "òe").replace(/uý/g, "úy").replace(/uỳ/g, "ùy").replace(/uỷ/g, "ủy");
}
export const foldVi = (s: string): string => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
/** Không có dấu thanh hay dấu mũ (chữ "đ" không tính). */
const isUnmarked = (s: string): boolean => !/[\u0300-\u036f]/.test(s.normalize("NFD"));
export const wordsOf = (s: string): string[] => normalizeVi(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Một từ khớp khi giống hệt; chỉ khi cả câu gõ không dấu (`plain`) mới so bỏ dấu ("mua sữa" không thành "múa sửa"). */
const wordHit = (typed: string, key: string, plain: boolean): boolean => typed === key || (plain && typed === foldVi(key));
const matchAt = (typed: string[], i: number, key: string[], plain: boolean): boolean => i >= 0 && i + key.length <= typed.length && key.every((k, j) => wordHit(typed[i + j], k, plain));
/** Vị trí đầu tiên của cụm `key` (theo từ, liền nhau) trong `typed`, hoặc -1. */
function findPhrase(typed: string[], key: string[], plain: boolean): number {
  for (let i = 0; i + key.length <= typed.length; i++) if (matchAt(typed, i, key, plain)) return i;
  return -1;
}

// ---- Việc cần người lớn ở cạnh ------------------------------------------------------------------------------------

const list = (s: string): string[][] => s.split(",").map((p) => wordsOf(p));
/** So đúng dấu; câu gõ không dấu thì so bỏ dấu. Chỉ gồm cụm mà bỏ dấu vẫn ít trùng nghĩa khác. Thà nhắc thừa còn hơn sót. */
const RISK = list([
  // vật sắc và việc dùng dao
  "dao,kéo sắc,kéo nhọn,vật sắc,vật nhọn,gọt,thái rau,thái thịt,thái hành,thái quả,chặt đá,chặt thịt,chặt củi,băm tỏi,băm thịt,băm hành,mổ cá,mổ gà,bổ dưa,bổ cau,bổ củi",
  "cắt rau,cắt thịt,cắt trái,cắt quả,cắt hoa quả,cắt móng,cắt tóc,cắt cá,cắt củ,cắt bánh,cắt dưa,kim khâu,xâu kim,khâu áo,khâu cúc,khâu vá,khâu lại,bằng kim",
  // lửa, nóng
  "bếp,nấu,đun,chiên,rán,luộc,nướng,lò vi sóng,lò nướng,nồi cơm,lửa,bật lửa,que diêm,thắp nến,thắp hương,thắp nhang,vàng mã,xăng,bình gas,nước sôi,nước nóng,ấm siêu tốc,phích nước,nồi canh,nồi nước,chảo,canh nóng,keo nến,súng bắn keo",
  // điện, máy
  "ổ điện,ổ cắm,phích cắm,dây điện,cắm điện,cắm quạt,cắm nồi,cắm sạc,sạc pin,sạc điện,sạc máy,thay pin,bóng đèn,máy giặt,máy sấy,bàn ủi,ủi đồ,ủi quần,ủi áo,là quần,là áo,là đồ,ủi khăn,là khăn",
  // hóa chất, thuốc
  "hóa chất,thuốc tẩy,nước tẩy,thuốc,xịt",
  // trèo cao, nước sâu
  "trèo,leo,ban công,lên mái,mái nhà,cửa kính,tầng hai,bơi,bể bơi,tắm biển,đi biển,ra biển,xuống biển,bãi biển,ở biển,ra sông,bờ sông,xuống sông,tắm sông,ở sông,ao cá,bờ ao,xuống ao,ra ao,gần ao,ở ao,bờ hồ,xuống hồ,ra hồ,ở hồ,câu cá",
  // dụng cụ, đồ điện khác, nước nóng
  "đóng đinh,cái búa,máy khoan,cái cưa,cạo vỏ,nạo,máy xay,máy ép,quạt điện,quạt trần,bình nóng lạnh,tháo pin,lắp pin,pin cúc,pha mì,pha trà",
  // chỗ cao, chỗ nước, ra ngoài, người ngoài, em bé
  "sân thượng,gác thượng,giếng,bờ đê,ngoài đê,bể nước,đi mua,tự đi,xe buýt,xe ôm,dắt chó,shipper,người giao hàng,tắm cho em,bế em",
  // đường sá, người lạ, mạng
  "ra đường,qua đường,sang đường,ngoài đường,đạp xe,đi xe đạp,đi một mình,tự đi bộ,người lạ,trên mạng,lên mạng",
].join(","));
/** Bỏ dấu sẽ trùng chữ khác ("cắt"/"cất", "sạc"/"sắc") nên chỉ so đúng dấu; dạng không dấu nằm trong các cụm ở trên. */
const RISK_MARKED = list("thái,chặt,băm,mổ,cắt,cắm,sạc,khâu,đốt,nến,xào,chợ");

/** Trường hợp từ trùng nhưng không phải việc nguy hiểm. */
function harmlessUse(key: string, before: string, after: string, plain: boolean): boolean {
  switch (key) {
    case "tự đi": return INDOOR.some((k) => wordHit(after, k[0], plain));
    case "lửa": return ["tên", "xe"].some((k) => wordHit(before, k, plain));
    case "thái": return ["độ", "lan"].includes(after);
    case "chặt": return ["vặn", "buộc", "đóng", "thắt", "giữ", "nắm", "cài"].includes(before) || after === "chẽ";
    case "cắt": return ["dán", "giấy"].includes(after);
    case "cắm": return ["hoa", "trại", "cờ"].includes(after);
    case "đốt": return ["ngón", "sống"].includes(after);
    case "chợ": return before === "hội";
    // Gõ không dấu, "thuoc" còn là "thuộc" và "treo" là "treo đồ".
    case "thuốc": return plain && (before === "hoc" || ["long", "bai", "tho"].includes(after));
    case "trèo": return plain && !["leo", "cay", "ghe", "tuong"].includes(before) && !["cay", "ghe", "tuong", "len"].includes(after);
    default: return false;
  }
}

/** "Bàn là" vừa là bàn ủi vừa là "cái bàn là của em": chỉ tính khi đi với động từ dùng bàn là hoặc đồ cần là. */
function hasIron(w: string[], plain: boolean): boolean {
  const i = findPhrase(w, ["bàn", "là"], plain);
  if (i < 0) return false;
  const before = w[i - 1] ?? "", after = w[i + 2] ?? "";
  return ["dùng", "cắm", "rút", "lấy", "cất", "bật", "tắt"].some((k) => wordHit(before, k, plain)) || ["quần", "áo", "đồ", "nóng", "điện", "ủi"].some((k) => wordHit(after, k, plain));
}

const GO = list("đi,ra,qua,sang,tới,đến,chạy,về");
/** Sau động từ là việc trong nhà thì không phải ra ngoài ("đi ngủ một mình"). */
const INDOOR = list("ngủ,tắm,rửa,vệ sinh,phòng,bếp");
const PLACES = list("siêu thị,chợ,tiệm,quán,cửa hàng,tạp hóa,hiệu thuốc,đầu ngõ,ngõ,hẻm,đường,phố,công viên");
/** Ra khỏi nhà: đi/ra/sang... tới hàng quán, chợ, công viên, đường phố; hoặc đi đâu đó "một mình". */
function hasOuting(w: string[], plain: boolean): boolean {
  const goes = w.map((_, i) => i).filter((i) => GO.some((k) => matchAt(w, i, k, plain)) && !INDOOR.some((k) => matchAt(w, i + 1, k, plain)));
  if (!goes.length) return false;
  if (findPhrase(w, ["một", "mình"], plain) >= 0) return true;
  // Địa điểm phải đứng ngay sau động từ (chen tối đa hai từ), để "cho mèo ăn" hay "gấp quần áo" không bị hiểu là chợ, quán.
  return goes.some((i) => PLACES.some((k) => {
    // Không dấu, "cho" và "quan" quá mơ hồ: chỉ nhận khi đứng liền sau động từ.
    const near = plain && (k[0] === "chợ" || k[0] === "quán") ? [1] : [1, 2, 3];
    return near.some((d) => matchAt(w, i + d, k, plain));
  }));
}

/** Từ khóa rủi ro trong một đoạn chữ, so theo từ. */
export function hasRisk(text: string): boolean {
  const w = wordsOf(text);
  const plain = isUnmarked(text);
  if (hasIron(w, plain) || hasOuting(w, plain)) return true;
  const found = (keys: string[][], fold: boolean) => keys.some((key) => w.some((_, i) =>
    matchAt(w, i, key, fold) && !harmlessUse(key.join(" "), w[i - 1] ?? "", w[i + key.length] ?? "", plain)));
  return found(RISK, plain) || found(RISK_MARKED, false);
}

export const needsAdult = (parentText: string, title: string, steps: StepDraft[]): boolean =>
  [parentText, title, ...steps.flatMap((s) => [s.label, s.hint])].some(hasRisk);

const adultMemo = new Map<string, boolean>();
/** "Làm cùng người lớn" cho một việc đã có: tên và mọi bước. Nhớ kết quả vì danh sách việc được đọc lại liên tục. */
export function taskNeedsAdult(title: string, steps: { label: string; hint?: string }[]): boolean {
  const s = steps.map((x) => ({ label: x.label, hint: x.hint ?? "" }));
  const k = JSON.stringify([title, s]);
  let v = adultMemo.get(k);
  if (v === undefined) {
    if (adultMemo.size >= 2000) adultMemo.clear();
    adultMemo.set(k, (v = needsAdult(title, title, s)));
  }
  return v;
}

// ---- Mẫu ----------------------------------------------------------------------------------------------------------

type Nums = { table?: string; minutes?: string; pages?: string; count?: string };
type Raw = [label: string, hint: string][];
/** extra: từ được phép đứng ngoài cụm khóa; open: phần còn lại là tên bài/người nhận nên tự do; not: cụm loại trừ. */
type Guard = { extra?: string; open?: boolean; not?: string[] };
export type TaskTemplate = Guard & { id: string; category: TaskCategory; keys: string[]; title: (n: Nums) => string; sets: (n: Nums) => Raw[] };

const T = (id: string, category: TaskCategory, keys: string[], title: string | ((n: Nums) => string), sets: Raw[] | ((n: Nums) => Raw[]), guard: Guard = {}): TaskTemplate => ({
  id, category, keys, ...guard,
  title: typeof title === "function" ? title : () => title,
  sets: typeof sets === "function" ? sets : () => sets,
});

export const TASK_TEMPLATES: TaskTemplate[] = [
  // ---- Học bài
  T("bang-nhan", "hoc", ["bảng nhân", "bảng cửu chương", "cửu chương", "học bảng nhân", "ôn bảng nhân"],
    (n) => (n.table ? `Ôn bảng nhân ${n.table}` : "Ôn bảng nhân"),
    (n) => {
      const b = n.table ? `bảng nhân ${n.table}` : "bảng nhân cần ôn";
      return [[
        [`Đọc to ${b} một lần`, "Đọc chậm, chỉ tay vào từng dòng để mắt và tai cùng nhớ."],
        ["Che kết quả rồi tự đọc lại", "Lấy mảnh giấy che cột bên phải, nói xong mới kéo ra xem."],
        ["Đánh dấu những phép còn quên", "Chấm một chấm nhỏ cạnh phép còn ngập ngừng, không sao cả."],
        ["Ôn riêng các phép đã đánh dấu", "Đếm thêm từ phép đứng trước nó để tìm lại, rồi đọc ba lần."],
        ["Nhờ người nhà hỏi nhanh vài phép", "Xáo trộn thứ tự. Phép nào chậm thì mai mình ôn lại."],
      ], [
        [`Viết ${b} ra giấy`, "Viết từng dòng ngay ngắn, chưa nhớ thì cộng thêm dần."],
        ["Chuẩn bị vài thẻ giấy nhỏ", "Một mặt ghi phép tính, mặt sau ghi kết quả."],
        ["Rút thẻ và trả lời", "Trả lời trước rồi mới lật thẻ để kiểm tra."],
        ["Chơi lại với thẻ còn quên", "Để thẻ khó riêng một chồng, chơi thêm một vòng."],
      ]];
    }, { extra: "thuộc lòng" }),
  T("bang-chia", "hoc", ["bảng chia", "ôn bảng chia", "học bảng chia"],
    (n) => (n.table ? `Ôn bảng chia ${n.table}` : "Ôn bảng chia"),
    (n) => {
      const b = n.table ? `bảng chia ${n.table}` : "bảng chia cần ôn";
      return [[
        ["Đọc lại bảng nhân liên quan", "Phép chia đi ngược phép nhân, nhớ nhân trước sẽ dễ chia."],
        [`Đọc to ${b}`, "Đọc từng dòng và để ý số bị chia tăng đều thế nào."],
        ["Che kết quả rồi tự đọc", "Nói xong mới mở ra xem."],
        ["Ôn riêng phép còn quên", "Thử xếp hạt đậu hoặc nút áo thành các nhóm bằng nhau."],
      ]];
    }, { extra: "thuộc lòng" }),
  T("bai-toan-loi-van", "hoc", ["toán lời văn", "toán có lời văn", "bài toán lời văn", "giải toán"],
    (n) => (n.count ? `Làm ${n.count} bài toán lời văn` : "Làm bài toán lời văn"),
    [[
      ["Đọc đề hai lần", "Lần đầu đọc cả bài, lần hai gạch dưới câu hỏi."],
      ["Ghi ra những gì đề cho và hỏi", "Viết hai dòng ngắn: đã biết gì, cần tìm gì."],
      ["Vẽ sơ đồ hoặc hình đơn giản", "Vẽ đoạn thẳng hay vài chấm tròn là đủ."],
      ["Tự làm bài giải", "Viết câu lời giải trước, rồi mới viết phép tính."],
      ["Kiểm tra lại đơn vị và đáp số", "Đọc lại câu hỏi xem mình đã trả lời đúng điều được hỏi chưa."],
    ]], { extra: "lớp" }),
  T("bai-tap-toan", "hoc", ["bài tập toán", "làm toán", "toán", "phép tính"],
    (n) => (n.count ? `Làm ${n.count} bài toán` : "Làm bài tập toán"),
    [[
      ["Mở vở và xem lại bài trên lớp", "Nhìn một ví dụ cô đã chữa để nhớ cách làm."],
      ["Làm bài dễ trước", "Làm được vài bài sẽ thấy tự tin hơn."],
      ["Làm bài khó sau", "Bí quá thì đánh dấu lại, làm xong bài khác rồi quay về."],
      ["Tự soát lại từng bài", "Che kết quả cũ, tính lại một lần nữa để so."],
    ]], { extra: "cộng trừ nhân chia lớp vở sách giáo khoa bài tập" }),
  T("chinh-ta", "hoc", ["chính tả", "viết chính tả"], "Luyện viết chính tả",
    [[
      ["Đọc đoạn văn một lượt", "Để ý những chữ có âm dễ nhầm như ch/tr, s/x."],
      ["Viết nháp các từ khó", "Viết mỗi từ hai lần cho quen tay."],
      ["Nghe đọc hoặc nhìn rồi viết đoạn văn", "Ngồi thẳng lưng, viết chậm cho đều nét."],
      ["So lại với bài mẫu", "Gạch chân chữ chưa đúng và viết lại cho đúng bên dưới."],
    ]], { extra: "bài tiếng việt" }),
  T("tieng-anh", "hoc", ["tiếng anh", "từ vựng", "từ mới tiếng anh", "học từ mới tiếng anh", "học tiếng anh"],
    (n) => (n.minutes ? `Học tiếng Anh ${n.minutes} phút` : "Học từ mới tiếng Anh"),
    (n) => [[
      ["Chọn vài từ mới của bài", "Chừng năm từ là vừa, nhiều quá dễ quên."],
      ["Nghe và đọc theo từng từ", "Bắt chước giọng đọc, đọc to mỗi từ ba lần."],
      ["Đặt một câu ngắn với mỗi từ", "Câu đơn giản về đồ vật trong nhà cũng được."],
      [n.minutes ? `Ôn đủ ${n.minutes} phút bằng trò đoán từ` : "Che nghĩa và tự đoán lại", "Từ nào quên thì để lại cho lần sau."],
    ]], { extra: "từ vựng unit lesson bài tập" }),
  T("bai-ve-nha", "hoc", ["bài về nhà", "bài tập về nhà", "làm bài tập", "học bài", "ôn bài"], "Làm bài tập về nhà",
    [[
      ["Xem sổ dặn dò", "Ghi ra giấy từng môn có bài để khỏi sót."],
      ["Dọn bàn và lấy đồ dùng", "Cất đồ chơi ra xa để mắt chỉ nhìn vào bài."],
      ["Làm từng môn một", "Xong môn nào thì gạch môn đó, nghỉ một chút giữa hai môn."],
      ["Đọc lại bài đã làm", "Xem có câu nào bỏ trống hay viết thiếu không."],
      ["Xếp vở vào cặp", "Làm xong cất ngay, mai không phải tìm."],
    ]], { extra: "toán tiếng việt anh văn cô thầy giao" }),
  T("on-kiem-tra", "hoc", ["ôn thi", "ôn kiểm tra", "kiểm tra cuối kỳ", "ôn tập", "ôn thi giữa kỳ", "ôn thi cuối kỳ"], "Ôn bài trước khi kiểm tra",
    [[
      ["Ghi ra các bài cần ôn", "Nhìn mục lục sách để không bỏ sót."],
      ["Đọc lại phần ghi nhớ", "Đọc xong gấp sách, nói lại bằng lời của con."],
      ["Làm lại vài bài từng làm chưa đúng", "Xem mình vướng ở đâu rồi thử lại từ đầu."],
      ["Ghi câu muốn hỏi", "Để hỏi thầy cô hoặc người lớn, không cần đoán."],
    ]], { open: true }),
  // ---- Đọc sách
  T("doc-sach", "doc", ["đọc sách", "đọc truyện", "đọc quyển", "đọc cuốn", "đọc"],
    (n) => (n.minutes ? `Đọc sách ${n.minutes} phút` : n.pages ? `Đọc ${n.pages} trang sách` : "Đọc sách"),
    (n) => {
      const amount = n.minutes ? `Đọc liền ${n.minutes} phút` : n.pages ? `Đọc ${n.pages} trang` : "Đọc một đoạn con thích";
      return [[
        ["Chọn một quyển con thích", "Truyện tranh, sách khoa học hay truyện cổ đều được."],
        ["Tìm chỗ ngồi đủ sáng", "Ngồi thẳng, để sách cách mắt chừng một cánh tay ngắn."],
        [amount, "Gặp chữ lạ thì đoán nghĩa theo câu, rồi hỏi sau."],
        ["Kể lại một điều con nhớ nhất", "Chỉ cần hai ba câu, kể cho người nhà nghe."],
      ], [
        ["Xem bìa và đoán chuyện", "Nhìn hình, đọc tên sách rồi nói con nghĩ gì sẽ xảy ra."],
        [amount, "Đọc đến đoạn hay thì dừng lại nghĩ xem chuyện gì tiếp theo."],
        ["Vẽ một nhân vật hoặc cảnh", "Vẽ đơn giản cũng được, thêm tên bên dưới."],
        ["Kẹp đánh dấu trang", "Lần sau mở ra là đọc tiếp được ngay."],
      ]];
    }, { extra: "sách truyện quyển cuốn tranh hay thích khoa cổ tích" }),
  T("doc-thanh-tieng", "doc", ["đọc to", "đọc thành tiếng", "tập đọc", "luyện đọc"], "Luyện đọc to",
    [[
      ["Chọn một đoạn ngắn", "Đoạn chừng nửa trang là vừa sức."],
      ["Đọc thầm trước một lần", "Khoanh chữ khó để tập phát âm riêng."],
      ["Đọc to cả đoạn", "Gặp dấu chấm thì nghỉ, dấu phẩy thì ngắt nhẹ."],
      ["Đọc lại cho người nhà nghe", "Lần này thử đọc đúng giọng nhân vật."],
    ]], { extra: "bài sách truyện tiếng việt anh" }),
  // ---- Chuẩn bị cặp
  T("chuan-bi-cap", "cap", ["chuẩn bị cặp", "soạn cặp", "soạn sách vở", "chuẩn bị sách vở", "xếp cặp", "cặp sách"], "Chuẩn bị cặp cho ngày mai",
    [[
      ["Xem thời khóa biểu ngày mai", "Đọc từng tiết để biết cần mang môn nào."],
      ["Lấy sách vở theo từng môn", "Mỗi môn gồm sách, vở và đồ riêng nếu có."],
      ["Kiểm tra hộp bút", "Mở ra xem: bút, thước, tẩy, bút chì còn viết được không."],
      ["Xếp vào cặp", "Quyển to để sát lưng, hộp bút để ngăn ngoài."],
      ["Đối chiếu lại một lượt", "Chỉ tay vào từng tiết trong thời khóa biểu và tìm trong cặp."],
    ]]),
  T("do-the-duc", "cap", ["đồ thể dục", "đồng phục thể dục", "giày thể thao"], "Chuẩn bị đồ thể dục",
    [[
      ["Lấy quần áo thể dục", "Xem trong tủ hoặc giá phơi, đồ phải khô ráo."],
      ["Tìm giày và tất", "Để thành đôi, xem đế giày có bùn không."],
      ["Cho vào túi riêng", "Để tất vào trong giày cho gọn và khỏi lạc."],
      ["Đặt túi cạnh cặp", "Sáng mai nhìn thấy là mang đi luôn."],
    ]]),
  T("do-di-choi", "cap", ["chuẩn bị ba lô", "đồ đi chơi", "chuẩn bị đi chơi", "chuẩn bị đồ đi chơi", "đồ dã ngoại", "đồ đi dã ngoại", "đồ đi ngoại khóa", "xếp ba lô"], "Chuẩn bị ba lô đi chơi",
    [[
      ["Hỏi xem sẽ đi đâu, bao lâu", "Biết nơi đến thì chọn đồ dễ hơn."],
      ["Lấy bình nước và mũ", "Đổ đầy nước, vặn chặt nắp rồi dốc thử."],
      ["Chọn đồ cần thiết", "Khăn giấy, áo khoác mỏng; đồ chơi chỉ một món nhỏ."],
      ["Xếp đồ nặng xuống dưới", "Ba lô sẽ đỡ trĩu vai."],
    ]]),
  // ---- Việc nhà
  T("don-phong", "viec_nha", ["dọn phòng", "dọn dẹp phòng", "dọn dẹp", "thu dọn"], "Dọn phòng của con",
    [[
      ["Nhặt rác bỏ vào thùng", "Đi một vòng, nhìn cả gầm giường và gầm bàn."],
      ["Cất đồ chơi về chỗ", "Đồ cùng loại cho chung một hộp."],
      ["Xếp sách vở lên giá", "Quyển cao đứng một bên, quyển thấp một bên."],
      ["Gấp chăn, đặt gối ngay ngắn", "Kéo phẳng ga giường trước rồi mới gấp chăn."],
      ["Nhìn lại cả phòng", "Đứng ở cửa nhìn vào, còn gì chưa đúng chỗ không."],
    ], [
      ["Mở cửa sổ cho thoáng", "Kéo rèm sang hai bên để thấy rõ chỗ bừa."],
      ["Dọn mặt bàn trước", "Bàn gọn rồi sẽ có chỗ để tạm đồ."],
      ["Dọn sàn sau", "Nhặt từng loại: quần áo trước, đồ chơi sau."],
      ["Lau bàn bằng khăn ẩm", "Vắt khăn thật ráo rồi lau từ trong ra ngoài."],
    ]], { extra: "phòng ngủ riêng" }),
  T("don-phong-khach", "viec_nha", ["dọn phòng khách", "phòng khách"], "Dọn phòng khách",
    [[
      ["Cất đồ của con khỏi phòng khách", "Mang sách, đồ chơi, áo về phòng mình."],
      ["Xếp lại gối trên ghế", "Vỗ cho gối phồng rồi dựng ngay ngắn."],
      ["Lau mặt bàn", "Nhấc đồ lên, lau xong đặt lại chỗ cũ."],
      ["Gom rác đem bỏ", "Nhìn cả dưới ghế xem còn vỏ kẹo không."],
    ]]),
  T("quet-nha", "viec_nha", ["quét nhà", "quét sân", "quét"], "Quét nhà",
    [[
      ["Nhặt đồ trên sàn", "Cất dép, đồ chơi để chổi đi được."],
      ["Quét từ góc ra giữa", "Đưa chổi nhẹ và ngắn để bụi không bay."],
      ["Gom rác vào hót", "Nghiêng hót sát sàn, quét từng ít một."],
      ["Đổ rác và cất chổi", "Dựng chổi về đúng chỗ, rồi rửa tay."],
    ]], { extra: "nhà sân cửa lớp" }),
  T("lau-nha", "viec_nha", ["lau nhà", "lau sàn", "lau bàn", "lau bụi"], "Lau dọn cho sạch",
    [[
      ["Lấy khăn hoặc cây lau", "Hỏi người lớn nên dùng khăn nào."],
      ["Giặt và vắt thật ráo", "Sàn ướt nhiều dễ trượt chân."],
      ["Lau từ trong ra ngoài", "Đi lùi để không giẫm lên chỗ vừa lau."],
      ["Giặt khăn và phơi", "Phơi mở ra cho khô, không để cuộn tròn."],
    ]], { extra: "nhà phòng" }),
  T("gap-quan-ao", "viec_nha", ["gấp quần áo", "xếp quần áo", "gấp đồ", "cất quần áo", "phơi quần áo", "thu quần áo"], "Gấp và cất quần áo",
    [[
      ["Gom đồ đã khô lại một chỗ", "Đổ ra giường hoặc ghế sạch cho dễ chọn."],
      ["Chia theo loại", "Áo một chồng, quần một chồng, tất ghép đôi."],
      ["Gấp từng cái", "Vuốt phẳng, gập hai tay áo vào trong rồi gập đôi."],
      ["Cất vào đúng ngăn tủ", "Cái hay mặc để phía trước."],
    ]], { extra: "khô sạch" }),
  T("rua-bat", "viec_nha", ["rửa bát", "rửa chén", "rửa ly", "rửa đĩa"], "Rửa bát",
    [[
      ["Gạt thức ăn thừa vào thùng rác", "Gạt sạch thì nước rửa đỡ bẩn."],
      ["Rửa đồ ít dầu mỡ trước", "Ly và thìa trước, đĩa dầu mỡ sau."],
      ["Tráng lại bằng nước sạch", "Sờ thấy kêu kít kít là hết xà phòng."],
      ["Úp lên giá cho ráo", "Cầm hai tay, đồ dễ vỡ thì để người lớn cất."],
    ]], { extra: "đũa bát chén" }),
  T("don-com", "viec_nha", ["dọn cơm", "dọn bàn ăn", "bày bát đũa", "dọn mâm", "lau bàn ăn"], "Dọn bàn ăn",
    [[
      ["Lau mặt bàn", "Lau sạch vụn trước khi bày đồ."],
      ["Đếm số người ăn", "Mỗi người một bát, một đôi đũa, một thìa."],
      ["Bày bát đũa", "Bê ít một, đi chậm."],
      ["Mời cả nhà vào ăn", "Gọi từng người bằng lời mời lễ phép."],
    ]]),
  T("cham-cay", "viec_nha", ["tưới cây", "tưới hoa", "tưới rau", "chăm cây"], "Tưới cây",
    [[
      ["Sờ thử đất trong chậu", "Đất khô và nhạt màu là cây đang cần nước."],
      ["Lấy nước vào bình", "Lấy vừa sức bê, không đầy quá."],
      ["Tưới quanh gốc", "Tưới từ từ cho nước ngấm, không xối mạnh vào lá."],
      ["Nhặt lá vàng", "Bỏ vào thùng rác rồi cất bình."],
    ]], { extra: "cây hoa rau cảnh vườn ban công chậu ngoài ở" }),
  T("cho-thu-an", "viec_nha", ["cho mèo ăn", "cho chó ăn", "cho cá ăn", "cho gà ăn"], "Chăm thú cưng",
    [[
      ["Xem bát ăn và bát nước", "Còn thức ăn cũ thì bỏ đi trước."],
      ["Lấy đúng lượng thức ăn", "Hỏi người lớn lượng vừa đủ, cho nhiều quá không tốt."],
      ["Thay nước sạch", "Rửa bát nước rồi đổ nước mới."],
      ["Rửa tay", "Rửa bằng xà phòng sau khi chạm vào thú hay bát ăn."],
    ]], { extra: "con" }),
  T("do-rac", "viec_nha", ["đổ rác", "vứt rác", "bỏ rác"], "Đổ rác",
    [[
      ["Gom rác các phòng", "Nhớ thùng rác ở bàn học."],
      ["Buộc miệng túi", "Buộc hai nút cho khỏi rơi."],
      ["Mang tới chỗ để rác", "Hỏi người lớn chỗ bỏ và giờ bỏ."],
      ["Lót túi mới và rửa tay", "Rửa tay bằng xà phòng cho sạch."],
    ]]),
  // ---- Tự chăm sóc
  T("danh-rang", "ca_nhan", ["đánh răng", "chải răng", "súc miệng"], "Đánh răng",
    [[
      ["Lấy bàn chải và kem", "Kem chỉ cần bằng hạt đậu."],
      ["Chải mặt ngoài và mặt trong", "Xoay tròn nhẹ, đi lần lượt từ trái sang phải."],
      ["Chải mặt nhai và lưỡi", "Đếm chậm đến ba mươi cho mỗi hàm."],
      ["Súc miệng và rửa bàn chải", "Dựng bàn chải lên cho khô."],
    ]], { extra: "rửa mặt" }),
  T("tam-rua", "ca_nhan", ["đi tắm", "tự tắm", "tắm rửa", "tắm", "gội đầu"], "Tự tắm rửa",
    [[
      ["Lấy sẵn khăn và quần áo", "Để ở chỗ khô, không bị bắn nước."],
      ["Nhờ người lớn chỉnh nước", "Thử bằng tay trước khi dội lên người."],
      ["Kỳ cọ từ trên xuống", "Nhớ cổ, sau tai, nách và kẽ chân."],
      ["Lau khô và mặc đồ", "Lau kỹ tóc và chân cho khỏi lạnh, khỏi trượt."],
      ["Cho đồ bẩn vào giỏ", "Treo khăn cho khô."],
    ]], { extra: "tắm gội", not: ["chó", "mèo", "cún", "thú cưng", "em bé"] }),
  T("rua-tay", "ca_nhan", ["rửa tay", "rửa mặt"], "Rửa tay, rửa mặt sạch sẽ",
    [[
      ["Làm ướt tay và lấy xà phòng", "Xà phòng cỡ một đốt ngón tay là đủ."],
      ["Xoa kỹ kẽ tay và móng", "Vừa xoa vừa hát một đoạn ngắn để đủ lâu."],
      ["Rửa sạch và rửa mặt", "Khỏa nước nhẹ, tránh để xà phòng vào mắt."],
      ["Lau khô bằng khăn sạch", "Lau xong treo khăn lại cho phẳng."],
    ]]),
  T("di-ngu", "ca_nhan", ["đi ngủ", "ngủ sớm", "ngủ đúng giờ", "đi ngủ đúng giờ", "chuẩn bị đi ngủ"], "Chuẩn bị đi ngủ đúng giờ",
    [[
      ["Cất đồ chơi và màn hình", "Để mắt được nghỉ trước khi ngủ."],
      ["Đánh răng và đi vệ sinh", "Làm cùng một thứ tự mỗi tối sẽ dễ nhớ."],
      ["Mặc đồ ngủ thoải mái", "Gấp hoặc bỏ đồ đã mặc vào giỏ."],
      ["Lên giường, tắt đèn", "Hít thở chậm vài lần cho người thư giãn."],
    ]]),
  T("buoi-sang", "ca_nhan", ["thức dậy", "buổi sáng", "ăn sáng", "mặc quần áo", "tự mặc đồ"], "Tự chuẩn bị buổi sáng",
    [[
      ["Thức dậy và gấp chăn", "Ngồi dậy vươn vai một cái cho tỉnh."],
      ["Vệ sinh cá nhân", "Đánh răng, rửa mặt, chải tóc."],
      ["Mặc đồ đi học", "Xem thời tiết để biết có cần áo khoác không."],
      ["Ăn sáng và uống nước", "Ăn chậm, xong thì mang bát ra chậu."],
    ]], { extra: "thức dậy đánh răng rửa mặt ăn sáng" }),
  // ---- Vận động
  T("tap-the-duc", "van_dong", ["tập thể dục", "thể dục", "khởi động", "vận động"],
    (n) => (n.minutes ? `Tập thể dục ${n.minutes} phút` : "Tập thể dục"),
    (n) => [[
      ["Chọn chỗ rộng, không vướng đồ", "Dang hai tay ra mà không chạm gì là được."],
      ["Khởi động các khớp", "Xoay cổ tay, vai, hông, cổ chân, mỗi chỗ vài vòng."],
      [n.minutes ? `Tập trong ${n.minutes} phút` : "Tập động tác con thích", "Nhảy tại chỗ, vươn người, chạy bước nhỏ đều được."],
      ["Thả lỏng và uống nước", "Đi chậm, hít sâu rồi uống từng ngụm nhỏ."],
    ]]),
  T("choi-the-thao", "van_dong", ["đá bóng", "chơi bóng", "cầu lông", "bóng rổ", "nhảy dây"],
    (n) => (n.minutes ? `Chơi thể thao ${n.minutes} phút` : "Chơi thể thao"),
    (n) => [[
      ["Rủ người chơi và chọn chỗ", "Chơi ở sân, xa xe cộ; báo người lớn con ở đâu."],
      ["Khởi động cổ chân, đầu gối", "Xoay nhẹ vài vòng để đỡ bị trẹo."],
      [n.minutes ? `Chơi trong ${n.minutes} phút` : "Chơi một lúc cho vui", "Mệt thì nghỉ, không cần cố."],
      ["Cất dụng cụ và uống nước", "Để bóng, vợt hay dây về đúng chỗ."],
    ]], { extra: "đá chơi bạn sân" }),
  T("dap-xe", "van_dong", ["đạp xe", "đi xe đạp", "chạy bộ", "đi bộ"], "Vận động ngoài trời",
    [[
      ["Xin phép và hẹn giờ về", "Chỉ đi ở chỗ người lớn đã đồng ý."],
      ["Đi giày và đội mũ", "Đi xe thì đội mũ bảo hiểm, bóp thử phanh."],
      ["Đi hoặc đạp vừa sức", "Giữ sát lề phải, nhìn phía trước."],
      ["Về nhà, uống nước", "Cất xe hoặc giày gọn gàng rồi rửa tay."],
    ]], { extra: "ở công viên sân" }),
  T("boi", "van_dong", ["đi bơi", "tập bơi", "học bơi", "bơi"], "Đi bơi cùng người lớn",
    [[
      ["Xếp đồ bơi và khăn", "Thêm kính bơi và một bộ đồ khô."],
      ["Khởi động trên bờ", "Xoay vai, cổ tay, cổ chân trước khi xuống nước."],
      ["Chỉ bơi khi người lớn ở cạnh", "Ở khu vực nước vừa sức, mệt thì lên bờ."],
      ["Tắm tráng và thay đồ khô", "Lau khô tai và tóc."],
    ]], { extra: "lớp" }),
  // ---- Sáng tạo
  T("ve-tranh", "sang_tao", ["vẽ tranh", "tô màu", "vẽ"], "Vẽ một bức tranh",
    [[
      ["Nghĩ xem muốn vẽ gì", "Một con vật, một nơi con thích hay chuyện hôm nay."],
      ["Vẽ phác bằng bút chì", "Vẽ nhẹ tay để dễ sửa."],
      ["Tô màu theo ý con", "Tô từng mảng một, không có màu nào là chưa đúng."],
      ["Đặt tên và ghi ngày", "Để sau này xem lại con đã vẽ khác đi thế nào."],
      ["Cất màu và dọn bàn", "Đóng nắp bút để màu khỏi khô."],
    ]], { open: true, not: ["ve nha"] }),
  T("thu-cong", "sang_tao", ["thủ công", "gấp giấy", "cắt dán", "xếp hình", "lắp ghép", "làm đồ chơi"], "Làm đồ thủ công",
    [[
      ["Chọn mẫu muốn làm", "Chọn mẫu ít phần trước cho dễ xong."],
      ["Gom đủ giấy, hồ, kéo đầu tròn", "Trải giấy báo cũ để bàn khỏi dính."],
      ["Làm từng phần một", "Miết nếp thật phẳng, chờ hồ khô mới dán tiếp."],
      ["Dọn giấy vụn và cất đồ", "Cất kéo ngay khi dùng xong."],
    ]], { extra: "đồ chơi giấy hình" }),
  T("tap-dan", "sang_tao", ["tập đàn", "học đàn", "luyện đàn"],
    (n) => (n.minutes ? `Tập đàn ${n.minutes} phút` : "Tập đàn"),
    (n) => [[
      ["Chuẩn bị đàn và bản nhạc", "Mở đúng trang hoặc đúng bài trước khi bắt đầu."],
      ["Khởi động ngón tay", "Đánh vài nốt dễ, chậm và đều."],
      [n.minutes ? `Tập trong ${n.minutes} phút` : "Tập từng đoạn ngắn", "Đoạn khó thì tập chậm, đúng rồi mới nhanh dần."],
      ["Chơi trọn bài một lần", "Vấp cũng cứ đi tiếp đến hết."],
    ]], { extra: "piano organ guitar ghi ta bài" }),
  T("viet-truyen", "sang_tao", ["viết truyện", "viết nhật ký", "làm thơ"], "Viết hoặc làm một món nhỏ của con",
    [[
      ["Chọn điều muốn kể", "Chuyện vui hôm nay cũng là một đề tài hay."],
      ["Ghi nhanh vài ý", "Ai, ở đâu, chuyện gì xảy ra."],
      ["Viết thành vài câu", "Cứ viết hết ý rồi mới sửa chữ."],
      ["Trang trí và đọc lại", "Đọc to để nghe xem câu nào chưa thuận."],
    ]]),
  // ---- Cùng gia đình
  T("phu-nau-an", "gia_dinh", ["phụ nấu cơm", "nấu cơm", "nấu ăn", "vào bếp", "làm bánh"], "Phụ cả nhà làm bữa ăn",
    [[
      ["Rửa tay và đeo tạp dề", "Xắn tay áo cho gọn."],
      ["Hỏi ba mẹ con làm phần nào", "Phần dùng lửa và dao để người lớn làm."],
      ["Nhặt và rửa rau", "Bỏ lá úa, rửa nhẹ dưới vòi vài lần."],
      ["Bày bát đũa và dọn chỗ làm", "Lau sạch nước đổ ra để khỏi trượt."],
    ]]),
  T("choi-voi-em", "gia_dinh", ["chơi với em", "chơi cùng em", "trông em", "giữ em", "giúp em"], "Chơi cùng em",
    [[
      ["Hỏi em muốn chơi gì", "Để em chọn, em sẽ vui hơn."],
      ["Chơi cùng ở chỗ người lớn nhìn thấy", "Cất đồ nhỏ em có thể nuốt."],
      ["Nhường lượt và nói nhẹ nhàng", "Em chưa làm được thì chỉ lại chậm hơn."],
      ["Cùng em cất đồ chơi", "Biến thành cuộc thi xem ai bỏ vào hộp trước."],
    ]], { extra: "bé gái trai" }),
  T("ong-ba", "gia_dinh", ["gọi ông bà", "thăm ông bà", "giúp ông bà", "ông bà", "gọi điện cho ông bà", "gọi điện hỏi thăm", "gọi điện hỏi thăm ông bà", "hỏi thăm ông bà", "gọi cho ông bà", "gọi điện cho ông", "gọi điện cho bà"], "Dành thời gian cho ông bà",
    [[
      ["Nghĩ một chuyện muốn kể", "Chuyện ở lớp hay món con thích đều được."],
      ["Chào hỏi ông bà", "Nhờ người lớn gọi giúp nếu ông bà ở xa."],
      ["Hỏi thăm và lắng nghe", "Hỏi ông bà hôm nay thế nào, chờ ông bà nói xong."],
      ["Hỏi ông bà chuyện ngày xưa", "Thử hỏi hồi bé ông bà hay chơi gì."],
    ]], { open: true }),
  T("cung-gia-dinh", "gia_dinh", ["cùng gia đình", "cả nhà", "giúp mẹ", "giúp ba", "giúp bố", "cùng ba mẹ", "cùng bố mẹ"], "Làm một việc cùng cả nhà",
    [[
      ["Hỏi ba mẹ cần giúp gì", "Hỏi lúc ba mẹ rảnh tay."],
      ["Nghe hướng dẫn và nhắc lại", "Nhắc lại bằng lời của con để chắc là đã hiểu."],
      ["Làm phần của con", "Vướng thì gọi ba mẹ, không sao cả."],
      ["Cùng dọn khi xong", "Kể cho nhau nghe phần nào vui nhất."],
    ]]),
  // ---- Mẫu cụ thể theo đối tượng
  T("hoc-thuoc-tho", "hoc", ["học thuộc bài thơ", "học thuộc lòng", "học thuộc thơ", "học bài thơ", "thuộc bài thơ"], "Học thuộc bài thơ",
    [[
      ["Đọc cả bài thơ một lượt", "Đọc chậm, nghỉ hơi ở cuối mỗi dòng."],
      ["Học từng khổ hai đến bốn dòng", "Đọc ba lần rồi gấp sách đọc lại."],
      ["Ghép các khổ với nhau", "Quên chỗ nào thì nhìn chữ đầu dòng để nhớ."],
      ["Đọc thuộc cho người nhà nghe", "Đọc to, thong thả, không cần vội."],
    ]], { open: true }),
  T("tap-lam-van", "hoc", ["tập làm văn", "làm văn", "viết văn", "viết bài văn", "viết đoạn văn"], "Tập làm văn",
    [[
      ["Đọc kỹ đề bài", "Gạch dưới xem đề bảo tả, kể hay nêu cảm nghĩ về điều gì."],
      ["Ghi vài ý chính", "Nhớ lại điều con đã nhìn, nghe, cảm thấy rồi ghi gạch đầu dòng."],
      ["Viết bài theo ý đã ghi", "Mở đầu, ở giữa và kết; cứ viết bằng lời của con."],
      ["Đọc lại và sửa", "Đọc to để tìm câu dài quá hoặc chữ viết thiếu."],
    ]], { open: true }),
  T("luyen-chu", "hoc", ["luyện chữ", "luyện viết", "tập viết", "rèn chữ", "luyện viết chữ"], "Luyện chữ",
    [[
      ["Lấy vở luyện viết và bút", "Ngồi thẳng lưng, vở để hơi nghiêng."],
      ["Xem kỹ chữ mẫu", "Để ý chữ cao mấy ô, nét bắt đầu từ đâu."],
      ["Viết chậm từng dòng", "Ít mà đều nét thì hơn nhiều mà vội."],
      ["Chọn chữ con ưng nhất", "Khoanh lại để lần sau viết theo."],
    ]], { extra: "đẹp dòng vở chữ" }),
  T("viet-thu", "gia_dinh", ["viết thư"], "Viết thư cho người thân",
    [[
      ["Chọn người con muốn viết thư", "Nghĩ xem người ấy thích nghe chuyện gì."],
      ["Viết lời chào và hỏi thăm", "Gọi đúng cách xưng hô trong nhà."],
      ["Kể một hai chuyện của con", "Chuyện ở lớp, ở nhà, điều con vừa làm được."],
      ["Đọc lại, ký tên và gửi", "Nhờ người lớn giúp gửi hoặc đưa tận tay."],
    ]], { open: true }),
  T("lam-thiep", "sang_tao", ["làm thiệp", "viết thiệp", "vẽ thiệp"], "Làm thiệp",
    [[
      ["Chọn giấy và màu", "Gấp đôi tờ giấy bìa thành tấm thiệp."],
      ["Trang trí mặt ngoài", "Vẽ hoặc dán hình người nhận sẽ thích."],
      ["Viết lời chúc bên trong", "Vài câu thật lòng là đủ, viết nháp trước nếu muốn."],
      ["Ký tên và trao thiệp", "Trao bằng hai tay, nói thêm một lời chúc."],
    ]], { open: true }),
  T("doc-cho-em", "gia_dinh", ["đọc truyện cho em", "đọc sách cho em", "kể chuyện cho em", "kể truyện cho em"], "Đọc truyện cho em nghe",
    [[
      ["Cùng em chọn truyện", "Chọn truyện ngắn, nhiều hình."],
      ["Ngồi cạnh em", "Để em cũng nhìn thấy tranh."],
      ["Đọc chậm, đổi giọng nhân vật", "Dừng lại hỏi em đoán chuyện tiếp theo."],
      ["Hỏi em thích đoạn nào", "Nghe em kể rồi cất sách cùng nhau."],
    ]], { extra: "nghe bé quyển cuốn" }),
  T("don-ban-hoc", "viec_nha", ["dọn bàn học", "dọn góc học tập", "xếp bàn học", "sắp xếp bàn học", "dọn bàn"], "Dọn bàn học",
    [[
      ["Bỏ giấy vụn, rác trên bàn", "Nhìn cả trong ngăn bàn."],
      ["Xếp sách vở theo môn", "Môn hay dùng để chỗ dễ lấy."],
      ["Cho bút thước vào hộp", "Bút hết mực thì để riêng, hỏi ba mẹ trước khi bỏ."],
      ["Lau mặt bàn", "Khăn hơi ẩm, lau xong để khô rồi mới đặt sách."],
    ]], { extra: "học" }),
  T("cat-do-choi", "viec_nha", ["cất đồ chơi", "dọn đồ chơi", "thu dọn đồ chơi", "xếp đồ chơi"], "Cất đồ chơi",
    [[
      ["Gom đồ chơi lại một chỗ", "Nhìn cả gầm ghế và gầm giường."],
      ["Chia theo loại", "Xếp hình một hộp, thú bông một chỗ."],
      ["Cất vào hộp hoặc lên kệ", "Món hay chơi để ngoài cùng."],
    ]]),
  T("tap-hat", "sang_tao", ["tập hát", "tập múa", "âm nhạc"], "Tập hát, tập múa",
    [[
      ["Mở đúng bài cần tập", "Nghe trọn bài một lần trước."],
      ["Tập từng đoạn ngắn", "Hát hoặc làm động tác chậm, quen rồi mới nhanh."],
      ["Ghép lại cả bài", "Quên thì cứ đi tiếp đến hết."],
      ["Biểu diễn cho người nhà xem", "Cúi chào khi xong nhé."],
    ]], { extra: "bài múa hát" }),
  T("luoc-trung", "gia_dinh", ["luộc trứng"], "Luộc trứng cùng người lớn",
    [[
      ["Rửa tay và lấy trứng", "Cầm nhẹ, lấy từng quả."],
      ["Đặt trứng vào nồi, đổ nước", "Nước ngập trứng là được."],
      ["Để người lớn bật bếp và canh", "Con đứng xa và xem giờ giúp."],
      ["Chờ trứng nguội rồi bóc vỏ", "Người lớn vớt trứng; nguội hẳn con mới cầm."],
    ]], { extra: "quả" }),
  T("tam-thu-cung", "viec_nha", ["tắm cho chó", "tắm cho mèo", "tắm chó", "tắm mèo", "tắm cho cún", "tắm cho thú cưng"], "Tắm cho thú cưng cùng người lớn",
    [[
      ["Chuẩn bị khăn và dầu tắm riêng", "Dùng đúng loại cho thú, hỏi ba mẹ."],
      ["Cùng người lớn làm ướt lông", "Nước ấm vừa, tránh mắt và tai."],
      ["Xoa dầu và xả sạch", "Vuốt nhẹ, thú sợ thì dừng lại dỗ."],
      ["Lau khô và dọn chỗ tắm", "Lau kỹ, rửa tay sau khi xong."],
    ]], { extra: "con nhà" }),
  T("cham-thu-cung", "viec_nha", ["chăm thú cưng", "chăm sóc thú cưng", "chăm mèo", "chăm chó", "chăm cún", "chăm cá", "chăm thỏ"], "Chăm thú cưng",
    [[
      ["Xem thức ăn và nước uống", "Hết thì thêm lượng người lớn đã dặn."],
      ["Dọn chỗ ở của thú", "Bỏ thức ăn cũ và rác."],
      ["Chơi nhẹ nhàng với thú", "Không kéo đuôi, không bế khi thú không muốn."],
      ["Rửa tay bằng xà phòng", "Rửa kỹ cả kẽ tay."],
    ]], { extra: "con nhà" }),
  T("don-chuong", "viec_nha", ["dọn chuồng", "vệ sinh chuồng"], "Dọn chuồng cho vật nuôi",
    [[
      ["Nhờ người lớn giữ con vật", "Để nó ở chỗ an toàn trong lúc dọn."],
      ["Bỏ rác và thức ăn cũ", "Đeo găng tay, gom vào túi."],
      ["Lau và lót chỗ mới", "Chờ khô rồi mới trải lót."],
      ["Cho vật nuôi về và rửa tay", "Đóng cửa chuồng cẩn thận."],
    ]], { extra: "thỏ chim gà chó mèo cún hamster cho con" }),
  T("rua-xe", "viec_nha", ["rửa xe đạp", "lau xe đạp"], "Rửa xe đạp",
    [[
      ["Dựng xe ở chỗ thoát nước", "Dùng chân chống cho xe đứng vững."],
      ["Xối nhẹ cho trôi bụi", "Tránh xối thẳng vào xích và ổ trục."],
      ["Lau khung, yên và bánh", "Không cho tay vào nan hoa khi bánh đang quay."],
      ["Lau khô và cất xe", "Giặt khăn rồi phơi."],
    ]]),
  T("do-boi", "cap", ["đồ bơi", "đồ đi bơi", "chuẩn bị đi bơi"], "Chuẩn bị đồ đi bơi",
    [[
      ["Lấy đồ bơi và kính", "Thử dây kính xem còn chắc không."],
      ["Thêm khăn và quần áo khô", "Nhớ cả đồ lót."],
      ["Cho vào túi chống ướt", "Để riêng một túi nhỏ cho đồ ướt."],
      ["Đặt túi ở cửa", "Lúc đi chỉ việc cầm theo."],
    ]], { extra: "chuẩn bị xếp soạn túi" }),
  T("giat-tat", "viec_nha", ["giặt tất", "giặt vớ", "giặt khăn", "giặt khăn mặt"], "Giặt đồ nhỏ",
    [[
      ["Lộn trái và giũ sạch bụi", "Kiểm tra từng chiếc xem có dính đất không."],
      ["Ngâm với một ít xà phòng", "Chỉ cần một chút xà phòng, nhiều quá khó xả."],
      ["Vò kỹ rồi xả sạch", "Vò nhiều ở gót và mũi tất; xả đến khi nước trong."],
      ["Vắt và phơi", "Phơi thành đôi cho khỏi lạc mất một chiếc."],
    ]], { extra: "đôi bẩn" }),
  T("gap-chan", "viec_nha", ["gấp chăn", "gấp chăn màn", "gấp chăn gối", "xếp chăn gối"], "Gấp chăn gối",
    [[
      ["Giũ phẳng chăn", "Cầm hai góc giũ nhẹ cho chăn duỗi ra."],
      ["Gấp đôi rồi gấp đôi nữa", "So hai góc cho khớp rồi vuốt phẳng."],
      ["Đặt gối ngay ngắn", "Vỗ cho gối phồng lại."],
    ]], { extra: "màn gối" }),
  T("tu-sach", "viec_nha", ["tủ sách", "giá sách", "kệ sách"], "Sắp xếp tủ sách",
    [[
      ["Lấy sách ở một ngăn xuống", "Làm từng ngăn cho khỏi bừa."],
      ["Lau bụi ngăn kệ", "Dùng khăn khô hoặc hơi ẩm."],
      ["Chia sách theo loại", "Truyện một nhóm, sách học một nhóm."],
      ["Xếp lại lên kệ", "Quay gáy sách ra ngoài để dễ tìm."],
    ]], { extra: "sắp xếp dọn lau" }),
  T("nhat-rau", "gia_dinh", ["nhặt rau"], "Nhặt rau giúp cả nhà",
    [[
      ["Rửa tay và lấy rổ", "Trải báo hoặc đặt thêm một rổ đựng lá bỏ."],
      ["Bỏ lá úa, lá sâu", "Nhìn cả mặt dưới của lá."],
      ["Ngắt khúc vừa ăn", "Hỏi người lớn muốn dài cỡ nào."],
      ["Rửa rau và dọn rác", "Rửa nhẹ tay vài lần cho hết đất."],
    ]]),
  T("luoc-rau", "gia_dinh", ["luộc rau", "luộc khoai", "luộc ngô"], "Luộc rau cùng người lớn",
    [[
      ["Nhặt và rửa sạch", "Rửa vài lần cho hết đất."],
      ["Cho nước vào nồi", "Hỏi người lớn lượng nước."],
      ["Để người lớn đun và vớt", "Con đứng xa nồi, xem giờ giúp."],
      ["Bày ra đĩa khi bớt nóng", "Người lớn bê đồ nóng, con lấy đũa bát."],
    ]]),
  T("got-qua", "gia_dinh", ["gọt hoa quả", "gọt trái cây", "gọt quả", "bổ hoa quả", "cắt hoa quả", "cắt trái cây"], "Chuẩn bị hoa quả cùng người lớn",
    [[
      ["Rửa tay và rửa quả", "Chà nhẹ vỏ dưới vòi nước."],
      ["Để người lớn gọt, cắt", "Con xem cách làm và đứng cách xa lưỡi sắc."],
      ["Xếp miếng quả ra đĩa", "Dùng thìa hoặc tăm sạch."],
      ["Mời cả nhà và dọn vỏ", "Gom vỏ vào thùng rác."],
    ]], { extra: "táo cam xoài dưa ổi lê" }),
  T("cat-mong", "ca_nhan", ["cắt móng tay", "cắt móng chân", "bấm móng tay", "cắt móng"], "Cắt móng cùng người lớn",
    [[
      ["Rửa và lau khô tay chân", "Móng sạch và khô thì dễ nhìn."],
      ["Ngồi chỗ đủ sáng", "Lót tờ giấy để hứng móng."],
      ["Nhờ người lớn cắt hoặc ngồi cạnh", "Bấm từng chút, không sát vào da."],
      ["Gói móng bỏ đi và rửa tay", "Cất đồ bấm móng về chỗ cũ."],
    ]], { extra: "chân tay" }),
  T("uong-nuoc", "ca_nhan", ["uống nước", "uống đủ nước"], "Uống đủ nước",
    [[
      ["Rót một cốc nước để gần", "Để trên bàn học cho dễ thấy."],
      ["Uống từng ngụm nhỏ", "Uống khi ngủ dậy, sau khi chơi và lúc khát."],
      ["Rửa cốc khi xong", "Úp cốc cho ráo."],
    ]], { extra: "đủ lọc ấm" }),
  T("sinh-nhat", "gia_dinh", ["chúc mừng sinh nhật", "mừng sinh nhật", "sinh nhật"], "Chúc mừng sinh nhật người thân",
    [[
      ["Nghĩ một điều muốn chúc", "Nhớ lại một chuyện vui với người ấy."],
      ["Làm một món quà nhỏ", "Tấm thiệp hay bức vẽ tự tay làm là đủ."],
      ["Nói lời chúc", "Nhìn vào người ấy và nói to, rõ."],
      ["Cùng cả nhà dọn sau đó", "Gom giấy gói, cất ghế về chỗ."],
    ]], { open: true }),
  T("di-mua-do", "viec_nha", ["đi siêu thị", "đi chợ", "đi mua đồ"], "Đi mua đồ cùng người lớn",
    [[
      ["Ghi ra những món cần mua", "Xem trong bếp còn gì rồi mới ghi."],
      ["Đi cùng người lớn", "Đi sát người lớn, không tự tách ra."],
      ["Tìm món trong danh sách", "Lấy được món nào thì đánh dấu món đó."],
      ["Xách phụ và cất đồ", "Xách túi vừa sức, về nhà xếp vào chỗ."],
    ]], { open: true }),
  T("lego", "sang_tao", ["xếp lego", "lắp lego", "chơi lego", "ghép lego"], "Xếp lego",
    [[
      ["Trải các mảnh ra một chỗ", "Trải trong khay hoặc trên tấm vải cho khỏi lạc."],
      ["Nghĩ xem muốn xếp gì", "Xem hình mẫu hoặc tự nghĩ ra."],
      ["Xếp từ phần đế lên", "Đế chắc thì phần trên không đổ."],
      ["Khoe mô hình rồi cất mảnh", "Đếm nhanh, nhìn dưới ghế kẻo sót."],
    ]], { open: true }),
];

/** Từ khóa đoán loại việc khi không mẫu nào khớp; loại đứng trước thắng. */
const CATEGORY_KEYS: [TaskCategory, string[]][] = [
  ["gia_dinh", ["cho em", "với em", "em bé", "ông bà", "sinh nhật"]],
  ["cap", ["cặp", "ba lô", "đồ dùng đi học", "sách vở", "soạn"]],
  ["viec_nha", ["sắp xếp", "tủ sách", "giá sách", "kệ sách", "siêu thị", "đi chợ"]],
  ["doc", ["đọc", "sách", "truyện"]],
  ["hoc", ["học", "ôn", "bài", "toán", "tiếng việt", "tiếng anh", "kiểm tra"]],
  ["viec_nha", ["dọn", "lau", "quét", "rửa", "giặt", "gấp chăn", "gấp quần áo", "rác", "cây", "nhà cửa", "phơi", "tưới", "chuồng", "kính", "cho ăn", "cất", "xếp"]],
  ["ca_nhan", ["răng", "tắm", "ngủ", "tóc", "móng", "uống nước", "vệ sinh", "thuốc", "rửa mặt"]],
  ["van_dong", ["chạy", "nhảy", "bóng", "bơi", "xe đạp", "đạp xe", "thể thao", "đi bộ"]],
  ["sang_tao", ["vẽ", "màu", "đàn", "hát", "múa", "gấp giấy", "nặn", "sáng tạo", "lego", "xếp hình"]],
  ["gia_dinh", ["nấu", "luộc", "ông", "bà", "ba mẹ", "bố mẹ", "gia đình"]],
];

const STUDY: Raw[] = [[
  ["Lấy sách vở cần dùng", "Cất đồ chơi ra xa để dễ tập trung."],
  ["Đọc kỹ yêu cầu", "Nói lại bằng lời của con xem phải làm gì."],
  ["Tự làm từng phần", "Chỗ nào bí thì đánh dấu lại, làm phần khác trước."],
  ["Đọc lại và hỏi chỗ chưa rõ", "Ghi câu muốn hỏi để hỏi người lớn hoặc thầy cô."],
], [
  ["Chọn phần làm trước", "Phần ngắn và dễ làm trước cho có đà."],
  ["Làm trong một khoảng ngắn", "Làm xong một phần thì nghỉ mắt một chút."],
  ["Kể lại điều vừa học", "Nói cho người nhà nghe bằng lời của con."],
]];
const CHORE: Raw[] = [[
  ["Xem việc cần làm ở đâu", "Nhìn một lượt để biết cần lấy gì."],
  ["Lấy đồ cần dùng", "Khăn, chổi hay túi rác, hỏi người lớn nếu không chắc."],
  ["Làm từng chỗ một", "Xong chỗ này mới sang chỗ khác."],
  ["Cất đồ và nhìn lại", "Đồ lấy ở đâu trả về đó, rồi rửa tay."],
], [
  ["Hỏi thế nào là xong", "Nghe ba mẹ dặn rồi nhắc lại."],
  ["Làm phần dễ trước", "Bắt đầu được rồi thì phần sau nhẹ hơn."],
  ["Làm nốt và khoe kết quả", "Mời ba mẹ xem con đã làm."],
]];
const CARE: Raw[] = [[
  ["Lấy đồ của con", "Dùng đồ của riêng mình, để ở chỗ dễ lấy."],
  ["Làm chậm và kỹ", "Không cần vội, nhớ làm đủ."],
  ["Soi gương hoặc tự kiểm tra", "Xem còn sót chỗ nào không."],
], [
  ["Chọn giờ làm trong ngày", "Làm cùng một giờ mỗi ngày sẽ dễ nhớ."],
  ["Tự làm việc đó", "Cần giúp thì gọi người lớn."],
  ["Kể cho ba mẹ khi xong", "Nói con thấy dễ hay khó ở đâu."],
]];
const ACTIVE: Raw[] = [[
  ["Chọn chỗ an toàn", "Chỗ rộng, không vướng đồ, người lớn biết con ở đó."],
  ["Khởi động nhẹ", "Xoay cổ tay, cổ chân, đầu gối vài vòng."],
  ["Chơi vừa sức", "Mệt thì nghỉ."],
  ["Uống nước và cất đồ", "Uống từng ngụm nhỏ."],
], [
  ["Rủ một người cùng tập", "Có bạn hay ba mẹ sẽ vui hơn."],
  ["Tập từng động tác", "Làm chậm cho đúng rồi mới nhanh."],
  ["Thả lỏng khi xong", "Đi chậm và hít thở sâu."],
]];
const CREATE: Raw[] = [[
  ["Nghĩ xem muốn làm gì", "Không có cách nào là chưa đúng, cứ chọn điều con thích."],
  ["Lấy đồ cần dùng", "Trải giấy lót nếu sợ bẩn bàn."],
  ["Làm theo ý con", "Thử từng chút, chưa ưng thì sửa."],
  ["Khoe và cất đồ", "Kể cho người nhà nghe con làm thế nào."],
], [
  ["Xem một mẫu để lấy ý", "Nhìn rồi làm theo cách của con."],
  ["Làm bản thử nhỏ", "Thử trước cho quen tay."],
  ["Làm bản chính", "Đặt tên cho tác phẩm của con."],
]];
const FAMILY: Raw[] = [[
  ["Hỏi người nhà khi nào tiện", "Chọn lúc mọi người đang rảnh."],
  ["Chuẩn bị điều con muốn làm", "Nghĩ xem cần gì hoặc muốn nói gì."],
  ["Làm cùng nhau", "Lắng nghe và chờ đến lượt mình."],
  ["Nói lời cảm ơn", "Kể điều con thấy vui nhất."],
], [
  ["Nghĩ xem ai cần giúp", "Để ý trong nhà ai đang bận."],
  ["Hỏi trước khi làm", "Hỏi: con giúp được gì ạ?"],
  ["Làm phần của con", "Vướng thì gọi người lớn."],
]];
const OTHER: Raw[] = [[
  ["Hỏi rõ việc cần làm", "Hỏi ba mẹ thế nào là xong."],
  ["Chia thành phần nhỏ", "Nghĩ xem làm gì trước, làm gì sau."],
  ["Làm từng phần", "Vướng ở đâu thì gọi người lớn."],
  ["Kiểm tra lại", "Nhìn lại xem còn thiếu phần nào không."],
], [
  ["Bắt đầu phần dễ nhất", "Bắt đầu được rồi thì phần sau sẽ nhẹ hơn."],
  ["Làm nốt phần còn lại", "Không cần vội."],
  ["Kể cho ba mẹ khi xong", "Nói con đã làm thế nào."],
]];
const GENERIC_SETS: Record<TaskCategory, Raw[]> = {
  hoc: STUDY, doc: STUDY, cap: CHORE, viec_nha: CHORE, ca_nhan: CARE, van_dong: ACTIVE, sang_tao: CREATE, gia_dinh: FAMILY, khac: OTHER,
};

// ---- Gợi ý --------------------------------------------------------------------------------------------------------

export function numbersIn(text: string): Nums {
  const w = wordsOf(text).map(foldVi);
  const out: Nums = {};
  const isNum = (s: string | undefined) => !!s && /^\d{1,3}$/.test(s);
  for (let i = 0; i < w.length; i++) {
    if (!isNum(w[i])) continue;
    const prev = w[i - 1] ?? "", prev2 = w[i - 2] ?? "", next = w[i + 1] ?? "";
    if (((prev === "nhan" || prev === "chia") && prev2 === "bang") || (prev === "chuong" && prev2 === "cuu")) out.table ??= w[i];
    else if (next === "phut") out.minutes ??= w[i];
    else if (next === "trang") out.pages ??= w[i];
    else if (next === "bai") out.count ??= w[i];
  }
  return out;
}

// "con" còn là loại từ ("con mèo"): trước tên con vật thì giữ.
const LEAD = /^(?:(?:nhắc|bảo|nhac|bao)\s+(?:con|bé|be)|cho\s+con|con)\s+(?!(?:mèo|chó|cún|cá|gà|vịt|thỏ|chim|rùa|vật|meo|cho|cun|ga|vit|tho)(?![\p{L}\p{N}]))/iu;
const TAIL = /[\s,]+(?:nhé|nha|nhá|nhe)[\s.!]*$/iu;
function stripAsking(s: string): string {
  let out = s.replace(TAIL, "");
  for (let prev = ""; prev !== out;) { prev = out; out = out.replace(LEAD, ""); }
  return out;
}

/** Tên việc từ chính câu của ba mẹ: bỏ ký tự điều khiển và dấu đánh dấu, gộp khoảng trắng, viết hoa chữ đầu, cắt ở ranh giới từ. */
export function cleanTitle(text: string): string {
  let s = text.normalize("NFC").replace(/<[^<>]*>/g, " ").replace(/[\p{Cc}\p{Cf}<>`*#]/gu, " ").replace(/\s+/g, " ").trim();
  s = stripAsking(s);
  if (!/[\p{L}\p{N}]/u.test(s)) return "Việc mới";
  if (s.length > SUGGEST_LIMITS.titleMax) {
    const cut = s.slice(0, SUGGEST_LIMITS.titleMax + 1);
    const at = cut.lastIndexOf(" ");
    s = (at > 20 ? cut.slice(0, at) : cut.slice(0, SUGGEST_LIMITS.titleMax)).replace(/[\ud800-\udbff]$/, "").trim();
  }
  const [first, ...rest] = [...s];
  return first.toLocaleUpperCase("vi-VN") + rest.join("");
}

// Viết tắt ba mẹ hay gõ. Chỉ dùng để khớp mẫu; tên việc vẫn giữ nguyên chữ ba mẹ viết.
const ABBR: Record<string, string> = { btvn: "bài tập về nhà", bt: "bài tập", td: "thể dục", cb: "chuẩn bị", sv: "sách vở", vs: "với" };
const SUBJECT_BEFORE = ["học", "ôn", "từ", "mới", "vựng", "bài", "tập", "btvn", "bt", "môn"];
function typedWords(text: string): string[] {
  const raw = text.normalize("NFC").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return raw.flatMap((r, i) => {
    const w = toneStyle(r.toLowerCase());
    // "ta", "tv" còn là chữ thường ngày: chỉ hiểu là môn học khi viết hoa "TA" hoặc đứng sau học/ôn/bài...
    const subject = r === "TA" || SUBJECT_BEFORE.includes((raw[i - 1] ?? "").toLowerCase());
    if (w === "ta" && subject) return ["tiếng", "anh"];
    if (w === "tv" && subject) return ["tiếng", "việt"];
    return Object.hasOwn(ABBR, w) ? ABBR[w].split(" ") : [w];
  });
}

const UNITS = ["phút", "trang", "tiếng", "lần", "quyển", "cuốn"];
/** Bỏ số và đơn vị đi kèm để số xen giữa cụm ("đọc 20 phút sách") không làm đứt cụm. */
function withoutNumbers(w: string[], plain: boolean): string[] {
  return w.filter((x, i) => !/^\d+$/.test(x) && !(/^\d+$/.test(w[i - 1] ?? "") && UNITS.some((u) => wordHit(x, u, plain))));
}

/** Cụm chỉ thời điểm, người làm cùng: không đổi việc con làm. */
const CLAUSES = [
  "trước khi đi ngủ", "trước khi ngủ", "trước khi ăn cơm", "trước khi ăn", "sau khi ăn cơm", "sau khi ăn", "trước khi đi học", "sau bữa tối", "trước bữa tối", "sau bữa cơm", "trước bữa cơm", "sau giờ học",
  "buổi tối", "buổi sáng", "buổi chiều", "hôm nay", "ngày mai", "tối nay", "cho ngày mai", "của con", "của mình",
  "giúp ba mẹ", "giúp bố mẹ", "giúp mẹ", "giúp ba", "giúp bố", "phụ ba mẹ", "phụ bố mẹ", "phụ mẹ", "phụ ba", "phụ bố",
  "cho con", "cùng ba mẹ", "cùng bố mẹ", "cùng mẹ", "cùng ba", "cùng bố", "cho sạch", "cho gọn", "cho xong",
].map(wordsOf);
/** Từ đệm. Không có "cho", "em", tên đồ vật hay con vật: đó là dấu hiệu đối tượng khác. */
const FILLER = wordsOf("bảo con bé các những một vài ít của mình nhé nha nhá đi hãy nhớ nhắc tự làm học ôn luyện tập cần phải môn bài thêm nữa lại sạch gọn gàng xong kỹ chăm sớm đúng giờ trước tối sáng chiều nay mai hôm ngày buổi tuần này").filter((x) => x !== "cho");

/** Mọi từ ngoài cụm khóa phải giải thích được, nếu không thì đối tượng của câu là thứ khác. */
function explained(t: TaskTemplate, typed: string[], plain: boolean): boolean {
  const covered = new Array<boolean>(typed.length).fill(false);
  for (const k of [...t.keys.map(wordsOf), ...CLAUSES]) {
    for (let i = 0; i + k.length <= typed.length; i++) if (matchAt(typed, i, k, plain)) covered.fill(true, i, i + k.length);
  }
  const rest = typed.filter((_, i) => !covered[i]);
  if (t.open) return true;
  const allowed = [...FILLER, ...wordsOf(t.extra ?? "")];
  const known = (w: string) => allowed.some((a) => wordHit(w, a, plain));
  return rest.every(known) || openingPhrase(t, typed, plain, known);
}

/** Phần đi sau việc chính chỉ là bổ ngữ (lúc nào, ở đâu, với ai) hoặc một việc nữa. */
const MODIFIERS = list("sau,trước,trong,ngoài,ở,tại,lúc,vào,buổi,tối nay,mỗi,với,cùng,giúp,để,rồi,và");
/** "cho" chỉ là bổ ngữ khi sau đó là người lớn trong nhà; "cho chó", "cho em" là đổi đối tượng. */
const RECEIVERS = list("ba,mẹ,bố,má,ông,bà,cô,thầy,anh,chị,cả nhà,gia đình");

/** Cụm việc của mẫu đứng đầu câu (sau lời đệm) và từ chỗ lạ đầu tiên trở đi là bổ ngữ: vẫn dùng mẫu. */
function openingPhrase(t: TaskTemplate, typed: string[], plain: boolean, known: (w: string) => boolean): boolean {
  const skip = (from: number): number => {
    let i = from;
    for (;;) {
      const clause = CLAUSES.find((c) => matchAt(typed, i, c, plain));
      if (clause) i += clause.length;
      else if (i < typed.length && known(typed[i])) i++;
      else return i;
    }
  };
  // Mọi vị trí có thể bắt đầu cụm khóa mà phía trước chỉ toàn lời đệm.
  const lead = skip(0);
  return t.keys.map(wordsOf).some((key) => {
    for (let start = 0; start <= lead; start++) {
      if (!matchAt(typed, start, key, plain)) continue;
      const j = skip(start + key.length);
      if (j >= typed.length || MODIFIERS.some((k) => matchAt(typed, j, k, plain))) return true;
      if (matchAt(typed, j, ["cho"], plain) && RECEIVERS.some((k) => matchAt(typed, j + 1, k, plain))) return true;
    }
    return false;
  });
}

/** "A rồi B", "A và B": B thành thêm một bước. "và" chỉ tính khi B đúng là một việc ("bút và thước" thì không). */
function secondTask(text: string): StepDraft | null {
  const plain = isUnmarked(text);
  const m = text.normalize("NFC").match(plain ? /\s(roi|sau do|va|rồi|và)\s+(.+)$/iu : /\s(rồi|sau đó|và)\s+(.+)$/iu);
  if (!m) return null;
  const rest = m[2].trim();
  if (["va", "và"].includes(m[1].toLowerCase()) && !matchTemplates(rest).length) return null;
  let label = cleanTitle(rest);
  if (label === "Việc mới") return null;
  if (label.length > SUGGEST_LIMITS.labelMax) label = label.slice(0, SUGGEST_LIMITS.labelMax).replace(/\s+\S*$/, "").replace(/[\ud800-\udbff]$/, "");
  return { label, hint: "Xong việc trước rồi con làm tiếp việc này nhé." };
}

/** Mẫu khớp và giải thích được cả câu; cụm dài, cụ thể nhất đứng trước, bằng nhau thì giữ thứ tự khai báo. */
export function matchTemplates(text: string): TaskTemplate[] {
  const plain = isUnmarked(text);
  const typed = withoutNumbers(typedWords(text), plain);
  return TASK_TEMPLATES.map((t, order) => {
    let words = 0, chars = 0;
    for (const key of t.keys) {
      const k = wordsOf(key);
      if (findPhrase(typed, k, plain) < 0) continue;
      const c = k.join("").length;
      if (k.length > words || (k.length === words && c > chars)) { words = k.length; chars = c; }
    }
    return { t, order, words, chars };
  }).filter((x) => x.words > 0 && !x.t.not?.some((p) => findPhrase(typed, p.split(" "), plain) >= 0) && explained(x.t, typed, plain))
    .sort((a, b) => b.words - a.words || b.chars - a.chars || a.order - b.order).map((x) => x.t);
}

/**
 * Tên việc: giữ chữ của ba mẹ khi câu có chi tiết riêng. Chỉ dùng tên mẫu khi câu không nói gì hơn cụm khóa
 * (và nếu có số thì ba mẹ gõ không dấu, tên mẫu có chứa số đó).
 */
function titleFor(text: string, t: TaskTemplate, nums: Nums): string {
  const title = t.title(nums);
  const typed = typedWords(text);
  const unmarked = isUnmarked(text);
  const bare = withoutNumbers(typed, unmarked);
  const onlyKey = t.keys.some((k) => { const w = wordsOf(k); return w.length === bare.length && findPhrase(bare, w, unmarked) === 0; });
  const digits = typed.filter((w) => /^\d+$/.test(w));
  const plain = isUnmarked(text) && !/đ/i.test(text);
  return onlyKey && (!digits.length || (plain && digits.every((d) => title.includes(d)))) ? title : cleanTitle(text);
}

const toSteps = (raw: Raw): StepDraft[] => raw.map(([label, hint]) => ({ label, hint }));

/** Luôn trả được một gợi ý, kể cả câu vô nghĩa. `variant` xoay vòng giữa các phương án. */
export function templateSuggestion(text: string, variant = 0): TaskSuggestion {
  const nums = numbersIn(text);
  const matched = matchTemplates(text);
  let options: { title: string; category: TaskCategory; raw: Raw }[];
  if (matched.length) {
    options = matched.flatMap((t) => t.sets(nums).map((raw) => ({ title: titleFor(text, t, nums), category: t.category, raw })));
    if (options.length === 1) options.push({ ...options[0], raw: GENERIC_SETS[options[0].category][0] });
  } else {
    const typed = typedWords(text);
    const plain = isUnmarked(text);
    const category = CATEGORY_KEYS.find(([, keys]) => keys.some((k) => findPhrase(typed, wordsOf(k), plain) >= 0))?.[0] ?? "khac";
    options = GENERIC_SETS[category].map((raw) => ({ title: cleanTitle(text), category, raw }));
  }
  const v = Number.isSafeInteger(variant) && variant > 0 ? variant : 0;
  const pick = options[v % options.length];
  const steps = toSteps(pick.raw);
  const next = matched.length ? secondTask(text) : null;
  if (next && steps.length < SUGGEST_LIMITS.stepMax) steps.push(next);
  let title = pick.title;
  // Số ba mẹ gõ (phút, trang, bài, bảng) không được mất: chưa có trong tên hay bước thì ghép vào tên.
  const shown = [title, ...steps.map((s) => s.label)].join(" ");
  const missing = ([[nums.table, "bảng"], [nums.minutes, "phút"], [nums.pages, "trang"], [nums.count, "bài"]] as const)
    .filter(([n]) => n && !new RegExp(`(^|\\D)${n}(\\D|$)`).test(shown))
    .map(([n, unit]) => (unit === "bảng" ? `bảng ${n}` : `${n} ${unit}`));
  if (missing.length) title = cleanTitle(`${title} (${missing.join(", ")})`);
  return { title, category: pick.category, steps, needs_adult: needsAdult(text, title, steps), source: "template" };
}
