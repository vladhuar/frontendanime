import Link from "next/link";
import { preload } from "react-dom";

import CatalogExplorer from "@/components/CatalogExplorer";
import {
  ArrowRightIcon,
  GlobeIcon,
  GridIcon,
  LayersIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TvIcon,
  UsersIcon,
} from "@/components/icons";
import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import { getPopular } from "@/lib/api";
import { isHttpUrl } from "@/lib/format";
import { getSiteUrl } from "@/lib/site";

// 5 minutos: mantiene los populares al día tras cambios en la disponibilidad
// LATAM sin depender de una revalidación manual del admin.
export const revalidate = 300;

const FEATURES = [
  {
    icon: TvIcon,
    title: "Plataformas oficiales",
    text: "Crunchyroll, Netflix, Prime Video, Max, Disney+ y más, según su disponibilidad en Latinoamérica.",
  },
  {
    icon: SparklesIcon,
    title: "Doblaje latino",
    text: "Mira qué animes tienen doblaje latino confirmado por la comunidad.",
  },
  {
    icon: ShieldCheckIcon,
    title: "100% legal",
    text: "Solo enlaces a servicios de streaming oficiales. Sin páginas piratas.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Busca tu anime",
    text: "Explora los populares o escribe el título en español, inglés o romaji. La búsqueda es instantánea y tolera errores de tipeo.",
  },
  {
    number: "02",
    title: "Filtra a tu gusto",
    text: "Activa los filtros para ver solo animes con doblaje latino o que están en emisión.",
  },
  {
    number: "03",
    title: "Mira en legal",
    text: "Revisa las plataformas disponibles, los episodios doblados y salta directo al sitio oficial.",
  },
];

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function HomePage() {
  const items = await getPopular(30, 300);
  const siteUrl = getSiteUrl();
  const firstCover = items[0]?.cover_image;

  // La primera portada es el candidato a LCP en la cuadrícula de populares:
  // se pide con alta prioridad sin esperar a que el navegador la descubra.
  if (firstCover && isHttpUrl(firstCover)) {
    preload(firstCover, {
      as: "image",
      fetchPriority: "high",
      referrerPolicy: "no-referrer",
    });
  }

  const popularListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Animes populares para ver online en Latinoamérica",
    url: `${siteUrl}/`,
    numberOfItems: items.length,
    itemListElement: items.map((anime, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/donde-ver/${anime.slug}`,
      name: anime.title,
    })),
  };

  return (
    <>
      {items.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(popularListLd) }}
        />
      )}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-28 -top-28 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="absolute -right-24 top-6 h-[26rem] w-[26rem] rounded-full bg-grape-600/20 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_72%)]" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-14 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-3.5 py-1.5 text-xs font-semibold text-brand-200">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-400" />
              </span>
              Tu guía de anime legal en Latinoamérica
            </span>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[3.9rem]">
              Descubre <span className="text-gradient">dónde ver</span> tu próximo anime.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg">
              Consulta en qué plataformas oficiales está disponible cada anime en Latinoamérica y si
              cuenta con <span className="font-semibold text-brand-200">doblaje latino</span>. Sin
              enlaces piratas, solo streaming legal.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="#explorar"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-5 py-3 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500 active:scale-[0.98]"
              >
                Explorar animes
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/65">
                <GlobeIcon className="h-4 w-4 text-brand-300" />
                Disponibilidad para <span className="font-bold text-white">Latinoamérica</span>
              </span>
            </div>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="surface flex items-start gap-3.5 rounded-2xl p-4 backdrop-blur-sm"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-brand-400/20 bg-brand-500/10 text-brand-300">
                  <feature.icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold text-white">{feature.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/50">{feature.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdWrapperLayout>
        <div className="w-full space-y-10 py-10 sm:py-12">
        <CatalogExplorer initialItems={items} />

        <section id="como-funciona" className="scroll-mt-24 pt-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
              Cómo funciona
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Encontrar dónde ver anime, sin vueltas
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/55 sm:text-base">
              Tres pasos para pasar del título a la plataforma correcta. La disponibilidad del
              catálogo puede variar según el país de Latinoamérica.
            </p>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number} className="surface relative overflow-hidden rounded-3xl p-6">
                <span className="pointer-events-none absolute -right-2 -top-5 font-display text-7xl font-extrabold text-white/[0.045]">
                  {step.number}
                </span>
                <span className="inline-flex items-center rounded-lg border border-brand-400/25 bg-brand-500/10 px-2 py-1 font-mono text-[11px] font-bold text-brand-300">
                  Paso {step.number}
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="surface mt-4 flex flex-col items-start justify-between gap-4 rounded-3xl border-brand-400/15 bg-gradient-to-r from-brand-500/[0.08] via-transparent to-grape-600/[0.08] p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-grape-400/25 bg-grape-500/10 text-grape-300">
                <UsersIcon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  ¿Sabes de un doblaje o plataforma que falta?
                </h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-white/55">
                  Busca el anime, entra a su ficha y envíanos tu reporte. La comunidad mantiene los
                  datos de doblaje latino al día.
                </p>
              </div>
            </div>
            <Link
              href="#explorar"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-brand-400/40 hover:bg-white/[0.09]"
            >
              Buscar un anime
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
                Herramientas gratis
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Crea tu Tier List o tu Top 9 de Anime
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/55 sm:text-base">
                Arma tu ranking con portadas reales, personaliza filas y título, y descárgalo en
                1:1 o 9:16 para compartir en tus redes. Sin registro.
              </p>
            </div>
            <Link
              href="/crear"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-brand-400/40 hover:bg-white/[0.09]"
            >
              Ver herramientas
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Link
              href="/crear-tierlist"
              className="surface group flex items-start gap-4 rounded-3xl p-5 transition hover:border-brand-400/40 hover:bg-white/[0.05] sm:p-6"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/10 text-brand-300">
                <LayersIcon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-bold text-white">
                  Creador de Tier Lists de Anime
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-white/55">
                  Clasifica tus animes de S a D con filas, etiquetas y colores editables. Exporta la
                  imagen en 1:1 o 9:16.
                </span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-300">
                  Crear mi Tier List
                  <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>

            <Link
              href="/top-9"
              className="surface group flex items-start gap-4 rounded-3xl p-5 transition hover:border-grape-400/40 hover:bg-white/[0.05] sm:p-6"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-grape-400/25 bg-grape-500/10 text-grape-300">
                <GridIcon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-bold text-white">
                  Generador de Top 9 de Anime
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-white/55">
                  Elige tus 9 animes favoritos en una cuadrícula 3×3 con portadas y descarga tu Top
                  9 listo para TikTok, WhatsApp y Facebook.
                </span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-grape-300">
                  Crear mi Top 9
                  <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          </div>
        </section>
        </div>
      </AdWrapperLayout>
    </>
  );
}
