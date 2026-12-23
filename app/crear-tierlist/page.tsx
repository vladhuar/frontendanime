import type { Metadata } from "next";
import Link from "next/link";

import TierListBuilderClient from "@/components/creator/TierListBuilderClient";
import { ArrowRightIcon, CheckIcon, GridIcon, LayersIcon, ShieldCheckIcon, SparklesIcon } from "@/components/icons";
import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import { getPresets } from "@/lib/api";
import { SITE_NAME, getSiteUrl } from "@/lib/site";

export const revalidate = 3600;

const PAGE_PATH = "/crear-tierlist";
const TITLE = "Creador de Tier Lists de Anime Online Gratis";
const DESCRIPTION =
  "Crea tu tier list online gratis: ordena anime, películas, juegos o lo que quieras, sube tus propias imágenes y descarga el PNG en 1:1 o 9:16.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "crear tier list de anime online gratis",
    "tier list anime",
    "creador de tier lists",
    "tier list de anime",
    "ranking de anime",
    "mejores animes",
    "tier list maker anime",
    "top animes",
    "tier list de películas",
    "tier list de juegos",
    "hacer tier list con mis imágenes",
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
    card: "summary_large_image",
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

const BENEFITS = [
  "100% gratis y sin registro",
  "Anime, películas, juegos o lo que quieras",
  "Títulos propios con imagen desde tu dispositivo",
  "Filas, etiquetas y colores editables",
  "Exporta en 1:1 o 9:16 y se guarda en tu dispositivo",
];

