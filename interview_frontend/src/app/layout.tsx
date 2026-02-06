import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Billing & Time Tracking",
  description: "Billing and time tracking system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
