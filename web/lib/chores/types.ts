// docs/40: kịch bản "Cùng làm" từng màn. Viết sẵn trong mã, không AI. AI không đánh dấu xong thay con.
/** Mã hình; components/chores/ChoreArt.tsx vẽ, mã lạ thì vẽ hình việc chung. */
export type ArtId = string;
export type Option = { label: string; art?: ArtId; next?: string };
export type Screen = {
  id: string;
  say: string; // một câu Lạc nói, đọc thành tiếng, tối đa khoảng 90 ký tự
  art: { id: ArtId; label?: string }[]; // 1–3 hình
  options?: Option[]; // có thì con chọn một; next: id màn kế (bỏ trống = màn liền sau)
  button?: string; // nút lớn; bỏ trống khi có options
  stuck: string[]; // "Con gặp khó": 2–3 cách gỡ của đúng bước này
  next?: string; // màn kế khi bấm nút lớn (bỏ trống = màn liền sau), để nhảy qua nhánh khác
};
export type Guide = { id: string; title: string; adult: boolean; screens: Screen[] };

/** Thứ 2..7 = "2".."7". Tên môn là chữ, tối đa 10 môn mỗi ngày, 30 ký tự. */
export type Weekday = "2" | "3" | "4" | "5" | "6" | "7";
export type Timetable = { days: Partial<Record<Weekday, string[]>> };
export type Subject = { name: string; art: ArtId; things: { id: ArtId; label: string }[] };
