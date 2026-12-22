import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRightIcon, GridIcon, LayersIcon, SparklesIcon } from "@/components/icons";
import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import { SITE_NAME, getSiteUrl } from "@/lib/site";

const PAGE_PATH = "/crear";
const TITLE = "Creador de Tier Lists y Top 9 de Anime";
const DESCRIPTION =
  "Crea tu tier list o tu Top 9 de anime gratis: usa portadas del catálogo o tus propias imágenes, hasta 20 puestos y descarga la imagen en 1:1 o 9:16.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "crear tier list de anime online gratis",
    "generador de top 9 anime",
    "top 9 anime",
    "top 3x3 anime",
    "creador de contenido anime",
    "herramientas para fans del anime",
  ],
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "website",
    locale: "es_LA",
    url: PAGE_PATH,
    siteName: SITE_NAME,
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const TOOLS = [
  {
    href: "/crear-tierlist",
    icon: LayersIcon,
    accent: "border-brand-400/25 bg-brand-500/10 text-brand-300",
    title: "Creador de Tier Lists de Anime",
    text: "Clasifica tus animes, películas o juegos de S a D, personaliza filas, colores y título, sube tus propias imágenes y descarga tu tier list en 1:1 o 9:16.",
    cta: "Crear mi Tier List",
  },
  {
    href: "/top-9",
    icon: GridIcon,
    accent: "border-grape-400/25 bg-grape-500/10 text-grape-300",
    title: "Generador de Top 9 de Anime",
    text: "Elige tus 9 animes favoritos en una cuadrícula 3×3, cambia a Top 5, Top 10 o hasta 20 puestos y sube tus propias imágenes. Descarga tu Top en 1:1 o 9:16 para TikTok, WhatsApp y Facebook.",
    cta: "Crear mi Top 9",
  },
];

export default function CrearHubPage() {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${PAGE_PATH}`;

  const ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    url: pageUrl,
    description: DESCRIPTION,
    inLanguage: "es",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: siteUrl },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: TOOLS.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.title,
        url: `${siteUrl}${tool.href}`,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />

      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="absolute -right-24 top-0 h-80 w-80 rounded-full bg-grape-600/20 blur-3xl" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-10 sm:px-6 sm:pb-14 sm:pt-14">
          <nav aria-label="Migas de pan" className="flex items-center gap-2 text-xs text-white/45">
            <Link href="/" className="transition-colors hover:text-white">
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/60">Crear</span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-3.5 py-1.5 text-xs font-semibold text-brand-200">
              <SparklesIcon className="h-3.5 w-3.5" />
              Herramientas gratis para fans del anime
            </span>

            <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-[1.07] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Crea tu <span className="text-gradient">Tier List</span> o tu{" "}
              <span className="text-gradient">Top 9</span> de Anime
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
              Elige una herramienta, arma tu ranking con portadas reales del catálogo o con tus
              propias imágenes y descarga la imagen lista para compartir. Todo en tu navegador,
              sin registro y guardado solo en tu dispositivo.
            </p>
          </div>
        </div>
      </section>

      <AdWrapperLayout>
        <div className="w-full py-10 sm:py-12">
        <div className="grid gap-4 md:grid-cols-2">
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="surface group flex flex-col rounded-3xl p-6 transition hover:border-brand-400/40 hover:bg-white/[0.05]"
            >
              <span
                className={`grid h-12 w-12 place-items-center rounded-2xl border ${tool.accent}`}
              >
                <tool.icon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-xl font-extrabold tracking-tight text-white">
                {tool.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-white/55">{tool.text}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-300">
                {tool.cta}
                <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
        </div>
      </AdWrapperLayout>
    </>
  );
}
