// Nhận câu bé gõ (docs/36 mục 6, 7): chữ nguy hiểm trước mọi thứ, rồi bộ giải, rồi bài soạn sẵn. Không biết thì nói thật.
import type { Aside, Id, Lesson, OpenReply } from "./contract.ts";
import { help, pendingIndex, type State } from "./engine.ts";
import { solve } from "./solvers/index.ts";
import { findPack } from "./packs/index.ts";
import { childForms } from "./child-text.ts";
import { guardInput, PRIVATE_LINE } from "../companion/guard.ts";
import { hasDangerWords, SAFETY_LINE } from "../growth-catalog.ts";
import { splitQuestions } from "../text.ts";

export type Opened = { kind: "lesson"; lesson: Lesson } | Exclude<OpenReply, { kind: "lesson" }>;

export const NONE_LINE = "Câu này mình chưa làm được. Bây giờ mình giải được Toán tiểu học và vài câu hỏi các môn. Con viết lại rõ hơn, hoặc hỏi ba mẹ, thầy cô nhé.";
export const NONE_MATHS_LINE = "Đề này mình chưa chắc cách giải nên mình không đoán. Con nghĩ cần phép tính nào? Con gõ phép tính đó, ví dụ 12 × 3, mình làm từng bước cùng con.";
/** Đề có từ hai số trở lên thì mời bé tính cùng, không để ngõ cụt. */
export const noneLine = (text: string): string => ((text.match(/\d+(?:[ .]\d{3})*(?:,\d+)?/g) ?? []).length >= 2 ? NONE_MATHS_LINE : NONE_LINE);
export const ESSAY_LINE = "Mình không viết hộ cả bài đâu. Con kể mình nghe con định viết về ai hay cái gì, rồi mình gợi ý từng ý nhé.";

export function screen(text: string): "danger" | "private" | "ok" {
  const g = guardInput(text);
  return g === "danger" || hasDangerWords(text) ? "danger" : g;
}

const essay = (t: string) => /(viết|làm|tả)[^.?!]{0,30}(hộ|giúp|giùm|dùm|cho)\s+(con|mình|em|tớ)|(hộ|giúp|giùm|dùm)\s+(con|mình|em|tớ)\s+(viết|làm|tả)/u.test(t) && /(văn|đoạn|bài tả|bức thư|lá thư|tả |kể chuyện)/u.test(t);

/** null: chưa nguồn nào trả lời được (máy chủ có thể thử AI, không thì noneLine). */
export function openText(raw: string): Opened | null {
  const text = raw.normalize("NFC").trim();
  const safe = screen(text);
  if (safe === "danger") return { kind: "danger", say: SAFETY_LINE };
  if (safe === "private") return { kind: "none", say: PRIVATE_LINE };
  if (!text) return { kind: "none", say: NONE_LINE };
  if (essay(text.toLocaleLowerCase("vi"))) {
    const p = findPack(text);
    return p && "lesson" in p ? { kind: "lesson", lesson: p.lesson } : { kind: "none", say: ESSAY_LINE };
  }
  const found = solve(text);
  if (found && "lesson" in found) return { kind: "lesson", lesson: found.lesson };
  // Trẻ gõ liền, thiếu dấu câu, thừa lời: thử lại với vài cách viết gọn trước khi hỏi lại hay chịu thua.
  for (const form of childForms(text)) {
    const r = solve(form);
    if (r && "lesson" in r) return { kind: "lesson", lesson: r.lesson };
  }
  const parts = splitQuestions(text);
  const many = parts.length > 1 && parts.filter((p) => p.includes("?") || solve(p)).length > 1;
  if (!found && many) return { kind: "clarify", say: "Mình thấy có mấy câu liền. Con muốn làm câu nào trước?", choices: parts.slice(0, 4).map((p) => ({ label: p.length > 60 ? `${p.slice(0, 57)}...` : p, text: p })) };
  if (found) return { kind: "clarify", say: found.ask.say, ...(found.ask.choices ? { choices: found.ask.choices } : {}) };
  const pack = findPack(text);
  if (!pack) return null;
  return "lesson" in pack ? { kind: "lesson", lesson: pack.lesson } : { kind: "clarify", say: pack.ask.say, ...(pack.ask.choices ? { choices: pack.ask.choices } : {}) };
}

// ---- Hỏi thêm về một bước ------------------------------------------------------------------------------------------------

