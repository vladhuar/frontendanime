import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { preload } from "react-dom";

import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import AnimeCard from "@/components/AnimeCard";
import DubReportModal from "@/components/DubReportModal";
import PlatformLogo from "@/components/PlatformLogo";
import SynopsisTranslateButton from "@/components/SynopsisTranslateButton";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ExternalLinkIcon,
  FilmIcon,
  ShieldCheckIcon,
  SubtitlesIcon,
  TvIcon,
  UsersIcon,
  VolumeIcon,
} from "@/components/icons";
import { getAnimeDetail } from "@/lib/api";
import { formatEpisodes, formatYear, isHttpUrl, statusLabel, truncate } from "@/lib/format";
import { SITE_NAME, getSiteUrl } from "@/lib/site";
import type { PlatformAvailability } from "@/lib/types";

const REGION_NAME = "Latinoamérica";

export const revalidate = 86400;
export const dynamicParams = true;

// Devuelve [] para habilitar ISR bajo demanda: las fichas se generan y guardan
// en la caché R2 la primera vez que se visitan (y luego revalidan por tiempo o
// por revalidatePath del admin).
export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return [];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const anime = await getAnimeDetail(slug);

  if (!anime) {
    return {
      title: "Anime no encontrado",
      robots: { index: false, follow: false },
    };
  }

  const place = REGION_NAME;
  const platforms = anime.platforms ?? [];
  const confirmedNames = platforms
    .filter((p) => p.scope !== "global")
    .map((p) => p.platform_name);
  const officialNames = platforms.filter((p) => p.scope === "global").map((p) => p.platform_name);
  const synopsisText = (anime.synopsis_es || anime.synopsis || "").trim();

  // Mismo criterio que el sitemap y los flags de la API: una ficha es indexable
  // si aporta datos útiles (plataformas/enlaces oficiales o sinopsis). Las
  // fichas pobres quedan fuera del índice pero conservan el seguimiento de
  // enlaces para repartir autoridad hacia el catálogo.
  const useful =
    confirmedNames.length > 0 ||
    platforms.some((p) => isHttpUrl(p.watch_url)) ||
    synopsisText.length > 0;

  const dubPart = anime.has_latam_dub ? "Doblaje latino disponible. " : "";
  const platformPart =
    confirmedNames.length > 0
      ? `Disponible en ${confirmedNames.join(", ")} en ${place}.`
      : officialNames.length > 0
        ? `Enlaces oficiales en ${officialNames.join(", ")}; la disponibilidad puede variar por país.`
        : `Aún sin plataformas confirmadas en ${place}. Consulta su estado de emisión y si tiene doblaje latino.`;
  const description =
    truncate(`${dubPart}${platformPart} ${synopsisText}`.trim(), 158) ||
    `Descubre dónde ver ${anime.title} online de forma legal en ${place} y si tiene doblaje latino.`;

  const dubSuffix = anime.has_latam_dub ? " con doblaje latino" : "";
  const title =
    confirmedNames.length > 0
      ? `Dónde ver ${anime.title} online${dubSuffix}`
      : officialNames.length > 0
        ? `Dónde ver ${anime.title}: plataformas oficiales`
        : `¿Dónde ver ${anime.title} en Latinoamérica?`;
  const ogTitle = `${anime.title} — dónde ver online en ${place}${dubSuffix}`;
  const canonical = `/donde-ver/${anime.slug}`;
  const image = isHttpUrl(anime.cover_image) ? anime.cover_image : undefined;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "video.tv_show",
      locale: "es_LA",
      url: canonical,
      siteName: SITE_NAME,
      title: ogTitle,
      description,
      images: image ? [{ url: image, alt: `Portada de ${anime.title}` }] : undefined,
    },
    twitter: {
      card: "summary",
      title: ogTitle,
      description,
      images: image ? [image] : undefined,
    },
    robots: { index: useful, follow: true },
  };
}

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function sourceLabel(source: PlatformAvailability["source"]): string {
  switch (source) {
    case "anilist":
      return "AniList";
    case "jikan":
      return "Jikan / MyAnimeList";
    case "tmdb":
      return "TMDB";
    case "community":
      return "Comunidad";
    default:
      return "Animwhere";
  }
}

