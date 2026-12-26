// Cây của khu vườn (docs/39): một điều đã tập là một cây. Bậc 1 mầm, 2 cây, 3 cây nở hoa. Cây không bao giờ vẽ héo hay lùi.
// Mỗi nhóm một loài (dáng tán, màu hoa, dấu trên chậu) để nhìn là biết, không chỉ dựa vào màu.
import { Art, INK, type ArtProps } from "./base";

export type TreeGroup = "toan" | "suy_luan" | "ke_hoach" | "quy_luat" | "sang_tao" | "tu_lap" | "to_mo";
export type TreeStage = 1 | 2 | 3;

/** Từ mã kỹ năng ("toan.nhan", "nghi.duong", "lam.de", "tu_lap.viec_nha"…) ra nhóm cây. */
export function treeGroup(skill: string): TreeGroup {
  if (skill.startsWith("toan")) return "toan";
  if (skill === "nghi.suy_luan") return "suy_luan";
  if (skill === "nghi.duong") return "ke_hoach";
  if (skill.startsWith("nghi")) return "quy_luat";
  if (skill.startsWith("lam")) return "sang_tao";
  if (skill.startsWith("tu_lap")) return "tu_lap";
  return "to_mo";
}
export const TREE_GROUP_NAME: Record<TreeGroup, string> = { toan: "Toán và học", suy_luan: "Suy luận", ke_hoach: "Lập kế hoạch", quy_luat: "Tìm quy luật", sang_tao: "Sáng tạo", tu_lap: "Tự lập", to_mo: "Tò mò" };
export const TREE_STAGE_NAME: Record<TreeStage, string> = { 1: "Mầm", 2: "Cây", 3: "Hoa" };

const LOOK: Record<TreeGroup, { leaf: string; leaf2: string; bloom: string; sign: React.ReactNode }> = {
  toan: { leaf: "#6db33f", leaf2: "#8cc84f", bloom: "#ffb52e", sign: <path d="M-5 0h10M0-5v10" /> },
  suy_luan: { leaf: "#2f8f83", leaf2: "#46ab9c", bloom: "#5fa8f0", sign: <><circle cx="-1.5" cy="-1.5" r="4" fill="none" /><path d="M1.5 1.5L6 6" /></> },
  ke_hoach: { leaf: "#7aa832", leaf2: "#9bc24a", bloom: "#fff3c4", sign: <path d="M-4 6V-6h9l-3 3 3 3h-9" fill="none" /> },
  quy_luat: { leaf: "#4f9e57", leaf2: "#6cbd70", bloom: "#b58cf0", sign: <path d="M-6 3l4-6 4 6 4-6" fill="none" /> },
  sang_tao: { leaf: "#5f9b3f", leaf2: "#79b446", bloom: "#e8492f", sign: <path d="M0-6l1.8 4 4.2.5-3 3 1 4.5-4-2.3-4 2.3 1-4.5-3-3 4.2-.5Z" /> },
  tu_lap: { leaf: "#63a04a", leaf2: "#86bd5a", bloom: "#ff8fab", sign: <path d="M-6 0l6-6 6 6M-4-1v7h8v-7" fill="none" /> },
  to_mo: { leaf: "#8aa83a", leaf2: "#a8c552", bloom: "#ffd93d", sign: <path d="M-3-3q0-4 4-3t1 5q-3 1-2 4M0 7v.2" fill="none" /> },
};

const Flower = ({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) => (
  <g transform={`translate(${x} ${y})`} strokeWidth="1.8">
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy={-r * 0.62} rx={r * 0.5} ry={r * 0.66} fill={fill} transform={`rotate(${a})`} />)}
    <circle r={r * 0.34} fill="#ffe27a" />
  </g>
);

