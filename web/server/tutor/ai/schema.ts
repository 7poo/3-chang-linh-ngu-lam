// Khuôn JSON cho mô hình. Phẳng, mọi trường bắt buộc, không union, không đệ quy: nằm gọn trong giới hạn structured outputs.
// Trường không dùng thì để chuỗi rỗng hoặc mảng rỗng.
export const BOARD_KINDS = ["bars", "shape", "line", "places", "fraction", "items", "sentence", "flow", "table"] as const;
export const SUBJECTS = ["toan", "tieng-viet", "khoa-hoc", "su-dia", "tieng-anh", "khac"] as const;
export const REASONS = ["unsafe", "not_school", "unclear", "need_picture", "nguy"] as const;

const str = { type: "string" };
const bool = { type: "boolean" };
const one = (values: readonly string[]) => ({ type: "string", enum: [...values] });
const list = (items: unknown) => ({ type: "array", items });
const obj = (properties: Record<string, unknown>) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });

const strs = list(str);
const mini = list(obj({ say: str, write: str }));

export const LESSON_SCHEMA = obj({
  status: one(["ok", "cannot"]),
  reason: one(["", ...REASONS]),
  subject: one(SUBJECTS),
  title: str,
  given: strs,
  wants: str,
  nums: list(obj({ id: str, quote: str, value: str, calc: str, unit: str, as: one(["decimal", "fraction", "mixed"]) })),
  final: strs,
  boards: list(obj({
    id: str, kind: one(BOARD_KINDS), style: str, alt: str, text: str, cols: strs,
    items: list(obj({ id: str, group: str, label: str, a: str, b: str, c: str, cells: strs })),
  })),
  steps: list(obj({
    id: str, title: str, say: str, write: str, board: str, reveal: strs, focus: strs,
    ask: one(["", "number", "choice", "tap"]), prompt: str, answer: str, targets: strs, correct: strs,
    options: list(obj({ id: str, label: str, say: str })), hint1: str, hint2: str,
    traps: list(obj({ calc: str, say: str })),
    after_say: str, after_write: str, after_reveal: strs,
    again: str, split: mini, example: mini, draw_say: str, draw_board: str, draw_reveal: strs,
  })),
  recap: str,
  twin: str,
});

export const SOLVE_SCHEMA = obj({ solvable: bool, finals: strs });
export const REVIEW_SCHEMA = obj({ ok: bool, doubt: bool });
export const ASIDE_SCHEMA = obj({ nguy: bool, on_topic: bool, lines: strs });
