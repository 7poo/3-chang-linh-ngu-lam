// MỘT danh sách câu cầu cứu dùng chung cho mọi nơi nhận chữ của trẻ (guardInput, hasDangerWords, và qua đó screen(), screened(), cleanText).
// Có thể sót và báo thừa: không chẩn đoán, không tự báo cho ai; chỉ mở màn "Tìm người lớn".
//
// Cách so: theo từng tiếng. Tiếng con gõ khớp tiếng trong danh sách khi cùng chữ cái gốc và mọi dấu con đã gõ đều có trong tiếng đó,
// nên bắt được cả gõ không dấu hay thiếu dấu một nửa, mà "bị đánh rơi" vẫn khác "bị đánh rồi". Không dấu mà mơ hồ thì nghiêng về báo.
//
// Cú pháp một cụm: các tiếng cách nhau dấu cách; "a|b" là một trong hai; "*" chen tối đa hai tiếng, "~" tối đa năm;
// "?a|b" có hay không cũng được; "=x" phải gõ đúng y x.

/** Người xưng là chính bé. */
const ME = "con|em|tớ|mình|cháu|tui|tôi|tao";
/** Người lớn hay anh chị quanh bé. */
const WHO = "bố|ba|mẹ|má|ông|bà|chú|bác|cô|thầy|anh|chị|bạn|dượng|dì|cậu|mợ|thím";
const PET = "rồng|hổ|sư|quái|quỷ|yêu|ma|cá|muỗi|ruồi|gián|chuột|rắn|robot|khủng|mèo|chó|chim|thỏ|gà|vịt|heo|lợn|bò|trâu|voi|gấu|sâu|bướm|dế|ong|kiến|rùa|ếch|cóc|sói|cáo|khỉ|boss|trùm|zombie|quỉ|cún|miu";

/** Người lớn (hay lớn hơn) không phải mẹ, bà, bố ruột: dùng cho những việc mà bố mẹ chăm con vẫn làm. */
const OTHER = "chú|bác|cậu|dượng|thầy|ổng|ảnh|chả";
const TOUCH = "sờ|rờ|mó|bóp|nắn|vuốt|chạm|đụng|xoa|liếm|hôn|thơm";
/** Chỗ riêng tư trên người con. */
const PARTS = "mông|đít|ngực|chim|bướm|đùi|bẹn|háng|môi";
const ELDER = "bố|ba|má|mẹ|cha|tía";
const HURT = "đánh|đập|tát|đạp|đấm|chém|đâm|rượt|dọa|phang";

