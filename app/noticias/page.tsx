import type { Metadata } from "next";
import Link from "next/link";
import { preload } from "react-dom";

import { ArrowRightIcon } from "@/components/icons";
import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import { getNews } from "@/lib/api";
import { isHttpUrl } from "@/lib/format";
import { SITE_NAME, getSiteUrl } from "@/lib/site";

// El listado es ISR corto: una noticia nueva aparece en minutos aunque falle
// la revalidación on-demand del panel o se publique directamente en la API.
export const revalidate = 300;

const TITLE = "Noticias de anime: estrenos y doblaje latino";
const DESCRIPTION =
  "Últimas noticias de anime en Latinoamérica: estrenos, nuevas temporadas, doblaje latino y novedades de Crunchyroll, Netflix y más plataformas.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/noticias" },
  openGraph: {
    type: "website",
    locale: "es_LA",
    url: "/noticias",
    siteName: SITE_NAME,
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" }).format(d);
}

export default async function NewsListPage() {
  const items = await getNews(30, 300);
  const siteUrl = getSiteUrl();
  const firstCover = items[0]?.cover_image;

  if (firstCover && isHttpUrl(firstCover)) {
    preload(firstCover, {
      as: "image",
      fetchPriority: "high",
      referrerPolicy: "no-referrer",
    });
  }

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Noticias", item: `${siteUrl}/noticias` },
    ],
  };

  const newsListLd =
    items.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Últimas noticias de anime en Latinoamérica",
          url: `${siteUrl}/noticias`,
          numberOfItems: items.length,
          itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${siteUrl}/noticias/${item.slug}`,
            name: item.title,
          })),
        }
      : null;

  return (
    <AdWrapperLayout>
      <div className="w-full py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c"),
        }}
      />
      {newsListLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(newsListLd).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <nav aria-label="Migas de pan" className="mb-6 flex items-center gap-2 text-xs text-white/45">
        <Link href="/" className="transition-colors hover:text-white">
          Inicio
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-white/60">Noticias</span>
      </nav>

      <header className="max-w-3xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
          Actualidad
        </p>
        <h1 className="mt-2 text-balance font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Noticias de anime en Latinoamérica
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-white/55 sm:text-base">
          Estrenos, doblaje latino, nuevas temporadas y movimientos de las plataformas oficiales.
        </p>
      </header>

      {items.length === 0 ? (
        <div className="surface mt-8 rounded-3xl px-6 py-14 text-center">
          <h2 className="font-display text-xl font-bold text-white">Aún no hay noticias publicadas</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/55">
            Estamos preparando las primeras notas. Mientras tanto, explora el catálogo para ver
            dónde ver tus animes favoritos.
          </p>
          <Link
            href="/#explorar"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-5 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500"
          >
            Explorar animes
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <article key={item.slug}>
              <Link
                href={`/noticias/${item.slug}`}
                className="surface group flex h-full flex-col overflow-hidden rounded-3xl transition hover:border-brand-400/40 hover:bg-white/[0.05]"
              >
                <div className="relative isolate aspect-[16/9] w-full overflow-hidden bg-ink-800">
                  {item.cover_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.cover_image}
                      alt=""
                      width={640}
                      height={360}
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "low"}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="absolute -left-px -top-px h-[calc(100%+2px)] w-[calc(100%+2px)] object-cover transition-[filter] duration-500 ease-out group-hover:brightness-110"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-500/20 via-ink-800 to-grape-600/20">
                      <span className="font-display text-3xl font-extrabold text-white/15">
                        {item.title.slice(0, 1).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-ink-950 to-transparent"
                  />
                </div>
                <div className="relative z-10 flex flex-1 flex-col p-5">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 -top-3 h-3 bg-gradient-to-t from-ink-800 via-ink-800/70 to-transparent"
                  />
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
                    {formatDate(item.published_at)}
                  </p>
                  <h2 className="mt-2 text-balance font-display text-lg font-bold leading-snug text-white transition group-hover:text-brand-200">
                    {item.title}
                  </h2>
                  {item.excerpt && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/55">
                      {item.excerpt}
                    </p>
                  )}
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-300">
                    Leer más
                    <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
      </div>
    </AdWrapperLayout>
  );
}
