import type { Metadata } from "next";
import {
  IBM_Plex_Sans_Condensed,
  IBM_Plex_Mono,
  Source_Serif_4,
} from "next/font/google";
import "./globals.css";

/* Uchala shrift ham kirill alifbosini qo'llab-quvvatlaydi.
   DIQQAT: Google Fonts'da bu to'plam nomi "cyrillic" emas,
   "cyrillic-ext" deb yuritiladi. */

const plexCondensed = IBM_Plex_Sans_Condensed({
  variable: "--font-plex-condensed",
  subsets: ["latin", "latin-ext", "cyrillic-ext"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin", "latin-ext", "cyrillic"],
  style: ["normal", "italic"],
  weight: ["400", "600"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin", "latin-ext", "cyrillic-ext"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Muhandislik Akademiyasi",
  description:
    "Mexanikaning fundamental fanlari bo'yicha interaktiv o'quv platformasi",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uz">
      <body
        className={`${plexCondensed.variable} ${sourceSerif.variable} ${plexMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
