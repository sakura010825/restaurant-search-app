import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "飲食店検索アプリ",
  description: "Google Maps Places APIを使用した飲食店検索アプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

