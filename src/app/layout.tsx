import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { SITE_URL } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Illmora | Academy management for Quran and Islamic academies",
    template: "%s | Illmora",
  },
  description:
    "Illmora is an all-in-one academy management platform: scheduling across time zones, attendance, lesson reports and student progress for Quran and Islamic education academies.",
  openGraph: {
    title: "Illmora | Run Your Academy. Not Your Administration.",
    description:
      "Scheduling, attendance, lesson reports and progress for Quran and Islamic education academies.",
    url: SITE_URL,
    siteName: "Illmora",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b3a2b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
