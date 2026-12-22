import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { preconnect, prefetchDNS } from "react-dom";

import CookieConsent from "@/components/consent/CookieConsent";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { CONTACT_EMAIL, SITE_NAME, getSiteUrl } from "@/lib/site";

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

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Dónde ver anime online con doblaje latino | Animwhere",
    template: "%s | Animwhere",
  },
  description:
    "Descubre dónde ver anime online legal en Latinoamérica: plataformas oficiales como Crunchyroll, Netflix y Prime Video, y qué animes tienen doblaje latino. Sin enlaces piratas.",
  applicationName: SITE_NAME,
  keywords: [
    "dónde ver anime",
    "dónde ver anime online",
    "anime con doblaje latino",
    "anime legal latinoamérica",
    "Crunchyroll Latinoamérica",
    "Netflix anime",
    "doblaje latino",
    "Animwhere",
  ],
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": [
        { url: "/rss.xml", title: "Animwhere — Noticias de anime" },
      ],
    },
  },
  openGraph: {
    type: "website",
    locale: "es_LA",
    url: "/",
    siteName: SITE_NAME,
    title: "Dónde ver anime online con doblaje latino | Animwhere",
    description:
      "Descubre dónde ver anime online legal en Latinoamérica: plataformas oficiales como Crunchyroll, Netflix y Prime Video, y qué animes tienen doblaje latino. Sin enlaces piratas.",
    images: [
      {
        url: "/favicon.ico",
        alt: "Animwhere — Dónde ver anime en Latinoamérica",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dónde ver anime online con doblaje latino | Animwhere",
    description:
      "Descubre dónde ver anime online legal en Latinoamérica: plataformas oficiales como Crunchyroll, Netflix y Prime Video, y qué animes tienen doblaje latino. Sin enlaces piratas.",
    images: ["/favicon.ico"],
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

const siteUrl = getSiteUrl();

const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: SITE_NAME,
  url: siteUrl,
  logo: {
    "@type": "ImageObject",
    url: `${siteUrl}/icon.svg`,
  },
  email: CONTACT_EMAIL,
  description:
    "Guía de streaming legal para descubrir dónde ver anime online en Latinoamérica y qué títulos tienen doblaje latino.",
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: SITE_NAME,
  alternateName: "Animwhere — Dónde ver anime en Latinoamérica",
  url: siteUrl,
  description:
    "Guía de streaming legal para descubrir dónde ver anime online en Latinoamérica y qué títulos tienen doblaje latino.",
  inLanguage: "es-LA",
  publisher: { "@id": `${siteUrl}/#organization` },
};

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default function RootLayout({ children }: { children: ReactNode }) {
  // Las portadas de anime se sirven desde el CDN de AniList. Calentamos la
  // conexión antes de que el navegador descubra las primeras tarjetas.
  prefetchDNS("https://s4.anilist.co");
  preconnect("https://s4.anilist.co");
  prefetchDNS("https://img.anili.st");
  preconnect("https://img.anili.st");

  return (
    <html lang="es" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <a
          href="#contenido"
          className="sr-only z-[200] rounded-lg bg-brand-500 px-4 py-2 font-bold text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Saltar al contenido
        </a>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(organizationLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(websiteLd) }}
        />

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