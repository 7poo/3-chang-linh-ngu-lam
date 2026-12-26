// Cảnh nền tay vẽ (sách tranh): trời, mây cuộn, mặt trời, diều, núi đá vôi, ruộng bậc thang, mái ngói, ao sen.
// Chỉ trang trí: aria-hidden, không nhận chạm. Chuyển động tắt khi prefers-reduced-motion hoặc khi cha có data-still.
import s from "./scene.module.css";

const INK = "#3a1d12";

function Cloud({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 90">
      <path d="M24 72C6 72 4 48 24 46c-2-22 30-32 44-14C72 6 122 4 130 34c20-14 50 2 42 22 24-2 28 18 8 18Z" fill="#fffaf0" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M62 52c-10-14 16-24 20-8 2 9-10 12-12 4M126 54c-6-14 20-20 20-4 0 8-10 9-11 3" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function Bamboo({ x, flip }: { x: number; flip?: boolean }) {
  const stems = [[0, 330, -4], [34, 250, 6], [66, 380, 12]] as const;
  return (
    <g transform={`translate(${x} 800) scale(${flip ? -1 : 1} 1)`}>
      {stems.map(([dx, h, lean], i) => (
        <g key={i} className={s.sway} style={{ animationDelay: `${-i * 1.3}s`, transformOrigin: `${dx}px 0px` }}>
          <path d={`M${dx} 0Q${dx + lean / 2} ${-h / 2} ${dx + lean * 2} ${-h}`} fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round" />
          <path d={`M${dx} 0Q${dx + lean / 2} ${-h / 2} ${dx + lean * 2} ${-h}`} fill="none" stroke={i === 1 ? "#8fbf4f" : "#6da63e"} strokeWidth="11" strokeLinecap="round" />
          {[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M${dx + lean * f * f - 8} ${-h * f}h17`} stroke={INK} strokeWidth="3" />)}
          {[[0, 0, -30], [0, 0, 24], [0, 0, 70], [0, 60, -55], [0, 120, 45]].map(([, down, rot], j) => (
            <path key={j} transform={`translate(${dx + lean * 2 - (down * lean) / 90} ${-h + down}) rotate(${rot})`} d="M0 0Q30-18 76 0Q34 12 0 0Z" fill={j % 2 ? "#57923a" : "#79b446"} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          ))}
        </g>
      ))}
    </g>
  );
}

function House({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth="3" strokeLinejoin="round">
      <path d="M8 0v-42h96V0Z" fill="#ffe7b8" />
      <path d="M-10-38Q14-52 22-78h68q8 26 32 40q-10 4-18-2H8q-8 6-18 2Z" fill="#c4502f" />
      <path d="M34-74l-6 32M56-76v34M78-74l6 32" fill="none" strokeWidth="2" />
      <path d="M46 0v-28h20V0Z" fill="#8a4a2a" />
      <path d="M20-30h14v14H20ZM78-30h14v14H78Z" fill="#8ec9d8" />
    </g>
  );
}

function Lotus({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
      <ellipse cx="-30" cy="10" rx="34" ry="10" fill="#5c9e55" />
      <ellipse cx="34" cy="16" rx="26" ry="8" fill="#6fb060" />
      <path d="M0 12C-30 8-34-14-32-22C-18-20-6-6 0 12ZM0 12C30 8 34-14 32-22C18-20 6-6 0 12Z" fill="#f28d8a" />
      <path d="M0 12C-20-4-16-28 0-40C16-28 20-4 0 12Z" fill="#ffb3a7" />
    </g>
  );
}

function Land() {
  return (
    <svg className={s.land} viewBox="0 0 1440 810" preserveAspectRatio="xMidYMax slice">
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        {/* núi đá vôi xa */}
        <path d="M-10 560V470q40-20 60-70q30-40 56-6q14 44 50 52q34-8 52-70q28-52 62-12q20 70 66 86q60 6 90-30q24-60 58-44q30 16 40 66q50 30 110 10q36-92 78-78q34 4 40 70q30 46 90 30q40-70 76-60q34 10 46 72q56 20 92-20q22-84 70-90q44 0 56 74q28 40 80 30q40-64 80-50q30 14 40 70l64 20v160Z" fill="#a9cdc4" />
        {/* ruộng bậc thang */}
        <path d="M-10 590C150 500 310 500 470 560S770 610 900 560s330-90 550-10v270H-10Z" fill="#b8d566" />
        <path d="M-10 625C160 545 300 548 460 600S760 650 905 600s320-84 545-8M-10 662C170 595 290 598 450 640S760 690 915 645s310-70 535-4" fill="none" stroke="#6f9a35" strokeWidth="3" />
      </g>
      <House x={590} y={580} k={0.85} />
      <House x={700} y={598} k={0.6} />
      <House x={1150} y={566} k={0.9} />
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        {/* cau */}
        <path d="M976 690q-6-60 4-112" fill="none" strokeWidth="10" /><path d="M976 690q-6-60 4-112" fill="none" stroke="#b98a55" strokeWidth="5" />
        <path d="M980 578q-36-26-62 2q30-8 62-2q-20-44-52-36q32 6 52 36q4-46 40-46q-28 16-40 46q28-32 62-14q-34-2-62 14q34-4 46 24q-22-22-46-24Z" fill="#5f9b3f" />
        {/* đồi gần */}
        <path d="M-10 690C190 630 380 640 560 684s330 34 480-12s300-42 410-2v150H-10Z" fill="#8cbc4c" />
        {/* ao sen */}
        <path d="M330 736c70-40 330-46 420-8s10 66-190 64s-290-28-230-56Z" fill="#7fc3d0" />
        <path d="M400 752q40-8 80 0M560 772q50-8 100 0M620 734q28-6 56 0" fill="none" stroke="#eafaf7" strokeWidth="3.5" strokeLinecap="round" />
        {/* bờ đất */}
        <path d="M-10 790C240 752 420 800 700 790s480-58 750-30v60H-10Z" fill="#d99a5b" />
      </g>
      <Lotus x={440} y={740} />
      <Lotus x={690} y={752} k={0.7} />
      <g stroke="#4f7f2c" strokeWidth="4" strokeLinecap="round" fill="none">
        {[60, 170, 250, 830, 930, 1010, 1220, 1330].map((x, i) => <path key={x} d={`M${x} ${736 + (i % 3) * 8}q-4-14-12-20M${x} ${736 + (i % 3) * 8}q0-16 2-26M${x} ${736 + (i % 3) * 8}q6-12 14-18`} />)}
      </g>
      <Bamboo x={20} />
      <Bamboo x={1424} flip />
    </svg>
  );
}

/** `full`: phủ kín màn (trang chào, đăng nhập). `band`: dải trời thấp sau đầu trang ba mẹ. */
export function Scene({ variant = "full" }: { variant?: "full" | "band" }) {
  return (
    <div className={`${s.scene} ${variant === "band" ? s.band : s.full}`} aria-hidden="true">
      <svg className={s.sun} viewBox="0 0 120 120">
        <g className={s.rays} stroke="#e8912c" strokeWidth="5" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M60 6v14" transform={`rotate(${i * 30} 60 60)`} />)}
        </g>
        <circle cx="60" cy="60" r="31" fill="#ffc94a" stroke={INK} strokeWidth="3" />
      </svg>
      <Cloud className={`${s.cloud} ${s.c1}`} />
      <Cloud className={`${s.cloud} ${s.c2}`} />
      <Cloud className={`${s.cloud} ${s.c3}`} />
      <svg className={s.kite} viewBox="0 0 90 210">
        <path d="M46 70C60 120 20 140 30 208" fill="none" stroke={INK} strokeWidth="1.5" />
        <path d="M45 4L82 40L45 92L8 40Z" fill="#e8492f" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M45 4L45 92L82 40ZM45 40" fill="#ffc94a" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M45 92c-12 16 12 24 0 40c-8 12 4 18 0 28" fill="none" stroke="#e8492f" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <svg className={s.birds} viewBox="0 0 120 40" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round">
        <path d="M6 20q10-10 16 0q6-10 16 0M70 12q8-8 13 0q5-8 13 0" />
      </svg>
      {variant === "full" && <Land />}
      {variant === "band" && (
        <svg className={s.land} viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice">
          <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
            <path d="M-10 160q70-20 110-90q30-30 60 20q40 40 90 20q40-80 80-60q40 30 70 70q120 20 190-30q40-70 80-20q30 50 130 40q60-90 100-60q30 50 110 60q70-70 110-50q40 60 130 30q50-70 90-30l100 60v80H-10Z" fill="#a9cdc4" />
            <path d="M-10 160C200 110 380 130 560 165s330 20 480-20s300-30 410 0v70H-10Z" fill="#b8d566" />
          </g>
          <House x={1180} y={158} k={0.6} />
          <House x={250} y={150} k={0.5} />
        </svg>
      )}
    </div>
  );
}
