// Ngày tháng tiếng Việt cho cuốn sổ. Ngày là chuỗi YYYY-MM-DD (đã theo giờ của gia đình).
const WEEKDAY = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const at = (d: string) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)));
export const weekday = (d: string) => WEEKDAY[at(d).getUTCDay()];
export const longDay = (d: string) => `${weekday(d)}, ${+d.slice(8, 10)} tháng ${+d.slice(5, 7)}`;
export const monthName = (m: string) => `Tháng ${+m.slice(5, 7)}, ${m.slice(0, 4)}`;
export const dayMonth = (d: string) => `${+d.slice(8, 10)}/${+d.slice(5, 7)}`;
export const fullDay = (d: string) => `${+d.slice(8, 10)}/${+d.slice(5, 7)}/${d.slice(0, 4)}`;
export const isDay = (v: string | null | undefined): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(at(v).getTime()) && at(v).toISOString().slice(0, 10) === v;
