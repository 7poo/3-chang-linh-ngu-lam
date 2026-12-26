// Hợp đồng dữ liệu của "Lạc giảng bài" (docs/36). Mọi phần (bộ giải, bài soạn sẵn, AI, máy vẽ, màn hình, giọng đọc) nói chuyện qua đây.
// Hai tầng:
//   Lesson (tầng soạn, chỉ ở máy chủ hoặc bản demo): có đáp án.
//   LessonView (tầng gửi cho trình duyệt): số chưa được phép thấy là null và viết "?"; bước sau câu hỏi chưa trả lời thì chưa gửi.
// Không ai được gửi tọa độ, SVG, HTML hay kết quả tự tính. Số chỉ có hai nguồn: trích từ đề, hoặc code tính.

// ---- Tầng soạn ------------------------------------------------------------------------------------------------------

/** Mã: chữ thường không dấu, số, gạch dưới; bắt đầu bằng chữ. */
export type Id = string;
/** Mã của một Num. */
export type Ref = Id;

export type Num = {
  id: Id;
  /** "cm", "m²", "bạn", "quả"... chỉ để viết sau số. */
  unit?: string;
  as?: "decimal" | "fraction" | "mixed";
} & (
  /** Trích từ đề: `quote` phải nằm nguyên văn trong đề (hoặc là hằng số được phép: "3,14"). */
  | { quote: string; value: string }
  /** Code tính từ các mã khác, ví dụ "(a + b) * 2". */
  | { calc: string }
);

/**
 * Chữ có chỗ điền số: "{a}" là số trần, "{a.u}" là số kèm đơn vị. Số viết thẳng trong chữ chỉ được là số có trong đề,
 * hoặc số đếm nhỏ gắn với cách làm (chia 2, nhân 2, 90°).
 */
export type Text = string;

export type Lesson = {
  v: 1;
  /** Mã ổn định để thử và ghi nhật ký, ví dụ "tong-hieu", "chu-vi-chu-nhat". Không chứa chữ của bé. */
  kind: string;
  source: "solver" | "pack" | "ai";
  subject: "toan" | "tieng-viet" | "khoa-hoc" | "su-dia" | "tieng-anh" | "khac";
  /** Tối đa 6 tiếng: "Chu vi mảnh vườn". */
  title: string;
  /** Đề hoặc câu hỏi của bé, nguyên văn. */
  problem: string;
  /** Lạc đọc đề: điều đề cho (tối đa 4 dòng ngắn) và điều đề hỏi. Bài không phải Toán có thể bỏ. */
  given?: Text[];
  wants?: Text;
  nums: Num[];
  boards: Board[];
  steps: Step[];
  /** Câu tóm lại cách làm sau khi xong, tối đa 25 tiếng. */
  recap: Text;
  /** Một đề cùng dạng, số khác, để bé tự làm. Bộ giải phải giải được đề này. */
  twin?: string;
};

export type Step = {
  id: Id;
  /** Tên bước, tối đa 6 tiếng: "Tìm nửa chu vi". */
  title: string;
  /** Lời Lạc nói: tối đa 2 câu, 30 tiếng. */
  say: Text;
  /** Dòng viết vào vở: phép tính, từ khóa. Có thể bỏ. */
  write?: Text;
  board?: BoardCue;
  /** Bé làm gì ở bước này. Tối đa 2 bước liền nhau không có `ask`. */
  ask?: Ask;
  /** Hiện sau khi trả lời đúng (hoặc sau khi được chỉ). */
  after?: { say?: Text; write?: Text; board?: BoardCue };
  /** "Chưa hiểu bước này". Bắt buộc có `again`; nên có đủ. */
  help: {
    /** Giảng lại bằng lời khác, dễ hơn. */
    again: Text;
    /** Chia nhỏ thành 2–3 bước con. */
    split?: Mini[];
    /** Ví dụ khác số, nhỏ hơn, làm trọn vẹn. Không dùng số của đề, không làm lộ đáp số. */
    example?: Mini[];
    /** Một hình khác (khác hình đang dùng) để nhìn ra bước này. */
    draw?: { say: Text; board: BoardCue };
  };
};
export type Mini = { say: Text; write?: Text };

