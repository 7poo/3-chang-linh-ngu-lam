"use client";
import Link from "next/link";
import { Lac } from "@/components/Lac";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="noi-dung" className="narrow stack center" style={{ padding: 24, alignItems: "center", minHeight: "100dvh", justifyContent: "center" }} role="alert">
      <Lac pose="welcome" size={140} />
      <h1>Có gì đó trục trặc</h1>
      <p className="muted">Không phải lỗi của con. Con thử lại, hoặc về trang chính nhé.</p>
      <div className="row" style={{ justifyContent: "center" }}>
        <button type="button" className="btn primary" onClick={reset}>Thử lại</button>
        <Link className="btn" href="/">Về trang chính</Link>
      </div>
    </main>
  );
}
