import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import ReactMarkdown from "react-markdown";

import { ArrowLeftIcon, ArrowRightIcon, ExternalLinkIcon, FilmIcon } from "@/components/icons";
import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import ShareButtons from "@/components/share/ShareButtons";
import { getNews, getNewsDetail } from "@/lib/api";
import { isHttpUrl, truncate } from "@/lib/format";
import { SITE_NAME, getSiteUrl } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

// [] + dynamicParams habilitan ISR bajo demanda para las noticias.
export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return [];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" }).format(d);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const news = await getNewsDetail(slug);

  if (!news) {
    return {
      title: "Noticia no encontrada",
      robots: { index: false, follow: false },
    };
  }

  const plainBody = news.body.replace(/\s+/g, " ").trim();
  // Noticias sin cuerpo suficiente son contenido pobre: no se indexan, pero
  // mantienen follow para enlazar a la ficha del anime y al resto de noticias.
  const isIndexable = plainBody.length >= 180;

  const description = truncate(news.excerpt || news.body.replace(/[#*_>`\-\[\]()]/g, " "), 158);
  const canonical = `/noticias/${news.slug}`;
  const image = isHttpUrl(news.cover_image) ? news.cover_image : undefined;

  return {
    title: news.title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      locale: "es_LA",
      url: canonical,
      siteName: SITE_NAME,
      title: news.title,
      description,
      publishedTime: news.published_at,
      modifiedTime: news.updated_at,
      images: image ? [{ url: image, alt: news.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: news.title,
      description,
      images: image ? [image] : undefined,
    },
    robots: { index: isIndexable, follow: true },
  };
}

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function NewsDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const news = await getNewsDetail(slug);

  if (!news) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/noticias/${news.slug}`;
  const coverImage = news.cover_image;
  const hasCover = isHttpUrl(coverImage);

  if (hasCover && coverImage) {
    preload(coverImage, {
      as: "image",
      fetchPriority: "high",
      referrerPolicy: "no-referrer",
    });
  }

  const latestNews = await getNews(7, 86400);
  const moreNews = latestNews
    .filter((item) => item.slug !== news.slug)
    .slice(0, 3);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: news.title,
    description: news.excerpt || undefined,
    image: hasCover ? [news.cover_image] : undefined,
    datePublished: news.published_at,
    dateModified: news.updated_at || news.published_at,
    inLanguage: "es-LA",
    url: pageUrl,
    articleSection: "Noticias de anime",
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
    author: { "@type": "Organization", name: SITE_NAME, url: siteUrl },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl,
      logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
    },
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: siteUrl },
    about: news.anime_title
      ? { "@type": "TVSeries", name: news.anime_title, url: news.anime_slug ? `${siteUrl}/donde-ver/${news.anime_slug}` : undefined }
      : undefined,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Noticias", item: `${siteUrl}/noticias` },
      { "@type": "ListItem", position: 3, name: news.title, item: pageUrl },
    ],
  };

  return (
    <AdWrapperLayout>
      <article className="mx-auto w-full max-w-3xl py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbLd) }}
      />

        <nav aria-label="Migas de pan" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-white/45">
          <Link href="/" className="transition-colors hover:text-white">
            Inicio
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/noticias" className="transition-colors hover:text-white">
            Noticias
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-white/60">{news.title}</span>
        </nav>

        <header>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
            Noticias
          </p>
          <h1 className="mt-2 text-balance font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl">
            {news.title}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/45">
            <time dateTime={news.published_at}>{formatDate(news.published_at)}</time>
            {news.source_name && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Fuente:{" "}
                  {isHttpUrl(news.source_url) ? (
                    <a
                      href={news.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-brand-300 hover:underline"
                    >
                      {news.source_name}
                    </a>
                  ) : (
                    <span className="font-semibold text-white/70">{news.source_name}</span>
                  )}
                </span>
              </>
            )}
          </p>
        </header>

        {hasCover && (
          <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-ink-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={news.cover_image}
              alt={`Imagen de portada: ${news.title}`}
              width={1200}
              height={675}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        )}

        {news.excerpt && (
          <p className="mt-6 text-base leading-relaxed text-white/70 sm:text-lg">{news.excerpt}</p>
        )}

        <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-white/75 [&_a]:font-semibold [&_a]:text-brand-300 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-brand-400/50 [&_blockquote]:pl-4 [&_blockquote]:text-white/60 [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1 [&_code]:py-0.5 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-white [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-white [&_img]:rounded-2xl [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_strong]:font-bold [&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-6">
          <ReactMarkdown>{news.body}</ReactMarkdown>
        </div>

        <section
          aria-labelledby="compartir-noticia"
          className="surface mt-8 rounded-3xl border-brand-400/15 bg-gradient-to-br from-brand-500/[0.07] via-transparent to-grape-600/[0.09] p-5 sm:p-6"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
            Compartir
          </p>
          <h2
            id="compartir-noticia"
            className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-white"
          >
            Comparte esta noticia de anime
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55">
            Envía la noticia por WhatsApp, Facebook, X, Telegram o Reddit, o copia el enlace
            directo para compartirla donde quieras.
          </p>
          <ShareButtons
            className="mt-4"
            url={pageUrl}
            title={`${news.title} | ${SITE_NAME}`}
            text={truncate(news.excerpt || news.title, 140)}
            hashtags="#anime #Animwhere"
          />
        </section>

        {news.anime_slug && (
          <div className="surface mt-8 flex flex-col items-start justify-between gap-4 rounded-3xl border-brand-400/15 bg-gradient-to-r from-brand-500/[0.08] via-transparent to-grape-600/[0.08] p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/10 text-brand-300">
                <FilmIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-white/45">
                  Anime relacionado
                </p>
                <h2 className="mt-0.5 font-display text-base font-bold text-white">
                  {news.anime_title || news.anime_slug}
                </h2>
              </div>
            </div>
            <Link
              href={`/donde-ver/${news.anime_slug}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-4 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500"
            >
              Dónde verlo
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        )}

        {isHttpUrl(news.source_url) && news.source_name && (
          <p className="mt-6 text-sm text-white/45">
            Fuente original:{" "}
            <a
              href={news.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-brand-300 hover:underline"
            >
              {news.source_name}
              <ExternalLinkIcon className="h-3.5 w-3.5" />
            </a>
          </p>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
          <Link
            href="/noticias"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/65 transition hover:text-white"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Todas las noticias
          </Link>
          <Link
            href="/#explorar"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 transition hover:text-brand-200"
          >
            Buscar anime
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {moreNews.length > 0 && (
          <section aria-labelledby="mas-noticias" className="mt-10 border-t border-white/10 pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2
                id="mas-noticias"
                className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl"
              >
                Más noticias de anime
              </h2>
              <Link
                href="/noticias"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 transition hover:text-brand-200"
              >
                Ver todas
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <ul className="mt-4 space-y-3">
              {moreNews.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/noticias/${item.slug}`}
                    className="surface group block rounded-2xl p-4 transition hover:border-brand-400/30 hover:bg-white/[0.05]"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
                      {formatDate(item.published_at)}
                    </p>
                    <p className="mt-1 font-display text-sm font-bold leading-snug text-white transition group-hover:text-brand-200 sm:text-base">
                      {item.title}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </AdWrapperLayout>
  );
}