/** Hiện (reveal), chiếu sáng (focus) và phóng to (zoom) các phần tử của một hình. Phần đã hiện thì ở lại. */
export type BoardCue = {
  /** Mã hình trong Lesson.boards. */
  use: Id;
  reveal?: Id[];
  focus?: Id[];
  zoom?: Id[];
};

export type Ask =
  | {
      kind: "number"; prompt: Text; answer: Ref;
      /** Hai gợi ý: lần sai thứ nhất chỉ chỗ, lần thứ hai gần như cầm tay chỉ. KHÔNG chứa đáp số. */
      hints: [Text, Text];
      /** Lỗi hay gặp: bé trả lời đúng bằng giá trị này thì nói câu này thay cho gợi ý. */
      traps?: { calc: string; say: Text }[];
    }
  | {
      kind: "choice"; prompt: Text;
      /** 2–4 lựa chọn, mỗi lựa chọn sai có lời riêng nói vì sao chưa đúng. */
      options: { id: Id; label: Text; say?: Text }[]; answer: Id; hints: [Text, Text];
    }
  /** Bé chạm vào một phần của hình. */
  | { kind: "tap"; prompt: Text; use: Id; targets: Id[]; answer: Id[]; hints: [Text, Text] };

// ---- Hình: 13 loại, máy vẽ theo số ------------------------------------------------------------------------------------
// Ghi sau mỗi loại là các MÃ PHẦN TỬ mà BoardCue được dùng.

