// docs/38 "Mưu": luật một dòng, và thứ rơi xuống cho kiểu hứng (đúng luật hay không, kèm một dòng giải thích).
import type { Brain } from "../lac/contract.ts";
import { isWordGroup, WORD_GROUPS, type WordGroup } from "./words.ts";
import { int, pickOne, shuffle, type Seeded } from "./rng.ts";

/** `why`: một dòng giải thích khi bé chọn nhầm (và cho ví dụ đầu trò). */
export type Option = { label: string; ok: boolean; why: string };
export type Round = { ask: string; options: Option[] };

/** Luật gọn trong một dòng. */
export function ruleLine(b: Brain, kind?: string): string {
  switch (b.t) {
    case "luat":
      if (kind === "bat") return "Chạm phân số từ bé đến lớn";
      return ({
        chia_het: `Chỉ hứng số chia hết cho ${b.n}`, boi: `Chỉ hứng bội của ${b.n}`, chan_le: `Chỉ hứng số ${b.n % 2 === 0 ? "chẵn" : "lẻ"}`,
        lon_hon: `Chỉ hứng số lớn hơn ${b.n}`, phan_so: `Chỉ hứng phân số lớn hơn 1/${b.n}`, tong_bang: `Hứng cho vừa đúng ${b.n}, dư là đổ`,
      })[b.rule];
    case "tinh": {
      const table = b.table ? ` (bảng ${b.op === "chia" ? "chia" : "nhân"} ${b.table})` : "";
      if (kind === "bat") return `Ghép cặp: chạm hai số đúng đề${table}`;
      return `Chọn cổng ra đúng đích${b.table ? ` (bảng ${b.table})` : ""}`;
    }
    case "day": return kind === "bat" ? "Chạm từ bé đến lớn" : "Lấy đủ quà rồi tới cờ, né cá sấu";
    case "tu": return `Chỉ hứng từ chỉ ${WORD_GROUPS[(isWordGroup(b.group) ? b.group : "con_vat") as WordGroup].name}`;
    case "duong": return `Vẽ đường lấy đủ ${b.pick} món rồi về đích`;
    case "suy_luan": return "Đọc manh mối, tìm đúng thủ phạm";
    case "mat_ma": return "Đoán đúng dãy hình bí mật";
    case "can": return "Tìm món khác cân";
  }
}

/** Lấy `n` giá trị khác nhau từ một kho sinh, né các giá trị cấm. */
function distinct(n: number, make: () => number, avoid: number[] = []): number[] {
  const out = new Set<number>();
  for (let i = 0; out.size < n && i < 200; i++) {
    const v = make();
    if (!avoid.includes(v)) out.add(v);
  }
  for (let v = 1; out.size < n; v++) if (!avoid.includes(v)) out.add(v);
  return [...out];
}

function luat(s: Seeded, b: Extract<Brain, { t: "luat" }>, level: number, count: number, right: number): Round {
  const n = b.n;
  if (b.rule === "tong_bang") {
    const a = int(s, 1, n - 1), want = n - a;
    const others = distinct(count - 1, () => Math.max(1, rand01(s) ? want + pickOne(s, [-3, -2, -1, 1, 2, 3, 10]) : int(s, 1, n - 1)), [want]);
    return { ask: `${a} + ? = ${n}`, options: shuffle(s, [want, ...others].map((v) => ({ label: String(v), ok: v === want, why: `${a} + ${v} = ${a + v}, cần ${n}` }))) };
  }
  let good: number[], bad: number[];
  let why: (v: number) => string;
  if (b.rule === "phan_so") {
    const max = 4 + level * 2;
    const frac = (greater: boolean) => {
      for (let i = 0; i < 300; i++) {
        const d = int(s, 3, max), m = int(s, 1, d - 1);
        if ((m * n > d) === greater) return `${m}/${d}`;
      }
      return greater ? `${n}/${n + 1}` : `1/${n + 2}`;
    };
    const uniq = (k: number, greater: boolean) => [...new Set(Array.from({ length: 40 }, () => frac(greater)))].slice(0, k);
    const opts = [
      ...uniq(right, true).map((label) => ({ label, ok: true, why: `${label} lớn hơn 1/${n}` })),
      ...uniq(count - right, false).map((label) => {
        const [m, d] = label.split("/").map(Number);
        return { label, ok: false, why: `${label} ${m * n === d ? "bằng" : "nhỏ hơn"} 1/${n}` };
      }),
    ];
    return { ask: ruleLine(b), options: shuffle(s, opts) };
  }
  if (b.rule === "chia_het" || b.rule === "boi") {
    good = distinct(right, () => n * int(s, 1, 4 + level * 2));
    bad = distinct(count - right, () => { const v = n * int(s, 1, 4 + level * 2) + pickOne(s, [-2, -1, 1, 2]); return v > 0 && v % n !== 0 ? v : 1; }, good);
    why = (v) => (v > n ? `${v} : ${n} = ${Math.floor(v / n)} dư ${v % n}` : `${v} không chia hết cho ${n}`);
  } else if (b.rule === "chan_le") {
    const top = 10 + level * 18, p = n % 2;
    good = distinct(right, () => 2 * int(s, 1, top >> 1) - p);
    bad = distinct(count - right, () => 2 * int(s, 1, top >> 1) - (1 - p));
    why = (v) => `${v} là số ${v % 2 ? "lẻ" : "chẵn"}`;
  } else {
    const span = 3 + level * 3;
    good = distinct(right, () => n + int(s, 1, span));
    bad = distinct(count - right, () => (rand01(s, 0.2) ? n : Math.max(0, n - int(s, 1, span))), good);
    why = (v) => (v === n ? `${v} bằng ${n}, không lớn hơn` : `${v} nhỏ hơn ${n}`);
  }
  const opts = [...good.map((v) => ({ label: String(v), ok: true, why: b.rule === "chia_het" || b.rule === "boi" ? `${v} = ${n} × ${v / n}` : `${v} đúng luật` })), ...bad.map((v) => ({ label: String(v), ok: false, why: why(v) }))];
  return { ask: ruleLine(b), options: shuffle(s, opts) };
}

function rand01(s: Seeded, p = 0.6): boolean {
  return int(s, 0, 999) < p * 1000;
}

function tu(s: Seeded, b: Extract<Brain, { t: "tu" }>, count: number, right: number): Round {
  // Nhóm lạ (dữ liệu chưa qua cleanSpec) thì lấy nhóm con vật chứ không sập.
  const name = isWordGroup(b.group) ? b.group : "con_vat", group = WORD_GROUPS[name];
  const good = shuffle(s, [...group.words]).slice(0, right);
  const others = shuffle(s, Object.entries(WORD_GROUPS).filter(([k]) => k !== name).flatMap(([, g]) => g.words.map((w) => ({ w, name: g.name })))).slice(0, count - right);
  return {
    ask: ruleLine(b),
    options: shuffle(s, [
      ...good.map((w) => ({ label: w as string, ok: true, why: `"${w}" là ${group.name}` })),
      ...others.map((o) => ({ label: o.w as string, ok: false, why: `"${o.w}" là ${o.name}` })),
    ]),
  };
}

export type FilterBrain = Extract<Brain, { t: "luat" | "tu" }>;
/** `count` thứ, trong đó `right` cái đúng luật. Mức khó theo `level` 1..5. */
export function makeRound(s: Seeded, b: FilterBrain, level: number, count: number, right = 1): Round {
  return b.t === "luat" ? luat(s, b, level, count, right) : tu(s, b, count, right);
}
