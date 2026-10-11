import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cody Liew",
  description: "Projects and things I have built.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