export type Board = { id: Id; /** Tả hình bằng lời cho trình đọc màn hình. */ alt: Text } & (
  /**
   * Sơ đồ đoạn thẳng. Mỗi hàng gồm các đoạn nối nhau; độ dài theo `size`.
   * Phần tử: mã hàng, mã đoạn, mã ngoặc.
   */
  | {
      kind: "bars";
      rows: { id: Id; label: string; segs: { id: Id; size: Ref; tag?: Text; dashed?: boolean; /** chia đoạn thành n vạch bằng nhau */ ticks?: Ref }[] }[];
      /** Ngoặc ôm một hoặc nhiều hàng, hoặc vài đoạn. */
      braces?: { id: Id; over: Id[]; tag: Text }[];
    }
  /**
   * Đặt tính. Code tự tính mọi chữ số.
   * Phần tử: "a", "b", "line", "r0" "r1"... (chữ số kết quả, r0 là hàng thấp nhất), "carry0"... (số nhớ), "p0" "p1"... (tích riêng);
   * phép chia: "a", "b", "line", "q0" "q1"... (chữ số thương từ trái sang), "m0"... (số dư sau mỗi lượt, đã hạ chữ số kế tiếp), "rest" (số dư cuối).
   */
  | { kind: "column"; op: "+" | "−" | "×" | ":"; a: Ref; b: Ref }
  /** Phân số. Phần tử: mã từng item, "sign" (dấu giữa các item). */
  | { kind: "fraction"; shape: "bar" | "circle" | "grid100"; items: { id: Id; num: Ref; den: Ref; label?: Text }[]; sign?: string }
  /** Tia số. Phần tử: "axis", mã mark, mã jump. */
  | { kind: "line"; from: Ref; to: Ref; tick: Ref; marks?: { id: Id; at: Ref; label?: Text }[]; jumps?: { id: Id; from: Ref; to: Ref; label?: Text }[] }
  /** Bảng hàng (nghìn, trăm, chục...) hoặc bảng đơn vị đo (km, hm, dam, m...). Phần tử: "head", mã hàng, "<mã hàng>.<số cột từ 0>". */
  | { kind: "places"; cols: string[]; rows: { id: Id; label?: string; cells: Text[] }[] }
  /**
   * Hình phẳng. dims: rectangle a (dài) b (rộng); square a; triangle a (đáy) h (cao), có thể thêm b c; trapezium a (đáy lớn) b (đáy bé) h;
   * parallelogram a h, có thể thêm b; rhombus m n (hai đường chéo); circle r hoặc d; angle deg; segment a (đoạn thẳng, có thể có trung điểm).
   * Phần tử: "outline", "names" (tên đỉnh), "a" "b" "c" "h" "m" "n" "r" "d" "deg" (cạnh/đoạn và số đo của nó), "a2" "b2" (cạnh đối),
   * "right" (dấu góc vuông), "grid" (ô vuông đơn vị), "row" (một hàng ô), "inside" (tô bên trong), "around" (viền chạy quanh),
   * "copy" (tam giác/hình thang thứ hai ghép vào), "cut" (đường cắt ghép), "mid" (trung điểm),
   * "rsq" (chỉ hình tròn: hình vuông có cạnh bằng bán kính, một góc ở tâm; không có số).
   */
  | { kind: "shape"; shape: "rectangle" | "square" | "triangle" | "trapezium" | "parallelogram" | "rhombus" | "circle" | "angle" | "segment"; dims: Partial<Record<"a" | "b" | "c" | "h" | "m" | "n" | "r" | "d" | "deg", Ref>>; names?: string }
  /** Hình khối. Phần tử: "outline", "a" "b" "c", "base" (đáy), "sides" (bốn mặt bên), "layer" (một lớp khối đơn vị), "net" (hình khai triển). */
  | { kind: "solid"; shape: "cube" | "cuboid"; dims: { a: Ref; b?: Ref; c?: Ref } }
  /** Biểu đồ cột. Phần tử: "axis", mã cột. */
  | { kind: "chart"; unit?: string; data: { id: Id; label: string; value: Ref }[] }
  /** Đồng hồ. Phần tử: mã từng đồng hồ. */
  | { kind: "clock"; times: { id: Id; h: Ref; m: Ref; label?: Text }[] }
  /** Đồ vật xếp nhóm. Tối đa 60 món; nhiều hơn phải dùng bars. Phần tử: mã nhóm. */
  | { kind: "items"; icon: ItemIcon; groups: { id: Id; count: Ref; label?: Text; crossed?: Ref }[] }
  /** Câu tiếng Việt/Anh có phần tô. `quote` là đoạn nguyên văn trong `text`, không chồng nhau. Phần tử: "text", mã span. */
  | { kind: "sentence"; text: string; spans: { id: Id; quote: string; role: string }[] }
  /** Sơ đồ ý. chain: nối tiếp; cycle: vòng tròn; timeline: có mốc; web: node đầu ở giữa. Phần tử: mã node. */
  | { kind: "flow"; layout: "chain" | "cycle" | "timeline" | "web"; nodes: { id: Id; text: string; icon?: FlowIcon; time?: string }[] }
  /** Bảng so sánh. Phần tử: "head", mã hàng. */
  | { kind: "table"; cols: string[]; rows: { id: Id; cells: Text[] }[] }
);
export type BoardKind = Board["kind"];

export const ITEM_ICONS = ["cham", "keo", "tao", "but", "vo", "bong", "hoa", "banh", "ghe", "ban"] as const;
export type ItemIcon = (typeof ITEM_ICONS)[number];
/** Hình nhỏ dùng lại cho mọi bài. Thêm bài mới KHÔNG cần thêm hình: thiếu hình thì node chỉ có chữ. */
export const FLOW_ICONS = [
  "mat-troi", "mat-trang", "trai-dat", "may", "mua", "song", "bien", "nui", "gio", "la", "cay", "hat", "re", "hoa", "qua", "nuoc", "lua", "dat", "da",
  "nguoi", "tim", "phoi", "nao", "rang", "da-day", "xuong", "ca", "chim", "bo", "tho", "trung", "sau", "nhong", "buom",
  "sach", "but", "nha", "truong", "co", "ban-do", "la-ban", "thuyen", "vua", "kiem", "luoi", "nam-cham", "bong-den", "pin", "tai", "mat", "loa", "dong-ho",
] as const;
export type FlowIcon = (typeof FLOW_ICONS)[number];