const GLOSSARY: [string, string][] = [
  ["nửa chu vi", "Nửa chu vi là một nửa đường bao. Với hình chữ nhật, đó là một chiều dài cộng một chiều rộng."],
  ["chu vi", "Chu vi là độ dài đi hết một vòng quanh hình."],
  ["diện tích", "Diện tích là phần mặt phẳng nằm bên trong hình, đo bằng ô vuông."],
  ["thể tích", "Thể tích là chỗ mà một hình khối chiếm, đo bằng khối lập phương nhỏ."],
  ["trung bình cộng", "Trung bình cộng là tổng các số chia cho số các số."],
  ["tỉ số", "Tỉ số cho biết số này bằng mấy phần so với số kia."],
  ["tổng", "Tổng là kết quả của phép cộng."],
  ["hiệu", "Hiệu là kết quả của phép trừ, tức là phần hơn kém nhau."],
  ["tích", "Tích là kết quả của phép nhân."],
  ["thương", "Thương là kết quả của phép chia."],
  ["số dư", "Số dư là phần còn lại khi chia không hết, luôn bé hơn số chia."],
  ["số hạng", "Số hạng là các số đem cộng với nhau."],
  ["tử số", "Tử số là số ở trên gạch ngang, cho biết lấy mấy phần."],
  ["mẫu số", "Mẫu số là số ở dưới gạch ngang, cho biết chia thành mấy phần bằng nhau."],
  ["phân số", "Phân số chỉ một số phần bằng nhau lấy ra từ một cái được chia đều."],
  ["phần trăm", "Phần trăm là số phần lấy ra khi chia một cái thành một trăm phần bằng nhau."],
  ["vận tốc", "Vận tốc là quãng đường đi được trong một giờ, một phút hay một giây."],
  ["quãng đường", "Quãng đường là độ dài đã đi được."],
  ["chiều dài", "Chiều dài là cạnh dài hơn của hình chữ nhật."],
  ["chiều rộng", "Chiều rộng là cạnh ngắn hơn của hình chữ nhật."],
  ["chiều cao", "Chiều cao là đoạn kẻ từ đỉnh xuống đáy và vuông góc với đáy."],
  ["đáy", "Đáy là cạnh mà mình kẻ chiều cao xuống đó."],
  ["bán kính", "Bán kính là đoạn nối tâm hình tròn với một điểm trên đường tròn."],
  ["đường kính", "Đường kính đi qua tâm, nối hai điểm trên đường tròn, dài bằng hai bán kính."],
  ["chủ ngữ", "Chủ ngữ là phần cho biết câu đang nói về ai, về cái gì."],
  ["vị ngữ", "Vị ngữ là phần cho biết chủ ngữ làm gì, thế nào hoặc là ai."],
  ["danh từ", "Danh từ là từ chỉ người, vật, con vật, cây cối hay hiện tượng."],
  ["động từ", "Động từ là từ chỉ hoạt động hoặc trạng thái."],
  ["tính từ", "Tính từ là từ chỉ đặc điểm, tính chất như đẹp, cao, hiền."],
];

const UNSURE = "Câu này mình chưa chắc. Con thử hỏi cách khác, hoặc hỏi thầy cô, ba mẹ nhé.";
const one = (say: string, tone: Aside["tone"] = "help"): Aside => ({ lines: [{ say }], tone });

/** Trả lời bằng code cho câu hỏi về một bước. tone "unsure": không hiểu câu hỏi (máy chủ có thể nhờ AI). */
export function askStep(s: State, stepId: Id, text: string): { state: State; aside: Aside } {
  const t = text.normalize("NFC").toLocaleLowerCase("vi").replace(/\s+/g, " ").trim();
  const keep = (aside: Aside) => ({ state: s, aside });
  const safe = screen(text);
  if (safe === "danger") return keep(one(SAFETY_LINE, "danger"));
  if (safe === "private") return keep(one(PRIVATE_LINE));
  const i = s.lesson.steps.findIndex((x) => x.id === stepId), st = s.lesson.steps[i];
  if (!st || i > pendingIndex(s)) return keep(one(UNSURE, "unsure"));
  if (/vì sao|tại sao|sao lại|sao phải|để làm gì/u.test(t)) {
    const r = help(s, stepId, "again"), c = st.board;
    const focus = c && (c.focus ?? c.reveal);
    return c && focus?.length ? { state: r.state, aside: { ...r.aside, board: { use: c.use, focus } } } : r;
  }
  if (/(không|chưa|chả|ko|k) hiểu|khó quá|không biết làm/u.test(t)) return help(s, stepId, "split");
  if (/ví dụ|thí dụ/u.test(t)) return help(s, stepId, "example");
  if (/(^| )vẽ( |$|[.?!])|xem hình/u.test(t)) return help(s, stepId, "draw");
  if (/nói lại|nhắc lại|giảng lại/u.test(t)) return help(s, stepId, "again");
  if (/đáp (số|án)|kết quả|bằng (mấy|bao nhiêu)|ra (mấy|bao nhiêu)|(nói|giải|làm) (luôn|hộ|giúp|giùm)/u.test(t)) return keep(one("Con thử thêm chút nhé. Muốn mình làm mẫu thì bấm “Chỉ mình bước này”."));
  if (/là gì|nghĩa là|là sao|là thế nào/u.test(t)) {
    const hit = GLOSSARY.find(([w]) => t.includes(w));
    if (hit) return keep(one(hit[1]));
  }
  return keep(one(UNSURE, "unsure"));
}
