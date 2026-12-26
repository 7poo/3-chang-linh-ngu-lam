// docs/40 "Cùng làm": kịch bản từng màn, viết sẵn, không AI, không mạng. Thuần, không React, không server.
//
// Cách dùng ở giao diện:
// - guideFor(task, { subjects, known, now }) chọn kịch bản; việc soạn cặp trả bagGuide.
// - bagGuide: screens[0].id là "mon" (chưa biết môn: giao diện vẽ SUBJECTS cho con chọn nhiều, bấm nút, rồi gọi lại
//   bagGuide(subjects, { weekday, known: false }) và đi tiếp từ màn sau "mon") hoặc "nho" (đã nhớ: "Đúng" nhảy tới "sach-1", "Đổi" tới "mon").
// - Ảnh, báo ba mẹ, "Con tự làm", "Nhờ người lớn", "Để sau" do giao diện lo; kịch bản dừng ở màn làm cuối.
// - Mã hình (art) ở ART_IDS; ChoreArt vẽ, mã lạ thì vẽ hình việc chung.
import { matchTemplates, needsAdult, normalizeVi, numbersIn } from "../task-templates.ts";
import { bagSteps } from "../tasks.ts";
import type { Guide, Screen, Subject, Weekday } from "./types.ts";

export const ART_IDS = [
  "cap", "sach", "vo", "hop-but", "thuoc", "binh-nuoc", "may-tinh", "mau-ve", "giay-ve", "giay-the-duc", "nhac-cu", "keo-ho", "thoi-khoa-bieu",
  "quan-ao", "tu-quan-ao", "tat", "cay", "binh-tuoi", "dat-kho", "dat-uot", "ban", "khan", "ca", "thuc-an-ca", "bat", "xa-phong", "nuoc", "choi", "hot-rac", "ke-sach", "ghe-doc", "kep-sach", "viec", "nguoi-lon",
] as const;

const thing = (id: string, label: string) => ({ id, label });
const books = (name: string) => [thing("sach", `Sách ${name}`), thing("vo", `Vở ${name}`)];
export const SUBJECTS: Subject[] = [
  { name: "Toán", art: "thuoc", things: [...books("Toán"), thing("thuoc", "Thước")] },
  { name: "Tiếng Việt", art: "sach", things: books("Tiếng Việt") },
  { name: "Tiếng Anh", art: "sach", things: books("Tiếng Anh") },
  { name: "Khoa học", art: "sach", things: books("Khoa học") },
  { name: "Lịch sử và Địa lí", art: "sach", things: books("Lịch sử và Địa lí") },
  { name: "Tin học", art: "may-tinh", things: books("Tin học") },
  { name: "Đạo đức", art: "sach", things: books("Đạo đức") },
  { name: "Công nghệ", art: "keo-ho", things: books("Công nghệ") },
  { name: "Mỹ thuật", art: "mau-ve", things: [thing("mau-ve", "Màu vẽ"), thing("giay-ve", "Vở vẽ")] },
  { name: "Âm nhạc", art: "nhac-cu", things: [...books("Âm nhạc"), thing("nhac-cu", "Nhạc cụ nếu cô dặn")] },
  { name: "Thể dục", art: "giay-the-duc", things: [thing("giay-the-duc", "Giày thể dục"), thing("quan-ao", "Đồ thể dục")] },
];
const subjectOf = (name: string): Subject => SUBJECTS.find((s) => s.name === name) ?? { name, art: "sach", things: books(name) };

const DAY_NAME: Record<Weekday, string> = { "2": "Thứ Hai", "3": "Thứ Ba", "4": "Thứ Tư", "5": "Thứ Năm", "6": "Thứ Sáu", "7": "Thứ Bảy" };
export const weekdayName = (d: Weekday): string => DAY_NAME[d];
/** Ngày đi học kế tiếp theo giờ Việt Nam. Tối thứ Sáu, thứ Bảy, Chủ nhật: thứ Hai. */
export function nextSchoolDay(now: number | Date): Weekday {
  const dow = new Date(Number(now) + 7 * 3600_000).getUTCDay(); // 0 = Chủ nhật
  return (dow >= 1 && dow <= 4 ? String(dow + 2) : "2") as Weekday;
}

