// Danh mục tham khảo Toán 3 tập một (Kết nối tri thức), 44 bài. ĐỀ XUẤT CHỜ GIÁO VIÊN DUYỆT.
// Không tuyên bố tương đương chuẩn lớp. Nội dung câu hỏi do dự án tự soạn, không chép sách.
// Sinh từ docs/data/toan3-kntt-t1-templates.csv và báo cáo docs/reports/toan3-ra-soat-giao-trinh.md.
// Không dùng cho xếp bài khi chưa có duyệt (xem docs/21, 19). appReady=true nghĩa là "có thể bật trong bản thử
// sau khi giáo viên duyệt", không phải đã duyệt.

export type CurriculumSkill = "READ" | "MODEL" | "PLAN" | "CALC" | "CHECK";
export type Difficulty = "D1" | "D2" | "D3";
export type AskPhoto = "yes" | "limited" | "no";

export type CalcCheck = { expr: string; value: number };

/** Trường gốc đọc từ CSV; các trường mở rộng (RefinedFields) được thêm ở lớp tinh chỉnh bên dưới. */
type RawLesson = {
  id: string; lesson: number; topic: number; startPage: number;
  focus: string; code: string; concept: string;
  /** Kỹ năng ghi trong CSV. */
  skill: CurriculumSkill;
  /** Kỹ năng đề xuất sau rà soát (khác skill khi CSV lệch định nghĩa ở docs/17). */
  suggestedSkill: CurriculumSkill;
  difficulty: Difficulty;
  question: string; referenceAnswer: string;
  /** Biểu thức số học dùng để tính lại đáp án (+ - * / và ngoặc). Rỗng nếu đáp án không phải số. */
  calc: CalcCheck[];
  foundation: string; commonErrors: string; wordProblem: string;
  /** Mã tiên quyết ghi trong CSV (có thể lệch). */
  csvPrerequisite: string;
  /** Đồ thị tiên quyết đề xuất theo id bài, chỉ trỏ tới bài có số nhỏ hơn. */
  requires: string[];
  appReady: boolean; askPhoto: AskPhoto; note: string;
  lessonUrl: string;
};

export type AnswerSpec =
  | { kind: "number"; value: number }
  | { kind: "number_unit"; value: number; unit: string }
  | { kind: "quotient_remainder"; quotient: number; remainder: number }
  | { kind: "fraction"; numerator: number; denominator: number }
  | { kind: "choice"; value: string; options: string[] }
  | { kind: "verification"; expression: string; product: number; correct: boolean };

export type PlanStep = { id: string; kind: "PLAN" | "CALC"; expr: string; value: number };
export type ExtraSample = { question: string; referenceAnswer: string; calc: CalcCheck[]; needsFigure?: boolean; note?: string };

/** Trường thêm sau rà soát (M1–M12). Tất cả vẫn là đề xuất chờ giáo viên duyệt. */
export type RefinedFields = {
  /** Mã đã tách nhân/chia (M4). `code` gốc được giữ để không phá tham chiếu cũ. */
  codes: string[];
  /** Mã kiến thức nền, suy từ `requires` hoặc ghi đè khi hướng phép tính khác (M3). */
  prerequisiteCodes: string[];
  /** Nhãn kỹ năng tiếng Việt theo kỹ năng đề xuất (M5). */
  skillLabel: string;
  /** Định dạng đáp án có cấu trúc (M10). `referenceAnswer` giữ nguyên chuỗi gốc. */
  answer: AnswerSpec;
  /** Bước chọn phép tính và tính cho mẫu PLAN chỉ có đáp số cuối (M6). */
  planSteps: PlanStep[];
  /** Mẫu bổ sung theo M7, M8, M9, M12. */
  extraSamples: ExtraSample[];
  /** Cần hình, nhiệt kế hoặc thao tác: trả "chưa chấm được" thay vì đoán. */
  needsFigure: boolean;
  /** Các mục M1–M12 đã áp dụng cho bài này. */
  fixes: string[];
};
export type CurriculumLesson = RawLesson & RefinedFields;

export const TOPIC_TITLES: Record<number, string> = {
  1: "Ôn tập và bổ sung", 2: "Bảng nhân, bảng chia", 3: "Làm quen với hình phẳng, hình khối",
  4: "Phép nhân, phép chia trong phạm vi 1 000 (1)", 5: "Đơn vị đo độ dài, khối lượng, dung tích, nhiệt độ",
  6: "Phép nhân, phép chia trong phạm vi 1 000 (2)", 7: "Ôn tập học kì 1",
};
export const CURRICULUM_STATUS = "proposed_pending_teacher_review" as const;
export const MISSING_VOLUMES = ["Toán 3 tập hai"] as const;

