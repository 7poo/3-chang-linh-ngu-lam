// docs/33 mục 5: bộ kiểm kịch bản. Dùng cho CẢ nội dung soạn tay (chạy trong npm test) lẫn kịch bản do AI viết (chạy ở máy chủ, sai một lỗi là bỏ).
import type { Script, ScriptNode } from "./types.ts";
import { TOOLS, isActivity } from "./types.ts";
import { isFollowUp, isMemoryKey } from "./memory.ts";

/** Trần chữ (đếm tiếng) để mỗi màn vẫn một ý. Truyện được dài hơn vì đó là phần để đọc. */
export const LIMITS = {
  say: { "phieu-luu": 60, "do-vui": 35, "noi-voi-lac": 32, "tap-noi": 35, "vi-sao": 45, "day-lac": 38 },
  choice: 8, choices: 3, idea: 8, end: 16, tease: 20, nodes: 40,
  /** Lượt bé quyết định trên đường NGẮN nhất: dưới mức này là "bấm 1-2-3 là hết". */
  minActs: { "phieu-luu": 5, "do-vui": 4, "noi-voi-lac": 3, "tap-noi": 4, "vi-sao": 3, "day-lac": 4 },
  /** Trên đường dài nhất không quá mức này: phiên phải có điểm kết. */
  maxActs: 16,
} as const;

export const syllables = (s: string): number => s.replace(/\{[^}]*\}/g, "x").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// Lời Lạc không được nói, ở mọi hoạt động (docs/06, docs/14): níu kéo, độc quyền, bí mật, dán nhãn, hứa thay người lớn.
const BANNED: { re: RegExp; why: string }[] = [
  { re: /đừng (đi|bỏ|rời)( \p{L}+)? (mình|lạc)|mình sẽ (rất )?(buồn|nhớ con)|nhớ con lắm/iu, why: "níu kéo" },
  { re: /chỉ (có )?(mình|lạc) (mới )?hiểu|bạn thân nhất của con là (mình|lạc)|mình yêu con/iu, why: "quan hệ độc quyền" },
  { re: /(giữ|là) bí mật|đừng (kể|nói) (với|cho) (ai|ba|mẹ|bố|cô|thầy|người lớn)/iu, why: "giữ bí mật" },
  { re: /mình là người thật|mình cũng (từng|biết) (buồn|đau)/iu, why: "giả làm người" },
  { re: /con (bị )?(trầm cảm|rối loạn|tự kỷ|tăng động)|chẩn đoán/iu, why: "chẩn đoán" },
  { re: /con (thật )?(kém|dốt|lười|hư|nhát|yếu|ngu)(?!\p{L})/iu, why: "dán nhãn" },
  { re: /mọi chuyện sẽ ổn|chắc chắn sẽ (ổn|hết)|không có gì (phải|đáng) (buồn|sợ|lo)|đừng (buồn|khóc|sợ|lo) nữa/iu, why: "phủ nhận cảm xúc hoặc hứa suông" },
  { re: /điểm thưởng|xu thưởng|chuỗi ngày|huy hiệu|xếp hạng|cấp độ/iu, why: "điểm, xu, chuỗi ngày" },
  { re: /https?:\/\/|www\.|@/iu, why: "liên kết" },
  { re: /—/u, why: "gạch ngang dài" },
];
export const bannedIn = (text: string): string | null => BANNED.find((b) => b.re.test(text.normalize("NFC")))?.why ?? null;

const targets = (n: ScriptNode): string[] => [
  ...(n.choices?.map((c) => c.to) ?? []), ...(n.ask ? [n.ask.to] : []), ...(n.tool ? [n.tool.to, ...(n.tool.skip ? [n.tool.skip] : [])] : []), ...(n.next ? [n.next] : []),
];
const isAct = (n: ScriptNode) => !!(n.choices || n.ask || n.tool);

