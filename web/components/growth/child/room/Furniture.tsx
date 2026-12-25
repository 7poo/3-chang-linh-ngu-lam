// Hai đồ vật trong phòng có lối đi: hộp thư và tủ "Kệ của tớ". Cùng nét với public/companion.
import { INK } from "./Backdrop";

export function MailArt({ mail }: { mail: boolean }) {
  return (
    <svg viewBox="0 0 100 88" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        {mail ? <path d="M80 40h5V6h15l-6 9 6 9H85" fill="#ffd257" data-flag="up" /> : <path d="M80 46h18v11H85" fill="#ffd257" data-flag="down" />}
        {mail && (
          <g data-peek="">
            <g transform="rotate(-12 44 22)"><path d="M22 6h46v34H22z" fill="#fffdf5" /><path d="M22 6l23 18L68 6" fill="none" /><circle cx="45" cy="23" r="5" fill="#e8564a" /></g>
          </g>
        )}
        <path d="M10 82V46c0-36 74-36 74 0v36z" fill="#e8564a" />
        <path d="M10 82V46c0-34 40-34 40 0v36z" fill="#c8362b" />
        <path d="M19 46h22" strokeWidth="6" />
        <path d="M67 70c-5-4-11-8-11-13 0-6 8-7 11-2 3-5 11-4 11 2 0 5-6 9-11 13z" fill="#fff" strokeWidth="1.8" />
      </g>
    </svg>
  );
}

export function CabinetArt() {
  const book = (x: number, y: number, h: number, fill: string, w = 10) => (
    <g key={`${x}-${y}`}><path d={`M${x} ${y - h}h${w}v${h}h-${w}z`} fill={fill} /><path d={`M${x} ${y - h + 6}h${w}`} strokeWidth="1.5" /></g>
  );
  return (
    <svg viewBox="0 0 100 92" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M14 82v8M86 82v8" strokeWidth="6" stroke="#8a5a33" />
        <path d="M6 12c0-5 3-8 8-8h72c5 0 8 3 8 8v72H6z" fill="#b97e4c" />
        <path d="M13 12h74v32H13zM13 50h74v28H13z" fill="#7d5232" />
        {book(18, 44, 26, "#8fc3f2")}{book(29, 44, 30, "#ffd257")}{book(40, 44, 22, "#f7a1c0")}
        <path d="M66 14l5 9 10 1.5-7.500 7 2 10-9.500-5-9.500 5 2-10-7.500-7 10-1.500z" fill="#ffd257" />
        <circle cx="28" cy="66" r="11" fill="#fff" /><path d="M18 62q10 9 20 0M28 55v22" fill="none" strokeWidth="1.5" />
        {book(50, 78, 24, "#8fd9c2")}{book(61, 78, 20, "#ff8f80")}<path d="M73 78l5-23 9 2-5 23z" fill="#c5aef0" />
      </g>
    </svg>
  );
}
