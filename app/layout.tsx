import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Card Battle",
  description: "Card Battle",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        {children}
      </body>
    </html>
  );
}
