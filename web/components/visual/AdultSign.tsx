import s from "./AdultSign.module.css";

export const ADULT_TEXT = "Làm cùng người lớn nhé";

/**
 * docs/30 3.6: việc có rủi ro. Hình hai bàn tay (lớn và nhỏ), màu vàng ấm, không đỏ báo động.
 * full: hình + chữ. icon: chỉ hình, tên đọc được nằm ở alt (dùng trong hàng việc và cạnh nút).
 */
export function AdultSign({ icon = false, size = 32 }: { icon?: boolean; size?: number }) {
  if (icon) {
    return <img className={s.icon} src="/illustrations/two-hands.svg" alt={ADULT_TEXT} title={ADULT_TEXT} width={size} height={size} data-adult-sign="icon" />;
  }
  return (
    <p className={s.sign} data-adult-sign="full">
      <img src="/illustrations/two-hands.svg" alt="" aria-hidden="true" width={52} height={52} />
      <strong>{ADULT_TEXT}</strong>
    </p>
  );
}