export default async function AnimeDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const anime = await getAnimeDetail(slug);

  if (!anime) {
    notFound();
  }

  const place = { name: REGION_NAME };
  const status = statusLabel(anime.status);
  const genres = anime.genres ?? [];
  const platforms = anime.platforms ?? [];
  // Confirmadas en LATAM (availability) vs enlaces oficiales globales (AniList/Jikan).
  const confirmedPlatforms = platforms.filter((p) => p.scope !== "global");
  const officialLinks = platforms.filter((p) => p.scope === "global");
  const coverImage = anime.cover_image;
  const hasCover = isHttpUrl(coverImage);
  const hasBanner = isHttpUrl(anime.banner_image);
  if (hasCover && coverImage) {
    preload(coverImage, {
      as: "image",
      fetchPriority: "high",
      referrerPolicy: "no-referrer",
    });
  }
  const year = formatYear(anime.release_year);
  const episodes = formatEpisodes(anime.episodes);

  const altTitles = Array.from(
    new Set([anime.title_romaji, anime.title_en].filter((t): t is string => Boolean(t && t.trim()))),
  ).filter((t) => t.toLowerCase() !== anime.title.toLowerCase());

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/donde-ver/${anime.slug}`;
  const related = anime.related ?? [];
  const synopsisText = (anime.synopsis_es || anime.synopsis || "").trim();
  const updatedDate = anime.updated_at ? new Date(anime.updated_at) : null;
  const dateModified =
    updatedDate && !Number.isNaN(updatedDate.getTime()) ? updatedDate.toISOString() : undefined;

  const seriesLd = {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: anime.title,
    alternateName: altTitles.length > 0 ? altTitles : undefined,
    description: synopsisText || undefined,
    image: hasCover ? anime.cover_image : undefined,
    genre: genres.length > 0 ? genres : undefined,
    numberOfEpisodes: anime.episodes ?? undefined,
    datePublished: anime.release_year ? String(anime.release_year) : undefined,
    dateModified,
    url: pageUrl,
    inLanguage: "ja",
    publisher: { "@type": "Organization", name: SITE_NAME, url: siteUrl },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: siteUrl },
      { "@type": "ListItem", position: 2, name: anime.title, item: pageUrl },
    ],
  };

  const relatedLd =
    related.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `Animes relacionados con ${anime.title}`,
          itemListElement: related.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${siteUrl}/donde-ver/${item.slug}`,
            name: item.title,
          })),
        }
      : null;

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(seriesLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbLd) }}
      />
      {relatedLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(relatedLd) }}
        />
      )}

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.07]">
        {hasBanner ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={anime.banner_image}
            alt=""
            aria-hidden="true"
            fetchPriority="low"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full scale-105 object-cover opacity-30"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-brand-600/25 via-ink-950 to-grape-600/25"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/80 to-ink-950/45"
        />

        <div className="relative mx-auto w-full max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-10">
          <nav aria-label="Migas de pan" className="mb-6 flex items-center gap-2 text-xs text-white/45">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-white/60">{anime.title}</span>
          </nav>

          <div className="grid gap-8 md:grid-cols-[210px_1fr] lg:grid-cols-[250px_1fr] lg:gap-12">
            <div className="mx-auto w-44 sm:w-52 md:mx-0 md:w-full">
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/10 bg-ink-800 shadow-2xl">
                {hasCover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={anime.cover_image}
                    alt={`Portada de ${anime.title}`}
                    width={500}
                    height={750}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-ink-700 via-ink-800 to-ink-900 p-4 text-center">
                    <FilmIcon className="h-10 w-10 text-white/20" />
                    <span className="font-display text-5xl font-extrabold text-white/15">
                      {anime.title.slice(0, 1).toUpperCase()}
                    </span>
                  </div>
                )}
                {anime.is_airing && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-ink-950/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-300 backdrop-blur">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    En emisión
                  </span>
                )}
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                    anime.is_airing
                      ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                      : "border-white/10 bg-white/[0.05] text-white/70"
                  }`}
                >
                  {anime.is_airing && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                  {anime.is_airing ? "En emisión" : status}
                </span>

                {anime.has_latam_dub && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/30 bg-brand-500/15 px-3 py-1 text-xs font-bold text-brand-200">
                    <VolumeIcon className="h-3.5 w-3.5" />
                    Doblaje latino disponible
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">
                {anime.title}
              </h1>

              {altTitles.length > 0 && (
                <p className="mt-2.5 text-sm text-white/45">{altTitles.join(" · ")}</p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/60">
                {year && <span className="font-semibold text-white/80">{year}</span>}
                {episodes && <span>{episodes}</span>}
                <span>{status}</span>
              </div>

              {genres.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {genres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-white/65"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}

              {anime.synopsis_es ? (
                <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-[0.95rem]">
                  {anime.synopsis_es}
                </p>
              ) : anime.synopsis ? (
                <div className="mt-5">
                  <p className="max-w-2xl text-sm leading-relaxed text-white/65 sm:text-[0.95rem]">
                    {anime.synopsis}
                  </p>
                  <SynopsisTranslateButton slug={anime.slug} text={anime.synopsis} />
                </div>
              ) : null}

              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                <a
                  href="#donde-ver"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-5 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500 active:scale-[0.98]"
                >
                  Ver plataformas
                  <ArrowRightIcon className="h-4 w-4" />
                </a>
                <DubReportModal
                  slug={anime.slug}
                  animeTitle={anime.title}
                  platforms={platforms.map((p) => p.platform_name)}
                  variant="ghost"
                  label="Reportar doblaje"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contenido */}
      <AdWrapperLayout>
        <div className="w-full py-10 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <section id="donde-ver" className="scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
                    Streaming legal
                  </p>
                  <h2 className="mt-1.5 text-balance font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    Dónde ver {anime.title} en {place.name}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/60">
                  <span className="text-brand-300">●</span>
                  {place.name} ({anime.region || "LATAM"})
                </span>
              </div>
              <p className="mt-2.5 text-sm text-white/45">
                La disponibilidad del catálogo puede variar según el país de Latinoamérica.
              </p>

              {confirmedPlatforms.length === 0 ? (
                <div className="surface mt-6 flex flex-col items-center rounded-3xl px-6 py-10 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/40">
                    <TvIcon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-4 text-balance font-display text-xl font-bold text-white">
                    Aún no tenemos plataformas confirmadas en {place.name}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/55">
                    {officialLinks.length > 0
                      ? `Puede que ${anime.title} no esté disponible en tu país o que aún falte confirmarlo. Abajo tienes enlaces oficiales globales que puedes revisar.`
                      : `Puede que ${anime.title} no esté disponible en tu país o que falte actualizar los datos. Si sabes dónde verlo, ayúdanos reportándolo.`}
                  </p>
                  <div className="mt-6">
                    <DubReportModal
                      slug={anime.slug}
                      animeTitle={anime.title}
                      label="Reportar dónde verlo"
                    />
                  </div>
                </div>
              ) : (
                <ul className="mt-6 space-y-3.5">
                  {confirmedPlatforms.map((platform) => {
                    const hasLink = isHttpUrl(platform.watch_url);
                    return (
                      <li
                        key={`region-${platform.platform_name}`}
                        className="surface rounded-2xl p-4 transition hover:border-brand-400/30 sm:p-5"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                          <div className="flex min-w-0 flex-1 items-center gap-4">
                            <PlatformLogo
                              name={platform.platform_name}
                              logo={platform.platform_logo}
                              size="lg"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <h3 className="font-display text-lg font-bold text-white">
                                  {platform.platform_name}
                                </h3>
                                <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/50">
                                  En {place.name}
                                </span>
                                {platform.verified_by_community && (
                                  <span
                                    title="Datos verificados por la comunidad"
                                    className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300"
                                  >
                                    <ShieldCheckIcon className="h-3 w-3" />
                                    Verificado
                                  </span>
                                )}
                              </div>

                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {platform.has_latam_dub && (
                                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-brand-400/30 bg-brand-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-200">
                                    <VolumeIcon className="h-3.5 w-3.5" />
                                    Doblaje latino
                                    {platform.dub_episodes_count > 0
                                      ? ` · ${platform.dub_episodes_count} eps`
                                      : ""}
                                  </span>
                                )}
                                {platform.has_sub && (
                                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-white/70">
                                    <SubtitlesIcon className="h-3.5 w-3.5" />
                                    Subtítulos
                                  </span>
                                )}
                                {platform.seasons_available && (
                                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-white/70">
                                    Temporadas {platform.seasons_available}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="shrink-0 sm:pl-2">
                            {hasLink ? (
                              <a
                                href={platform.watch_url}
                                target="_blank"
                                rel={
                                  platform.is_affiliate
                                    ? "sponsored noopener noreferrer"
                                    : "noopener noreferrer"
                                }
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-4 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500 active:scale-[0.98] sm:w-auto"
                              >
                                Ver en {platform.platform_name}
                                <ExternalLinkIcon className="h-4 w-4" />
                              </a>
                            ) : (
                              <span className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-semibold text-white/40 sm:w-auto">
                                Sin enlace directo
                              </span>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {officialLinks.length > 0 && (
                <div className="mt-10">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
                        Enlaces oficiales
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                        También disponibles en otras plataformas
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/55">
                      Disponibilidad global
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/45">
                    Son enlaces oficiales de catálogo, pero no confirman disponibilidad en{" "}
                    {place.name}. La disponibilidad puede variar según tu país.
                  </p>

                  <ul className="mt-5 space-y-3.5">
                    {officialLinks.map((link) => {
                      const hasLink = isHttpUrl(link.watch_url);
                      return (
                        <li
                          key={`global-${link.platform_name}`}
                          className="surface rounded-2xl border-dashed p-4 sm:p-5"
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                            <div className="flex min-w-0 flex-1 items-center gap-4">
                              <PlatformLogo
                                name={link.platform_name}
                                logo={link.platform_logo}
                                size="lg"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                  <h3 className="font-display text-lg font-bold text-white">
                                    {link.platform_name}
                                  </h3>
                                  <span
                                    title="Enlace oficial global: no confirma disponibilidad en tu país"
                                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/50"
                                  >
                                    <ExternalLinkIcon className="h-3 w-3" />
                                    Enlace oficial
                                  </span>
                                </div>
                                <p className="mt-1.5 text-xs text-white/40">
                                  Fuente: {sourceLabel(link.source)} · Verifica la disponibilidad en
                                  tu país antes de reproducir.
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 sm:pl-2">
                              {hasLink ? (
                                <a
                                  href={link.watch_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-bold text-white transition hover:border-brand-400/40 hover:bg-white/[0.1] active:scale-[0.98] sm:w-auto"
                                >
                                  Ver en {link.platform_name}
                                  <ExternalLinkIcon className="h-4 w-4" />
                                </a>
                              ) : (
                                <span className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-semibold text-white/40 sm:w-auto">
                                  Sin enlace directo
                                </span>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {platforms.length > 0 && (
                <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-white/50">
                    <span className="font-semibold text-white/75">
                      ¿Falta una plataforma o el doblaje no es correcto?
                    </span>{" "}
                    Tu reporte ayuda a mantener los datos al día.
                  </p>
                  <DubReportModal
                    slug={anime.slug}
                    animeTitle={anime.title}
                    platforms={platforms.map((p) => p.platform_name)}
                    variant="ghost"
                    label="Reportar doblaje o plataforma"
                    className="shrink-0"
                  />
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-5">
            <div className="surface rounded-3xl p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/10 text-brand-300">
                <UsersIcon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-display text-lg font-bold text-white">
                Ayuda a la comunidad
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/55">
                ¿Viste {anime.title} con doblaje latino o en otra plataforma? Compártelo y ayuda a
                más fans a encontrarlo.
              </p>
              <div className="mt-4">
                <DubReportModal
                  slug={anime.slug}
                  animeTitle={anime.title}
                  platforms={platforms.map((p) => p.platform_name)}
                  variant="primary"
                  label="Enviar reporte"
                  className="w-full"
                />
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-white/35">
                Los reportes pasan por revisión antes de publicarse.
              </p>
            </div>

            <div className="surface rounded-3xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Ficha</h3>
              <dl className="mt-3.5 space-y-2.5 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-white/45">Estado</dt>
                  <dd className="text-right font-semibold text-white/85">{status}</dd>
                </div>
                {year && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-white/45">Año</dt>
                    <dd className="text-right font-semibold text-white/85">{year}</dd>
                  </div>
                )}
                {anime.episodes ? (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-white/45">Episodios</dt>
                    <dd className="text-right font-semibold text-white/85">{anime.episodes}</dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-white/45">Región</dt>
                  <dd className="text-right font-semibold text-white/85">
                    {place.name} ({anime.region || "LATAM"})
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-white/45">Confirmadas en {place.name}</dt>
                  <dd className="text-right font-semibold text-white/85">
                    {confirmedPlatforms.length}
                  </dd>
                </div>
                {officialLinks.length > 0 && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-white/45">Enlaces oficiales</dt>
                    <dd className="text-right font-semibold text-white/85">
                      {officialLinks.length}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-white/45">Doblaje latino</dt>
                  <dd
                    className={`text-right font-semibold ${
                      anime.has_latam_dub ? "text-brand-300" : "text-white/60"
                    }`}
                  >
                    {anime.has_latam_dub ? "Sí" : "Sin confirmar"}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section
            aria-labelledby="animes-relacionados"
            className="mt-12 border-t border-white/[0.07] pt-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
                  Sigue explorando
                </p>
                <h2
                  id="animes-relacionados"
                  className="mt-1.5 text-balance font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                >
                  Animes relacionados con {anime.title}
                </h2>
              </div>
              <Link
                href="/#explorar"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 transition hover:text-brand-200"
              >
                Ver más animes
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {related.map((item) => (
                <AnimeCard key={item.slug} anime={item} />
              ))}
            </div>
          </section>
        )}
        </div>
      </AdWrapperLayout>
    </article>
  );
}
