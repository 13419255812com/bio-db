import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bio DB - 生物数据库导航",
  description: "GEO / TCGA 生物数据库链接管理与浏览",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-white text-gray-900 antialiased">{children}</body>
    </html>
  );
}
