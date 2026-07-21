import type { Metadata } from "next";
import "../styles/fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "FUNDNEST | Expert-Managed Wealth Growth",
  description: "The next generation of expert-managed wealth growth. Secure and built for everyone.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning={true}>
      <body className="antialiased overflow-x-hidden" suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}
