import type { Metadata, Viewport } from "next";
import "./globals.css";

// Lets the page use the whole phone screen; the CSS keeps text clear of the notch and home bar.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f6f5f2",
};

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