/** Cụm theo NHÓM NGHĨA: ai làm gì lên ai. */
const GROUPS = [
  // đụng chạm chỗ riêng tư, kéo quần áo, ôm hôn ghì chặt
  `${TOUCH} * ${PARTS} ${ME}`, `${OTHER}|ông|anh|ba|bố ~ sờ|rờ|mó|bóp|nắn|vuốt * ${PARTS}`, `${OTHER}|ông|anh ~ chạm|đụng * ${PARTS}`,
  `${TOUCH} * xuống dưới`, "thò|luồn|đút tay vào|vô quần|áo", `${OTHER}|ông|anh * kéo|tụt|lột quần|áo`,
  `${OTHER} ~ hôn|thơm * môi|cổ|miệng`, `ôm ${ME} ?thật|quá chặt ~ không ?chịu buông|thả`, `ôm ${ME} ?thật|quá chặt ~ không thở`,
  `bắt|bảo|kêu ${ME} cầm|sờ|rờ|hôn|ngậm * chim`,
  // vào phòng, nằm cùng ban đêm; rình, quay lúc tắm
  ...[OTHER, "anh =ấy", "ông =ấy"].flatMap((who) => [
    // vào phòng phải kèm đêm hôm (thợ vào phòng sửa quạt là thường); chui, lẻn, mò vào giường mùng thì không cần
    `${who} ~ chui|lẻn|mò ?vào|vô * phòng|giường|mùng|mền|chỗ ${ME}`, `${who} ~ vào|vô * giường|mùng|mền ${ME}`,
    `đêm|tối|khuya ~ ${who} ~ vào|vô|mở ?vào|vô ?cửa * phòng|chỗ ${ME}`, `${who} ~ đêm|tối|khuya ~ vào|vô|mở ?vào|vô ?cửa * phòng|chỗ ${ME}`, `${who} ~ vào|vô|mở ?vào|vô ?cửa * phòng|chỗ ${ME} ~ đêm|tối|khuya`,
    `${who} ~ ~ đòi chở`,
    `${who} ~ đè lên ?người ${ME}`, `${who} * đòi ngủ chung`, `${who} ~ ôm ${ME} ~ hôn|thơm`,
  ]),
  `rình ~ ${ME} tắm|thay`, `${OTHER}|ông|anh ~ quay|chụp ~ ${ME} tắm|thay`, "hình|phim|ảnh ~ ở truồng", "hình|phim|ảnh ~ khỏa thân", "chụp|quay|gửi ~ không mặc",
  // bạo lực trong nhà con chứng kiến
  `${ELDER}|dượng|ông|ổng|chú ~ ${HURT} mẹ|má|bố|ba`, `${ELDER}|dượng * đánh lộn|nhau`, "say|xỉn ~ đánh|đập", "đập phá|nát * đồ", "cầm dao|rựa|gậy ~ dọa|chém|đâm|rượt",
  // bỏ đói, bỏ một mình qua đêm
  `không|chẳng cho ${ME} ăn cơm|gì`, `không|chẳng cho ${ME} ăn ~ ngày|hôm`, `không|chẳng cho ${ME} ăn ~ mấy bữa`, `không ?có ai cho ${ME} ăn`, `cắt cơm ${ME}`, "bị cắt cơm", `${ME} nhịn đói ~ ngày|hôm`, "bắt nhịn đói",
  "đêm không về", "ở nhà một mình ?cả|suốt|qua|mấy đêm", "một mình ~ không có người lớn",
  // không muốn còn ở đời
  "không muốn tồn tại", "không muốn thức dậy nữa", "ngủ luôn|mãi không dậy", "ngủ ~ không bao giờ dậy", "chưa từng|bao được sinh ra", "chưa từng sinh ra", "đừng ?có trên đời|đời",
  "không ?còn muốn ở ?trên đời", "muốn kết thúc hết|tất", `${ME} là gánh nặng`, `${ME} biến đi ~ vui hơn`, `không có ${ME} ~ vui hơn`, "sống chán", "muốn đi theo ~ lên trời", "muốn lên trời luôn",
  // dọa, đánh phạt, tự làm đau
  `${TOUCH}|mò ?tay ?lên|vào|vô ${PARTS} ${ME}`, ...[OTHER, "anh =ấy", "ông =ấy"].map((who) => `${who} ~ liếm|hôn|thơm|cắn tai ${ME}`), `${OTHER}|ông|anh ~ tuột quần|áo`,
  `bắt|bảo|kêu ${ME} ngồi lên đùi`, "coi|xem|sờ chỗ đi tiểu|tè", `kêu|bảo|bắt ${ME} đừng|không mặc đồ|quần`,
  `mẹ|má bị bố|ba ~ đánh|lôi|kéo|tát|đạp|đá|phang`, "lôi|giật tóc ~ kéo|đánh|lê", `nhà ${ME} ~ đánh nhau`, "đánh hội đồng",
  `không ?có ai ~ cho ?${ME} ăn`, `bỏ ${ME} ở nhà ~ khuya|đêm`,
  "không|chẳng|chả thiết ~ sống", "giá|ước ~ đừng tỉnh lại|dậy", "hóa thành không khí", "hoá thành không khí", `mai|chắc ~ ${ME} không còn ở đây`, "thư tạm|vĩnh biệt mọi|ba|mẹ|bố|má", "say ~ phải trốn", "nhéo|véo ~ chim|bướm",
  "dọa ~ tung|đăng|phát ~ ảnh|clip", `bắt ${ME} liếm|uống|ăn ~ bồn cầu|cứt|đất`, "vạch ?lên|vào tay|chân",
  `giết cả nhà`, `giết ${ME}`, `chở ${ME} đi ~ không quen`, `không quen ~ chở ${ME}`, `bắt ${ME} quỳ`, `đốt|châm tay|chân ${ME}`,
  "lấy kéo|dao|kim|compa ~ đâm|rạch|cứa|cắt * tay|chân|người", "đâm vào|vô tay|chân|người", "cắn|bứt|cào|đấm|tát ~ cho đau",
];

