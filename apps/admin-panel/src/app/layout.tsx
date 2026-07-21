import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FundNest - Premium Admin Dashboard",
  description: "FundNest Admin Panel",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}
