// Bé – Tìm người lớn: màn nhỏ, một hình và một dòng. KHÔNG gửi yêu cầu nào (khác "Cần giúp" trong từng việc).
import { BackButton } from "./BackButton";
import { illustrationSrc } from "@/components/visual/logic-b";
import css from "./nguoi-lon.module.css";

export default function FindAdult() {
  return (
    <div className={`narrow stack ${css.page}`}>
      <section className={css.box}>
        <img className={css.pic} src={illustrationSrc("raised-hand")} alt="" aria-hidden="true" />
        <h1 className={css.say}>Gọi ba mẹ hoặc thầy cô</h1>
      </section>
      <BackButton />
      <a href="tel:111" className={`btn block ${css.call}`}><strong>Gọi 111</strong><span>Tổng đài trẻ em 111</span></a>
      <p className={css.note}>Lạc không tự gọi ai được.</p>
    </div>
  );
}
