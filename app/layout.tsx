import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SAN Dental — стоматология в Атырау",
  description:
    "SAN Dental: семейная стоматология, лечение детей и взрослых, имплантация и протезирование в Атырау.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased">{children}</body>
    </html>
  );
}
