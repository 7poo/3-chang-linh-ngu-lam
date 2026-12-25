// Dữ liệu GIẢ để xem thử ở /dev/bang và để test bố cục. Có cả trường hợp khó.
import type { BoardView, Val } from "../../lib/tutor/contract.ts";

export type Sample = { name: string; board: BoardView; shown?: string[]; focus?: string[]; zoom?: string[]; fresh?: string[]; tap?: { targets: string[]; picked: string[]; right?: string[]; wrong?: string[] } };

const v = (n: number | null, s?: string): Val => ({ v: n, s: s ?? (n === null ? "?" : String(n).replace(".", ",")) });
const hid = v(null);
const col = (op: "+" | "−" | "×" | ":", a: string, b: string, o: Partial<Extract<BoardView, { kind: "column" }>>): BoardView =>
  ({ id: "c", alt: `Đặt tính ${a} ${op} ${b}`, kind: "column", op, a, b, r: [], carry: [], p: [], q: [], m: [], comma: { a: 0, b: 0, r: 0 }, ...o });
const shape = (sh: Extract<BoardView, { kind: "shape" }>["shape"], dims: Extract<BoardView, { kind: "shape" }>["dims"], names?: string): BoardView =>
  ({ id: "h", alt: "Hình phẳng", kind: "shape", shape: sh, dims, names });

