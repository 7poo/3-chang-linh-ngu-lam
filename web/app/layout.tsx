import type { Metadata, Viewport } from "next";
import { StoreProvider } from "@/lib/store";
import "./globals.css";
import "./motion.css";

export const metadata: Metadata = {
  title: "Lạc · Bạn đồng hành học tập",
  description: "Trợ lý AI đồng hành cho trẻ 8–12 tuổi và gia đình (bản thử, dữ liệu giả).",
  icons: { icon: "/lac/avatar.webp" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#c8261b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <a className="skip" href="#noi-dung">Bỏ qua, tới nội dung</a>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
