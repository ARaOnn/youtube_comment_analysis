import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "YouTube Comment Insight",
  description: "YouTube 댓글 반응과 개선 액션을 정리하는 로컬 분석 도구",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
