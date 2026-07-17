import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CvSU-Imus DCS SFMS",
  description: "Collect and analyze stakeholder feedback.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
