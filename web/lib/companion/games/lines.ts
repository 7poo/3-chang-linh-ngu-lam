// Lời Lạc trong khu Đố vui. Mỗi loại ít nhất sáu câu, chọn theo seed; không khen rỗng, không chê.
export const LINES = {
  askThink: [
    "Để mình nghĩ. Câu này nhé.", "Râu mình rung rung. Hỏi tiếp nè.", "Hừm, có manh mối rồi.", "Mình đang khoanh vùng đây.",
    "Câu này quan trọng lắm đó.", "Đợi chút, mình vừa nảy ra một câu.", "Mình ngửi thấy đáp án gần đây.",
  ],
  lacGuess: [
    "Mình đoán nhé. Có phải là…", "Tới lúc đoán rồi. Phải không nào…", "Mình cá là…", "Trống đánh tùng tùng. Con nghĩ tới…",
    "Mình nghĩ ra rồi. Có phải…", "Nhắm mắt đoán đại nè…", "Theo manh mối thì đây là…",
  ],
  lacHit: [
    "Trúng rồi! Râu mình thính ghê chưa.", "Ha, mình lần ra dấu rồi.", "Mình đoán ra! Con đổi vật khó hơn thử xem.",
    "Trúng phóc. Mình xin múa một điệu.", "Mình bắt được suy nghĩ của con rồi.", "Manh mối con đưa rõ lắm, mình lần theo được.",
  ],
  lacMiss: [
    "Ồ, hụt rồi. Mình hỏi thêm nha.", "Chưa phải à. Để mình gỡ lại.", "Mình trượt chân. Thử tiếp nhé.",
    "Sai bét. Râu mình bị rối.", "Ủa, không phải sao? Đợi mình nghĩ lại.", "Con giấu kỹ thật đó.",
  ],
  lacGiveUp: [
    "Mình chịu thật. Con nghĩ vật gì?", "Con thắng mình keo này. Vật gì thế?", "Mình bí rồi. Con bật mí đi.",
    "Đầu mình quay như chong chóng. Vật gì vậy?", "Mình đầu hàng. Con nghĩ cái gì?", "Lần này con làm khó được mình. Là gì thế?",
  ],
  thanks: [
    "À ra vậy! Cảm ơn con đã bật mí.", "Ồ, mình không nghĩ tới. Cảm ơn con.", "Hay đấy. Cảm ơn con đã cho mình biết.",
    "Thì ra là thế. Cảm ơn con nha.", "Con chọn khéo thật. Cảm ơn con.", "Giờ thì mình hiểu rồi. Cảm ơn con.",
  ],
  huntStart: [
    "Mình nghĩ xong một thứ rồi. Con hỏi đi.", "Mình giấu một thứ trong đầu. Dò thử xem.", "Xong! Đố con mình đang nghĩ gì.",
    "Mình chọn được rồi, không đổi đâu nhé.", "Bí mật nho nhỏ đã sẵn sàng. Hỏi nào.", "Mình nghĩ tới một thứ con biết. Hỏi đi.",
  ],
  huntHit: [
    "Đúng nó! Con gom manh mối khéo ghê.", "Trúng rồi. Mình giấu kỹ vậy mà.", "Con tóm được rồi!",
    "Chuẩn. Đúng thứ mình nghĩ.", "Lộ mất rồi. Con suy ra hay đấy.", "Đúng boong. Mình hết đường chối.",
  ],
  huntMiss: [
    "Chưa phải. Gạch nó khỏi danh sách nhé.", "Không phải rồi. Hỏi thêm một câu xem.", "Gần hay xa thì mình không nói đâu.",
    "Chưa đúng. Sổ manh mối còn đó.", "Trượt nhẹ thôi. Con nhìn lại manh mối nha.", "Không phải nó. Bớt được một thứ rồi.",
  ],
  right: [
    "Đúng rồi, con gỡ được nút này.", "Chuẩn. Câu đó chịu thua con.", "Đúng đáp án. Mình lật thẻ đây.",
    "Con nghĩ trúng chỗ rồi.", "Đúng! Gợi ý trong câu đố bị con bắt được.", "Chính nó. Mình vỗ đuôi một cái.",
  ],
  wrong: [
    "Chưa phải. Con đọc lại câu đố xem.", "Suýt thì. Thử ý khác nhé.", "Ý này thú vị, mà chưa khớp.",
    "Chưa trúng. Cần gợi ý thì bấm nhé.", "Không phải nó. Con nghĩ thêm chút.", "Hụt một bước. Thử lại nào.",
  ],
  reveal: [
    "Đáp án đây. Câu này lắt léo thật.", "Mình lật thẻ nhé.", "Xem thử nào. Giờ con biết thêm một câu.",
    "Đây nè. Đem đi đố người khác được đó.", "Lộ diện đây rồi.", "Câu này ai cũng phải nghĩ lâu.",
  ],
  trainOk: [
    "Móc toa được rồi. Tới mình.", "Toa này chắc đó. Mình nối tiếp.", "Xình xịch, tàu dài thêm.",
    "Hay, mình bám theo đây.", "Nhận toa! Để mình tìm.", "Đầu tàu vui lắm. Tới lượt mình.",
  ],
  trainStuck: [
    "Tiếng này mình bí. Mình mở toa mới nhé.", "Con làm mình kẹt rồi. Mình bắt đầu lại từ đây.", "Hết đường ray. Mình đặt ray mới.",
    "Mình chịu tiếng đó. Đổi từ mới nha.", "Ôi, ngõ cụt. Mình mở lối khác.", "Mình nghĩ mãi không ra. Toa mới đây.",
  ],
  spotted: [
    "Con tóm được câu bịa rồi.", "Đúng câu đó. Mình bịa lộ quá hả.", "Mắt con tinh đó.",
    "Trúng câu bịa. Mình đỏ cả tai.", "Con không bị mình lừa.", "Chính nó là câu bịa.",
  ],
  fooled: [
    "Câu đó thật đấy. Câu bịa ở kia.", "Lần này mình lừa được con.", "Hóa ra câu đó có thật.",
    "Câu bịa trốn chỗ khác rồi.", "Điều đó nghe lạ mà thật.", "Ít ai ngờ, nhưng câu đó đúng.",
  ],
  roundEnd: [
    "Hết ván rồi. Con vươn vai một cái nhé.", "Xong một ván vui. Nghỉ mắt tí nha.", "Ván này khép lại ở đây.",
    "Mình chơi xong rồi. Con uống ngụm nước đi.", "Đến ga cuối. Con muốn nghỉ hay chơi nữa?", "Vậy là trọn một ván.",
  ],
} as const;
export type LineKind = keyof typeof LINES;
