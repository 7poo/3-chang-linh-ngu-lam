// Bé – Tìm người lớn: màn nhỏ, một hình và một dòng. KHÔNG gửi yêu cầu nào (khác "Cần giúp" trong từng việc).
import { BackButton } from "./BackButton";
import { illustrationSrc } from "@/components/visual/logic-b";
import css from "./nguoi-lon.module.css";

export default function FindAdult() {
  return (
    <div className="narrow stack">
      <section className={css.box}>
        <img className={css.pic} src={illustrationSrc("raised-hand")} alt="" aria-hidden="true" />
        <h1 className={css.say}>Gọi ba mẹ hoặc thầy cô</h1>
      </section>
      <BackButton />
    </div>
  );
}
