import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HoopMind | AI Basketball Training",
  description:
    "A modern AI-powered basketball training app for daily drills, progress tracking, and coaching advice.",
  icons: {
    icon: "/favicon.ico"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background">{children}</body>
    </html>
  );
}
