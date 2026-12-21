"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { today, useStore } from "@/lib/store";

export default function Home() {
  const router = useRouter();
  const { child, tasks } = useStore();
  const [text, setText] = useState("");
  const pending = tasks.filter((t) => (t.status === "assigned" || t.status === "in_progress") && t.dueDate <= today()).length;
  const ask = (params: Record<string, string>) => router.push("/hoi-bai?" + new URLSearchParams(params));

  return (
    <div className="home">
      <div className="orb" aria-hidden="true"><img src="/lac/avatar.webp" alt="" /></div>
      <div className="center">
        <h1>Chào {child.nickname}!</h1>
        <p className="muted">Hôm nay con muốn Lạc giúp gì?</p>
      </div>

      <form className="composer" onSubmit={(e) => { e.preventDefault(); ask(text.trim() ? { de: text.trim() } : {}); }}>
        <label>
          <span className="sr-only">Nhập đề toán của con</span>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Nhập đề toán của con…" maxLength={300} />
        </label>
        <div className="row between">
          <div className="row">
            <button type="button" className="btn primary" onClick={() => ask({ anh: "chup" })}><Icon name="camera" />Chụp bài</button>
            <button type="button" className="btn" onClick={() => ask({ anh: "chon" })}><Icon name="image" />Chọn ảnh</button>
          </div>
          <button type="submit" className="icon-btn primary" aria-label="Gửi"><Icon name="send" /></button>
        </div>
      </form>

      <div className="quick">
        <Link className="btn" href="/tien-bo#on-tap"><Icon name="math" size={28} />Ôn Toán</Link>
        <Link className="btn" href="/chuan-bi-cap"><Icon name="bag" size={28} />Chuẩn bị cặp</Link>
        <Link className="btn" href="/tien-bo"><Icon name="chart" size={28} />Xem tiến bộ</Link>
      </div>
      <p className="center">
        <Link href="/viec-hom-nay">{pending ? `Con có ${pending} việc hôm nay` : "Xem việc hôm nay"}</Link>
      </p>
      <p className="center muted small">Lạc là trợ lý AI, không phải người thật. Bản thử dùng dữ liệu giả.</p>
    </div>
  );
}
