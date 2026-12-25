// docs/33: tên hình được phép dùng trong kịch bản. Nền ở public/companion/scenes/<tên>.svg (400×260), vật ở public/companion/props/<tên>.svg (64×64).
// Các tên trong public/illustrations cũng dùng được cho `art`, `cover` và `Choice.art`. tests/companion-content.test.ts kiểm tệp có thật.
export const SCENES = [
  "bien-dem", "hai-dang", "hai-dang-tat", "hang-oc", "cho-dem", "rung", "lang-may", "xuong-may", "le-hoi", "troi-sao",
  "san-nha", "bep", "phong-ngu", "lop-hoc", "san-truong", "con-duong", "vuon", "bai-bien",
] as const;
export const PROPS = [
  // Truyện
  "den-long", "day-thung", "sao-tre", "cua-da", "meo-mun", "rai-ca", "bach-tuoc", "manh-guong", "ong-giu-den", "truong-lang", "may-nho", "may-lam-may", "ban-do", "ruong", "chia-khoa", "o-nguoc", "banh-may",
  // Người
  "ban-trai", "ban-gai", "ban-nhom", "co-giao", "me", "ba", "ong-ba", "em-be",
  // Vì sao, Dạy Lạc, đố vui
  "cau-vong", "mat-trang", "mat-troi", "giot-nuoc", "bang-da", "bong-bong", "nam-cham", "con-kien", "con-meo", "con-ca", "khung-long", "cu-hanh", "ban-tay", "qua-nui", "la-vang", "banh-pizza", "dong-ho", "den-giao-thong", "cai-dieu", "xa-phong",
  // Trong lòng
  "hop-lo", "trai-tim-am", "la-co", "loa", "dau-hoi", "phong-thu",
] as const;
export const propSrc = (name: string): string => `/${(PROPS as readonly string[]).includes(name) ? "companion/props" : "illustrations"}/${name}.svg`;
export const sceneSrc = (name: string): string => `/companion/scenes/${name}.svg`;
