// Soạn cặp theo thời khóa biểu: danh sách môn cố định, đồ suy ra từ môn, "ngày mai" theo giờ gia đình. Thuần, dùng được ở cả máy chủ và client.
export const SUBJECTS = [
  { id: "toan", label: "Toán", art: "math-blocks" },
  { id: "tieng_viet", label: "Tiếng Việt", art: "book" },
  { id: "tieng_anh", label: "Tiếng Anh", art: "globe" },
  { id: "khoa_hoc", label: "Khoa học", art: "flask" },
  { id: "su_dia", label: "Sử, Địa", art: "tree" },
  { id: "dao_duc", label: "Đạo đức", art: "heart" },
  { id: "mi_thuat", label: "Mĩ thuật", art: "palette" },
  { id: "am_nhac", label: "Âm nhạc", art: "music" },
  { id: "the_duc", label: "Thể dục", art: "ball" },
  { id: "tin_hoc", label: "Tin học", art: "computer" },
] as const;
export type SubjectId = (typeof SUBJECTS)[number]["id"];
export const isSubject = (v: unknown): v is SubjectId => SUBJECTS.some((s) => s.id === v);

export type BagItem = { id: string; label: string; art: string; group: "sach" | "khac" };
/** Môn dùng đồ riêng thay cho sách vở. */
const OWN: Partial<Record<SubjectId, [string, string, string][]>> = {
  mi_thuat: [["vo_ve", "Vở vẽ", "notebook"], ["hop_mau", "Hộp màu", "palette"]],
  the_duc: [["giay", "Giày", "shoe"], ["do_the_duc", "Đồ thể dục", "shirt"]],
};
/** Hôm nào đi học cũng mang. */
const ALWAYS: [string, string, string][] = [["hop_but", "Hộp bút", "pencil"], ["binh_nuoc", "Bình nước", "bottle"]];

/** Đồ cần mang cho các môn: sách vở trước, đồ khác sau; không trùng. Không học thì không có gì. */
export function bagItems(subjects: readonly SubjectId[]): BagItem[] {
  if (!subjects.length) return [];
  const chosen = SUBJECTS.filter((s) => subjects.includes(s.id));
  const books: BagItem[] = chosen.filter((s) => !OWN[s.id]).map((s) => ({ id: `sv_${s.id}`, label: s.label, art: s.art, group: "sach" }));
  const other: BagItem[] = [...chosen.flatMap((s) => OWN[s.id] ?? []), ...ALWAYS].map(([id, label, art]) => ({ id, label, art, group: "khac" }));
  return [...books, ...other];
}
export const isItemId = (v: unknown): v is string => typeof v === "string" && bagItems(SUBJECTS.map((s) => s.id)).some((i) => i.id === v);

/** Giờ gia đình: Việt Nam, UTC+7, không phụ thuộc múi giờ của máy (khớp familyDate của máy chủ). */
export function familyClock(ms: number): { date: string; hour: number } {
  const iso = new Date(ms + 7 * 3600_000).toISOString();
  return { date: iso.slice(0, 10), hour: Number(iso.slice(11, 13)) };
}
const at = (date: string) => new Date(`${date}T00:00:00Z`);
export const nextDay = (date: string) => new Date(at(date).getTime() + 86400_000).toISOString().slice(0, 10);
/** 0 = Chủ nhật, 1 = Thứ 2 ... 6 = Thứ 7. */
export const weekdayOf = (date: string) => at(date).getUTCDay();
export const dayName = (weekday: number) => (weekday === 0 ? "Chủ nhật" : `Thứ ${weekday + 1}`);
export const WEEKDAYS = [1, 2, 3, 4, 5, 6] as const;

export type BagView = { days: Record<string, SubjectId[]>; packed: { for_date: string; items: string[] } | null };
export const EMPTY_BAG: BagView = { days: {}, packed: null };

/** off = ngày đó không học; unset = chưa chọn môn; todo = còn thiếu đồ; done = đủ đồ. */
export type BagStatus = "off" | "unset" | "todo" | "done";
export function packedFor(view: BagView, date: string): string[] {
  return view.packed?.for_date === date ? view.packed.items : [];
}
export function bagStatus(view: BagView, date: string): BagStatus {
  const wd = weekdayOf(date);
  if (wd === 0) return "off";
  const subjects = view.days[wd];
  if (!subjects) return "unset";
  if (!subjects.length) return "off";
  const packed = packedFor(view, date);
  return bagItems(subjects).every((i) => packed.includes(i.id)) ? "done" : "todo";
}
