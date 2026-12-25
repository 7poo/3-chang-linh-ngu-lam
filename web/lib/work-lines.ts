// docs/34 mục 4: lời Lạc khi làm cùng. Soạn sẵn, xoay tất định theo bước.
// Không hứa thưởng, không nói như thể đã thấy bé làm gì.
import type { TaskCategory } from "./task-catalog.ts";

export type Voice = "tham_tu" | "thuyen_truong" | TaskCategory;

export const LINES: Record<Voice, string[]> = {
  tham_tu: [
    "Thám tử ơi, manh mối đầu là bước này.",
    "Đeo kính lúp vào, mình lần tiếp nhé.",
    "Vụ này còn dấu vết, con xử lý nhé.",
    "Thám tử giỏi làm từng manh mối một.",
    "Mình ghi vào sổ điều tra: bước này.",
    "Suỵt, manh mối mới đang chờ con.",
    "Soi kỹ từng góc nhé, thám tử.",
  ],
  thuyen_truong: [
    "Thuyền trưởng ơi, mình nhổ neo nhé.",
    "Cầm chắc bánh lái, tới chặng này.",
    "Gió thuận rồi, con ra lệnh đi.",
    "Thủy thủ Lạc sẵn sàng, thưa thuyền trưởng!",
    "Đảo kế tiếp ở ngay bước này.",
    "Căng buồm lên, mình đi từng chặng.",
    "La bàn chỉ vào việc này đó.",
  ],
  hoc: ["Mình ngồi học cùng con đây.", "Đọc kỹ bước này rồi làm nhé.", "Từng bước một thôi, không vội.", "Bí chỗ nào thì bảo mình nhé.", "Ngồi thẳng lưng, mình làm tiếp nào.", "Mình mở vở cùng con nhé."],
  doc: ["Mình nghe chuyện cùng con nhé.", "Đọc chậm thôi, chuyện không chạy đâu.", "Gặp từ lạ thì dừng lại đoán nhé.", "Đoán xem trang sau có gì nào?", "Con đọc to cho mình nghe cũng được.", "Mình cuộn người đọc cùng con đây."],
  cap: ["Mình giữ miệng cặp cho con nhé.", "Lấy từng món một thôi.", "Món nào nặng thì để sát lưng.", "Mình cùng soát lại danh sách nhé.", "Cặp gọn thì mai tìm nhanh.", "Bước này xong là gần đầy cặp."],
  viec_nha: ["Mình phụ con một tay nhé.", "Làm từng góc nhỏ thôi.", "Vừa làm vừa ngân nga cũng được.", "Mình dọn góc bên này nhé.", "Bắt đầu từ chỗ gần con nhất.", "Nhà mình, mình cùng chăm nhé."],
  ca_nhan: ["Mình làm cùng con đây.", "Chậm mà kỹ là được.", "Mình cũng chăm mình một chút đây.", "Soi gương cười một cái rồi làm nhé.", "Người mình, mình chăm thật khéo.", "Từng chút một, sạch từng góc nhé."],
  van_dong: ["Mình khởi động cùng con nhé.", "Thở đều, làm theo sức mình thôi.", "Mệt thì chậm lại cũng được.", "Đứng chỗ rộng rồi mình làm nhé.", "Vung tay theo mình nào.", "Uống ngụm nước nếu khát nhé."],
  sang_tao: ["Mình bày màu ra cùng con nhé.", "Kiểu nào cũng được, của con mà.", "Thử một cách lạ xem sao.", "Lệch chút cũng thành ý mới.", "Mình nặn ý tưởng cùng con đây.", "Con thích gì thì làm nấy nhé."],
  gia_dinh: ["Việc này làm chung vui hơn.", "Rủ người nhà một tiếng nhé.", "Mình đứng cạnh cổ vũ con đây.", "Nói một câu dịu dàng cũng là làm.", "Nhẹ nhàng thôi, người nhà thích lắm.", "Mình cùng nghĩ cho cả nhà nhé."],
  khac: ["Mình làm cùng con nhé.", "Một bước nhỏ trước đã.", "Không vội, mình ở ngay đây.", "Làm xong bước này rồi tính tiếp.", "Con làm, mình giữ nhịp cho.", "Hít một hơi rồi mình làm nào."],
};

const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
/** Cùng bước thì cùng câu; hai bước liền nhau không bao giờ trùng câu. */
export function lineFor(voice: Voice, stepIds: string[], stepId: string): string {
  const lines = LINES[voice];
  return lines[(hash(stepIds.join("|")) + Math.max(0, stepIds.indexOf(stepId))) % lines.length];
}

/** "Việc này thế nào?" Lạc đáp đúng điều bé chọn. Không lưu, không gửi. */
export const FACES = [
  { id: "de", label: "Dễ", reply: "Dễ à. Lần sau thử cách mới cũng được." },
  { id: "vua", label: "Vừa", reply: "Vừa sức là làm thấy thích đó." },
  { id: "kho", label: "Khó", reply: "Khó thật nhỉ. Lần sau mình chia nhỏ hơn." },
] as const;
export type Face = (typeof FACES)[number]["id"];
