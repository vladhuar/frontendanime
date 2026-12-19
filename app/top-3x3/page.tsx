import type { Metadata } from "next";
import Link from "next/link";

import Top3x3Builder from "@/components/creator/Top3x3Builder";
import { ArrowRightIcon, CheckIcon, GridIcon, LayersIcon, ShieldCheckIcon, SparklesIcon } from "@/components/icons";
import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import { SITE_NAME, getSiteUrl } from "@/lib/site";

const PAGE_PATH = "/top-3x3";
const TITLE = "Generador de Top 3x3 Anime Online Gratis";
const DESCRIPTION =
  "Crea tu Top 3x3 de anime online gratis: elige tus 9 animes favoritos en una cuadrícula 3x3 y descarga la imagen en 1:1 o 9:16 lista para compartir en redes.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "generador de top 3x3 anime",
    "top 3x3 anime",
    "top 9 animes",
    "mis 9 animes favoritos",
    "plantilla top 3x3 anime",
    "top 3x3 anime online",
    "ranking top 9 anime",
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
  "Cuadrícula 3x3 con portadas",
  "Exporta en 1:1 o 9:16",
  "Reemplaza o quita animes fácil",
];

const FAQS = [
  {
    q: "¿Qué es un Top 3x3 de anime?",
    a: "Es una cuadrícula de 3x3 con tus 9 animes favoritos, un formato muy popular en redes para compartir rankings personales de forma visual.",
  },
  {
    q: "¿Cómo agrego animes a mi Top 3x3?",
    a: "Toca una casilla vacía, escribe el nombre del anime en el buscador y selecciónalo. Toca una portada para reemplazarlo o la × para quitarlo.",
  },
  {
    q: "¿Puedo cambiar el título y el formato de la imagen?",
    a: "Sí. Edita el título (por ejemplo, «Mis 9 Animes Favoritos de la Historia») y elige entre 1:1 (1080×1080) y 9:16 (1080×1920) antes de descargar el PNG.",
  },
  {
    q: "¿Necesito registrarme o instalar algo?",
    a: "No. La imagen se genera directamente en tu navegador con canvas nativo, sin subir tus datos a ningún servidor y con la marca de agua de Animwhere.",
  },
];

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default function Top3x3Page() {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${PAGE_PATH}`;

  const appLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Generador de Top 3x3 de Anime",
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
          <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-grape-600/20 blur-3xl" />
          <div className="absolute -right-24 top-0 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-12">
          <nav aria-label="Migas de pan" className="flex items-center gap-2 text-xs text-white/45">
            <Link href="/" className="transition-colors hover:text-white">
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/60">Generador de Top 3x3</span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-3.5 py-1.5 text-xs font-semibold text-brand-200">
              <SparklesIcon className="h-3.5 w-3.5" />
              Herramienta gratis · Sin registro
            </span>

            <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-[1.07] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Generador de <span className="text-gradient">Top 3x3 de Anime</span> Online
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
              Arma tu cuadrícula con tus <strong className="font-semibold text-white/80">9 animes favoritos</strong>.
              Toca una casilla, busca el anime y listo: cambia el título, elige el formato y descarga
              tu Top 3x3 en <strong className="font-semibold text-white/80">1:1</strong> o{" "}
              <strong className="font-semibold text-white/80">9:16</strong> para tus redes.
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
          {/* Salvaguarda: ningún AdSlot vive dentro de Top3x3Builder ni de su canvas de exportación. */}
          <Top3x3Builder />

          {/* Contenido SEO */}
          <section className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="surface rounded-3xl p-5 sm:p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-grape-400/25 bg-grape-500/10 text-grape-300">
                <GridIcon className="h-5 w-5" />
              </span>
              <h2 className="mt-3 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Cómo hacer tu Top 3x3 de animes
              </h2>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-white/60">
                <li>
                  <strong className="font-bold text-white">1. Ponle título.</strong> Escribe algo
                  como «Mis 9 Animes Favoritos de la Historia» o «Top 9 Anime 2026».
                </li>
                <li>
                  <strong className="font-bold text-white">2. Llena las 9 casillas.</strong> Toca
                  cualquier casilla vacía, busca tu anime por título en español, inglés o romaji y
                  selecciónalo. La portada se recorta automáticamente.
                </li>
                <li>
                  <strong className="font-bold text-white">3. Cambia lo que quieras.</strong> Toca
                  una portada para reemplazar ese anime o la × para dejar la casilla libre. No se
                  repiten animes en el mismo Top 3x3.
                </li>
                <li>
                  <strong className="font-bold text-white">4. Descarga tu imagen.</strong> Elige
                  1:1 o 9:16 y pulsa «Descargar Imagen». Se genera un PNG en tu navegador con la
                  marca de agua de Animwhere.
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
                href="/crear-tierlist"
                className="surface group flex items-center gap-4 rounded-3xl border-brand-400/15 bg-gradient-to-r from-brand-500/[0.08] via-transparent to-grape-600/[0.08] p-5 transition hover:border-brand-400/40"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/10 text-brand-300">
                  <LayersIcon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-sm font-bold text-white">
                    ¿Quieres ordenar más animes?
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-white/50">
                    Prueba el Creador de Tier Lists: filas de S a D editables y banco de animes
                    populares.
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