const FAQS = [
  {
    q: "¿Cómo hago una tier list de anime?",
    a: "Elige animes del banco de populares, de la temporada o búscalos por nombre. Toca un anime y luego una fila (o arrástralo en computadora) para colocarlo en S, A, B, C, D o en las filas que crees.",
  },
  {
    q: "¿Puedo usar películas, juegos u otros títulos con mis propias imágenes?",
    a: "Sí. Pulsa «Buscar o agregar», abre la pestaña «Imagen propia», escribe el título y sube una imagen desde tu dispositivo. Sirve para cualquier cosa: películas, series, juegos, personajes o animes que no estén en el catálogo. La imagen se procesa y guarda solo en tu navegador, nunca se sube a un servidor.",
  },
  {
    q: "¿Es gratis y necesito crear una cuenta?",
    a: "Es totalmente gratis y no necesitas registrarte. Todo se edita en tu navegador y la imagen se genera ahí mismo, sin subir datos a ningún servidor.",
  },
  {
    q: "¿En qué tamaño se descarga la imagen?",
    a: "Puedes elegir 1:1 (1080×1080) para posts o 9:16 (1080×1920) para historias y reels. La imagen es un PNG con la marca de agua de Animwhere.",
  },
  {
    q: "¿Puedo personalizar las filas y el título? ¿Se guarda mi tier list?",
    a: "Sí. Cambia el título, el nombre, la etiqueta y el color de cada fila, añade filas nuevas o elimina las que no uses. Tu tier list, incluidas las imágenes propias, se guarda automáticamente en este dispositivo; si borras los datos del navegador, se pierde.",
  },
];

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function CrearTierListPage() {
  const presets = await getPresets({ type: "popular", limit: 40 }, 3600);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${PAGE_PATH}`;

  const appLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Creador de Tier Lists de Anime",
    url: pageUrl,
    description: DESCRIPTION,
    applicationCategory: "EntertainmentApplication",
    operatingSystem: "Web",
    browserRequirements: "Requiere JavaScript",
    inLanguage: "es",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: siteUrl },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: siteUrl },
      { "@type": "ListItem", position: 2, name: TITLE, item: pageUrl },
    ],
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(appLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbLd) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqLd) }} />

      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="absolute -right-24 top-0 h-80 w-80 rounded-full bg-grape-600/20 blur-3xl" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-12">
          <nav aria-label="Migas de pan" className="flex items-center gap-2 text-xs text-white/45">
            <Link href="/" className="transition-colors hover:text-white">
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/60">Creador de Tier Lists</span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-grape-400/25 bg-grape-500/10 px-3.5 py-1.5 text-xs font-semibold text-grape-300">
              <SparklesIcon className="h-3.5 w-3.5" />
              Herramienta gratis · Sin registro
            </span>

            <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-[1.07] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Creador de <span className="text-gradient">Tier Lists de Anime</span> Online Gratis
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
              Arma tu ranking definitivo en segundos. Clasifica de{" "}
              <strong className="font-semibold text-white/80">S</strong> a{" "}
              <strong className="font-semibold text-white/80">D</strong> tus animes favoritos,
              películas, juegos o lo que quieras, personaliza filas, colores y título, y sube{" "}
              <strong className="font-semibold text-white/80">tus propias imágenes</strong> desde tu
              dispositivo. Descarga tu tier list en{" "}
              <strong className="font-semibold text-white/80">1:1</strong> o{" "}
              <strong className="font-semibold text-white/80">9:16</strong> lista para compartir.
            </p>

            <ul className="mt-5 flex flex-wrap gap-2">
              {BENEFITS.map((benefit) => (
                <li
                  key={benefit}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/65"
                >
                  <CheckIcon className="h-3.5 w-3.5 text-brand-300" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <AdWrapperLayout>
        <div className="w-full py-8 sm:py-10">
        <div className="mx-auto w-full max-w-5xl">
          {/* Salvaguarda: ningún AdSlot vive dentro de TierListBuilder ni de su canvas de exportación. */}
          <TierListBuilderClient initialPresets={presets} />

          {/* Contenido SEO */}
          <section className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="surface rounded-3xl p-5 sm:p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/10 text-brand-300">
                <LayersIcon className="h-5 w-5" />
              </span>
              <h2 className="mt-3 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Cómo crear una tier list de anime paso a paso
              </h2>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-white/60">
                <li>
                  <strong className="font-bold text-white">1. Elige tus títulos.</strong> Usa el banco
                  de populares, la lista de emisión o la temporada, pulsa «Buscar o agregar» para
                  buscar en el catálogo, o abre la pestaña «Imagen propia» para subir tu propia
                  portada con el título que quieras.
                </li>
                <li>
                  <strong className="font-bold text-white">2. Clasifícalos.</strong> Toca un título y
                  luego la fila donde quieras colocarlo (o arrástralo con el mouse en computadora).
                  Puedes reordenar y mover títulos entre filas cuando quieras.
                </li>
                <li>
                  <strong className="font-bold text-white">3. Personaliza.</strong> Cambia el título,
                  el nombre, la etiqueta y el color de cada fila. Añade filas nuevas o elimina las
                  que no uses. Todo se guarda automáticamente en tu dispositivo.
                </li>
                <li>
                  <strong className="font-bold text-white">4. Descarga y comparte.</strong> Elige
                  1:1 o 9:16 y pulsa «Descargar Imagen». El PNG se dibuja en tu navegador con canvas
                  nativo y la marca de agua de Animwhere.
                </li>
              </ol>
            </div>

            <div className="space-y-4">
              <div className="surface rounded-3xl p-5 sm:p-6">
                <h2 className="font-display text-lg font-extrabold tracking-tight text-white">
                  Preguntas frecuentes
                </h2>
                <dl className="mt-4 space-y-4">
                  {FAQS.map((item) => (
                    <div key={item.q}>
                      <dt className="text-sm font-bold text-white">{item.q}</dt>
                      <dd className="mt-1 text-xs leading-relaxed text-white/55 sm:text-sm">
                        {item.a}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <Link
                href="/top-9"
                className="surface group flex items-center gap-4 rounded-3xl border-grape-400/15 bg-gradient-to-r from-brand-500/[0.08] via-transparent to-grape-600/[0.08] p-5 transition hover:border-grape-400/40"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-grape-400/25 bg-grape-500/10 text-grape-300">
                  <GridIcon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-sm font-bold text-white">
                    ¿Prefieres un Top 5, Top 9 o Top 10?
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-white/50">
                    Crea tu Top de anime (o de lo que quieras) con hasta 20 puestos, portadas del
                    catálogo o tus propias imágenes, y descárgalo en 1:1 o 9:16.
                  </span>
                </span>
                <ArrowRightIcon className="h-4 w-4 shrink-0 text-brand-300 transition group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/#explorar"
                className="surface flex items-center gap-3 rounded-2xl p-4 text-xs font-semibold text-white/60 transition hover:border-white/20 hover:text-white"
              >
                <ShieldCheckIcon className="h-4 w-4 shrink-0 text-brand-300" />
                ¿Buscas dónde ver anime legal en Latinoamérica? Explora el catálogo de Animwhere.
              </Link>
            </div>
          </section>
        </div>
        </div>
      </AdWrapperLayout>
    </>
  );
}