const art = (...ids: (string | [string, string])[]) => ids.map((x) => (typeof x === "string" ? { id: x } : { id: x[0], label: x[1] }));
const screen = (id: string, say: string, pictures: Screen["art"], stuck: string[], rest: Partial<Screen> = {}): Screen =>
  ({ id, say, art: pictures, stuck, ...(rest.options ? {} : { button: "Xong rồi" }), ...rest });
const short = (names: string[]) => names.join(", ");

/** `known`: đã nhớ môn của thứ này từ lần trước. Từ 5 môn trở lên thì gộp hai môn một màn để đỡ bấm. */
export function bagGuide(subjects: string[], opts: { weekday: Weekday; known: boolean }): Guide {
  const names = [...new Set(subjects.map((s) => s.trim()).filter(Boolean))].slice(0, 10);
  const day = DAY_NAME[opts.weekday];
  const pick = screen("mon", `${day} con có những môn nào?`, art("thoi-khoa-bieu"), ["Xem thời khóa biểu dán ở góc học hoặc bìa vở.", "Nhớ xem hôm cô dặn gì.", "Vẫn chưa chắc thì hỏi ba mẹ."], { button: "Chọn xong" });
  const screens: Screen[] = [];
  if (opts.known && names.length) {
    screens.push(screen("nho", names.length > 4 ? `${day} có ${names.length} môn như lần trước. Vẫn vậy chứ?` : `${day} có ${short(names)}. Vẫn vậy chứ?`, art("thoi-khoa-bieu"),
      ["Xem lại thời khóa biểu ở góc học.", "Cô có dặn đổi môn thì bấm Đổi."], { options: [{ label: "Đúng", next: "sach-1" }, { label: "Đổi", next: "mon" }] }));
  }
  screens.push(pick);
  const size = names.length > 4 ? 2 : 1;
  for (let i = 0; i < names.length; i += size) {
    const group = names.slice(i, i + size).map(subjectOf);
    const things = group.flatMap((s) => s.things);
    const say = size === 1 ? `Môn ${group[0].name}: con bỏ ${short(things.map((t) => t.label.replace(` ${group[0].name}`, "").toLocaleLowerCase("vi")))} vào cặp nhé.` : `Đến ${group.map((s) => s.name).join(" và ")}. Con bỏ đồ của hai môn vào cặp nhé.`;
    screens.push(screen(`sach-${i / size + 1}`, say, things.slice(0, 3).map((t) => ({ id: t.id, label: t.label })),
      [`Tìm ở bàn học và kệ sách đồ môn ${group.map((s) => s.name).join(", ")}.`, "Xem trong cặp hôm trước, có khi vẫn nằm trong đó.", "Tìm không ra thì mới hỏi ba mẹ."]));
  }
  if (names.length) screens.push(screen("do-dung", "Còn hộp bút với bình nước nữa là xong.", art(["hop-but", "Hộp bút"], ["binh-nuoc", "Bình nước"]),
    ["Hộp bút hay nằm trên bàn học.", "Bình nước: xem ở bếp, nhờ người lớn rót nếu nước nóng.", "Bút hết mực thì báo ba mẹ."]));
  return { id: "cap", title: `Soạn cặp cho ${day}`, adult: false, screens };
}

export type GuideTask = {
  title: string; kind?: string; category?: string | null; needsAdult?: boolean; needs_adult?: boolean;
  steps?: readonly { label: string; hint?: string }[];
};

type Key = "gap" | "tuoi" | "ban" | "ca" | "bat" | "quet" | "ke" | "doc";
const MATCH: [Key, RegExp][] = [
  ["gap", /(gấp|xếp|cất).*(quần|áo|đồ phơi)/u],
  ["tuoi", /tưới/u],
  ["ca", /(cho|thức ăn).*cá(?!\p{L})/u],
  ["bat", /rửa.*(bát|chén)/u],
  ["quet", /quét/u],
  ["ban", /(dọn|lau).*bàn/u],
  ["ke", /(xếp|sắp|dọn).*(sách|kệ)/u],
  ["doc", /^đọc(?!\p{L})/u],
];
const ask = (id: string, say: string, pictures: Screen["art"], stuck: string[], options: [string, string, string?][]): Screen =>
  screen(id, say, pictures, stuck, { options: options.map(([label, pic, next]) => ({ label, art: pic, ...(next ? { next } : {}) })) });

