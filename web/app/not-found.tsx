import Link from "next/link";
import { Lac } from "@/components/Lac";

export default function NotFound() {
  return (
    <main id="noi-dung" className="narrow stack center" style={{ padding: 24, alignItems: "center", minHeight: "100dvh", justifyContent: "center" }}>
      <Lac pose="welcome" size={140} />
      <h1>Mình không tìm thấy trang này</h1>
      <p className="muted">Có thể đường dẫn bị gõ sai. Mình quay về nhà nhé.</p>
      <Link className="btn primary" href="/">Về trang chính</Link>
    </main>
  );
}
