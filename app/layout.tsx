import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Birthday Tracker",
  description: "Keep track of birthdays for friends, family, and colleagues",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#0d0828] text-white min-h-screen antialiased">{children}</body>
    </html>
  );
}
