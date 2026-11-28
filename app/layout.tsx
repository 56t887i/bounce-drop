import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BOUNCE DROP — CS2 Case Simulator",
  description: "Открывай кейсы, собирай коллекцию и испытывай удачу в BOUNCE DROP.",
  applicationName: "BOUNCE DROP"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