function Crown({ group }: { group: TreeGroup }) {
  const { leaf, leaf2 } = LOOK[group];
  if (group === "ke_hoach") return ( // tre
    <>
      {[[40, 14], [52, 24], [63, 18]].map(([x, top]) => <path key={x} d={`M${x} 82V${top}`} fill="none" stroke={leaf2} strokeWidth="6" />)}
      {[[40, 24, -40], [40, 44, -150], [52, 30, 25], [63, 26, -30], [63, 46, 30], [52, 52, 160]].map(([x, y, a], i) => <path key={i} d="M0 0q11-9 27 0q-15 9-27 0Z" fill={i % 2 ? leaf : leaf2} transform={`translate(${x} ${y}) rotate(${a})`} />)}
    </>
  );
  if (group === "suy_luan") return ( // thông
    <>
      <path d="M50 82V60" fill="none" stroke="#9a6235" strokeWidth="8" />
      <path d="M50 8L70 36H60L78 58H66L82 74H18L34 58H22L40 36H30Z" fill={leaf} />
    </>
  );
  if (group === "sang_tao") return ( // phượng: tán xòe
    <>
      <path d="M50 82Q48 60 34 44M50 66q4-14 18-22" fill="none" stroke="#9a6235" strokeWidth="6" />
      <path d="M8 42Q8 24 28 26Q34 8 52 14Q70 8 76 26Q94 26 92 44Q76 52 66 42Q50 54 36 44Q22 54 8 42Z" fill={leaf2} />
    </>
  );
  if (group === "quy_luat") return ( // cây tầng tròn
    <>
      <path d="M50 82V30" fill="none" stroke="#9a6235" strokeWidth="7" />
      <ellipse cx="50" cy="60" rx="30" ry="12" fill={leaf} /><ellipse cx="50" cy="40" rx="23" ry="11" fill={leaf2} /><ellipse cx="50" cy="21" rx="15" ry="11" fill={leaf} />
    </>
  );
  return ( // tán tròn
    <>
      <path d="M50 82V46M50 64q-8-8-16-10M50 58q8-7 14-9" fill="none" stroke="#9a6235" strokeWidth="7" />
      <path d="M22 50Q6 38 22 26Q22 10 40 14Q52 2 64 14Q84 12 80 30Q96 42 78 52Q70 64 52 54Q34 66 22 50Z" fill={leaf} />
      <path d="M30 34q8-12 20-6M58 24q10 0 12 10" fill="none" stroke={leaf2} strokeWidth="6" />
    </>
  );
}

const BLOOMS: Record<TreeGroup, [number, number][]> = {
  toan: [[30, 28], [52, 16], [70, 32], [48, 42]], suy_luan: [[50, 16], [36, 50], [64, 46], [50, 68]], ke_hoach: [[40, 14], [63, 18], [52, 42]],
  quy_luat: [[50, 18], [32, 40], [68, 58], [56, 38]], sang_tao: [[20, 36], [42, 22], [64, 22], [80, 38], [50, 38]], tu_lap: [[30, 28], [52, 16], [70, 32], [48, 42]], to_mo: [[30, 28], [52, 16], [70, 32], [48, 42]],
};

export function Tree({ skill, stage, size = 96, title, ...p }: ArtProps & { skill: string; stage: TreeStage }) {
  const group = skill in LOOK ? (skill as TreeGroup) : treeGroup(skill);
  const look = LOOK[group];
  return (
    <Art {...p} size={size} title={title} box="0 0 100 108" data-tree={group} data-stage={stage}>
      <g stroke={INK} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        <ellipse cx="50" cy="90" rx="40" ry="9" fill="#c98a52" />
        {stage === 1 && (
          <>
            <path d="M50 90Q49 76 51 66" fill="none" stroke={look.leaf} strokeWidth="6" />
            <path d="M51 68Q30 72 26 54Q46 50 51 68Z" fill={look.leaf2} />
            <path d="M51 66Q54 46 76 46Q74 68 51 66Z" fill={look.leaf} />
          </>
        )}
        {stage > 1 && (
          <g transform={stage === 2 ? "translate(9 16.4) scale(.82)" : "translate(0 2)"}>
            <Crown group={group} />
            {stage === 3 && BLOOMS[group].map(([x, y]) => <Flower key={`${x}-${y}`} x={x} y={y} r={9} fill={look.bloom} />)}
          </g>
        )}
        <g transform="translate(50 97)"><circle r="10" fill="#fffaf0" /><g fill={look.bloom} strokeWidth="2">{look.sign}</g></g>
      </g>
    </Art>
  );
}
