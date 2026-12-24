import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { preload } from "react-dom";

import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import AnimeCard from "@/components/AnimeCard";
import DubReportModal from "@/components/DubReportModal";
import PlatformCard from "@/components/donde-ver/PlatformCard";
import SynopsisTranslateButton from "@/components/SynopsisTranslateButton";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  FilmIcon,
  TvIcon,
  UsersIcon,
  VolumeIcon,
} from "@/components/icons";
import { getWarmSlugs } from "@/lib/api";
import { REGION_NAME, getAnimeView } from "@/lib/anime-view";
import { perf, timer } from "@/lib/perf";
import { SITE_NAME } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

/**
 * ISR bajo demanda: las fichas se generan la primera vez que se visitan y se
 * guardan en la caché R2, luego revalidan por tiempo o por `revalidatePath`
 * del admin.
 *
 * Si el build define ISR_WARM_LIMIT (> 0), se pre-generan las N fichas más
 * populares. `opennextjs-cloudflare deploy` las sube a R2 antes del deploy,
 * así los bots no pagan un render por las URLs más visitadas.
 */
export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const limit = Number(process.env.ISR_WARM_LIMIT ?? 0) || 0;
  if (limit <= 0) return [];

  const slugs = await getWarmSlugs(Math.min(limit, 25_000));
  return slugs.map(({ slug }) => ({ slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const stop = timer();
  const view = await getAnimeView(slug);
  perf("metadata.view", stop(), slug);

  if (!view) {
    return {
      title: "Anime no encontrado",
      robots: { index: false, follow: false },
    };
  }

  const { meta, anime, useful } = view;

  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: meta.canonical },
    openGraph: {
      type: "video.tv_show",
      locale: "es_LA",
      url: meta.canonical,
      siteName: SITE_NAME,
      title: meta.ogTitle,
      description: meta.description,
      images: meta.image ? [{ url: meta.image, alt: `Portada de ${anime.title}` }] : undefined,
    },
    twitter: {
      card: "summary",
      title: meta.ogTitle,
      description: meta.description,
      images: meta.image ? [meta.image] : undefined,
    },
    robots: { index: useful, follow: true },
  };
}

export default async function AnimeDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const stop = timer();
  const view = await getAnimeView(slug);
  perf("page.view", stop(), slug);

  if (!view) {
    notFound();
  }

  const {
    anime,
    related,
    confirmed,
    official,
    platformNames,
    altTitles,
    genres,
    status,
    year,
    episodes,
    hasCover,
    hasBanner,
    jsonLd,
  } = view;

  if (hasCover && anime.cover_image) {
    preload(anime.cover_image, {
      as: "image",
      fetchPriority: "high",
      referrerPolicy: "no-referrer",
    });
  }

  const regionCode = anime.region || "LATAM";

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd.series }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd.breadcrumb }}
      />
      {jsonLd.related && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd.related }} />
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
                  platforms={platformNames}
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
                    Dónde ver {anime.title} en {REGION_NAME}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/60">
                  <span className="text-brand-300">●</span>
                  {REGION_NAME} ({regionCode})
                </span>
              </div>
              <p className="mt-2.5 text-sm text-white/45">
                La disponibilidad del catálogo puede variar según el país de Latinoamérica.
              </p>

              {confirmed.length === 0 ? (
                <div className="surface mt-6 flex flex-col items-center rounded-3xl px-6 py-10 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/40">
                    <TvIcon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-4 text-balance font-display text-xl font-bold text-white">
                    Aún no tenemos plataformas confirmadas en {REGION_NAME}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-white/55">
                    {official.length > 0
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
                  {confirmed.map((platform) => (
                    <PlatformCard
                      key={`region-${platform.platform_name}`}
                      platform={platform}
                      region={REGION_NAME}
                    />
                  ))}
                </ul>
              )}

              {official.length > 0 && (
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
                    {REGION_NAME}. La disponibilidad puede variar según tu país.
                  </p>

                  <ul className="mt-5 space-y-3.5">
                    {official.map((platform) => (
                      <PlatformCard
                        key={`global-${platform.platform_name}`}
                        platform={platform}
                        region={REGION_NAME}
                        global
                      />
                    ))}
                  </ul>
                </div>
              )}

              {platformNames.length > 0 && (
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
                    platforms={platformNames}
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
                  platforms={platformNames}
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
                    {REGION_NAME} ({regionCode})
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-white/45">Confirmadas en {REGION_NAME}</dt>
                  <dd className="text-right font-semibold text-white/85">{confirmed.length}</dd>
                </div>
                {official.length > 0 && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-white/45">Enlaces oficiales</dt>
                    <dd className="text-right font-semibold text-white/85">{official.length}</dd>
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