const rawLessons: RawLesson[] = [
  {
    "id": "k3t1-01",
    "lesson": 1,
    "topic": 1,
    "startPage": 6,
    "focus": "Cấu tạo và so sánh số đến nghìn",
    "code": "PLACE_VALUE",
    "concept": "Giá trị theo hàng",
    "skill": "READ",
    "suggestedSkill": "READ",
    "difficulty": "D1",
    "question": "Chữ số 6 trong 364 có giá trị bao nhiêu?",
    "referenceAnswer": "60",
    "calc": [
      {
        "expr": "6*10",
        "value": 60
      }
    ],
    "foundation": "Đọc, viết số đến 1 000; hàng trăm, chục, đơn vị",
    "commonErrors": "Lẫn giá trị với chữ số (nói 6 thay vì 60); sai khi có chữ số 0",
    "wordProblem": "Hạn chế: chủ yếu câu hỏi trực tiếp về số, ít lời văn",
    "csvPrerequisite": "",
    "requires": [],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Cần khái niệm PLACE_VALUE mới trong 17; không phải phép tính",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-1-on-tap-va-bo-sung-1534/bai-1-on-tap-cac-so-den-1-000-5222.html"
  },
  {
    "id": "k3t1-02",
    "lesson": 2,
    "topic": 1,
    "startPage": 9,
    "focus": "Cộng và trừ trong miền 0–1000",
    "code": "SUB_REGROUP",
    "concept": "Trừ có mượn",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D2",
    "question": "Tính 42 − 16.",
    "referenceAnswer": "26",
    "calc": [
      {
        "expr": "42-16",
        "value": 26
      }
    ],
    "foundation": "Cộng trừ trong 100, ý nghĩa hàng chục",
    "commonErrors": "Quên mượn; lấy số bé trừ số lớn ở từng hàng (6−2 thay vì mượn)",
    "wordProblem": "Có: bớt/tặng, nhận thêm (CHANGE, PART)",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-01"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Đã có mẫu CHANGE/TAKE_END và SUB_REGROUP ở 17",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-1-on-tap-va-bo-sung-1534/bai-2-on-tap-phep-cong-phep-tru-trong-pham-vi-1-000-5233.html"
  },
  {
    "id": "k3t1-03",
    "lesson": 3,
    "topic": 1,
    "startPage": 11,
    "focus": "Quan hệ giữa các thành phần cộng trừ",
    "code": "ADD_UNKNOWN",
    "concept": "Số hạng chưa biết",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D2",
    "question": "Số nào cộng 18 được 45?",
    "referenceAnswer": "27",
    "calc": [
      {
        "expr": "45-18",
        "value": 27
      }
    ],
    "foundation": "Quan hệ cộng trừ; ý nghĩa số chưa biết",
    "commonErrors": "Lấy 45+18 thay vì 45−18; không đảo phép tính",
    "wordProblem": "Có: tìm lúc đầu/phần còn thiếu (TAKE_START, MISSING)",
    "csvPrerequisite": "SUB_REGROUP",
    "requires": [
      "k3t1-02"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Ở 17 là PART/MISSING, CHANGE/TAKE_START. Thiếu số trừ, số bị trừ chưa biết ở CSV",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-1-on-tap-va-bo-sung-1534/bai-3-tim-thanh-phan-trong-phep-cong-phep-tru-5234.html"
  },
  {
    "id": "k3t1-04",
    "lesson": 4,
    "topic": 1,
    "startPage": 14,
    "focus": "Nhân chia với 2 và 5",
    "code": "MULT_5",
    "concept": "Các nhóm năm",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Tính 5 × 7.",
    "referenceAnswer": "35",
    "calc": [
      {
        "expr": "5*7",
        "value": 35
      }
    ],
    "foundation": "Ý nghĩa nhóm bằng nhau, bảng nhân chia 2 và 5",
    "commonErrors": "Nhầm 5×7 với 5+7; quên bảng",
    "wordProblem": "Có: GROUP/TOTAL, SHARE",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-01"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "CSV chỉ có một phép nhân; bảng 2 và phép chia 2, 5 chưa có mẫu riêng",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-1-on-tap-va-bo-sung-1534/bai-4-on-tap-bang-nhan-2-5-bang-chia-25-5261.html"
  },
  {
    "id": "k3t1-05",
    "lesson": 5,
    "topic": 1,
    "startPage": 16,
    "focus": "Nhân chia với 3",
    "code": "MULT_3",
    "concept": "Các nhóm ba",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Tính 3 × 8.",
    "referenceAnswer": "24",
    "calc": [
      {
        "expr": "3*8",
        "value": 24
      }
    ],
    "foundation": "Bảng nhân 3; nhóm bằng nhau",
    "commonErrors": "Nhớ sai tích gần nhau (3×7, 3×8)",
    "wordProblem": "Có: GROUP/TOTAL, SHARE",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-04"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Chia cho 3 chưa có mẫu",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-1-on-tap-va-bo-sung-1534/bai-5-bang-nhan-3-bang-chia-3-5262.html"
  },
  {
    "id": "k3t1-06",
    "lesson": 6,
    "topic": 1,
    "startPage": 19,
    "focus": "Nhân chia với 4",
    "code": "DIV_4",
    "concept": "Chia trong bảng bốn",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Tính 32 : 4.",
    "referenceAnswer": "8",
    "calc": [
      {
        "expr": "32/4",
        "value": 8
      }
    ],
    "foundation": "Bảng chia 4 từ bảng nhân 4",
    "commonErrors": "Nhầm chia với trừ; không dùng phép nhân ngược",
    "wordProblem": "Có: GROUP/SHARE, COUNT",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-05"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Mã DIV_4 nhưng bài dạy cả nhân và chia 4",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-1-on-tap-va-bo-sung-1534/bai-6-bang-nhan-4-bang-chia-4-5263.html"
  },
  {
    "id": "k3t1-07",
    "lesson": 7,
    "topic": 1,
    "startPage": 21,
    "focus": "Nhớ lại hình và đại lượng",
    "code": "LENGTH_SUM",
    "concept": "Độ dài đường gấp khúc",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Hai đoạn liên tiếp dài 8 cm và 7 cm. Đường gấp khúc dài bao nhiêu?",
    "referenceAnswer": "15 cm",
    "calc": [
      {
        "expr": "8+7",
        "value": 15
      }
    ],
    "foundation": "Cộng số đo cùng đơn vị; đường gấp khúc",
    "commonErrors": "Quên ghi đơn vị; không nhận ra đường gấp khúc là tổng các đoạn",
    "wordProblem": "Có nhưng cần hình hoặc mô tả đoạn thẳng",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-02"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Đáp án có đơn vị; cần chuẩn hóa chuỗi (số + đơn vị)",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-1-on-tap-va-bo-sung-1534/bai-7-on-tap-hinh-hoc-va-do-luong-5264.html"
  },
  {
    "id": "k3t1-08",
    "lesson": 8,
    "topic": 1,
    "startPage": 24,
    "focus": "Tổng hợp kiến thức đầu năm",
    "code": "PART_MISSING",
    "concept": "Tìm phần còn thiếu",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D2",
    "question": "Có 27 bút gồm 9 bút đỏ và số còn lại màu xanh. Tìm số bút xanh.",
    "referenceAnswer": "18",
    "calc": [
      {
        "expr": "27-9",
        "value": 18
      }
    ],
    "foundation": "Tìm phần còn thiếu trong tổng",
    "commonErrors": "Cộng thay vì trừ; lẫn số tổng với số phần",
    "wordProblem": "Có: PART/MISSING",
    "csvPrerequisite": "ADD_UNKNOWN",
    "requires": [
      "k3t1-03"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Bài luyện tập chung nên còn nhiều dạng khác không có trong CSV",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-1-on-tap-va-bo-sung-1534/bai-8-luyen-tap-chung-5266.html"
  },
  {
    "id": "k3t1-09",
    "lesson": 9,
    "topic": 2,
    "startPage": 28,
    "focus": "Nhân chia với 6",
    "code": "MULT_6",
    "concept": "Các nhóm sáu",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Tính 6 × 8.",
    "referenceAnswer": "48",
    "calc": [
      {
        "expr": "6*8",
        "value": 48
      }
    ],
    "foundation": "Bảng nhân 6, quan hệ với bảng nhân 3",
    "commonErrors": "Nhớ sai 6×7, 6×8; đếm cách cộng dồn dễ sai",
    "wordProblem": "Có: GROUP/TOTAL, SHARE, COUNT",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-06"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Chia cho 6 chưa có mẫu",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-2-bang-nhan-bang-chia-1547/bai-9-bang-nhan-6-bang-chia-6-5269.html"
  },
  {
    "id": "k3t1-10",
    "lesson": 10,
    "topic": 2,
    "startPage": 31,
    "focus": "Nhân chia với 7",
    "code": "DIV_7",
    "concept": "Chia trong bảng bảy",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Tính 56 : 7.",
    "referenceAnswer": "8",
    "calc": [
      {
        "expr": "56/7",
        "value": 8
      }
    ],
    "foundation": "Bảng chia 7 từ bảng nhân 7",
    "commonErrors": "Nhớ sai 7×8=56; nhầm 56:7 với 56:8",
    "wordProblem": "Có: GROUP/SHARE, COUNT",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-09"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Mã DIV_7; không có mẫu nhân 7 trong CSV",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-2-bang-nhan-bang-chia-1547/bai-10-bang-nhan-7-bang-chia-7-5270.html"
  },
  {
    "id": "k3t1-11",
    "lesson": 11,
    "topic": 2,
    "startPage": 33,
    "focus": "Nhân chia với 8",
    "code": "MULT_8",
    "concept": "Các nhóm tám",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Tính 8 × 9.",
    "referenceAnswer": "72",
    "calc": [
      {
        "expr": "8*9",
        "value": 72
      }
    ],
    "foundation": "Bảng nhân 8",
    "commonErrors": "Nhớ sai 8×7, 8×9",
    "wordProblem": "Có: GROUP/TOTAL",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-10"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Chia cho 8 chưa có mẫu",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-2-bang-nhan-bang-chia-1547/bai-11-bang-nhan-8-bang-chia-8-6566.html"
  },
  {
    "id": "k3t1-12",
    "lesson": 12,
    "topic": 2,
    "startPage": 36,
    "focus": "Nhân chia với 9",
    "code": "DIV_9",
    "concept": "Chia trong bảng chín",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Tính 54 : 9.",
    "referenceAnswer": "6",
    "calc": [
      {
        "expr": "54/9",
        "value": 6
      }
    ],
    "foundation": "Bảng chia 9 từ bảng nhân 9",
    "commonErrors": "Nhầm 9×6 với 9×7; không dùng quy luật tổng chữ số",
    "wordProblem": "Có: GROUP/SHARE, COUNT",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-11"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Mã DIV_9; không có mẫu nhân 9",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-2-bang-nhan-bang-chia-1547/bai-12-bang-nhan-chia-9-bang-chia-9-6567.html"
  },
  {
    "id": "k3t1-13",
    "lesson": 13,
    "topic": 2,
    "startPage": 39,
    "focus": "Ẩn số trong phép nhân chia",
    "code": "FACTOR_UNKNOWN",
    "concept": "Thừa số chưa biết",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D2",
    "question": "Số nào nhân 7 được 42?",
    "referenceAnswer": "6",
    "calc": [
      {
        "expr": "42/7",
        "value": 6
      }
    ],
    "foundation": "Quan hệ nhân chia; số chưa biết",
    "commonErrors": "Nhân thay vì chia (42×7); viết sai vị trí ẩn",
    "wordProblem": "Có: GROUP/COUNT, SHARE dạng ẩn ở số nhóm hoặc số mỗi nhóm",
    "csvPrerequisite": "DIV_7",
    "requires": [
      "k3t1-03",
      "k3t1-12"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Chưa có mẫu số bị chia chưa biết (? : 6 = 7)",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-2-bang-nhan-bang-chia-1547/bai-13-tim-thanh-phan-trong-phep-nhan-phep-chia-6624.html"
  },
  {
    "id": "k3t1-14",
    "lesson": 14,
    "topic": 2,
    "startPage": 42,
    "focus": "Chia thành phần bằng nhau",
    "code": "UNIT_FRACTION",
    "concept": "Một phần của hình",
    "skill": "READ",
    "suggestedSkill": "READ",
    "difficulty": "D1",
    "question": "Chia đều một tờ giấy thành 4 phần và tô một phần. Viết phần đã tô dưới dạng phân số.",
    "referenceAnswer": "1/4",
    "calc": [
      {
        "expr": "1/4",
        "value": 0.25
      }
    ],
    "foundation": "Chia hình thành các phần bằng nhau; ký hiệu 1/n",
    "commonErrors": "Đếm số phần đã tô thay vì tổng số phần; viết 4/1",
    "wordProblem": "Hạn chế: cần hình chia phần",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-06"
    ],
    "appReady": false,
    "askPhoto": "no",
    "note": "Cần hình hoặc sơ đồ; đáp án phân số cần chuẩn hóa. Chỉ nên làm câu chữ (một phần mấy của số nhóm) sau",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-2-bang-nhan-bang-chia-1547/bai-14-mot-phan-may-6627.html"
  },
  {
    "id": "k3t1-15",
    "lesson": 15,
    "topic": 2,
    "startPage": 46,
    "focus": "Củng cố bảng tính",
    "code": "GROUP_COUNT",
    "concept": "Số nhóm bằng nhau",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D1",
    "question": "Xếp 36 bút vào các hộp, mỗi hộp 6 bút. Cần mấy hộp?",
    "referenceAnswer": "6",
    "calc": [
      {
        "expr": "36/6",
        "value": 6
      }
    ],
    "foundation": "Chia số nhóm bằng nhau (đo bằng)",
    "commonErrors": "Nhân thay vì chia; kết quả không đúng đơn vị (hộp, không phải bút)",
    "wordProblem": "Có: GROUP/COUNT",
    "csvPrerequisite": "MULT_6",
    "requires": [
      "k3t1-12",
      "k3t1-13"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Mã MULT_6 nhưng câu hỏi là chia 36:6",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-2-bang-nhan-bang-chia-1547/bai-15-luyen-tap-chung-6628.html"
  },
  {
    "id": "k3t1-16",
    "lesson": 16,
    "topic": 3,
    "startPage": 49,
    "focus": "Vị trí điểm trên đoạn",
    "code": "MIDPOINT",
    "concept": "Điểm ở giữa và cách đều",
    "skill": "CHECK",
    "suggestedSkill": "CHECK",
    "difficulty": "D2",
    "question": "M nằm giữa A và B, AM dài 4 cm, MB dài 5 cm. M có là trung điểm AB không?",
    "referenceAnswer": "Không vì AM khác MB",
    "calc": [],
    "foundation": "Điểm nằm giữa, hai đoạn bằng nhau",
    "commonErrors": "Chỉ kiểm điểm ở giữa mà không kiểm hai đoạn bằng nhau",
    "wordProblem": "Không: cần hình",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-07"
    ],
    "appReady": false,
    "askPhoto": "no",
    "note": "Đáp án là câu có lý do; cần trắc nghiệm có cấu trúc. Chưa bật",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-3-lam-quen-voi-hinh-phang-hinh-khoi-2006/bai-16-diem-o-giua-trung-diem-cua-doan-thang-6653.html"
  },
  {
    "id": "k3t1-17",
    "lesson": 17,
    "topic": 3,
    "startPage": 52,
    "focus": "Đặc điểm đường tròn và hình tròn",
    "code": "RADIUS",
    "concept": "Bán kính",
    "skill": "READ",
    "suggestedSkill": "READ",
    "difficulty": "D1",
    "question": "O là tâm hình tròn, A nằm trên đường tròn đó. Đoạn OA gọi là gì?",
    "referenceAnswer": "Bán kính",
    "calc": [],
    "foundation": "Hình tròn, tâm O, bán kính, đường kính",
    "commonErrors": "Lẫn bán kính với đường kính; nhầm đoạn nối hai điểm bất kỳ",
    "wordProblem": "Không: cần hình",
    "csvPrerequisite": "",
    "requires": [],
    "appReady": false,
    "askPhoto": "no",
    "note": "Hỏi định nghĩa đơn thuần; chưa bật",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-3-lam-quen-voi-hinh-phang-hinh-khoi-2006/bai-17-hinh-tron-tam-ban-kinh-duong-kinh-cua-hinh-tron-6657.html"
  },
  {
    "id": "k3t1-18",
    "lesson": 18,
    "topic": 3,
    "startPage": 54,
    "focus": "Nhận dạng góc",
    "code": "RIGHT_ANGLE",
    "concept": "Góc vuông",
    "skill": "CHECK",
    "suggestedSkill": "CHECK",
    "difficulty": "D1",
    "question": "Hai kim đồng hồ lúc đúng 3 giờ tạo góc nhỏ là góc gì?",
    "referenceAnswer": "Góc vuông",
    "calc": [],
    "foundation": "Góc, góc vuông và góc không vuông; liên hệ êke",
    "commonErrors": "Dựa vào hướng hình thay vì độ mở; không biết kiểm bằng êke",
    "wordProblem": "Không: cần hình hoặc đồng hồ",
    "csvPrerequisite": "",
    "requires": [],
    "appReady": false,
    "askPhoto": "no",
    "note": "Câu mẫu dùng đồng hồ lúc 3 giờ nên ngầm cần đọc đồng hồ",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-3-lam-quen-voi-hinh-phang-hinh-khoi-2006/bai-18-goc-goc-vuong-goc-khong-vuong-6697.html"
  },
  {
    "id": "k3t1-19",
    "lesson": 19,
    "topic": 3,
    "startPage": 56,
    "focus": "Phân biệt tam giác và các tứ giác",
    "code": "SQUARE",
    "concept": "Nhận dạng hình vuông",
    "skill": "CHECK",
    "suggestedSkill": "CHECK",
    "difficulty": "D2",
    "question": "Tứ giác có bốn góc vuông và bốn cạnh bằng nhau là hình gì?",
    "referenceAnswer": "Hình vuông",
    "calc": [],
    "foundation": "Đặc điểm cạnh và góc của tam giác, tứ giác, chữ nhật, vuông",
    "commonErrors": "Cho mọi hình có 4 cạnh là hình vuông; quên điều kiện góc vuông",
    "wordProblem": "Hạn chế: có thể hỏi bằng mô tả chữ",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-18"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Mẫu CSV chỉ kiểm hình vuông, chưa phủ tam giác/tứ giác",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-3-lam-quen-voi-hinh-phang-hinh-khoi-2006/bai-19-hinh-tam-giac-hinh-tu-giac-hinh-chu-nhat-hinh-vuong-6705.html"
  },
  {
    "id": "k3t1-20",
    "lesson": 20,
    "topic": 3,
    "startPage": 61,
    "focus": "Dùng dụng cụ dựng hình",
    "code": "DRAW_CIRCLE",
    "concept": "Chọn dụng cụ vẽ",
    "skill": "PLAN",
    "suggestedSkill": "CHECK",
    "difficulty": "D1",
    "question": "Để vẽ đường tròn tâm O, em chọn thước thẳng hay compa?",
    "referenceAnswer": "Compa",
    "calc": [],
    "foundation": "Dụng cụ vẽ: compa, thước, êke",
    "commonErrors": "Dùng thước vẽ đường tròn; nhầm tâm với điểm trên đường tròn",
    "wordProblem": "Không: thực hành, cần thao tác",
    "csvPrerequisite": "RADIUS",
    "requires": [
      "k3t1-17"
    ],
    "appReady": false,
    "askPhoto": "no",
    "note": "Chọn dụng cụ là kiểm lựa chọn, không phải PLAN theo 17 (nên là CHECK)",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-3-lam-quen-voi-hinh-phang-hinh-khoi-2006/bai-20-thuc-hanh-ve-goc-vuong-ve-duong-tron-hinh-vuong-hinh-chu-nhat-va-ve-trang-tri-6706.html"
  },
  {
    "id": "k3t1-21",
    "lesson": 21,
    "topic": 3,
    "startPage": 63,
    "focus": "So sánh hai loại khối hộp",
    "code": "CUBE",
    "concept": "Đặc điểm khối lập phương",
    "skill": "READ",
    "suggestedSkill": "READ",
    "difficulty": "D1",
    "question": "Một khối lập phương có bao nhiêu mặt?",
    "referenceAnswer": "6",
    "calc": [],
    "foundation": "Khối lập phương, khối hộp chữ nhật: mặt, cạnh, đỉnh",
    "commonErrors": "Lẫn mặt, cạnh, đỉnh; nhầm số mặt khối hộp với khối lập phương",
    "wordProblem": "Không: cần hình khối",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-19"
    ],
    "appReady": false,
    "askPhoto": "no",
    "note": "Đếm 6 mặt của khối lập phương là nhớ kiến thức",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-3-lam-quen-voi-hinh-phang-hinh-khoi-2006/bai-21-khoi-lap-phuong-khoi-hop-chu-nhat-6758.html"
  },
  {
    "id": "k3t1-22",
    "lesson": 22,
    "topic": 3,
    "startPage": 65,
    "focus": "Ôn hình phẳng và khối",
    "code": "RECTANGLE",
    "concept": "Đặc điểm hình chữ nhật",
    "skill": "CHECK",
    "suggestedSkill": "CHECK",
    "difficulty": "D1",
    "question": "Hình chữ nhật có mấy góc vuông?",
    "referenceAnswer": "4",
    "calc": [],
    "foundation": "Ôn hình phẳng và khối",
    "commonErrors": "Cho hình chữ nhật có 2 góc vuông; nhầm hình vuông và hình chữ nhật",
    "wordProblem": "Không: cần hình",
    "csvPrerequisite": "SQUARE",
    "requires": [
      "k3t1-19",
      "k3t1-21"
    ],
    "appReady": false,
    "askPhoto": "no",
    "note": "Bài luyện tập chung có nhiều dạng hơn CSV",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-3-lam-quen-voi-hinh-phang-hinh-khoi-2006/bai-22-luyen-tap-chung-6760.html"
  },
  {
    "id": "k3t1-23",
    "lesson": 23,
    "topic": 4,
    "startPage": 67,
    "focus": "Nhân hai chữ số với một chữ số",
    "code": "MUL_2D",
    "concept": "Nhân số hai chữ số",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D2",
    "question": "Tính 24 × 3.",
    "referenceAnswer": "72",
    "calc": [
      {
        "expr": "24*3",
        "value": 72
      }
    ],
    "foundation": "Nhân số hai chữ số với số một chữ số, có nhớ",
    "commonErrors": "Quên cộng số nhớ; nhân từng hàng nhưng sai vị trí",
    "wordProblem": "Có: GROUP/TOTAL với số lớn hơn",
    "csvPrerequisite": "MULT_3",
    "requires": [
      "k3t1-02",
      "k3t1-05"
    ],
    "appReady": true,
    "askPhoto": "yes",
    "note": "Trong phạm vi 100 đến 1 000: nên tách ngưỡng 100 và 1 000 trong evaluator",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-4-phep-nhan-phep-chia-trong-pham-vi-1000-2027/bai-23-nhan-so-co-hai-chu-so-voi-so-co-mot-chu-so-6762.html"
  },
  {
    "id": "k3t1-24",
    "lesson": 24,
    "topic": 4,
    "startPage": 70,
    "focus": "Tăng theo hệ số",
    "code": "SCALE_UP",
    "concept": "Gấp một số lên nhiều lần",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D1",
    "question": "Lan có 6 hạt, An có số hạt gấp 4 lần Lan. An có mấy hạt?",
    "referenceAnswer": "24",
    "calc": [
      {
        "expr": "6*4",
        "value": 24
      }
    ],
    "foundation": "Gấp một số lên nhiều lần; khác với cộng thêm",
    "commonErrors": "Cộng 6+4 thay vì nhân; nhầm với phép gấp thêm đơn vị",
    "wordProblem": "Có: gấp một số lên n lần",
    "csvPrerequisite": "DIV_4",
    "requires": [
      "k3t1-12"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "CSV ghi tiên quyết DIV_4 là chưa hợp (cần phép nhân). Cần mẫu SCALE/UP mới",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-4-phep-nhan-phep-chia-trong-pham-vi-1000-2027/bai-24-gap-mot-so-len-mot-so-lan-6794.html"
  },
  {
    "id": "k3t1-25",
    "lesson": 25,
    "topic": 4,
    "startPage": 72,
    "focus": "Thương và phần dư",
    "code": "DIV_REM",
    "concept": "Thương và số dư",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D2",
    "question": "Chia 26 cho 4 được thương và số dư nào?",
    "referenceAnswer": "Thương 6 dư 2",
    "calc": [
      {
        "expr": "4*6+2",
        "value": 26
      }
    ],
    "foundation": "Phép chia có dư; số dư nhỏ hơn số chia",
    "commonErrors": "Số dư lớn hơn hoặc bằng số chia; quên viết số dư; viết thương sai",
    "wordProblem": "Có: chia đồ vật còn dư",
    "csvPrerequisite": "DIV_4",
    "requires": [
      "k3t1-06",
      "k3t1-12"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "17 hiện từ chối chia có dư. Cần hai quan sát: thương, số dư",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-4-phep-nhan-phep-chia-trong-pham-vi-1000-2027/bai-25-phep-chia-het-phep-chia-co-du-6798.html"
  },
  {
    "id": "k3t1-26",
    "lesson": 26,
    "topic": 4,
    "startPage": 75,
    "focus": "Chia số hai chữ số",
    "code": "DIV_2D",
    "concept": "Chia số hai chữ số",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D2",
    "question": "Tính 84 : 4.",
    "referenceAnswer": "21",
    "calc": [
      {
        "expr": "84/4",
        "value": 21
      }
    ],
    "foundation": "Chia số hai chữ số cho một chữ số",
    "commonErrors": "Chia sai khi chữ số hàng chục nhỏ hơn số chia; quên số 0 ở thương",
    "wordProblem": "Có: GROUP/SHARE số lớn",
    "csvPrerequisite": "DIV_4",
    "requires": [
      "k3t1-06"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "Cần evaluator chia nhiều chữ số",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-4-phep-nhan-phep-chia-trong-pham-vi-1000-2027/bai-26-chia-so-co-hai-chu-so-cho-so-co-mot-chu-so-6800.html"
  },
  {
    "id": "k3t1-27",
    "lesson": 27,
    "topic": 4,
    "startPage": 79,
    "focus": "Giảm theo hệ số",
    "code": "SCALE_DOWN",
    "concept": "Giảm một số theo số lần",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D1",
    "question": "Giảm 36 đi 4 lần thì được bao nhiêu?",
    "referenceAnswer": "9",
    "calc": [
      {
        "expr": "36/4",
        "value": 9
      }
    ],
    "foundation": "Giảm một số đi nhiều lần; khác với bớt đi",
    "commonErrors": "Trừ 36−4 thay vì chia; lẫn với 'giảm đi 4 đơn vị'",
    "wordProblem": "Có: giảm đi n lần",
    "csvPrerequisite": "DIV_4",
    "requires": [
      "k3t1-24",
      "k3t1-26"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "Cần mẫu SCALE/DOWN; phân biệt ngôn ngữ 'đi n lần' và 'đi n'",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-4-phep-nhan-phep-chia-trong-pham-vi-1000-2027/bai-27-giam-mot-so-di-mot-so-lan-6801.html"
  },
  {
    "id": "k3t1-28",
    "lesson": 28,
    "topic": 4,
    "startPage": 81,
    "focus": "Giải tình huống có hai phép tính",
    "code": "MORE_TOTAL",
    "concept": "Tìm phần thứ hai rồi tìm tổng",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D3",
    "question": "An có 8 bút, Hà nhiều hơn An 3 bút. Hai bạn có tất cả bao nhiêu bút?",
    "referenceAnswer": "19",
    "calc": [
      {
        "expr": "8+3+8",
        "value": 19
      }
    ],
    "foundation": "Bài toán hai bước: tìm đại lượng trung gian rồi cộng",
    "commonErrors": "Cộng ngay hai số trong đề (8+3) bỏ bước tìm phần thứ hai",
    "wordProblem": "Có: nhiều hơn/ít hơn rồi tổng",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-02",
      "k3t1-03"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "D3; cần mẫu COMPOSE/MORE_TOTAL và chấm từng bước s1, s2",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-4-phep-nhan-phep-chia-trong-pham-vi-1000-2027/bai-28-bai-toan-giai-bang-hai-buoc-tinh-6802.html"
  },
  {
    "id": "k3t1-29",
    "lesson": 29,
    "topic": 4,
    "startPage": 83,
    "focus": "Vận dụng nhân chia đến trăm",
    "code": "TOTAL_TAKE",
    "concept": "Gộp nhóm rồi bớt",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D3",
    "question": "Có 4 túi, mỗi túi 7 viên bi. Cho bạn 5 viên. Còn lại mấy viên?",
    "referenceAnswer": "23",
    "calc": [
      {
        "expr": "4*7-5",
        "value": 23
      }
    ],
    "foundation": "Nhân chia đến 100 trong bài toán hai bước",
    "commonErrors": "Làm sai thứ tự: bớt 5 trước rồi nhân; nhầm đại lượng",
    "wordProblem": "Có: TOTAL_TAKE và biến thể",
    "csvPrerequisite": "DIV_7",
    "requires": [
      "k3t1-02",
      "k3t1-12"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "Đã có mẫu COMPOSE/TOTAL_TAKE ở 17 nhưng phạm vi nhân chia 100 chưa duyệt",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-4-phep-nhan-phep-chia-trong-pham-vi-1000-2027/bai-29-luyen-tap-chung-6804.html"
  },
  {
    "id": "k3t1-30",
    "lesson": 30,
    "topic": 5,
    "startPage": 85,
    "focus": "Độ dài theo mm",
    "code": "CM_MM",
    "concept": "Đổi xăng-ti-mét sang mi-li-mét",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "3 cm bằng bao nhiêu mm?",
    "referenceAnswer": "30 mm",
    "calc": [
      {
        "expr": "3*10",
        "value": 30
      }
    ],
    "foundation": "1 cm = 10 mm; một lần đổi đơn vị",
    "commonErrors": "Nhầm 1 cm = 100 mm; đổi ngược nhân chia",
    "wordProblem": "Có nhưng cần chuẩn hóa đơn vị",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-07"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Cần hệ đổi đơn vị trong evaluator",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-5-mot-so-don-vi-do-do-dai-khoi-luong-dung-tich-nhiet-do-2028/bai-30-mi-li-met-6805.html"
  },
  {
    "id": "k3t1-31",
    "lesson": 31,
    "topic": 5,
    "startPage": 87,
    "focus": "Khối lượng theo g",
    "code": "MASS_G",
    "concept": "Cộng khối lượng",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Hai gói nặng 120 g và 50 g. Tổng khối lượng là bao nhiêu?",
    "referenceAnswer": "170 g",
    "calc": [
      {
        "expr": "120+50",
        "value": 170
      }
    ],
    "foundation": "Gam; cộng khối lượng cùng đơn vị",
    "commonErrors": "Lẫn g với kg; quên đơn vị",
    "wordProblem": "Có: cộng, trừ khối lượng",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-02"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Chưa có kg trong tập 1 CSV; chuẩn hóa đơn vị",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-5-mot-so-don-vi-do-do-dai-khoi-luong-dung-tich-nhiet-do-2028/bai-31-gam-8550.html"
  },
  {
    "id": "k3t1-32",
    "lesson": 32,
    "topic": 5,
    "startPage": 89,
    "focus": "Dung tích theo ml",
    "code": "VOLUME_ML",
    "concept": "Phần nước còn lại",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D1",
    "question": "Có 250 ml nước, rót ra 100 ml. Còn bao nhiêu?",
    "referenceAnswer": "150 ml",
    "calc": [
      {
        "expr": "250-100",
        "value": 150
      }
    ],
    "foundation": "Mi-li-lít; dung tích",
    "commonErrors": "Lẫn ml với l; trừ sai khi có mượn",
    "wordProblem": "Có: rót, đổ, còn lại",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-02"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Dạng giống CHANGE/TAKE_END có đơn vị",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-5-mot-so-don-vi-do-do-dai-khoi-luong-dung-tich-nhiet-do-2028/bai-32-mi-li-lit-8580.html"
  },
  {
    "id": "k3t1-33",
    "lesson": 33,
    "topic": 5,
    "startPage": 91,
    "focus": "Đọc nhiệt độ theo °C",
    "code": "TEMP_C",
    "concept": "So sánh nhiệt độ",
    "skill": "CHECK",
    "suggestedSkill": "CHECK",
    "difficulty": "D1",
    "question": "Nhiệt độ nào cao hơn, 27 °C hay 31 °C?",
    "referenceAnswer": "31 °C",
    "calc": [],
    "foundation": "Nhiệt độ, nhiệt kế, so sánh số",
    "commonErrors": "Hiểu nhiệt độ lớn hơn thì lạnh hơn; chưa đọc được vạch",
    "wordProblem": "Hạn chế: cần hình nhiệt kế",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-01"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Câu mẫu chỉ so sánh hai số, không kiểm đọc nhiệt kế",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-5-mot-so-don-vi-do-do-dai-khoi-luong-dung-tich-nhiet-do-2028/bai-33-nhiet-do-don-vi-do-nhiet-do-8581.html"
  },
  {
    "id": "k3t1-34",
    "lesson": 34,
    "topic": 5,
    "startPage": 93,
    "focus": "Chọn và dùng dụng cụ đo",
    "code": "UNIT_CHOICE",
    "concept": "Chọn đơn vị đo",
    "skill": "MODEL",
    "suggestedSkill": "CHECK",
    "difficulty": "D1",
    "question": "Đo lượng nước trong thìa, chọn ml hay g?",
    "referenceAnswer": "ml",
    "calc": [],
    "foundation": "Phân biệt đại lượng và đơn vị phù hợp",
    "commonErrors": "Chọn g cho nước; chọn cm cho khối lượng",
    "wordProblem": "Hạn chế: thực hành",
    "csvPrerequisite": "",
    "requires": [
      "k3t1-30",
      "k3t1-31",
      "k3t1-32",
      "k3t1-33"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Chọn đơn vị là CHECK theo 17, CSV ghi MODEL",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-5-mot-so-don-vi-do-do-dai-khoi-luong-dung-tich-nhiet-do-2028/bai-34-thuc-hanh-va-trai-nghiem-voi-cac-don-vi-mi-li-met-gam-mi-li-lit-do-c-8582.html"
  },
  {
    "id": "k3t1-35",
    "lesson": 35,
    "topic": 5,
    "startPage": 95,
    "focus": "Luyện so sánh các đại lượng",
    "code": "MIX_LENGTH",
    "concept": "So sánh độ dài khác đơn vị",
    "skill": "CHECK",
    "suggestedSkill": "CHECK",
    "difficulty": "D2",
    "question": "Đoạn 4 cm hay đoạn 38 mm dài hơn?",
    "referenceAnswer": "4 cm",
    "calc": [
      {
        "expr": "40-38",
        "value": 2
      }
    ],
    "foundation": "So sánh đại lượng khác đơn vị bằng đổi",
    "commonErrors": "So sánh số 4 và 38 không đổi đơn vị",
    "wordProblem": "Có: so sánh độ dài khác đơn vị",
    "csvPrerequisite": "CM_MM",
    "requires": [
      "k3t1-30"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Cần đổi về cùng đơn vị rồi so sánh",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-5-mot-so-don-vi-do-do-dai-khoi-luong-dung-tich-nhiet-do-2028/bai-35-luyen-tap-chung-8583.html"
  },
  {
    "id": "k3t1-36",
    "lesson": 36,
    "topic": 6,
    "startPage": 97,
    "focus": "Nhân ba chữ số với một chữ số",
    "code": "MUL_3D",
    "concept": "Nhân số ba chữ số",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D2",
    "question": "Tính 126 × 3.",
    "referenceAnswer": "378",
    "calc": [
      {
        "expr": "126*3",
        "value": 378
      }
    ],
    "foundation": "Nhân số ba chữ số với một chữ số có nhớ",
    "commonErrors": "Quên số nhớ ở hàng chục; sai vị trí hàng trăm",
    "wordProblem": "Có: GROUP/TOTAL phạm vi 1 000",
    "csvPrerequisite": "MUL_2D",
    "requires": [
      "k3t1-23"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "Vượt phạm vi 100 của 17",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-6-phep-nhan-phep-chia-trong-pham-vi-1000-2493/bai-36-nhan-so-co-ba-chu-so-voi-so-co-mot-chu-so-8584.html"
  },
  {
    "id": "k3t1-37",
    "lesson": 37,
    "topic": 6,
    "startPage": 99,
    "focus": "Chia số ba chữ số",
    "code": "DIV_3D",
    "concept": "Chia số ba chữ số",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D2",
    "question": "Tính 648 : 3.",
    "referenceAnswer": "216",
    "calc": [
      {
        "expr": "648/3",
        "value": 216
      }
    ],
    "foundation": "Chia số ba chữ số cho một chữ số",
    "commonErrors": "Bỏ sót chữ số 0 trong thương; chia sai khi dư giữa chừng",
    "wordProblem": "Có: GROUP/SHARE phạm vi 1 000",
    "csvPrerequisite": "DIV_2D",
    "requires": [
      "k3t1-26"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "Vượt phạm vi 100 của 17",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-6-phep-nhan-phep-chia-trong-pham-vi-1000-2493/bai-37-chia-so-co-ba-chu-so-cho-so-co-mot-chu-so-8585.html"
  },
  {
    "id": "k3t1-38",
    "lesson": 38,
    "topic": 6,
    "startPage": 104,
    "focus": "Thứ tự thực hiện phép tính",
    "code": "ORDER",
    "concept": "Ưu tiên phép tính",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D2",
    "question": "Trong 18 + 4 × 5 cần tính phép nào trước?",
    "referenceAnswer": "4 × 5",
    "calc": [
      {
        "expr": "4*5",
        "value": 20
      },
      {
        "expr": "18+4*5",
        "value": 38
      }
    ],
    "foundation": "Thứ tự thực hiện phép tính (nhân chia trước, cộng trừ sau)",
    "commonErrors": "Tính từ trái sang phải; bỏ quy tắc nhân trước",
    "wordProblem": "Hạn chế: biểu thức, không phải lời văn",
    "csvPrerequisite": "DIV_4",
    "requires": [
      "k3t1-23",
      "k3t1-26"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "CSV ghi tiên quyết DIV_4 là chưa hợp",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-6-phep-nhan-phep-chia-trong-pham-vi-1000-2493/bai-38-bieu-thuc-so-tinh-gia-tri-cua-bieu-thuc-so-8586.html"
  },
  {
    "id": "k3t1-39",
    "lesson": 39,
    "topic": 6,
    "startPage": 109,
    "focus": "Đối chiếu hai lượng theo số lần",
    "code": "RATIO",
    "concept": "Tìm số lần",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D1",
    "question": "Một dây dài 35 cm, dây kia dài 7 cm. Dây dài gấp mấy lần dây ngắn?",
    "referenceAnswer": "5 lần",
    "calc": [
      {
        "expr": "35/7",
        "value": 5
      }
    ],
    "foundation": "So sánh số lớn gấp mấy lần số bé",
    "commonErrors": "Trừ 35−7 thay vì chia; hiểu 'gấp' là cộng",
    "wordProblem": "Có: tìm số lần",
    "csvPrerequisite": "DIV_7",
    "requires": [
      "k3t1-12",
      "k3t1-26"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "Khác SCALE_UP vì biết cả hai lượng",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-6-phep-nhan-phep-chia-trong-pham-vi-1000-2493/bai-39-so-sanh-so-lon-gap-may-lan-so-be-8587.html"
  },
  {
    "id": "k3t1-40",
    "lesson": 40,
    "topic": 6,
    "startPage": 111,
    "focus": "Vận dụng nhân chia đến nghìn",
    "code": "MUL_SUM",
    "concept": "Gấp lên rồi cộng",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D3",
    "question": "Tổ A có 12 quyển vở. Số vở tổ B gấp 3 lần tổ A. Hai tổ có tất cả mấy quyển?",
    "referenceAnswer": "48",
    "calc": [
      {
        "expr": "12*3+12",
        "value": 48
      }
    ],
    "foundation": "Vận dụng gấp lên rồi cộng",
    "commonErrors": "Nhầm 'gấp 3 lần' là cộng 3; chỉ tìm một bước",
    "wordProblem": "Có: COMPOSE hai bước",
    "csvPrerequisite": "MUL_2D",
    "requires": [
      "k3t1-24",
      "k3t1-02"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "Số trong mẫu nhỏ hơn 100 dù đề mục nói đến nghìn",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chu-de-6-phep-nhan-phep-chia-trong-pham-vi-1000-2493/bai-40-luyen-tap-chung-8588.html"
  },
  {
    "id": "k3t1-41",
    "lesson": 41,
    "topic": 7,
    "startPage": 113,
    "focus": "Ôn nhân chia nhiều phạm vi",
    "code": "CHECK_DIV",
    "concept": "Kiểm phép chia bằng phép nhân",
    "skill": "CHECK",
    "suggestedSkill": "CHECK",
    "difficulty": "D2",
    "question": "Bạn viết 168 : 4 = 42. Dùng phép nhân để kiểm tra.",
    "referenceAnswer": "42 × 4 = 168, đúng",
    "calc": [
      {
        "expr": "42*4",
        "value": 168
      }
    ],
    "foundation": "Kiểm tra phép chia bằng phép nhân",
    "commonErrors": "Kiểm bằng phép chia lại; quên so sánh với số bị chia",
    "wordProblem": "Hạn chế: kiểm cách làm",
    "csvPrerequisite": "DIV_2D",
    "requires": [
      "k3t1-26",
      "k3t1-37"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Đáp án là câu; cần dạng chọn cấu trúc",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chuong-7-on-tap-hoc-ki-1-2494/bai-41-on-tap-phep-nhan-phep-chia-trong-pham-vi-100-1000-8589.html"
  },
  {
    "id": "k3t1-42",
    "lesson": 42,
    "topic": 7,
    "startPage": 116,
    "focus": "Ôn giá trị biểu thức",
    "code": "PARENTHESES",
    "concept": "Biểu thức có ngoặc",
    "skill": "CALC",
    "suggestedSkill": "CALC",
    "difficulty": "D2",
    "question": "Tính (30 + 6) : 4.",
    "referenceAnswer": "9",
    "calc": [
      {
        "expr": "(30+6)/4",
        "value": 9
      }
    ],
    "foundation": "Giá trị biểu thức có ngoặc",
    "commonErrors": "Bỏ qua ngoặc, tính 6:4 trước; sai thứ tự",
    "wordProblem": "Hạn chế: biểu thức",
    "csvPrerequisite": "ORDER",
    "requires": [
      "k3t1-38"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Cần evaluator biểu thức an toàn",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chuong-7-on-tap-hoc-ki-1-2494/bai-42-on-tap-bieu-thuc-so-8590.html"
  },
  {
    "id": "k3t1-43",
    "lesson": 43,
    "topic": 7,
    "startPage": 118,
    "focus": "Ôn đo lường và hình",
    "code": "HALF_SEGMENT",
    "concept": "Độ dài từ đầu đoạn tới trung điểm",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D2",
    "question": "M là trung điểm AB dài 18 cm. AM dài bao nhiêu?",
    "referenceAnswer": "9 cm",
    "calc": [
      {
        "expr": "18/2",
        "value": 9
      }
    ],
    "foundation": "Trung điểm: chia đoạn thành hai phần bằng nhau; chia đôi",
    "commonErrors": "Lấy 18−2 thay vì chia 2; không biết trung điểm cách đều hai đầu",
    "wordProblem": "Có nhưng cần mô tả hình",
    "csvPrerequisite": "MIDPOINT",
    "requires": [
      "k3t1-16",
      "k3t1-26"
    ],
    "appReady": false,
    "askPhoto": "limited",
    "note": "Câu mẫu đủ chữ; hỏi nhận biết riêng với tính toán",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chuong-7-on-tap-hoc-ki-1-2494/bai-43-on-tap-hinh-hoc-va-do-luong-8591.html"
  },
  {
    "id": "k3t1-44",
    "lesson": 44,
    "topic": 7,
    "startPage": 120,
    "focus": "Tổng hợp cuối học kỳ",
    "code": "SHARE_REMAINING",
    "concept": "Bớt rồi chia đều",
    "skill": "PLAN",
    "suggestedSkill": "PLAN",
    "difficulty": "D3",
    "question": "Có 45 quả, để riêng 9 quả, số còn lại chia đều vào 6 rổ. Mỗi rổ mấy quả?",
    "referenceAnswer": "6",
    "calc": [
      {
        "expr": "(45-9)/6",
        "value": 6
      }
    ],
    "foundation": "Bớt rồi chia đều; ôn tổng hợp",
    "commonErrors": "Chia 45 thay vì bớt 9 trước; bỏ bước",
    "wordProblem": "Có: COMPOSE hai bước",
    "csvPrerequisite": "MULT_6",
    "requires": [
      "k3t1-28",
      "k3t1-29",
      "k3t1-41"
    ],
    "appReady": false,
    "askPhoto": "yes",
    "note": "Bài ôn chung; CSV chỉ một dạng. Tiên quyết nên là phép chia 6",
    "lessonUrl": "https://www.sgkvn.com/lop-3-9/ket-noi-tri-thuc-voi-cuoc-song-3/chuong-7-on-tap-hoc-ki-1-2494/bai-44-on-tap-chung-8592.html"
  }
] as RawLesson[];

// ---- Lớp tinh chỉnh sau rà soát (docs/reports/toan3-ra-soat-giao-trinh.md, M1–M12) ----
// Không sửa dữ liệu gốc từ CSV: mọi chỉnh sửa nằm ở đây để đối chiếu được. Đề xuất chờ giáo viên duyệt.

export const SKILL_LABELS: Record<CurriculumSkill, string> = {
  READ: "Đọc, nhận biết", MODEL: "Lập mô hình tình huống", PLAN: "Chọn phép tính",
  CALC: "Tính kết quả", CHECK: "Kiểm tra, chọn đúng",
};

/** M11: signals từ khóa (ví dụ "geometry") ồn, chỉ làm gợi ý tìm kiếm, không dùng để xếp loại hay chọn bài. */
export const SIGNALS_ADVISORY = "hint_only_not_for_classification" as const;

// M4: tách mã nhân và chia. Bài dạy cả hai chiều.
const SPLIT_CODES: Record<string, string[]> = {
  "k3t1-04": ["MUL_2", "MUL_5", "DIV_2", "DIV_5"], "k3t1-05": ["MUL_3", "DIV_3"],
  "k3t1-06": ["MUL_4", "DIV_4"], "k3t1-09": ["MUL_6", "DIV_6"], "k3t1-10": ["MUL_7", "DIV_7"],
  "k3t1-11": ["MUL_8", "DIV_8"], "k3t1-12": ["MUL_9", "DIV_9"],
};

// M1–M3: tiên quyết đúng hướng phép tính. requires chỉ đổi khi cần (bài 44 thêm chia 6 qua bảng 6 và 9).
const REQUIRES_OVERRIDE: Record<string, string[]> = { "k3t1-44": ["k3t1-09", "k3t1-12", "k3t1-28", "k3t1-29", "k3t1-41"] };
const PREREQ_CODES_OVERRIDE: Record<string, string[]> = {
  "k3t1-13": ["MUL_7", "DIV_7"], // số nhân chưa biết dùng chia ngược (M3)
  "k3t1-15": ["MUL_6", "DIV_6"], // 36 : 6, trước ghi MULT_6 (M3)
  "k3t1-24": ["MUL_9"],          // gấp lên cần bảng nhân, trước ghi DIV_4 (M1)
  "k3t1-38": ["MUL_2D", "DIV_2D"], // thứ tự phép tính, trước ghi DIV_4 (M2)
  "k3t1-44": ["MUL_6", "DIV_6"], // bớt rồi chia 6 (M3)
};

const FIX_TAGS: Record<string, string[]> = {
  "k3t1-04": ["M4"], "k3t1-05": ["M4"], "k3t1-06": ["M4"], "k3t1-09": ["M4"], "k3t1-10": ["M4"], "k3t1-11": ["M4"], "k3t1-12": ["M4"],
  "k3t1-07": ["M10"], "k3t1-13": ["M3", "M6"], "k3t1-14": ["M10"], "k3t1-15": ["M3", "M6"], "k3t1-16": ["M10"],
  "k3t1-18": ["M12"], "k3t1-19": ["M9"], "k3t1-20": ["M5"], "k3t1-24": ["M1", "M6"], "k3t1-25": ["M10"],
  "k3t1-27": ["M6"], "k3t1-28": ["M6"], "k3t1-29": ["M6"], "k3t1-03": ["M6"],
  "k3t1-30": ["M10"], "k3t1-31": ["M10"], "k3t1-32": ["M10"], "k3t1-33": ["M7"], "k3t1-34": ["M5"],
  "k3t1-38": ["M2"], "k3t1-39": ["M6"], "k3t1-40": ["M6", "M8"], "k3t1-41": ["M10"], "k3t1-43": ["M6"],
  "k3t1-44": ["M3", "M6"], "k3t1-08": ["M6"],
};

const NEEDS_FIGURE = new Set(["k3t1-14", "k3t1-16", "k3t1-17", "k3t1-18", "k3t1-19", "k3t1-20", "k3t1-21", "k3t1-22", "k3t1-33", "k3t1-34"]);

// M6: bước chọn phép tính (PLAN) cho mẫu chỉ có đáp số cuối. Giá trị là biểu thức đúng của bước.
const PLAN_STEPS: Record<string, PlanStep[]> = {
  "k3t1-03": [{ id: "p1", kind: "PLAN", expr: "45 − 18", value: 27 }],
  "k3t1-08": [{ id: "p1", kind: "PLAN", expr: "27 − 9", value: 18 }],
  "k3t1-13": [{ id: "p1", kind: "PLAN", expr: "42 : 7", value: 6 }],
  "k3t1-15": [{ id: "p1", kind: "PLAN", expr: "36 : 6", value: 6 }],
  "k3t1-24": [{ id: "p1", kind: "PLAN", expr: "6 × 4", value: 24 }],
  "k3t1-27": [{ id: "p1", kind: "PLAN", expr: "36 : 4", value: 9 }],
  "k3t1-28": [{ id: "p1", kind: "PLAN", expr: "8 + 3", value: 11 }, { id: "p2", kind: "PLAN", expr: "11 + 8", value: 19 }],
  "k3t1-29": [{ id: "p1", kind: "PLAN", expr: "4 × 7", value: 28 }, { id: "p2", kind: "PLAN", expr: "28 − 5", value: 23 }],
  "k3t1-39": [{ id: "p1", kind: "PLAN", expr: "35 : 7", value: 5 }],
  "k3t1-40": [{ id: "p1", kind: "PLAN", expr: "12 × 3", value: 36 }, { id: "p2", kind: "PLAN", expr: "36 + 12", value: 48 }],
  "k3t1-43": [{ id: "p1", kind: "PLAN", expr: "18 : 2", value: 9 }],
  "k3t1-44": [{ id: "p1", kind: "PLAN", expr: "45 − 9", value: 36 }, { id: "p2", kind: "PLAN", expr: "36 : 6", value: 6 }],
};

// M7, M8, M9, M12: mẫu bổ sung. Tự soạn, chờ giáo viên duyệt; không chép sách.
const EXTRA_SAMPLES: Record<string, ExtraSample[]> = {
  "k3t1-18": [{ question: "Góc chữ L của êke là góc gì: góc vuông hay góc không vuông?", referenceAnswer: "Góc vuông", calc: [], needsFigure: true, note: "M12: thay mẫu đồng hồ, không cần đọc giờ" }],
  "k3t1-19": [
    { question: "Hình có ba cạnh và ba góc là hình gì?", referenceAnswer: "Hình tam giác", calc: [], note: "M9" },
    { question: "Tứ giác có bốn góc vuông, hai cạnh dài bằng nhau và hai cạnh ngắn bằng nhau là hình gì?", referenceAnswer: "Hình chữ nhật", calc: [], note: "M9" },
  ],
  "k3t1-33": [{ question: "Nhiệt kế chỉ vạch 28 °C. Nhiệt độ là bao nhiêu độ C?", referenceAnswer: "28 °C", calc: [], needsFigure: true, note: "M7: đọc nhiệt kế cần hình" }],
  "k3t1-40": [{ question: "Tổ A có 120 quyển vở. Số vở tổ B gấp 3 lần tổ A. Hai tổ có tất cả mấy quyển?", referenceAnswer: "480", calc: [{ expr: "120*3+120", value: 480 }], note: "M8: số trên 100" }],
};

const CHOICE: Record<string, { value: string; options: string[] }> = {
  "k3t1-17": { value: "Bán kính", options: ["Bán kính", "Đường kính"] },
  "k3t1-18": { value: "Góc vuông", options: ["Góc vuông", "Góc không vuông"] },
  "k3t1-19": { value: "Hình vuông", options: ["Hình vuông", "Hình chữ nhật", "Hình tam giác"] },
  "k3t1-20": { value: "Compa", options: ["Thước thẳng", "Compa"] },
  "k3t1-33": { value: "31 °C", options: ["27 °C", "31 °C"] },
  "k3t1-34": { value: "ml", options: ["ml", "g"] },
  "k3t1-35": { value: "4 cm", options: ["4 cm", "38 mm"] },
  "k3t1-38": { value: "4 × 5", options: ["18 + 4", "4 × 5"] },
  "k3t1-16": { value: "Không", options: ["Có", "Không"] },
};
const UNIT_ANSWERS: Record<string, [number, string]> = {
  "k3t1-07": [15, "cm"], "k3t1-30": [30, "mm"], "k3t1-31": [170, "g"], "k3t1-32": [150, "ml"],
  "k3t1-39": [5, "lần"], "k3t1-43": [9, "cm"],
};

function answerSpec(id: string, ref: string): AnswerSpec {
  if (id === "k3t1-14") return { kind: "fraction", numerator: 1, denominator: 4 };
  if (id === "k3t1-25") return { kind: "quotient_remainder", quotient: 6, remainder: 2 };
  if (id === "k3t1-41") return { kind: "verification", expression: "42 × 4", product: 168, correct: true };
  const u = UNIT_ANSWERS[id];
  if (u) return { kind: "number_unit", value: u[0], unit: u[1] };
  const c = CHOICE[id];
  if (c) return { kind: "choice", value: c.value, options: c.options };
  if (/^\d+$/.test(ref)) return { kind: "number", value: Number(ref) };
  return { kind: "choice", value: ref, options: [ref] };
}

function refine(l: RawLesson): CurriculumLesson {
  return {
    ...l,
    requires: REQUIRES_OVERRIDE[l.id] ?? l.requires,
    codes: SPLIT_CODES[l.id] ?? [l.code],
    prerequisiteCodes: [], // điền ở bước 2, cần danh sách đã tinh chỉnh
    skillLabel: SKILL_LABELS[l.suggestedSkill],
    answer: answerSpec(l.id, l.referenceAnswer),
    planSteps: PLAN_STEPS[l.id] ?? [],
    extraSamples: EXTRA_SAMPLES[l.id] ?? [],
    needsFigure: NEEDS_FIGURE.has(l.id),
    fixes: FIX_TAGS[l.id] ?? [],
  };
}

const refined = rawLessons.map(refine);
for (const l of refined) {
  l.prerequisiteCodes = PREREQ_CODES_OVERRIDE[l.id] ??
    [...new Set(l.requires.flatMap((r) => refined.find((x) => x.id === r)?.codes ?? []))];
}

/** Danh sách bài (giữ tên export cũ). appReady vẫn là cờ ứng viên chờ giáo viên duyệt, không bật rộng. */
export const lessons: CurriculumLesson[] = refined;

export const byId = (id: string) => lessons.find((l) => l.id === id);
export const appReadyLessons = () => lessons.filter((l) => l.appReady);