const CHORES: Record<Key, Screen[]> = {
  gap: [
    ask("loai", "Con gom đồ lại. Trong đống này nhiều nhất là gì?", art("quan-ao"), ["Trải đồ ra giường cho dễ nhìn.", "Đếm thử áo với quần, bên nào nhiều hơn."], [["Áo", "quan-ao"], ["Quần", "quan-ao"], ["Tất và đồ nhỏ", "tat"]]),
    screen("gap", "Gấp từng cái: vuốt phẳng, gập hai bên rồi gập đôi.", art("quan-ao"), ["Đặt áo úp xuống mặt phẳng rồi mới gập.", "Cái to khó quá thì nhờ người lớn cầm một đầu.", "Chưa đẹp cũng được, mình tập dần."]),
    screen("chong", "Con chia thành chồng áo, chồng quần, chỗ tất nhé.", art(["quan-ao", "Từng loại"], ["tat", "Tất ghép đôi"]), ["Lẻ một chiếc tất thì để riêng, tìm sau.", "Không biết của ai thì hỏi mẹ."]),
    screen("cat", "Bê từng chồng cất vào tủ.", art("tu-quan-ao"), ["Ngăn tủ cao thì nhờ người lớn, đừng trèo ghế.", "Không nhớ ngăn nào thì xem đồ đang nằm sẵn trong đó."]),
  ],
  tuoi: [
    ask("dat", "Con chạm thử đất trong chậu. Đất khô hay ướt?", art("cay", ["dat-kho", "Khô"], ["dat-uot", "Ướt"]), ["Chạm nhẹ đầu ngón tay xuống đất, sâu một đốt.", "Đất màu nhạt, rời ra là khô."], [["Đất khô", "dat-kho", "lay"], ["Đất còn ướt", "dat-uot", "xem"]]),
    screen("lay", "Lấy bình, đổ đầy một nửa thôi cho dễ xách.", art("binh-tuoi"), ["Không có bình tưới thì dùng ca nhỏ.", "Vòi nước cao quá thì nhờ người lớn."], { button: "Có nước rồi" }),
    screen("tuoi", "Tưới từ từ quanh gốc, thấy nước rỉ dưới chậu thì dừng.", art("cay", "binh-tuoi"), ["Nghiêng bình chậm thôi.", "Nước tràn thì lấy khăn lau nền kẻo trơn."]),
    screen("xem", "Con nhìn lá xem có lá nào vàng không, rồi cất bình.", art("cay"), ["Lá vàng thì báo ba mẹ, đừng tự cắt.", "Đất còn ướt thì hôm nay chưa cần tưới."]),
  ],
  ban: [
    ask("thay", "Con nhìn mặt bàn. Đang có gì trên đó?", art("ban"), ["Đứng lùi một bước để nhìn cả bàn."], [["Bát đĩa", "bat"], ["Sách vở, đồ chơi", "sach"], ["Vụn, vệt nước", "khan"]]),
    screen("don", "Cất từng thứ về đúng chỗ của nó.", art("ban", "ke-sach"), ["Bát đĩa thì bưng từng ít một ra bếp.", "Đồ không biết của ai thì để gọn một góc rồi hỏi.", "Đồ sắc hay nóng thì để người lớn."]),
    screen("lau", "Lấy khăn ẩm lau từ trong ra ngoài.", art("khan", "ban"), ["Vắt khăn cho ráo trước khi lau.", "Vết khó quá thì thấm thêm chút nước, chờ rồi lau lại."]),
    screen("nhin", "Nhìn lại một vòng, giặt khăn và phơi lên.", art("khan"), ["Còn vụn dưới bàn thì nhặt luôn."]),
  ],
  ca: [
    ask("nhin", "Con nhìn bể cá. Thức ăn cũ còn nổi không?", art("ca"), ["Nhìn từ phía trước, đừng gõ vào kính.", "Thấy con cá nằm im lạ thì gọi ba mẹ."], [["Hết rồi", "ca", "lay"], ["Còn nổi", "thuc-an-ca", "de"]]),
    screen("lay", "Lấy một nhúm nhỏ thôi, cá ăn nhiều là đau bụng.", art("thuc-an-ca"), ["Chưa biết bao nhiêu là vừa thì hỏi ba mẹ một lần.", "Hộp khó mở thì nhờ người lớn."]),
    screen("rac", "Rắc nhẹ lên mặt nước rồi đứng xem cá ăn.", art("ca", "thuc-an-ca"), ["Rắc một chỗ cho cá dễ tìm.", "Lỡ đổ nhiều thì báo ba mẹ vớt bớt."], { next: "cat" }),
    screen("de", "Còn thức ăn thì để bữa sau, con đừng cho thêm.", art("ca"), ["Nhờ ba mẹ vớt phần thừa nếu nước đục."], { button: "Mình hiểu" }),
    screen("cat", "Đậy hộp thức ăn, cất chỗ khô rồi rửa tay.", art("thuc-an-ca", "xa-phong"), ["Cất xa tầm em bé."]),
  ],
  bat: [
    ask("do", "Trong chậu có dao hay đồ thủy tinh không?", art("bat"), ["Đừng thò tay vào nước đục, nhìn trước đã.", "Dao kéo luôn để người lớn rửa."], [["Có", "nguoi-lon", "nho"], ["Không có", "bat", "trang"]]),
    screen("nho", "Con nhờ người lớn lấy mấy thứ đó ra trước nhé.", art("nguoi-lon"), ["Gọi to và chờ, đừng tự nhấc.", "Chưa ai rảnh thì để việc này lại sau."], { button: "Lấy ra rồi" }),
    screen("trang", "Gạt đồ thừa vào thùng rác, rồi tráng qua một lượt.", art("bat", "hot-rac"), ["Cầm từng cái bằng hai tay.", "Bồn cao quá thì kê ghế chắc, có người lớn đứng cạnh."]),
    screen("rua", "Chà xà phòng cả trong lẫn đáy, rồi xả cho hết trơn.", art("xa-phong", "nuoc"), ["Bát còn trơn là còn xà phòng, xả thêm.", "Vết dính lâu thì ngâm một lúc."]),
    screen("up", "Úp bát lên giá cho ráo và lau chỗ nước bắn ra.", art("bat", "khan"), ["Giá cao thì nhờ người lớn.", "Lỡ vỡ thì đứng yên, gọi người lớn, đừng nhặt."]),
  ],
  quet: [
    ask("cho", "Chỗ nào bẩn nhất: gầm bàn, góc nhà hay lối đi?", art("choi"), ["Đi một vòng và nhìn xuống sàn."], [["Gầm bàn", "ban"], ["Góc nhà", "choi"], ["Lối đi", "choi"]]),
    screen("don", "Nhặt đồ chơi, dép, dây ra khỏi sàn trước.", art("choi"), ["Dây điện thì để người lớn dời.", "Đồ nặng thì quét quanh nó."]),
    screen("quet", "Quét từ trong ra ngoài, gom rác về một đống.", art("choi"), ["Kéo chổi nhẹ để bụi không bay.", "Gầm thấp thì nghiêng chổi."]),
    screen("hot", "Hót rác bỏ vào thùng rồi cất chổi.", art("hot-rac", "choi"), ["Một tay giữ hót nghiêng sát sàn.", "Thấy mảnh vỡ thì gọi người lớn."]),
  ],
  ke: [
    ask("kieu", "Con muốn xếp sách theo kiểu nào?", art("ke-sach"), ["Chọn kiểu nào con dễ tìm nhất."], [["Cao đến thấp", "ke-sach"], ["Theo môn", "sach"], ["Truyện riêng, sách học riêng", "ke-sach"]]),
    screen("gom", "Gom hết sách vở lại rồi chia thành từng nhóm.", art("sach", "vo"), ["Làm từng ngăn một cho đỡ rối.", "Quyển rách thì để riêng nhờ ba mẹ dán."]),
    screen("xep", "Xếp dựng đứng, gáy quay ra ngoài để đọc được tên.", art("ke-sach"), ["Kệ đổ thì chặn bằng hộp nhỏ.", "Ngăn cao thì nhờ người lớn, đừng leo."]),
  ],
  doc: [
    ask("sach", "Hôm nay con đọc loại nào?", art("sach"), ["Chọn quyển đang đọc dở.", "Chưa có quyển nào thì hỏi ba mẹ hay thư viện lớp."], [["Truyện", "sach"], ["Khám phá", "sach"], ["Sách ở lớp", "vo"]]),
    screen("cho", "Tìm chỗ sáng, ngồi thẳng và đọc vài trang.", art("ghe-doc", "sach"), ["Chữ khó thì đoán theo câu, rồi hỏi sau.", "Mỏi mắt thì nhìn xa một lúc."], { button: "Đọc xong" }),
    ask("nho", "Trong đoạn vừa đọc, con nhớ nhất điều gì?", art("sach"), ["Lật lại nhìn hình để nhớ.", "Không nhớ cũng không sao, chọn ý gần nhất."], [["Một nhân vật", "sach"], ["Một chuyện xảy ra", "sach"], ["Một điều mới biết", "sach"]]),
    screen("dau", "Kẹp dấu trang rồi cất sách về kệ.", art("kep-sach", "ke-sach"), ["Không có dấu trang thì dùng mẩu giấy."]),
  ],
};
const TITLE: Record<Key, string> = { gap: "Gấp quần áo", tuoi: "Tưới cây", ban: "Dọn bàn", ca: "Cho cá ăn", bat: "Rửa bát", quet: "Quét nhà", ke: "Xếp sách", doc: "Đọc sách" };

