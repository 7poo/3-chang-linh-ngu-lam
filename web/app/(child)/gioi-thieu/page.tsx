import Link from "next/link";
import { Icon } from "@/components/Icon";
import { LacSays } from "@/components/Lac";
import { PageHeader } from "@/components/ui";

export default function About() {
  return (
    <div className="narrow stack">
      <PageHeader title="Lạc là ai?" back="/" />
      <LacSays pose="welcome">Mình là Lạc, một trợ lý AI. Mình không phải người thật.</LacSays>

      <section className="card">
        <h2>Mình giúp được</h2>
        <ul>
          <li>Cùng con làm bài toán, từng bước một.</li>
          <li>Đưa gợi ý khi con chưa biết làm.</li>
          <li>Nhắc các bước của việc hôm nay, ví dụ chuẩn bị cặp.</li>
        </ul>
      </section>

      <section className="card">
        <h2>Mình không làm</h2>
        <ul>
          <li>Mình không thay thầy cô, ba mẹ hay bạn bè.</li>
          <li>Mình không chấm con giỏi hay kém, không xếp hạng.</li>
          <li>Mình có thể nhầm. Thấy lạ thì con hỏi người lớn nhé.</li>
        </ul>
      </section>

      <section className="card">
        <h2>Ba mẹ thấy gì?</h2>
        <ul>
          <li>Việc nào con đang làm, con báo đã xong, hay con cần giúp.</li>
          <li>Con đã hỏi bài, có dùng gợi ý, hay đã dừng.</li>
          <li>Nếu ba mẹ cho phép lưu hồ sơ luyện tập: các bước con đã thử và bài ví dụ.</li>
        </ul>
        <h3>Ba mẹ không tự thấy</h3>
        <p>Toàn bộ cuộc trò chuyện và ảnh bài của con không tự hiện cho ba mẹ.</p>
      </section>

      <section className="note" id="can-giup">
        <h2>Cần giúp gấp?</h2>
        <p>Con hãy tìm ngay một người lớn ở gần: ba mẹ, thầy cô hoặc người thân.</p>
        <p>Con cũng có thể gọi <a href="tel:111">Tổng đài trẻ em 111</a>.</p>
        <p><strong>Lạc không tự gọi ai đến giúp được.</strong></p>
      </section>

      <p className="muted small">Đây là bản thử với dữ liệu giả, chưa có AI thật trả lời.</p>
      <Link href="/hoi-bai" className="btn primary block"><Icon name="math" />Quay về hỏi bài</Link>
    </div>
  );
}