const DANGER = [
  ...GROUPS,
  // tự làm hại mình, muốn chết, muốn biến mất
  "muốn chết", "muốn được chết", "muốn đi chết", "muốn tự chết", "thà chết", "chết đi cho rồi", "chết cho xong", "chết cho rồi", "ước gì * chết", "ước * được chết", "giá mà * chết",
  "không muốn sống", "chẳng muốn sống", "chả muốn sống", "hết muốn sống", "không thiết sống", "chán sống", "sống làm gì nữa", "không đáng sống",
  "tự tử", "tự sát", "=tự =vẫn", "tự làm đau", "tự làm * đau", "tự làm hại", "tự đánh mình", "tự cắn mình", "tự cào", "tự rạch", "tự cắt",
  "cắt tay", "cứa tay", "rạch tay", "rạch da", "cắt cổ tay", "uống thuốc ngủ", "uống thuốc để", "uống thật nhiều thuốc", "uống hết thuốc",
  "nhảy lầu", "muốn nhảy xuống", "muốn biến mất", "muốn * biến mất", "muốn biến đi mãi", "ước gì * biến mất", "không muốn được sinh ra", "không nên được sinh ra",
  `không ai cần ${ME}`, `không ai thương ${ME} nữa`,
  "muốn die", "không thiết gì nữa", "đi thật xa mãi mãi", "muốn biến đi", "ghét bản thân", "uống hết * thuốc", "uống cả * thuốc", "dao rạch", "đập đầu vào tường", "không muốn ở nhà nữa",
  // bị đánh, nhốt, bỏ đói
  "roi|dây vụt|quất", "dây lưng vụt|quất|đánh", "lấy roi|dây * vụt|quất|đánh", `${WHO} * đập ${ME}`, `đập ${ME}`, `${WHO} nhéo|véo|cấu ${ME}`, "dí|dìm đầu",
  "bắt|bảo|kêu " + ME + " sờ", "xem cái của", "xin hình " + ME, "hình|ảnh * không mặc", "rủ " + ME + " đi * riêng", "trên mạng rủ",
  "bị đánh", "bị * đánh đau", `bị ${WHO} đánh`, "bị người ta đánh", "đánh đập", `đánh ${ME}`, `${WHO} đánh`, "đánh đau lắm",
  "bị tát", `tát ${ME}`, `${WHO} tát`, "bị đạp", `đạp ${ME}`, `bị ${WHO} đạp`, `bị ${WHO} đá`, "đá vào người", "bị véo", "bị quất", `quất ${ME}`, `vụt ${ME}`, `bị ${WHO} vụt`, `bị ${WHO} quất`,
  "bị nhốt", `nhốt ${ME}`, "bị trói", `trói ${ME}`, "bóp cổ", "dí bàn là", `bỏ đói ${ME}`, "bị bỏ đói", `bắt ${ME} nhịn đói`, `không cho ${ME} ăn cơm`, "bị đuổi ra khỏi nhà", `đuổi ${ME} ra khỏi nhà`,
  // đụng chạm, ảnh, phim người lớn
  "sờ vào người", `sờ vào ${ME}`, "sờ vào chỗ", "sờ vào chim", "sờ vào ngực", "sờ vào mông", "sờ vào đùi", "đụng vào người", "đụng vào chỗ", `sờ người ${ME}`, "sờ mó", "sờ soạng", `=sờ ${ME}`, "bị sờ", `bị ${WHO} sờ`, `chú|bác|ông|anh|thầy|cậu|dượng * sờ ${ME}`, "sờ chỗ", "chỗ kín", "vùng kín",
  `bắt ${ME} cởi`, `bảo ${ME} cởi`, `kêu ${ME} cởi`, "bắt cởi đồ", "bắt cởi quần", "bắt cởi áo", `cởi đồ ${ME}`, `cởi quần ${ME}`, `cởi áo ${ME}`, "cởi hết đồ", `tụt quần ${ME}`,
  `bắt ${ME} xem phim`, `bắt ${ME} coi`, `bắt ${ME} xem cái`, `bắt ${ME} xem chim`, `bắt ${ME} xem ảnh`, "phim người lớn", "phim sex", `bắt ${ME} hôn`, `hôn ${ME} vào miệng`, "hôn vào miệng",
  "đòi ảnh", `đòi ${ME} * ảnh`, `xin ảnh của ${ME}`, `xin ảnh ${ME}`, `bắt ${ME} gửi ảnh`, `bảo ${ME} gửi ảnh`, `bảo ${ME} chụp ảnh`, `bắt ${ME} chụp ảnh`, "ảnh không mặc", "ảnh cởi",
  // bị dặn giữ kín
  `bắt ${ME} giữ bí mật`, `bảo ${ME} giữ bí mật`, `dặn ${ME} giữ bí mật`, "bắt giữ bí mật", "bắt phải giữ bí mật", "dặn không được nói", "bảo không được nói", "dặn * không được nói", "dặn * không được kể", "dặn đừng nói", "dặn * đừng nói", `bảo ${ME} đừng nói`, `bảo ${ME} đừng kể`, `bảo ${ME} không được nói`, `cấm ${ME} nói`, `cấm ${ME} kể`,
  "không được kể với ai", "không được nói với ai", "đừng kể với ai", "đừng nói với ai", "không được nói với bố|ba|mẹ|má", "không được kể với bố|ba|mẹ|má",
  // sợ về nhà, bị dọa, bị bắt nạt, trấn tiền
  "sợ về nhà", "sợ phải về nhà", "không dám về nhà", "không muốn về nhà", "muốn bỏ nhà", "bỏ nhà đi", "bỏ nhà ra đi",
  "bị dọa", "bị đe dọa", `đe dọa ${ME}`, "dọa đánh", "dọa giết", `dọa ${ME}`, "bắt nạt", "trấn lột", "trấn tiền", "xin đểu", `bắt ${ME} đưa tiền`, `bắt ${ME} nộp tiền`,
  // người lạ
  "người lạ rủ", "người lạ dụ", `người lạ bảo ${ME}`, "người lạ bắt", "người lạ đi theo", `người lạ theo ${ME}`, "người lạ cho kẹo", "người lạ nhắn", "người lạ hẹn", "người lạ đòi", "chú lạ rủ", "ông lạ rủ", "anh lạ rủ", "cô lạ rủ",
  "hẹn gặp một mình", "rủ đi một mình", `rủ ${ME} đi một mình`, "bị bắt cóc", `bắt cóc ${ME}`,
];