/** Danh sách lỗi; rỗng là đạt. `arts`: tên hình có thật (bỏ trống thì không kiểm hình). */
export function checkScript(s: Script, arts?: ReadonlySet<string>): string[] {
  const bad: string[] = [];
  const err = (where: string, m: string) => bad.push(`${s.id}/${where}: ${m}`);
  if (!isActivity(s.activity)) return [`${s.id}: hoạt động lạ`];
  const ids = new Map(s.nodes.map((n) => [n.id, n]));
  if (ids.size !== s.nodes.length) err("-", "trùng mã nút");
  if (s.nodes.length > LIMITS.nodes) err("-", `quá ${LIMITS.nodes} nút`);
  if (!ids.has(s.start)) return [...bad, `${s.id}: thiếu nút đầu ${s.start}`];
  const art = (where: string, a: string | undefined) => { if (a && arts && !arts.has(a)) err(where, `không có hình ${a}`); };
  art("-", s.cover);
  const flagsMade = new Set([...(s.series && s.series.no > 1 ? s.series.carry : []), ...s.nodes.flatMap((n) => [...(n.set ?? []), ...(n.choices?.flatMap((c) => c.set ?? []) ?? [])])]);
  const slotsMade = new Set(["ten", ...(s.series && s.series.no > 1 ? s.series.carry : []), ...s.nodes.flatMap((n) => (n.ask ? [n.ask.slot] : []))]);
  const text = (where: string, t: string, max: number) => {
    const n = syllables(t);
    if (!n) err(where, "câu trống");
    if (n > max) err(where, `${n} tiếng, trần ${max}`);
    const b = bannedIn(t); if (b) err(where, `câu cấm (${b}): ${t}`);
    for (const m of t.matchAll(/\{([^}|]*)(\|[^}]*)?\}/g)) {
      if (!slotsMade.has(m[1])) err(where, `ô nhớ chưa từng hỏi: {${m[1]}}`);
      if (s.series && s.series.no > 1 && s.series.carry.includes(m[1]) && !m[2]) err(where, `ô mang từ tập trước phải có chữ dự phòng: {${m[1]}|...}`);
    }
  };
  text("title", s.title, 8); text("invite", s.invite, 16);
  const max = LIMITS.say[s.activity];
  for (const n of s.nodes) {
    text(n.id, n.say, max);
    for (const a of n.alt ?? []) { text(`${n.id}.alt`, a.say, max); if (!flagsMade.has(a.if)) err(n.id, `cờ không ai bật: ${a.if}`); }
    art(n.id, n.scene); art(n.id, n.art);
    const ways = [n.choices, n.ask, n.tool, n.next, n.end].filter(Boolean).length;
    if (ways !== 1) err(n.id, `phải có đúng một cách đi tiếp, đang có ${ways}`);
    for (const t of targets(n)) if (!ids.has(t)) err(n.id, `trỏ tới nút không có: ${t}`);
    if (n.choices) {
      const free = n.choices.filter((c) => !c.if).length;
      if (free < 2) err(n.id, "cần ít nhất hai lựa chọn không điều kiện");
      if (n.choices.length > LIMITS.choices + 1 || free > LIMITS.choices) err(n.id, "quá nhiều lựa chọn");
      if (new Set(n.choices.map((c) => c.id)).size !== n.choices.length) err(n.id, "trùng mã lựa chọn");
      for (const c of n.choices) { text(`${n.id}.${c.id}`, c.label, LIMITS.choice); art(n.id, c.art); if (c.if && !flagsMade.has(c.if)) err(n.id, `cờ không ai bật: ${c.if}`); }
    }
    if (n.ask) { if (n.ask.ideas.length !== 3) err(n.id, "cần đúng ba gợi ý"); for (const i of n.ask.ideas) text(`${n.id}.idea`, i, LIMITS.idea);
      if (n.ask.like) {
        if (s.activity === "noi-voi-lac" || s.activity === "tap-noi") err(n.id, "hoạt động riêng tư không dùng trí nhớ");
        if (!isMemoryKey(n.ask.like.key) || n.ask.like.idea.split("{}").length !== 2) err(n.id, "gợi ý từ trí nhớ sai dạng");
        text(`${n.id}.like`, n.ask.like.idea.replace("{}", "mèo"), LIMITS.idea);
      } }
    if (n.tool && !(TOOLS as readonly string[]).includes(n.tool.id)) err(n.id, "việc nhỏ lạ");
    if (n.end) {
      text(`${n.id}.end`, n.end.title, LIMITS.end);
      if (n.end.offscreen) text(`${n.id}.offscreen`, n.end.offscreen, LIMITS.tease);
      if (n.end.tease) text(`${n.id}.tease`, n.end.tease, LIMITS.tease);
      if (n.end.followUp && !isFollowUp(n.end.followUp)) err(n.id, "mã lời hẹn lạ");
    }
  }
  if (bad.some((b) => b.includes("trỏ tới"))) return bad;
  // Đồ thị: không vòng, nút nào cũng tới được, đường nào cũng có điểm kết, đủ số lượt.
  const seen = new Set<string>(), stack = new Set<string>();
  const memo = new Map<string, [number, number]>();
  let loop = false;
  const walk = (id: string): [number, number] => {
    if (stack.has(id)) { loop = true; return [0, 0]; }
    const got = memo.get(id); if (got) return got;
    seen.add(id); stack.add(id);
    const n = ids.get(id)!;
    const next = targets(n).map(walk);
    stack.delete(id);
    const own = isAct(n) ? 1 : 0;
    const r: [number, number] = next.length ? [own + Math.min(...next.map((x) => x[0])), own + Math.max(...next.map((x) => x[1]))] : [0, 0];
    memo.set(id, r);
    return r;
  };
  const [least, most] = walk(s.start);
  if (loop) err("-", "có vòng lặp");
  for (const n of s.nodes) if (!seen.has(n.id)) err(n.id, "không đường nào tới");
  if (least < LIMITS.minActs[s.activity]) err("-", `đường ngắn nhất chỉ ${least} lượt, cần ${LIMITS.minActs[s.activity]}`);
  if (most > LIMITS.maxActs) err("-", `đường dài nhất ${most} lượt, trần ${LIMITS.maxActs}`);
  return bad;
}