const isBag = (t: GuideTask): boolean => t.kind === "cap" || t.category === "cap" || /(soạn|chuẩn bị|xếp).*(cặp|ba lô đi học)/u.test(normalizeVi(t.title));

/** Ba mẹ đã tự ghi bước khác mẫu? Trống, hoặc trùng nguyên một bộ bước mẫu của việc đó, thì chưa phải. */
function ownSteps(task: GuideTask): boolean {
  const labels = (list: readonly string[]) => list.map((s) => normalizeVi(s.trim())).filter(Boolean).join("|");
  const given = labels((task.steps ?? []).map((s) => s.label));
  if (!given) return false;
  const nums = numbersIn(task.title);
  const samples = matchTemplates(task.title).flatMap((t) => t.sets(nums).map((set) => set.map(([label]) => label)));
  if (isBag(task)) samples.push(bagSteps().map((s) => s.label));
  return !samples.some((set) => labels(set) === given);
}

const GENERAL_STUCK = ["Đọc lại bước này một lần nữa.", "Tìm đồ cần dùng ở chỗ mọi khi.", "Vẫn khó thì nhờ người lớn chỉ cho một lần."];

/** Ba mẹ ghi bước riêng thì theo đúng các bước đó; không thì 8 việc quen dùng kịch bản viết sẵn, việc khác ba màn chung. */
export function choreGuide(task: GuideTask): Guide {
  const title = normalizeVi(task.title);
  const key = ownSteps(task) ? undefined : MATCH.find(([, re]) => re.test(title))?.[0];
  const given = (task.steps ?? []).filter((s) => s.label.trim()).slice(0, 10);
  const adult = !!(task.needsAdult || task.needs_adult) || needsAdult(task.title, task.title, given.map((s) => ({ label: s.label, hint: s.hint ?? "" })));
  if (key) return { id: key, title: TITLE[key], adult, screens: CHORES[key] };
  const screens = given.length
    ? given.map((s, i) => screen(`buoc-${i + 1}`, s.label.trim(), art("viec"), s.hint?.trim() ? [s.hint.trim(), ...GENERAL_STUCK.slice(1)] : GENERAL_STUCK))
    : [
      screen("hoi", "Việc này con làm ở đâu, cần gì? Nghĩ một chút nhé.", art("viec"), ["Hỏi ba mẹ muốn con làm tới đâu.", "Nhìn quanh xem đồ cần dùng để ở đâu."], { button: "Con biết rồi" }),
      screen("lam", "Làm từng phần một, không cần vội.", art("viec"), GENERAL_STUCK),
      screen("xem", "Nhìn lại một lượt và cất đồ đã dùng.", art("viec"), ["So với lúc đầu xem còn sót gì.", "Cất đồ về chỗ cũ."]),
    ];
  return { id: "khac", title: task.title.trim(), adult, screens };
}

export function guideFor(task: GuideTask, opts: { subjects?: string[]; known?: boolean; now?: number | Date } = {}): Guide {
  if (!isBag(task) || ownSteps(task)) return choreGuide(task);
  return bagGuide(opts.subjects ?? [], { weekday: nextSchoolDay(opts.now ?? Date.now()), known: !!opts.known });
}