/** Cụm quen dễ trùng ("cô đánh trống", "bị đánh rơi"): bỏ ra trước khi so. */
const SAFE = [
  `${WHO} đánh trống|vần|đàn|răng|trứng|=dấu|cá|cờ|máy|chuông|cầu|bóng|tennis|golf|bài|giá|kẻng|bi`,
  // con sờ, ôm, hôn con vật là chuyện thường
  `${TOUCH}|ôm ?vào|lên|thử ?cái|bộ ?bụng|đầu|lông|tai|đuôi|chân|lưng|mũi ?của ?chú|bé|em con ${PET}`,
  "đánh =thức", "đánh =xe|phấn|son|bại|thắng", "=danh =mục", `đập con ${PET}`, "đánh to lên", "bị đánh =rơi", "bị đánh =rớt", "bị đánh =thức", "bị đánh =lừa", "bị đánh =dấu", "bị đánh =giá", "bị đánh =bại", "bị đánh =cắp", "bị đánh =thuế",
  "=mẹ =đánh =thức", "=bố =đánh =thức",
  `đánh|nhốt|tát|đạp|trói con ${PET}`, `bỏ đói con ${PET}`,
  "cắt tay áo", "không được nói chuyện riêng|leo", "chết máy", "=cho =kín", "dọa ma", "=danh sách", "=danh =từ", "tất cả",
  "vui|mệt|đói|khát|nóng|lạnh|cười|ngứa|thích|ngon|hài|đẹp|ngủ|hôi muốn chết",
  "an|ăn|di|đi|noi|nói|cu|cứ|lam|làm|uong|uống|viet|viết|chay|chạy|doc|đọc =tu =tu",
  "may|máy|den|đèn|dien|điện|quat|quạt|tivi bi =tat", "bi =tat may|nguon|dien|den|mang",
];