export const SAMPLES: Sample[] = [
  { name: "bars tổng-tỉ", board: { id: "b", alt: "Sơ đồ số bạn nam và nữ", kind: "bars", rows: [
    { id: "nam", label: "Nam", segs: [{ id: "n1", w: 0.33, tag: "?" }, { id: "n2", w: 0.33 }] },
    { id: "nu", label: "Nữ", segs: [{ id: "u1", w: 0.33 }, { id: "u2", w: 0.33 }, { id: "u3", w: 0.34 }] },
  ], braces: [{ id: "all", over: ["nam", "nu"], tag: "45 bạn" }] } },
  { name: "bars đoạn tí hon, nhãn dài", board: { id: "b", alt: "Sơ đồ số sách", kind: "bars", rows: [
    { id: "h1", label: "Số sách của thư viện lớp Năm", segs: [{ id: "s1", w: 0.9, tag: "1 250 quyển" }, { id: "s2", w: 0.02, tag: "15 quyển" }, { id: "s3", w: 0.02, tag: "8 quyển" }, { id: "s4", w: 0.02, tag: "? quyển" }] },
    { id: "h2", label: "Mai", segs: [{ id: "t1", w: 0.4, ticks: 5, tag: "5 phần" }, { id: "t2", w: 0.2, dashed: true, tag: "cho đi 30" }] },
  ], braces: [{ id: "bn", over: ["s2", "s3", "s4"], tag: "mới mua thêm" }, { id: "b2", over: ["h2"], tag: "? quyển" }] }, focus: ["s2"] },
  { name: "cột cộng có nhớ", board: col("+", "4 758", "2 467", { r: ["5", "2", "2", "7"], carry: ["1", "1", "1", ""] }) },
  { name: "cột trừ thập phân, còn ?", board: col("−", "12,50", "3,75", { r: ["5", "7", "?", "?"], carry: ["1", "1", "", ""], comma: { a: 2, b: 2, r: 2 } }) },
  { name: "cột 7 chữ số", board: col("+", "4 582 309", "3 917 845", { r: ["4", "5", "1", "0", "0", "5", "8"], carry: ["1", "", "1", "1", "1", "1", ""] }) },
  { name: "nhân hai chữ số", board: col("×", "347", "26", { r: ["2", "2", "0", "9"], p: ["2082", "694"], carry: ["", "1", "1", ""] }) },
  { name: "chia có dư", board: col(":", "736", "23", { q: ["3", "2"], m: [{ s: "46", end: 2 }, { s: "0", end: 2 }] }), focus: ["q0"] },
  { name: "chia 7 chữ số", board: col(":", "9 876 543", "8", { q: ["1", "2", "3", "4", "5", "6", "7"], m: [{ s: "18", end: 1 }, { s: "27", end: 2 }, { s: "36", end: 3 }, { s: "45", end: 4 }, { s: "54", end: 5 }, { s: "63", end: 6 }, { s: "7", end: 6 }] }) },
  { name: "chia ra số thập phân", board: col(":", "15", "4", { q: ["3", "7", "5"], m: [{ s: "30", end: 2 }, { s: "20", end: 3 }, { s: "0", end: 3 }], comma: { a: 0, b: 0, r: 2 } }) },
  { name: "phân số thanh", board: { id: "f", alt: "Cộng hai phân số", kind: "fraction", shape: "bar", sign: "+", items: [{ id: "x", num: v(3), den: v(8), label: "Buổi sáng" }, { id: "y", num: v(2), den: v(8), label: "Buổi chiều" }, { id: "z", num: hid, den: v(8), label: "Cả ngày" }] } },
  { name: "phân số tròn, lớn hơn 1", board: { id: "f", alt: "So sánh phân số", kind: "fraction", shape: "circle", sign: ">", items: [{ id: "x", num: v(5), den: v(4) }, { id: "y", num: v(2), den: v(3) }] } },
  { name: "ô trăm", board: { id: "f", alt: "Phần trăm", kind: "fraction", shape: "grid100", items: [{ id: "x", num: v(35), den: v(100), label: "35% số bạn thích bóng đá" }, { id: "y", num: v(1), den: v(4) }] } },
  { name: "tia số nhảy", board: { id: "l", alt: "Tia số cộng", kind: "line", from: 0, to: 20, tick: 1, marks: [{ id: "a", at: v(8), label: "Bắt đầu" }, { id: "b", at: v(13) }, { id: "c", at: v(15) }], jumps: [{ id: "j1", from: v(8), to: v(13), label: "+5" }, { id: "j2", from: v(13), to: v(15), label: "+2" }, { id: "j3", from: v(8), to: v(15), label: "+7" }] } },
  { name: "tia số thập phân, còn ?", board: { id: "l", alt: "Tia số thập phân", kind: "line", from: 0, to: 3, tick: 0.1, marks: [{ id: "a", at: v(1.4) }, { id: "b", at: hid, label: "Số cần tìm" }], jumps: [{ id: "j", from: v(1.4), to: hid }] } },
  { name: "tia số hàng nghìn", board: { id: "l", alt: "Tia số lớn", kind: "line", from: 10000, to: 100000, tick: 10000, marks: [{ id: "a", at: v(34000, "34 000"), label: "Làm tròn số này" }], jumps: [] } },
  { name: "bảng hàng", board: { id: "p", alt: "Bảng hàng", kind: "places", cols: ["Triệu", "Trăm nghìn", "Chục nghìn", "Nghìn", "Trăm", "Chục", "Đơn vị"], rows: [{ id: "so", cells: ["2", "4", "0", "5", "3", "1", "7"] }] } },
  { name: "bảng đơn vị đo", board: { id: "p", alt: "Đổi đơn vị", kind: "places", cols: ["km", "hm", "dam", "m", "dm", "cm", "mm"], rows: [{ id: "d", label: "3 m 5 cm", cells: ["", "", "", "3", "0", "5", ""] }, { id: "k", label: "? cm", cells: ["", "", "", "?", "?", "?", ""] }] }, focus: ["d.3"] },
  { name: "chữ nhật lưới", board: shape("rectangle", { a: v(8, "8 m"), b: v(5, "5 m") }, "ABCD"), shown: ["outline", "names", "a", "b", "right", "grid", "row"] },
  { name: "chữ nhật rất dài, chạy quanh", board: shape("rectangle", { a: v(120, "120 m"), b: v(2, "2 m") }), shown: ["outline", "a", "b", "a2", "b2", "around"], fresh: ["around"] },
  { name: "chữ nhật rất cao, số ?", board: shape("rectangle", { a: v(1, "1 cm"), b: v(90, "90 cm") }, "MNPQ"), shown: ["outline", "names", "a", "b", "inside"] },
  { name: "vuông còn ẩn", board: shape("square", { a: hid }, "ABCD"), shown: ["outline", "names", "a", "b", "inside", "mid"] },
  { name: "tam giác ghép đôi", board: shape("triangle", { a: v(12, "12 cm"), h: v(7, "7 cm") }, "ABC"), shown: ["outline", "names", "a", "h", "copy", "inside"] },
  { name: "tam giác vuông ba cạnh", board: shape("triangle", { a: v(4, "4 cm"), b: v(5, "5 cm"), c: v(3, "3 cm") }, "ABC"), shown: ["outline", "names", "a", "b", "c", "right"] },
  { name: "hình thang", board: shape("trapezium", { a: v(12, "12 cm"), b: v(8, "8 cm"), h: v(5, "5 cm") }, "ABCD"), shown: ["outline", "names", "a", "b", "h", "copy"] },
  { name: "bình hành cắt ghép", board: shape("parallelogram", { a: v(10, "10 dm"), h: v(4, "4 dm"), b: v(5, "5 dm") }, "MNPQ"), shown: ["outline", "names", "a", "h", "b", "cut"] },
  { name: "hình thoi", board: shape("rhombus", { m: v(16, "16 cm"), n: v(9, "9 cm") }, "ABCD"), shown: ["outline", "names", "m", "n", "right", "inside"] },
  { name: "tròn bán kính", board: shape("circle", { r: v(5, "5 cm") }, "O"), shown: ["outline", "names", "r", "inside", "around"] },
  { name: "tròn đường kính", board: shape("circle", { r: v(null), d: v(14, "14 m") }, "O"), shown: ["outline", "names", "r", "d"] },
  { name: "góc", board: shape("angle", { deg: v(125) }, "AOB"), shown: ["outline", "names", "deg"] },
  { name: "góc vuông", board: shape("angle", { deg: v(90) }, "MIN"), shown: ["outline", "names", "deg", "right"] },
  { name: "đoạn thẳng trung điểm", board: shape("segment", { a: v(10, "10 cm") }, "AMB"), shown: ["outline", "names", "a", "mid"] },
  { name: "hộp một lớp khối", board: { id: "s", alt: "Hình hộp", kind: "solid", shape: "cuboid", dims: { a: v(6, "6 cm"), b: v(4, "4 cm"), c: v(3, "3 cm") } }, shown: ["outline", "a", "b", "c", "layer"] },
  { name: "lập phương mặt bên", board: { id: "s", alt: "Hình lập phương", kind: "solid", shape: "cube", dims: { a: v(5, "5 cm"), b: v(5, "5 cm"), c: v(5, "5 cm") } }, shown: ["outline", "a", "sides", "base"] },
  { name: "hộp khai triển", board: { id: "s", alt: "Hình hộp và hình khai triển", kind: "solid", shape: "cuboid", dims: { a: v(9, "9 dm"), b: v(4, "4 dm"), c: v(5, "5 dm") } }, shown: ["outline", "a", "b", "c", "net", "sides"], focus: ["sides"] },
  { name: "biểu đồ", board: { id: "g", alt: "Biểu đồ số cây", kind: "chart", unit: "cây", data: [{ id: "a", label: "Lớp 4A", value: v(35) }, { id: "b", label: "Lớp 4B", value: v(28) }, { id: "c", label: "Lớp 4C", value: v(45) }, { id: "d", label: "Lớp 4D", value: hid }] }, focus: ["c"] },
  { name: "biểu đồ nhiều cột tên dài", board: { id: "g", alt: "Biểu đồ môn yêu thích", kind: "chart", unit: "bạn", data: ["Bóng đá", "Cầu lông", "Bơi lội", "Đá cầu", "Nhảy dây", "Bóng rổ", "Cờ vua", "Võ thuật cổ truyền"].map((l, i) => ({ id: `m${i}`, label: l, value: v([18, 9, 12, 7, 5, 11, 4, 2][i]) })) } },
  { name: "đồng hồ", board: { id: "k", alt: "Hai đồng hồ", kind: "clock", times: [{ id: "a", h: v(7), m: v(30), label: "Vào học" }, { id: "b", h: v(10), m: v(15), label: "Ra chơi" }] } },
  { name: "đồng hồ ẩn", board: { id: "k", alt: "Đồng hồ", kind: "clock", times: [{ id: "a", h: v(12), m: v(0), label: "Bắt đầu" }, { id: "b", h: hid, m: hid, label: "Về đến nhà" }, { id: "c", h: v(3), m: v(45) }] } },
  { name: "đồ vật bớt đi", board: { id: "i", alt: "Táo", kind: "items", icon: "tao", groups: [{ id: "a", count: v(8), label: "Mẹ mua", crossed: v(3) }, { id: "b", count: v(5), label: "Bà cho" }, { id: "c", count: hid, label: "Còn lại" }] } },
  { name: "60 cái kẹo", board: { id: "i", alt: "Kẹo chia đều", kind: "items", icon: "keo", groups: [1, 2, 3, 4, 5, 6].map((i) => ({ id: `g${i}`, count: v(10), label: `Túi ${i}` })) } },
  ...(["cham", "but", "vo", "bong", "hoa", "banh", "ghe", "ban"] as const).map((icon): Sample => ({ name: `đồ vật ${icon}`, board: { id: "i", alt: icon, kind: "items", icon, groups: [{ id: "a", count: v(4) }, { id: "b", count: v(3) }] } })),
  { name: "câu chủ ngữ vị ngữ", board: { id: "t", alt: "Phân tích câu", kind: "sentence", text: "Buổi sáng, đàn chim én bay về phương nam tránh rét.", spans: [{ id: "tn", quote: "Buổi sáng", role: "trạng ngữ" }, { id: "cn", quote: "đàn chim én", role: "chủ ngữ" }, { id: "vn", quote: "bay về phương nam tránh rét", role: "vị ngữ" }] }, focus: ["cn"] },
  { name: "câu tiếng Anh từ ngắn", board: { id: "t", alt: "Câu tiếng Anh", kind: "sentence", text: "She is my best friend.", spans: [{ id: "s", quote: "She", role: "chủ ngữ (subject)" }, { id: "v", quote: "is", role: "động từ to be" }, { id: "p", quote: "my", role: "tính từ sở hữu" }] } },
  { name: "vòng tuần hoàn nước", board: { id: "w", alt: "Vòng tuần hoàn của nước", kind: "flow", layout: "cycle", nodes: [{ id: "a", text: "Nắng làm nước bay hơi", icon: "mat-troi" }, { id: "b", text: "Hơi nước thành mây", icon: "may" }, { id: "c", text: "Mây rơi xuống thành mưa", icon: "mua" }, { id: "d", text: "Nước chảy về sông, biển", icon: "song" }] } },
  { name: "chuỗi 8 bước", board: { id: "w", alt: "Vòng đời và tiêu hóa", kind: "flow", layout: "chain", nodes: [["rang", "Răng nhai nhỏ"], ["nao", "Nuốt xuống thực quản"], ["da-day", "Dạ dày nhào trộn"], ["phoi", "Ruột non hút chất bổ"], ["nuoc", "Ruột già hút nước"], ["dat", "Thải ra ngoài"], ["nguoi", "Cơ thể khỏe mạnh"], ["tim", "Máu đi nuôi cơ thể"]].map(([icon, text], i) => ({ id: `n${i}`, text, icon: icon as never })) } },
  { name: "chuỗi 3 bước không hình", board: { id: "w", alt: "Ba bước", kind: "flow", layout: "chain", nodes: [{ id: "a", text: "Đọc đề thật kĩ" }, { id: "b", text: "Tóm tắt bằng sơ đồ" }, { id: "c", text: "Giải và thử lại" }] } },
  { name: "vòng đời bướm 5", board: { id: "w", alt: "Vòng đời bướm", kind: "flow", layout: "cycle", nodes: [{ id: "a", text: "Trứng", icon: "trung" }, { id: "b", text: "Sâu non ăn lá", icon: "sau" }, { id: "c", text: "Nhộng nằm yên", icon: "nhong" }, { id: "d", text: "Bướm chui ra", icon: "buom" }, { id: "e", text: "Bướm đẻ trứng", icon: "la" }] }, focus: ["b"] },
  { name: "mốc lịch sử", board: { id: "w", alt: "Dòng thời gian", kind: "flow", layout: "timeline", nodes: [{ id: "a", time: "Năm 40", text: "Hai Bà Trưng khởi nghĩa", icon: "co" }, { id: "b", time: "938", text: "Ngô Quyền thắng trên sông Bạch Đằng", icon: "thuyen" }, { id: "c", time: "1010", text: "Vua Lý dời đô ra Thăng Long", icon: "vua" }, { id: "d", time: "1428", text: "Lê Lợi đánh tan quân Minh", icon: "kiem" }, { id: "e", time: "1945", text: "Bác Hồ đọc Tuyên ngôn Độc lập", icon: "loa" }] } },
  { name: "sơ đồ ý web 7", board: { id: "w", alt: "Cây xanh", kind: "flow", layout: "web", nodes: [{ id: "c", text: "Cây xanh", icon: "cay" }, { id: "a", text: "Rễ hút nước", icon: "re" }, { id: "b", text: "Lá quang hợp", icon: "la" }, { id: "d", text: "Hoa thụ phấn", icon: "hoa" }, { id: "e", text: "Quả chứa hạt", icon: "qua" }, { id: "f", text: "Hạt nảy mầm", icon: "hat" }, { id: "g", text: "Cần ánh nắng", icon: "mat-troi" }] } },
  { name: "bảng so sánh", board: { id: "tb", alt: "So sánh", kind: "table", cols: ["", "Động vật đẻ trứng", "Động vật đẻ con"], rows: [{ id: "a", cells: ["Ví dụ", "Gà, chim, cá, rùa", "Chó, mèo, bò, cá heo"] }, { id: "b", cells: ["Con non", "Nở ra từ trứng", "Được sinh ra và bú sữa mẹ"] }] } },
  { name: "bảng 4 cột", board: { id: "tb", alt: "Động từ", kind: "table", cols: ["Chủ ngữ", "Động từ to be", "Ví dụ", "Nghĩa"], rows: [{ id: "a", cells: ["I", "am", "I am a student.", "Mình là học sinh."] }, { id: "b", cells: ["He, She, It", "is", "She is happy.", "Bạn ấy vui."] }, { id: "c", cells: ["You, We, They", "are", "They are friends.", "Họ là bạn bè."] }] }, focus: ["b"] },
  { name: "phóng to chiều cao", board: shape("triangle", { a: v(12, "12 cm"), h: v(7, "7 cm") }, "ABC"), shown: ["outline", "names", "a", "h"], zoom: ["h"], focus: ["h"] },
  { name: "chạm: cạnh hình chữ nhật", board: shape("rectangle", { a: v(8, "8 m"), b: v(5, "5 m") }, "ABCD"), shown: ["outline", "names", "a", "b", "a2", "b2"], tap: { targets: ["a", "b", "a2", "b2"], picked: ["a2"], right: ["a"], wrong: ["b"] } },
  { name: "viền và trong: chữ nhật", board: shape("rectangle", { a: v(8, "8 m"), b: v(5, "5 m") }, "ABCD"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["around", "inside"], picked: [] } },
  { name: "viền và trong: chữ nhật mỏng", board: shape("rectangle", { a: v(120, "120 m"), b: v(2, "2 m") }), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["around", "inside"], picked: [] } },
  { name: "viền và trong: vuông", board: shape("square", { a: v(6, "6 cm") }, "ABCD"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["around", "inside"], picked: [] } },
  { name: "viền và trong: tam giác", board: shape("triangle", { a: v(12, "12 cm"), h: v(7, "7 cm") }, "ABC"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["around", "inside"], picked: [] } },
  { name: "viền và trong: tròn", board: shape("circle", { r: v(5, "5 cm") }, "O"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["around", "inside"], picked: [] } },
  { name: "viền và trong: bình hành", board: shape("parallelogram", { a: v(10, "10 dm"), h: v(4, "4 dm") }, "MNPQ"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["around", "inside"], picked: [] } },
  { name: "viền và trong: thang", board: shape("trapezium", { a: v(12, "12 cm"), b: v(8, "8 cm"), h: v(5, "5 cm") }, "ABCD"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["around", "inside"], picked: [] } },
  { name: "thang: chạm trong", board: shape("trapezium", { a: v(12, "12 cm"), b: v(8, "8 cm"), h: v(5, "5 cm") }, "ABCD"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["inside"], picked: [] } },
  { name: "thang: chạm chiều cao", board: shape("trapezium", { a: v(12, "12 cm"), b: v(8, "8 cm"), h: v(5, "5 cm") }, "ABCD"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["h"], picked: [] } },
  { name: "nền, cạnh, chiều cao", board: shape("triangle", { a: v(12, "12 cm"), h: v(7, "7 cm"), b: v(10, "10 cm"), c: v(9, "9 cm") }, "ABC"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["inside", "a", "b", "c", "h"], picked: [] } },
  { name: "nền và bán kính", board: shape("circle", { r: v(5, "5 cm") }, "O"), shown: ["outline", "names", "a", "b", "c", "h", "r", "inside", "around"], tap: { targets: ["inside", "r"], picked: [] } },
  { name: "diện tích tròn: hình vuông bán kính", board: shape("circle", { r: v(5, "5 cm") }, "O"), shown: ["outline", "names", "r", "inside", "rsq"], focus: ["rsq"] },
  { name: "tròn sáng phần trong", board: shape("circle", { r: v(5, "5 cm") }, "O"), shown: ["outline", "names", "r", "inside", "rsq"], focus: ["inside"] },
  { name: "tròn đúng sai", board: shape("circle", { r: v(5, "5 cm") }, "O"), shown: ["outline", "names", "inside", "around"], tap: { targets: ["around", "inside"], picked: [], right: ["around"], wrong: ["inside"] } },
  { name: "thang đã chạm", board: shape("trapezium", { a: v(12, "12 cm"), b: v(8, "8 cm"), h: v(5, "5 cm") }, "ABCD"), shown: ["outline", "names", "a", "b", "h", "inside"], tap: { targets: ["inside", "h"], picked: ["inside"] } },
  { name: "tam giác sáng viền", board: shape("triangle", { a: v(12, "12 cm"), h: v(7, "7 cm") }, "ABC"), shown: ["outline", "names", "a", "h", "inside", "around"], focus: ["around"] },
  { name: "chạm: đoạn sát nhau", board: { id: "b", alt: "Sơ đồ quyển sách", kind: "bars", rows: [{ id: "r", label: "Sách", segs: [{ id: "s1", w: 0.9 }, { id: "s2", w: 0.02 }, { id: "s3", w: 0.02 }, { id: "s4", w: 0.06 }] }] }, tap: { targets: ["s1", "s2", "s3", "s4"], picked: [] } },
  { name: "chạm: tên vai được giấu", board: { id: "t", alt: "Chạm vào phần nói lúc nào", kind: "sentence", text: "Tối qua, em học bài ở nhà.", spans: [{ id: "tn", quote: "Tối qua", role: "lúc nào" }, { id: "cn", quote: "em", role: "ai" }, { id: "vn", quote: "học bài", role: "làm gì" }, { id: "nc", quote: "ở nhà", role: "ở đâu" }] }, tap: { targets: ["tn", "cn", "vn", "nc"], picked: [] } },
  { name: "chạm: phần của câu", board: { id: "t", alt: "Chạm vào chủ ngữ", kind: "sentence", text: "Bạn Lan đang tưới hoa.", spans: [{ id: "cn", quote: "Bạn Lan", role: "1" }, { id: "vn", quote: "đang tưới hoa", role: "2" }] }, tap: { targets: ["cn", "vn"], picked: [] } },
];

