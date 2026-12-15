import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DeepSift · 深度研究工作台",
  description: "能自主检索、阅读、验证并生成引用报告的研究 Agent",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

