import type { Metadata, Viewport } from "next";
import { Fredoka, Lexend } from "next/font/google";
import "./globals.css";

// Lexend for reading (made for easier reading), Fredoka for headings and buttons.
// next/font serves them from this site, so the browser makes no requests to Google.
const lexend = Lexend({ subsets: ["latin"], variable: "--font-text", display: "swap" });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-display", display: "swap" });

// Lets the page use the whole phone screen; the CSS keeps text clear of the notch and home bar.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: "Lesebuddy",
  description: "A German reading buddy: read a story aloud, answer a few spoken questions, see what to work on.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lexend.variable} ${fredoka.variable}`}>
      <body>{children}</body>
    </html>
  );
}