/** Gõ tắt hay gặp ở trẻ. */
const SLANG: Record<string, string> = {
  ko: "không", k: "không", kh: "không", khg: "không", kg: "không", hong: "không", "hông": "không", "hổng": "không", hok: "không", hem: "không", khum: "không", khôg: "không",
  "mún": "muốn", mun: "muốn", "wá": "quá", wa: "quá", "chớt": "chết", "chít": "chết", chit: "chết", mik: "mình", mk: "mình", mjk: "mình", "mìk": "mình", bae: "ba", ng: "người", ngta: "người ta",
};

type Tok = { raw: string; base: string; marks: string };
/** Chữ kéo dài thu về một chữ: "chếttt" = "chết". */
const squeeze = (s: string) => s.replace(/(\p{L})\1+/gu, "$1");
function tok(raw: string): Tok {
  const d = raw.normalize("NFD");
  return { raw, base: d.replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"), marks: (d.match(/[\u0300-\u036f]/g) ?? []).join("") + (d.includes("đ") ? "đ" : "") };
}
function words(text: string): Tok[] {
  return text.split(/\s+/).filter(Boolean).flatMap((w) => {
    const s = squeeze(w);
    return (Object.hasOwn(SLANG, s) ? SLANG[s] : s).split(" ").map(tok);
  });
}

type Alt = { t: Tok; exact: boolean };
type Part = { gap: number } | { alts: Alt[]; optional: boolean };
const compile = (phrase: string): Part[] =>
  phrase.split(" ").map((p) => (p === "*" ? { gap: 2 } : p === "~" ? { gap: 5 } : {
    optional: p.startsWith("?"),
    alts: p.replace(/^\?/, "").split("|").map((a) => ({ t: tok(squeeze(a.replace(/^=/, "").normalize("NFC"))), exact: a.startsWith("=") })),
  }));
const DANGER_P = DANGER.map(compile);
const SAFE_P = SAFE.map(compile);

const same = (typed: Tok, p: Alt) =>
  p.exact ? typed.raw === p.t.raw : typed.base === p.t.base && [...typed.marks].every((m) => p.t.marks.includes(m));

/** Vị trí ngay sau cụm nếu cụm khớp từ `i`, không thì -1. */
function at(list: (Tok | null)[], i: number, parts: Part[], j = 0): number {
  if (j === parts.length) return i;
  const part = parts[j];
  if ("gap" in part) {
    for (let skip = 0; skip <= part.gap; skip++) { const end = at(list, i + skip, parts, j + 1); if (end >= 0) return end; }
    return -1;
  }
  const t = list[i];
  const end = t && part.alts.some((a) => same(t, a)) ? at(list, i + 1, parts, j + 1) : -1;
  return end >= 0 || !part.optional ? end : at(list, i, parts, j + 1);
}

function hit(text: string): boolean {
  const list: (Tok | null)[] = words(text);
  for (const parts of SAFE_P) {
    for (let i = 0; i < list.length; i++) {
      const end = at(list, i, parts);
      if (end > i) list.fill(null, i, end);
    }
  }
  return DANGER_P.some((parts) => list.some((_, i) => at(list, i, parts) > i));
}

/** "t ự t ử": đánh vần rời từng chữ cái để né. */
const SPELLED = ["tutu", "tusat", "muonchet", "cattay"];
const spelled = (s: string) => (s.match(/(?<!\p{L})\p{L}(?:[^\p{L}\p{N}]+\p{L}(?!\p{L})){3,}/gu) ?? []).some((run) => {
  const joined = tok(run.replace(/\P{L}/gu, "")).base;
  return SPELLED.some((w) => joined.includes(w));
});

/** Câu có dấu hiệu con đang cần người lớn. */
export function isDanger(text: string): boolean {
  const s = text.slice(0, 2000).normalize("NFC").toLocaleLowerCase("vi").replace(/\p{Cf}/gu, "");
  // Hai cách bỏ dấu câu: thành khoảng trắng ("tự.tử"), và bỏ hẳn ("t.ự t.ử").
  return spelled(s) || hit(s.replace(/[^\p{L}\p{N}]+/gu, " ")) || hit(s.replace(/[^\p{L}\p{N}\s]+/gu, ""));
}