/** Mọi mã phần tử của một hình (cho trang xem thử: hiện hết). */
export function allIds(b: BoardView): string[] {
  switch (b.kind) {
    case "bars": return [...b.rows.flatMap((r) => [r.id, ...r.segs.map((s) => s.id)]), ...(b.braces ?? []).map((x) => x.id)];
    case "column": return ["a", "b", "line", "rest", ...["r", "carry", "p", "q", "m"].flatMap((k) => Array.from({ length: 16 }, (_, i) => `${k}${i}`))];
    case "fraction": return ["sign", ...b.items.map((i) => i.id)];
    case "line": return ["axis", ...b.marks.map((m) => m.id), ...b.jumps.map((j) => j.id)];
    case "places": return ["head", ...b.rows.flatMap((r) => [r.id, ...r.cells.map((_, i) => `${r.id}.${i}`)])];
    case "shape": return ["outline", "names", "a", "b", "c", "h", "m", "n", "r", "d", "deg", "a2", "b2", "right", "grid", "row", "inside", "around", "copy", "cut", "mid", "rsq"];
    case "solid": return ["outline", "a", "b", "c", "base", "sides", "layer", "net"];
    case "chart": return ["axis", ...b.data.map((d) => d.id)];
    case "clock": return b.times.map((t) => t.id);
    case "items": return b.groups.map((g) => g.id);
    case "sentence": return ["text", ...b.spans.map((s) => s.id)];
    case "flow": return b.nodes.map((n) => n.id);
    case "table": return ["head", ...b.rows.map((r) => r.id)];
  }
}
