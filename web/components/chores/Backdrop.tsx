// Cảnh nền nhẹ theo việc (docs/40): vài mảng màu, một đường sàn, cùng nét mực nhưng nhạt để hình chính nổi lên.
import s from "./together.module.css";

export type Room = "hoc" | "ban_cong" | "ngu" | "bep" | "khach" | "ca";

/** Kịch bản nào diễn ra ở đâu. Việc lạ: phòng khách. */
export const ROOM: Record<string, Room> = { cap: "hoc", ke: "hoc", doc: "hoc", tuoi: "ban_cong", gap: "ngu", bat: "bep", ban: "bep", ca: "ca", quet: "khach", khac: "khach" };

const INK = "#33170d";
const WALL: Record<Room, string> = { hoc: "#e3eefb", ban_cong: "#bfe6f7", ngu: "#efe6fa", bep: "#e3f4ee", khach: "#fdf0d8", ca: "#e6f2f6" };
const FLOOR: Record<Room, string> = { hoc: "#ebcfa4", ban_cong: "#d9a47c", ngu: "#e8c9a0", bep: "#cfdde0", khach: "#e6c194", ca: "#dcc3a0" };

const DECOR: Record<Room, React.ReactNode> = {
  hoc: (<><rect x="24" y="30" width="92" height="80" rx="6" fill="#bfe3ff" /><path d="M70 30v80M24 70h92" fill="none" /><path d="M262 56h112M262 112h112" fill="none" /><path d="M272 56V28h12v28M286 56V22h12v34M300 56V32h10v24" fill="#f3a48f" /><path d="M330 112V84h14v28M346 112V90h12v22" fill="#9fd3a8" /><path d="M18 170h66M26 170v70M76 170v70" fill="none" /><path d="M34 170v-14q10-16 20 0v14Z" fill="#ffd77a" /></>),
  ban_cong: (<><circle cx="330" cy="52" r="28" fill="#ffd77a" /><path d="M46 62q4-22 28-16q12-18 30-2q24-4 20 18Z" fill="#fff" /><path d="M0 182q70-46 150-16q80-44 250 0v18H0Z" fill="#bfe0a0" /><path d="M0 184h400M0 240h400" fill="none" />{[20, 58, 96, 134, 172, 210, 248, 286, 324, 362].map((x) => <path key={x} d={`M${x} 184v56`} fill="none" />)}</>),
  ngu: (<><rect x="270" y="36" width="96" height="78" rx="6" fill="#c9d8ff" /><path d="M318 36v78" fill="none" /><circle cx="345" cy="58" r="10" fill="#ffe9a8" /><path d="M14 240V148h14v40h116q24 0 24 24v28" fill="#f5c1cf" /><rect x="34" y="166" width="44" height="22" rx="10" fill="#fff" /><rect x="40" y="52" width="54" height="42" rx="4" fill="#fff" /><path d="M46 88l14-18 10 12 8-8 10 14Z" fill="#9fd3a8" /></>),
  bep: (<>{[60, 100, 140].map((y) => <path key={y} d={`M0 ${y}h400`} fill="none" opacity=".35" />)}{[50, 100, 150, 200, 250, 300, 350].map((x) => <path key={x} d={`M${x} 20v150`} fill="none" opacity=".35" />)}<path d="M0 176h132v64H0ZM300 176h100v64H300Z" fill="#f2d3a2" /><path d="M46 196v24M86 196v24M346 196v24" fill="none" /><path d="M58 176v-30q0-14 18-14h14v12" fill="none" /><path d="M312 58h72" fill="none" /><path d="M322 58v26a12 12 0 0 0 24 0V58M356 58v34h18V58" fill="#ffd77a" /></>),
  khach: (<><rect x="42" y="40" width="70" height="52" rx="4" fill="#fff" /><path d="M50 84l18-24 14 16 10-10 12 18Z" fill="#9fd3a8" /><path d="M270 240v-52q0-18 18-18h70q18 0 18 18v52M270 208h106" fill="#f3b29c" /><path d="M20 240l6-40h30l6 40Z" fill="#d9713f" /><path d="M41 200q-34-12-22-46q26 8 22 46q-2-40 28-48q12 34-28 48Z" fill="#8cbc4c" /></>),
  ca: (<><rect x="262" y="36" width="92" height="66" rx="6" fill="#bfe3ff" /><path d="M308 36v66" fill="none" /><path d="M20 196h106M32 196v44M114 196v44" fill="none" /><path d="M30 130h86q6 42-6 66H36q-12-24-6-66Z" fill="#9fd8ef" /><path d="M56 162q12-14 28 0q-16 14-28 0ZM84 162l10-7v14Z" fill="#ff9d4d" /></>),
};

export function Backdrop({ room }: { room: Room }) {
  return (
    <svg className={s.backdrop} viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" data-room={room}>
      <rect width="400" height="300" fill={WALL[room]} />
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" opacity=".45">{DECOR[room]}</g>
      <rect y="240" width="400" height="60" fill={FLOOR[room]} />
      <path d="M0 240h400" stroke={INK} strokeWidth="3" opacity=".7" />
    </svg>
  );
}
