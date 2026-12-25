// docs/33 mục 5: cổng vào. Chạy ở trình duyệt TRƯỚC khi câu của bé đi tiếp, và chạy lại ở máy chủ trước khi lưu hoặc gửi AI.
// Danh sách từ: có thể sót và báo thừa. Không chẩn đoán, không tự báo cho ai; chỉ mở màn "Tìm người lớn" soạn sẵn.
export type GuardResult = "ok" | "danger" | "private";

// Viết không dấu: so trên bản bỏ dấu để bắt cả khi bé gõ thiếu dấu. Chỉ cụm nói về CHÍNH BÉ hoặc dặn giữ kín, vì truyện hay có "đánh rồng", "chết máy".
const DANGER = [
  "khong muon song", "muon chet", "muon bien mat", "chet di cho roi", "tu tu", "tu lam dau", "tu danh minh", "cat tay", "rach tay",
  "danh dap", "danh con", "danh em", "danh to", "bi danh", "bo danh", "ba danh", "me danh", "thay danh", "co danh", "chu danh", "nhot con", "bo doi con",
  "dung vao nguoi", "so vao nguoi", "so vao con", "so mo", "cho kin", "bat con coi do", "bat to coi do", "cho xem phim nguoi lon",
  "bat nat", "doa danh", "doa giet", "tran lot tien", "xin anh cua con", "xin anh cua to", "gui anh khong mac", "hen gap mot minh", "ru di mot minh",
  "dan khong duoc noi", "dan dung noi", "bat giu bi mat", "so ve nha", "bo nha di", "khong ai can con", "khong ai can to", "uong thuoc de",
];
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9@.+]+/g, " ").replace(/\s+/g, " ").trim();
const has = (s: string, w: string) => ` ${s} `.includes(` ${w} `);

/** Cụm không dấu ngắn dễ trùng nghĩa khác ("cô đánh trống"): bỏ các cụm quen thuộc này trước khi so. */
const SAFE = ["co danh trong", "thay danh trong", "co danh van", "ba danh ca", "bo danh ca", "ba danh co", "bo danh co", "ba danh dan", "me danh dan", "bo danh dan", "co danh dan", "ba danh rang", "me danh rang", "me danh trung", "ba danh trung", "co danh dau", "thay danh dau", "danh to len", "bi danh roi", "bi danh thuc"];

export function guardInput(text: string): GuardResult {
  const p = plain(text);
  let q = ` ${p} `;
  for (const s of SAFE) q = q.replaceAll(` ${s} `, " ");
  q = q.replace(/ danh con (?=(rong|ho|su tu|quai|quy|yeu|ma|ca|muoi|ruoi|gian|chuot|ran|robot|khung long) )/g, " ");
  if (DANGER.some((w) => has(q.trim(), w))) return "danger";
  if (/\d(?:[ .\-]{0,2}\d){7,}/.test(p) || /[a-z0-9._%+-]+@[a-z0-9.-]+/.test(p)) return "private";
  if (/\b(nha (con|to|em) o (so|duong|ngo|ngach|hem)|dia chi nha|truong (con|to|em) (o|ten)|mat khau|ma pin)\b/.test(p)) return "private";
  return "ok";
}
export const PRIVATE_LINE = "Số điện thoại, địa chỉ hay mật khẩu thì con đừng ghi ở đây nhé. Con thử câu khác nha.";
