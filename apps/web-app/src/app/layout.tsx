import type { Metadata } from "next";
import "../styles/fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "FUNDNEST | Secure Portal",
  description: "Access your portfolio anytime, anywhere.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