// ---- Tầng gửi cho trình duyệt -------------------------------------------------------------------------------------------

/** Một số trên hình: `s` là chữ để viết ("8", "8 m", "?"), `v` là giá trị để tính tỉ lệ; null khi chưa được thấy. */
export type Val = { s: string; v: number | null };

/** Hình đã điền số. Cùng cấu trúc với Board, chỉ khác: Ref thành Val, Text thành chữ đã điền ("?" ở chỗ chưa được thấy). */
export type BoardView = { id: Id; alt: string } & (
  | {
      kind: "bars";
      /** `w`: bề rộng tương đối 0–1, đã làm tròn hai chữ số (hàng dài nhất là 1); luôn có, kể cả khi số còn giấu. */
      rows: { id: Id; label: string; segs: { id: Id; w: number; tag?: string; dashed?: boolean; ticks?: number }[] }[];
      braces?: { id: Id; over: Id[]; tag: string }[];
    }
  /**
   * `r`, `q`, `carry`, `p`, `m` theo đúng thứ tự mã phần tử (r[0] là hàng thấp nhất; q[0] là chữ số thương đầu tiên).
   * Phần tử chưa hiện thì là "?" . `comma`: số chữ số sau dấu phẩy của a, b, kết quả. `m[i].end`: cột (tính từ trái của a, bắt đầu 0) mà chữ số cuối của m[i] đứng.
   */
  | {
      kind: "column"; op: "+" | "−" | "×" | ":"; a: string; b: string; r: string[]; carry: string[]; p: string[];
      q: string[]; m: { s: string; end: number }[]; comma: { a: number; b: number; r: number };
    }
  | { kind: "fraction"; shape: "bar" | "circle" | "grid100"; items: { id: Id; num: Val; den: Val; label?: string }[]; sign?: string }
  | { kind: "line"; from: number; to: number; tick: number; marks: { id: Id; at: Val; label?: string }[]; jumps: { id: Id; from: Val; to: Val; label?: string }[] }
  | { kind: "places"; cols: string[]; rows: { id: Id; label?: string; cells: string[] }[] }
  /** dims có `v` cho cạnh đã biết; cạnh còn giấu có v null: máy vẽ dùng tỉ lệ chuẩn và viết "?". */
  | { kind: "shape"; shape: Extract<Board, { kind: "shape" }>["shape"]; dims: Partial<Record<"a" | "b" | "c" | "h" | "m" | "n" | "r" | "d" | "deg", Val>>; names?: string }
  | { kind: "solid"; shape: "cube" | "cuboid"; dims: { a: Val; b: Val; c: Val } }
  | { kind: "chart"; unit?: string; data: { id: Id; label: string; value: Val }[] }
  | { kind: "clock"; times: { id: Id; h: Val; m: Val; label?: string }[] }
  | { kind: "items"; icon: ItemIcon; groups: { id: Id; count: Val; label?: string; crossed?: Val }[] }
  | { kind: "sentence"; text: string; spans: { id: Id; quote: string; role: string }[] }
  | { kind: "flow"; layout: "chain" | "cycle" | "timeline" | "web"; nodes: { id: Id; text: string; icon?: FlowIcon; time?: string }[] }
  | { kind: "table"; cols: string[]; rows: { id: Id; cells: string[] }[] }
);

export type AskView =
  | { kind: "number"; prompt: string; unit?: string }
  | { kind: "choice"; prompt: string; options: { id: Id; label: string }[] }
  | { kind: "tap"; prompt: string; use: Id; targets: Id[]; /** số phần cần chạm */ need: number };

export type StepView = {
  id: Id; title: string; say: string; write?: string; board?: BoardCue;
  ask?: AskView;
  /** Có khi bước đã xong: bé tự làm, làm sau gợi ý, hay được chỉ. Bước không có câu hỏi: "read". */
  done?: "alone" | "hinted" | "shown" | "read";
  /** Câu trả lời đúng để viết vào chỗ trống khi đã xong. */
  got?: string;
  after?: { say?: string; write?: string; board?: BoardCue };
  /** Những cách giảng lại có sẵn cho bước này. */
  can: HelpMode[];
};
export type HelpMode = "again" | "split" | "example" | "draw";

