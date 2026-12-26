// Hình môn học, đồ dùng và từng bước việc nhà (docs/40): cùng nét mực với components/scene, rõ ở 48 px.
// Mã lạ thì vẽ hình việc chung, không bao giờ để ô trống.
import { Art, INK, type ArtProps } from "@/components/scene/base";

const RED = "#e8492f", YEL = "#ffc53d", BLUE = "#4f9fdd", SKY = "#bfe6ff", GREEN = "#58b368", LEAF = "#8cbc4c", WOOD = "#c98a4b", CREAM = "#fff3d6", PINK = "#f59ab5", PURPLE = "#9b7ad6", TEAL = "#4cc9a0", GREY = "#cfd8dc", WHITE = "#fff";
const none = "none";

const sparkle = (x: number, y: number) => <path d={`M${x} ${y - 6}q1 5 6 6q-5 1-6 6q-1-5-6-6q5-1 6-6Z`} fill={YEL} strokeWidth="2" />;
const drop = (x: number, y: number) => <path d={`M${x} ${y - 6}q6 8 0 11q-6-3 0-11Z`} fill={SKY} strokeWidth="2" />;
const book = (cover: string, mark: React.ReactNode) => (<><path d="M14 8h34a4 4 0 0 1 4 4v42a4 4 0 0 1-4 4H14Z" fill={cover} /><path d="M14 8h6v50h-6Z" fill={INK} opacity=".25" /><path d="M20 8v50" fill={none} />{mark}</>);
const fish = (x: number, y: number, k = 1) => (<g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-13 0q10-13 24 0q-14 13-24 0Z" fill="#ff9d4d" /><path d="M10 0l9-8v16Z" fill={YEL} /><circle cx="-6" cy="-2" r="1.6" fill={INK} /></g>);
const shirt = (fill: string) => <path d="M12 16l12-7q8 7 16 0l12 7-7 11-6-3v31H25V24l-6 3Z" fill={fill} />;
const pot = <path d="M19 40h26l-4 18H23Z" fill="#d9713f" />;

const DRAW: Record<string, React.ReactNode> = {
  // ---------- môn học ----------
  toan: (<><path d="M8 54V14l40 40Z" fill={YEL} /><path d="M17 45V34l11 11Z" fill={WHITE} /><path d="M8 22h5M8 30h5M8 38h5M8 46h5" fill={none} /><path d="M44 8v16M36 16h16" fill={none} stroke={RED} strokeWidth="5" /></>),
  tieng_viet: (<><path d="M6 16q14-6 26 3q12-9 26-3v36q-14-5-26 3q-12-8-26-3Z" fill={WHITE} /><path d="M32 19v36" fill={none} /><path d="M12 40l6-16 6 16M14 35h8" fill={none} stroke={RED} strokeWidth="3.5" /><path d="M39 26h12M39 34h12M39 42h8" fill={none} /></>),
  tieng_anh: (<><path d="M7 11h34v26H22l-10 9v-9H7Z" fill={SKY} /><path d="M26 28h31v23h-5v8l-9-8H26Z" fill={WHITE} /><path d="M14 31l6-14 6 14M16 26h8" fill={none} /><path d="M36 33v13M36 33h6q5 3 0 6h-6h7q5 4 0 7h-7" fill={none} stroke={RED} /></>),
  khoa_hoc: (<><path d="M25 8h14M27 8v18L12 50q-3 8 6 8h28q9 0 6-8L37 26V8" fill={WHITE} /><path d="M19 39q8-4 13 0t13 0l7 11q3 8-6 8H18q-9 0-6-8Z" fill={TEAL} /><circle cx="27" cy="48" r="3" fill={WHITE} /><circle cx="39" cy="50" r="2" fill={WHITE} /><circle cx="46" cy="14" r="3" fill={SKY} /></>),
  my_thuat: (<><path d="M30 8C0 8 0 56 30 56c9 0 2-10 9-13s19 2 19-12C58 17 46 8 30 8Z" fill="#f2d3a2" /><circle cx="17" cy="28" r="5" fill={RED} /><circle cx="28" cy="18" r="5" fill={BLUE} /><circle cx="43" cy="21" r="5" fill={GREEN} /><circle cx="19" cy="43" r="5" fill={YEL} /></>),
  the_duc: (<><circle cx="32" cy="32" r="25" fill={WHITE} /><path d="M32 21l11 8-4 13H25l-4-13Z" fill={INK} /><path d="M32 21V8M43 29l13-5M39 42l8 11M25 42l-8 11M21 29L8 24" fill={none} /></>),
  am_nhac: (<><path d="M24 46V14l28-6v32" fill={none} strokeWidth="4" /><path d="M24 22l28-6" fill={none} strokeWidth="6" /><ellipse cx="17" cy="48" rx="9" ry="7" fill={PURPLE} /><ellipse cx="45" cy="42" rx="9" ry="7" fill={RED} /></>),
  tin_hoc: (<><path d="M11 12h42v30H11Z" fill={GREY} /><path d="M16 17h32v20H16Z" fill={SKY} /><path d="M5 46h54l-4 9H9Z" fill={WHITE} /><path d="M27 23l12 6-5 2-2 5Z" fill={WHITE} strokeWidth="2.5" /></>),
  su_dia: (<><circle cx="32" cy="26" r="19" fill={BLUE} /><path d="M22 14q10-2 9 6t-9 6q-8-2-6-8ZM37 27q10-1 9 6t-8 8q-5-7-1-14Z" fill={LEAF} /><path d="M50 12q10 17-4 29q-13 8-27 0M32 45v9M20 56h24" fill={none} strokeWidth="3.5" /></>),
  dao_duc: (<><path d="M32 54C4 38 8 12 22 12q7 0 10 8q3-8 10-8c14 0 18 26-10 42Z" fill={RED} /><path d="M17 24q2-6 7-6" fill={none} stroke={WHITE} /></>),
  mon_khac: (<><circle cx="32" cy="32" r="25" fill={CREAM} /><path d="M32 19v26M19 32h26" fill={none} strokeWidth="6" /></>),

  // ---------- đồ dùng ----------
  sach: book(BLUE, <path d="M28 18h16v10H28Z" fill={WHITE} />),
  vo: (<><path d="M13 8h38v50H13Z" fill={YEL} /><path d="M24 20h20v13H24Z" fill={WHITE} /><path d="M28 24h12M28 29h8" fill={none} strokeWidth="2" /><path d="M9 16h8M9 26h8M9 36h8M9 46h8" fill={none} /></>),
  thuoc: (<g transform="rotate(-45 32 32)"><path d="M3 24h58v16H3Z" fill={YEL} /><path d="M11 24v7M19 24v5M27 24v7M35 24v5M43 24v7M51 24v5" fill={none} strokeWidth="2.5" /></g>),
  but_chi: (<g transform="rotate(45 32 32)"><path d="M25 8h14v38l-7 14-7-14Z" fill={YEL} /><path d="M25 8q0-6 7-6t7 6v5H25Z" fill={PINK} /><path d="M25 46h14l-7 14Z" fill="#f2d3a2" /><path d="M29 54h6l-3 6Z" fill={INK} /><path d="M32 13v33" fill={none} strokeWidth="2" /></g>),
  but: (<g transform="rotate(45 32 32)"><path d="M26 6h12v40H26Z" fill={BLUE} /><path d="M26 46h12l-6 14Z" fill={GREY} /><path d="M38 10h5v22" fill={none} /><path d="M26 34h12" fill={none} /></g>),
  tay: (<g transform="rotate(-25 32 32)"><path d="M10 22h44v20H10Z" fill={PINK} /><path d="M32 22h22v20H32Z" fill={BLUE} /></g>),
  hop_but: (<><path d="M16 24l5-16 6 3v13M29 24V9h8v15M39 24l7-14 6 4-5 10" fill={YEL} /><path d="M6 24h52v26q0 6-6 6H12q-6 0-6-6Z" fill={RED} /><path d="M6 32h52" fill={none} /><circle cx="32" cy="44" r="5" fill={YEL} /></>),
  binh_nuoc: (<><path d="M25 6h14v9H25Z" fill={RED} /><path d="M22 15h20q6 4 6 12v27q0 5-5 5H21q-5 0-5-5V27q0-8 6-12Z" fill={SKY} /><path d="M16 32h32v14H16Z" fill={BLUE} />{drop(32, 39)}</>),
  giay: (<><path d="M7 28q1-10 9-9l9 9q8 8 24 10q11 2 10 12H7Z" fill={RED} /><path d="M7 50h52v7H7Z" fill={WHITE} /><path d="M24 29l-6 6M31 34l-6 6M38 37l-5 6" fill={none} stroke={WHITE} strokeWidth="3.5" /></>),
  mau: (<><path d="M13 26l6-18 6 18M27 26l5-18 5 18M39 26l6-18 6 18" fill={CREAM} /><path d="M13 26h12v32H13Z" fill={RED} /><path d="M27 26h10v32H27Z" fill={GREEN} /><path d="M39 26h12v32H39Z" fill={BLUE} /><path d="M17 8h4M30 8h4M43 8h4" fill={none} /></>),
  sao: (<g transform="rotate(40 32 32)"><path d="M26 3h12l2 56H24Z" fill="#f2d3a2" /><path d="M26 3h12v10H26Z" fill={WOOD} /><circle cx="32" cy="22" r="3" fill={INK} /><circle cx="32" cy="32" r="3" fill={INK} /><circle cx="32" cy="42" r="3" fill={INK} /><circle cx="32" cy="51" r="3" fill={INK} /></g>),
  may_tinh: (<><path d="M14 6h36v52H14Z" fill={BLUE} /><path d="M20 12h24v12H20Z" fill={CREAM} />{[32, 42, 50].map((y) => [22, 32, 42].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" fill={WHITE} strokeWidth="2" />))}</>),
  khan_quang: (<><path d="M6 14q26 16 52 0L36 36H28Z" fill={RED} /><path d="M28 36l-10 22 14-8 14 8-10-22Z" fill={RED} /><path d="M27 34h10v7H27Z" fill={RED} /></>),
  mu: (<><path d="M13 40q0-26 19-26t19 26Z" fill={RED} /><path d="M13 40h38q12 1 9 9q-20-5-38 0l-9-1Z" fill={YEL} /><circle cx="32" cy="13" r="3" fill={YEL} /></>),
  quan_ao_the_duc: (<><path d="M17 5l8-2q7 6 14 0l8 2 8 9-7 7-4-3v16H20V18l-4 3-7-7Z" fill={WHITE} /><path d="M19 38h26l5 22H36l-4-12-4 12H14Z" fill={BLUE} /></>),
  cap: (<><path d="M23 16q0-11 9-11t9 11" fill={none} strokeWidth="4" /><path d="M10 27q0-12 12-12h20q12 0 12 12v31H10Z" fill={RED} /><path d="M19 36h26v17H19Z" fill={YEL} /><path d="M19 43h26M32 39v8" fill={none} /></>),
  do_dung: (<><path d="M10 24h44v32H10Z" fill={WOOD} /><path d="M7 16h50v9H7Z" fill={YEL} /><path d="M27 25h10v9H27Z" fill={CREAM} /></>),
  thoi_khoa_bieu: (<><path d="M8 13h48v43H8Z" fill={WHITE} /><path d="M8 13h48v11H8Z" fill={RED} /><path d="M18 7v11M46 7v11" fill={none} strokeWidth="5" /><path d="M16 33h8M29 33h8M42 33h6M16 44h8M29 44h8" fill={none} strokeWidth="5" /></>),

  // ---------- quần áo ----------
  ao: shirt(BLUE),
  quan: (<><path d="M16 8h32l5 50H38l-6-30-6 30H11Z" fill={BLUE} /><path d="M16 16h32" fill={none} /></>),
  vuot_phang: (<>{shirt(BLUE)}<path d="M3 48h16M13 43l6 5-6 5M61 48H45M51 43l-6 5 6 5" fill={none} stroke={INK} strokeWidth="3.5" /></>),
  gap_tay: (<><path d="M21 9q11 8 22 0l2 49H19Z" fill={BLUE} /><path d="M21 9L8 22l8 9 4-5M43 9l13 13-8 9-4-5" fill={SKY} /><path d="M5 40q4 12 17 9M16 43l6 6-7 5M59 40q-4 12-17 9M48 43l-6 6 7 5" fill={none} /></>),
  gap_doi: (<><path d="M14 30h36v28H14Z" fill={BLUE} /><path d="M14 14h36v16H14Z" fill={SKY} strokeDasharray="6 5" /><path d="M32 4q14 6 9 20M34 19l7 6 5-8" fill={none} stroke={RED} strokeWidth="3.5" /></>),
  chong_do: (<><path d="M9 44h46v13H9Z" fill={BLUE} /><path d="M11 31h42v13H11Z" fill={YEL} /><path d="M13 18h38v13H13Z" fill={RED} />{sparkle(54, 13)}</>),
  tu_quan_ao: (<><path d="M10 6h44v50H10Z" fill={WOOD} /><path d="M32 6v50M15 56v5M49 56v5" fill={none} /><circle cx="27" cy="33" r="3" fill={YEL} /><circle cx="37" cy="33" r="3" fill={YEL} /></>),

  // ---------- cây ----------
  cay: (<>{pot}<path d="M32 40V18" fill={none} strokeWidth="4" /><path d="M32 28Q14 30 13 14q18-2 19 14ZM32 22Q48 24 52 8q-18-3-20 14Z" fill={LEAF} /></>),
  cay_heo: (<>{pot}<path d="M32 40q2-20 12-18" fill={none} strokeWidth="4" /><path d="M42 22q14 2 12 18q-14-4-12-18ZM33 30q-18-4-19 14q15 2 19-14Z" fill="#c9b458" /></>),
  dat_kho: (<><path d="M5 30h54l-6 28H11Z" fill="#d9713f" /><path d="M8 30q24-14 48 0Z" fill="#d9a66c" /><path d="M20 26l5 4M34 23l-4 7M45 26l-3 4M13 29l5-2" fill={none} strokeWidth="2.5" />{<circle cx="52" cy="11" r="8" fill={YEL} />}</>),
  dat_uot: (<><path d="M5 30h54l-6 28H11Z" fill="#d9713f" /><path d="M8 30q24-14 48 0Z" fill="#7a4a2b" />{drop(18, 14)}{drop(32, 10)}{drop(46, 15)}</>),
  binh_tuoi: (<><path d="M22 28h24v27H22Z" fill={TEAL} /><path d="M46 34q13 0 9 16h-9M22 38L8 24M4 29l9-11" fill={none} strokeWidth="4" /><path d="M26 28q8-17 16 0" fill={none} strokeWidth="4" />{drop(8, 40)}{drop(16, 47)}{drop(7, 54)}</>),
  tuoi_goc: (<><g transform="translate(6 0)">{pot}<path d="M32 40V26M32 32q-12 2-13-10q12-1 13 10ZM32 28q11 1 14-10q-13-2-14 10Z" fill={LEAF} /></g><path d="M2 12l14-6 8 12-14 7Z" fill={TEAL} />{drop(27, 30)}{drop(33, 37)}</>),

  // ---------- bàn, bếp, nhà ----------
  ban: (<><path d="M5 24h54v9H5Z" fill={WOOD} /><path d="M11 33v24M53 33v24" fill={none} strokeWidth="6" /><path d="M16 24V13h13v11" fill={BLUE} /><circle cx="44" cy="17" r="6" fill={RED} /></>),
  ban_sach: (<><path d="M5 34h54v9H5Z" fill={WOOD} /><path d="M11 43v17M53 43v17" fill={none} strokeWidth="6" />{sparkle(20, 18)}{sparkle(36, 10)}{sparkle(47, 24)}</>),
  khan: (<><path d="M10 16q22-8 44 0l-4 36q-18-8-36 0Z" fill={YEL} /><path d="M20 13l1 34M32 11v34M44 13l-1 34" fill={none} stroke={RED} strokeWidth="2.5" /></>),
  thung_rac: (<><path d="M13 18h38l-4 40H17Z" fill={GREEN} /><path d="M9 12h46v7H9Z" fill={LEAF} /><path d="M26 12V7h12v5M24 26l2 25M32 26v25M40 26l-2 25" fill={none} /></>),
  rac: (<><path d="M14 40l8-14 12 4 6-10 12 12-4 20-22 4Z" fill={WHITE} /><path d="M22 26l6 14 14-6M28 40l4 12" fill={none} strokeWidth="2.5" /><path d="M46 8l8 4-4 8-8-4Z" fill={YEL} /></>),
  bat: (<><path d="M6 27h52q-2 26-26 26T6 27Z" fill={WHITE} /><path d="M10 35q22 7 44 0" fill={none} stroke={BLUE} strokeWidth="4" /><path d="M23 53h18v6H23Z" fill={WHITE} /></>),
  dia_ban: (<><ellipse cx="32" cy="40" rx="27" ry="14" fill={WHITE} /><ellipse cx="32" cy="39" rx="15" ry="7" fill={CREAM} /><path d="M20 36q4-6 9 0M36 41l7-4" fill={none} stroke={WOOD} strokeWidth="4" /></>),
  xa_phong: (<><path d="M13 34h38v18q0 6-6 6H19q-6 0-6-6Z" fill={PINK} /><circle cx="20" cy="22" r="9" fill={SKY} /><circle cx="37" cy="15" r="10" fill={SKY} /><circle cx="49" cy="27" r="6" fill={SKY} /><path d="M16 20q1-4 4-4M32 13q1-4 5-4" fill={none} stroke={WHITE} strokeWidth="2.5" /></>),
  voi_nuoc: (<><path d="M6 20h30q12 0 12 14h-11q0-4-5-4H6Z" fill={GREY} /><path d="M20 20V10M12 10h16" fill={none} strokeWidth="5" />{drop(43, 43)}{drop(43, 56)}</>),
  mieng_rua: (<><path d="M10 26h44v24H10Z" fill={YEL} /><path d="M10 26q22-12 44 0v7H10Z" fill={GREEN} /><circle cx="50" cy="13" r="6" fill={SKY} /><circle cx="39" cy="9" r="4" fill={SKY} /><circle cx="22" cy="42" r="2" fill={WOOD} /><circle cx="38" cy="40" r="2.5" fill={WOOD} /></>),
  up_bat: (<><path d="M5 44h54v8H5ZM10 52v8M54 52v8" fill={GREY} /><path d="M10 44q0-22 12-22t12 22M32 44q0-18 11-18t11 18" fill={WHITE} />{sparkle(46, 12)}</>),
  choi: (<><path d="M48 4L29 34" fill={none} stroke={WOOD} strokeWidth="6" /><path d="M48 4L29 34" fill={none} strokeWidth="1.5" /><path d="M21 28l18 12q-4 18-22 20L5 50q14-6 16-22Z" fill={YEL} /><path d="M19 39l15 10M16 46l-2 8M24 49l-4 9" fill={none} strokeWidth="2.5" /></>),
  hot_rac: (<><path d="M28 36L54 10" fill={none} strokeWidth="6" /><path d="M6 44l22-12 18 18-10 9H8Z" fill={BLUE} /><circle cx="50" cy="48" r="3" fill={WOOD} /><circle cx="56" cy="56" r="3" fill={WOOD} /></>),
  goc_nha: (<><path d="M22 6v34L5 58M22 40h37" fill={none} strokeWidth="3.5" /><circle cx="30" cy="46" r="3" fill={WOOD} /><circle cx="39" cy="52" r="2.5" fill={WOOD} /><circle cx="24" cy="54" r="3.5" fill={GREY} />{sparkle(46, 24)}</>),

  // ---------- cá, sách ----------
  ca: (<><path d="M8 14h48q4 26-6 40H14Q4 40 8 14Z" fill={SKY} />{fish(30, 34)}<path d="M14 54q6-12 2-20M50 54q-4-8 2-18" fill={none} stroke={GREEN} strokeWidth="4" /><circle cx="44" cy="22" r="3" fill={WHITE} /></>),
  thuc_an_ca: (<><path d="M20 12h24v8H20Z" fill={RED} /><path d="M18 20h28v36H18Z" fill={YEL} />{fish(30, 40, .8)}<circle cx="50" cy="10" r="2.5" fill={WOOD} /><circle cx="56" cy="17" r="2.5" fill={WOOD} /></>),
  nhum_it: (<><path d="M8 40q10 18 34 12l16-14q-6-6-14 2l-10 3q10-10-2-11L18 34Z" fill="#f2c79b" /><circle cx="27" cy="24" r="3" fill={WOOD} /><circle cx="35" cy="18" r="3" fill={WOOD} /><circle cx="36" cy="28" r="3" fill={WOOD} /></>),
  ke_sach: (<><path d="M6 6h52v52H6Z" fill={WOOD} /><path d="M11 11h42v18H11ZM11 35h42v18H11Z" fill={CREAM} /><path d="M14 29V15h6v14M20 29V13h7v16" fill={RED} /><path d="M27 29V16h6v13" fill={BLUE} /><path d="M38 29l6-15 6 2-5 14" fill={GREEN} /><path d="M16 53V39h7v14M23 53V41h6v12" fill={YEL} /></>),
  xep_sach: (<><path d="M8 45h48v12H8Z" fill={BLUE} /><path d="M12 33h42v12H12Z" fill={RED} /><path d="M10 21h40v12H10Z" fill={GREEN} /><path d="M48 24h-8M48 36h-8M50 49h-8" fill={none} stroke={WHITE} /></>),
  doc_sach: (<><path d="M6 24q14-6 26 3q12-9 26-3v30q-14-5-26 3q-12-8-26-3Z" fill={WHITE} /><path d="M32 27v30M12 33q8-2 14 1M12 42q8-2 14 1M38 34q6-3 14-1M38 43q6-3 14-1" fill={none} /><circle cx="24" cy="13" r="6" fill={none} /><circle cx="42" cy="13" r="6" fill={none} /><path d="M30 13h6" fill={none} /></>),
  danh_dau: (<><path d="M10 10h44v46H10Z" fill={WHITE} /><path d="M32 10v46M16 22h10M16 32h10M16 42h10" fill={none} /><path d="M39 6h11v32l-5.500-7-5.500 7Z" fill={RED} /></>),
  ke_lai: (<><path d="M7 10h50v32H32L18 55V42H7Z" fill={WHITE} /><path d="M18 21h28M18 31h19" fill={none} strokeWidth="4" /></>),

  // ---------- chung ----------
  nguoi_lon: (<><circle cx="23" cy="16" r="10" fill="#f2c79b" /><path d="M7 58V42q0-13 16-13t16 13v16Z" fill={TEAL} /><circle cx="47" cy="30" r="7" fill="#f2c79b" /><path d="M36 58V49q0-10 11-10t11 10v9Z" fill={YEL} /></>),
  may_anh: (<><path d="M6 20h13l5-8h16l5 8h13v36H6Z" fill={GREY} /><circle cx="32" cy="37" r="12" fill={SKY} /><circle cx="32" cy="37" r="5" fill={BLUE} /><circle cx="50" cy="27" r="3" fill={RED} /></>),
  xong: (<><circle cx="32" cy="32" r="26" fill={GREEN} /><path d="M18 33l10 10 19-21" fill={none} stroke={WHITE} strokeWidth="8" /></>),
  nhin_lai: (<><circle cx="27" cy="27" r="18" fill={SKY} /><path d="M40 40l17 17" fill={none} strokeWidth="8" />{sparkle(24, 22)}</>),
  nha: (<><path d="M6 31L32 8l26 23Z" fill="#c4502f" /><path d="M12 31h40v26H12Z" fill={CREAM} /><path d="M26 57V42h12v15Z" fill={WOOD} /></>),
  cat_do: (<><path d="M10 32h44v26H10Z" fill={WOOD} /><path d="M32 5v27M22 23l10 11 10-11" fill={none} strokeWidth="5" /></>),
  viec_chung: <path d="M32 6l8 16 18 3-13 13 3 18-16-9-16 9 3-18L6 25l18-3Z" fill={YEL} />,

  // ---------- mã hình của lib/chores/guides.ts ----------
  mau_ve: (<><path d="M13 26l6-18 6 18M27 26l5-18 5 18M39 26l6-18 6 18" fill={CREAM} /><path d="M13 26h12v32H13Z" fill={RED} /><path d="M27 26h10v32H27Z" fill={GREEN} /><path d="M39 26h12v32H39Z" fill={BLUE} /></>),
  giay_ve: (<><path d="M9 8h40v48H9Z" fill={WHITE} /><path d="M15 44q9-16 17-4t12-6" fill={none} stroke={GREEN} strokeWidth="3.5" /><circle cx="37" cy="20" r="6" fill={YEL} /><g transform="rotate(35 50 40)"><path d="M46 20h8v30l-4 9-4-9Z" fill={RED} /></g></>),
  giay_the_duc: (<><path d="M7 28q1-10 9-9l9 9q8 8 24 10q11 2 10 12H7Z" fill={BLUE} /><path d="M7 50h52v7H7Z" fill={WHITE} /><path d="M24 29l-6 6M31 34l-6 6M38 37l-5 6" fill={none} stroke={WHITE} strokeWidth="3.5" /></>),
  nhac_cu: (<g transform="rotate(40 32 32)"><path d="M26 3h12l2 56H24Z" fill="#f2d3a2" /><path d="M26 3h12v10H26Z" fill={WOOD} /><circle cx="32" cy="22" r="3" fill={INK} /><circle cx="32" cy="32" r="3" fill={INK} /><circle cx="32" cy="42" r="3" fill={INK} /><circle cx="32" cy="51" r="3" fill={INK} /></g>),
  keo_ho: (<><path d="M14 8l24 32M42 8L18 40" fill={none} strokeWidth="5" /><circle cx="14" cy="49" r="8" fill={RED} /><circle cx="40" cy="49" r="8" fill={RED} /><path d="M49 22h11v34H49Z" fill={YEL} /><path d="M51 12h7v10h-7Z" fill={BLUE} /></>),
  cong_nghe: (<><path d="M32 6l5 8 9-3 1 10 10 1-4 9 8 6-8 6 4 9-10 1-1 10-9-3-5 8-5-8-9 3-1-10-10-1 4-9-8-6 8-6-4-9 10-1 1-10 9 3Z" fill={GREY} /><circle cx="32" cy="35" r="10" fill={YEL} /></>),
  quan_ao: (<><path d="M5 12l10-6q6 5 12 0l10 6-5 9-4-2v21H14V19l-4 2Z" fill={BLUE} /><path d="M33 30h24l4 29H49l-4-18-4 18H30Z" fill={YEL} /></>),
  tat: (<><path d="M10 7h15v27l14 11q6 8-2 13t-15-3L10 42Z" fill={RED} /><path d="M10 14h15" fill={none} stroke={WHITE} strokeWidth="4" /><path d="M33 6h14v24l10 9q5 8-3 12t-13-3l-8-9Z" fill={TEAL} /><path d="M33 13h14" fill={none} stroke={WHITE} strokeWidth="4" /></>),
  nuoc: (<><path d="M32 5q22 28 18 40q-4 14-18 14t-18-14Q10 33 32 5Z" fill={SKY} /><path d="M22 42q1 9 9 10" fill={none} stroke={WHITE} strokeWidth="4" /></>),
  ghe_doc: (<><path d="M13 7h10v30H13Z" fill={WOOD} /><path d="M10 34h36v10H10Z" fill={RED} /><path d="M14 44v15M42 44v15" fill={none} strokeWidth="5" /><path d="M46 12h14M53 12v-6M46 12l-5 10h24l-5-10" fill={YEL} /></>),
  kep_sach: (<><path d="M10 10h44v46H10Z" fill={WHITE} /><path d="M32 10v46M16 22h10M16 32h10M16 42h10" fill={none} /><path d="M39 6h11v32l-5.5-7-5.5 7Z" fill={RED} /></>),
  viec: (<><path d="M14 10h36v48H14Z" fill={WHITE} /><path d="M24 6h16v9H24Z" fill={WOOD} /><path d="M20 28l4 4 7-8M20 44l4 4 7-8" fill={none} stroke={GREEN} strokeWidth="4" /><path d="M36 30h9M36 46h9" fill={none} /></>),
};

export const DRAWN_IDS = Object.keys(DRAW);

/** Chỉ nét vẽ (khung 64×64), để đặt vào hình khác như TaskArt. */
export function ChoreGlyph({ id }: { id: string }) {
  return <>{DRAW[id.replace(/-/g, "_")] ?? DRAW.viec_chung}</>;
}

export function ChoreArt({ id, size = 56, ...p }: ArtProps & { id: string }) {
  const key = id.replace(/-/g, "_");
  return (
    <Art {...p} size={size} data-art={DRAW[key] ? key : "viec_chung"}>
      <g stroke={INK} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">{DRAW[key] ?? DRAW.viec_chung}</g>
    </Art>
  );
}
