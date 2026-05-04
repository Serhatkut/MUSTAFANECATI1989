import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "Mustafa Necati İlkokulu 5-F (1989)",
  description: "Yıllar Geçse de Hatıralar Bizimle. 1989 yılında aynı sınıfı paylaşan arkadaşlarımızın geçmişini, bugününü ve güzel hatıralarını bir araya getiren anılar albümü.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>
        <main>{children}</main>
        <Navigation />
      </body>
    </html>
  );
}
