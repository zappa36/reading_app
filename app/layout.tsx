import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Speech Test",
  description: "Milestone 1: how well speech-to-text understands her reading German aloud.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
