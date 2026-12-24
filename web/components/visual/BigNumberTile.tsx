/**
 * BigNumberTile: số lớn (34px) + icon + nhãn <= 3 từ. Có onClick thì là nút lọc (aria-pressed theo `selected`),
 * không thì chỉ là ô hiển thị. Vùng chạm >= 64px cao.
 * Props: value (số hoặc chuỗi), label, icon, tone (cùng bảng màu trạng thái), selected, onClick.
 */
import { Icon, type IconName } from "../Icon";
import { clampWords, formatBigNumber } from "./visualLogic";
import s from "./visual.module.css";

export type TileTone = "help" | "working" | "paused" | "reported" | "confirmed" | "idle" | "deleting";

export function BigNumberTile({ value, label, icon, tone = "idle", selected = false, onClick }: {
  value: number | string; label: string; icon: IconName; tone?: TileTone; selected?: boolean; onClick?: () => void;
}) {
  const text = clampWords(label, 3);
  const shown = formatBigNumber(value);
  const cls = [s.tile, s[`tone_${tone}`], selected ? s.tileSelected : "", onClick ? s.tileBtn : ""].filter(Boolean).join(" ");
  const body = (
    <>
      <Icon name={icon} size={26} strokeWidth={2.1} />
      <span className={s.tileValue}>{shown}</span>
      <span className={s.tileLabel}>{text}</span>
    </>
  );
  return onClick
    ? <button type="button" className={cls} aria-pressed={selected} aria-label={`${text}: ${shown}`} onClick={onClick}>{body}</button>
    : <div className={cls} role="group" aria-label={`${text}: ${shown}`}>{body}</div>;
}
