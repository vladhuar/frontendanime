import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";

import CookieConsent from "@/components/consent/CookieConsent";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { SITE_NAME, getSiteUrl } from "@/lib/site";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl = getSiteUrl();

const SITE_DESCRIPTION =
  "Descubre en qué plataformas oficiales ver anime en Latinoamérica y si tiene doblaje latino. Streaming legal, sin enlaces piratas.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Animwhere — Dónde ver anime online en Latinoamérica",
    template: "%s | Animwhere",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "dónde ver anime",
    "anime con doblaje latino",
    "anime legal latinoamérica",
    "Crunchyroll Latinoamérica",
    "Netflix anime",
    "doblaje latino",
    "Animwhere",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_LA",
    url: "/",
    siteName: SITE_NAME,
    title: "Animwhere — Dónde ver anime online en Latinoamérica",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: "Animwhere — Dónde ver anime online en Latinoamérica",
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "entertainment",
};

export const viewport: Viewport = {
  themeColor: "#06050b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <a
          href="#contenido"
          className="sr-only z-[200] rounded-lg bg-brand-500 px-4 py-2 font-bold text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Saltar al contenido
        </a>

        <Navbar />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Footer />
        <CookieConsent />
      </body>
    </html>
  );
}
