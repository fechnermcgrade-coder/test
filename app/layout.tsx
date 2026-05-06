import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "暖心留言板",
  description: "把今天的温暖小事写成一张会被看见的留言便签。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
