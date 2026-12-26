// docs/40: kiểu chung của câu tình trạng. Hàm thuần ở ./status.ts, không React, không server, không AI.
import type { Act, DayView, JourneyView, Mood } from "../lac/journey.ts";

export type AreaId = "hoc" | "suy_luan" | "tu_lap" | "cam_xuc" | "thich";
/** Nhãn luôn có chữ. tone: xanh = tự làm/đã qua, vang = đang tập/đang thử, thuong = chỉ kể. */
export type Mark = { text: string; tone: "xanh" | "vang" | "thuong"; mood?: Mood; day?: string };
/**
 * Một chủ đề, một trò, một loại việc… `tries` tăng dần theo giờ. `chart`: true khi từ ba lần trở lên có thứ để vẽ.
 * `axis` (chỉ có ở bài học và trò): "tu_luc" = bài học, trục dọc là ba bậc `rung(act)` của ./status.ts; "muc" = trò, trục dọc là mức ván.
 */
export type Topic = { skill: string; name: string; line: string; tries: Act[]; chart: boolean; axis?: "tu_luc" | "muc" };
/** `empty`: chưa có gì được ghi (vẫn hiện dòng). `todo`: một việc ba mẹ làm được ngay ở mặt này. */
export type AreaStatus = { id: AreaId; name: string; line: string; marks: Mark[]; topics: Topic[]; todo: string | null; empty: boolean };

export type AreaStatusFn = (view: JourneyView, name: string) => AreaStatus[]; // luôn đủ năm mặt, đúng thứ tự
/** today: "hôm nay" theo giờ Việt Nam (mặc định là lúc gọi), để nhắc lại điều con vừa gửi. */
export type TripLineFn = (view: JourneyView, name: string, today?: string) => string; // câu của Lạc ở đầu Hành trình
export type AskOneFn = (view: JourneyView, name: string) => string | null; // "Cùng con tối nay"
/** minutes null = không có phút học. line: một câu gộp, null khi hôm đó chưa có gì. */
export type DayLineFn = (day: DayView, name: string) => { minutes: number | null; line: string | null };