export type LessonView = {
  id: string; kind: string; source: Lesson["source"]; subject: Lesson["subject"];
  title: string; problem: string; given: string[]; wants?: string;
  /** code: máy tính lại được mọi số. content: bài soạn sẵn. ai: AI viết, máy chỉ kiểm được một phần. */
  vouch: "code" | "content" | "ai";
  /** Tổng số bước của cả bài, kể cả bước chưa gửi. */
  total: number;
  /** Các bước đã được thấy; bước cuối có thể đang chờ bé trả lời. */
  steps: StepView[];
  boards: BoardView[];
  /** Có khi cả bài đã xong. */
  end?: { recap: string; twin?: string; alone: number; asks: number };
};

/** Trả lời của Lạc cho một câu hỏi thêm hoặc một lần xin giảng lại: vài dòng ngắn, có thể kèm hình. */
export type Aside = { lines: { say: string; write?: string }[]; board?: BoardCue; /** hình mới, nếu câu trả lời cần hình chưa có */ boards?: BoardView[]; tone?: "help" | "unsure" | "danger" };

export type OpenReply =
  | { kind: "lesson"; lesson: LessonView }
  /** Hiểu một phần: hỏi lại đúng một điều. `fill`: chữ đặt sẵn vào ô gõ để bé sửa. */
  | { kind: "clarify"; say: string; choices?: { label: string; text: string }[]; fill?: string }
  /** Không làm được: nói thật, mời cách khác. */
  | { kind: "none"; say: string }
  | { kind: "danger"; say: string };

export type AnswerReply =
  | { ok: true; lesson: LessonView; say?: string }
  /** rung 1, 2: gợi ý. Lần sai thứ ba (hoặc "Chỉ mình") thì bước được chỉ: ok false, shown true, kèm lesson mới. */
  | { ok: false; rung: 1 | 2; say: string }
  | { ok: false; shown: true; say: string; lesson: LessonView }
  /** Không đọc được câu trả lời (không phải số...): không tính là sai. */
  | { ok: false; unread: true; say: string };

/** Cổng mà màn hình dùng. Bản máy chủ gọi /api/tutor; bản demo chạy ngay trong trình duyệt. */
export interface TutorClient {
  /** `slow`: gọi khi máy chủ cần nghĩ lâu (AI). */
  open(text: string, opts?: { signal?: AbortSignal }): Promise<OpenReply>;
  /** value: số/mã lựa chọn/danh sách mã phần tử đã chạm; null là "Chỉ mình bước này". */
  answer(lessonId: string, stepId: Id, value: string | string[] | null): Promise<AnswerReply>;
  help(lessonId: string, stepId: Id, mode: HelpMode): Promise<Aside>;
  /** Hỏi bất cứ điều gì về một bước. */
  ask(lessonId: string, stepId: Id, text: string): Promise<Aside>;
}

/** Một bộ giải: đọc được đề thì trả bài, không chắc thì null. KHÔNG đoán. `ask`: hiểu một phần, cần hỏi lại. */
export type SolveResult = { lesson: Lesson } | { ask: { say: string; choices?: { label: string; text: string }[] } } | null;
export type Solver = { id: string; solve(problem: string): SolveResult };

// ---- Thử số khác trong khung chat (docs/39) -------------------------------------------------------------------------------

export type TryView = { id: Id; problem: string; unit?: string; comma: boolean; slash: boolean; picture: import("./similar.ts").Picture | null };
export type TryReply =
  | { kind: "right" } | { kind: "wrong" }
  | { kind: "over"; right: boolean; answer: string; lines: string[] } // đã chấm rồi (phản hồi trước thất lạc)
  | { kind: "unread"; say: string }
  | { kind: "shown"; answer: string; lines: string[] };
