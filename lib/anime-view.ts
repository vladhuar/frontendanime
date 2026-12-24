import { cache } from "react";

import { getAnimeDetail } from "@/lib/api";
import { formatEpisodes, formatYear, isHttpUrl, statusLabel, truncate } from "@/lib/format";
import { perf, timer } from "@/lib/perf";
import { SITE_NAME, getSiteUrl } from "@/lib/site";
import type { AnimeDetail, PlatformAvailability } from "@/lib/types";

export const REGION_NAME = "Latinoamérica";

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Deriva TODO lo que necesita la ficha (metadatos, JSON-LD, plataformas
 * separadas, títulos alternativos, etiquetas) en una sola pasada.
 *
 * `cache()` garantiza que `generateMetadata()` y el componente de página
 * compartan el mismo resultado dentro de la misma petición: antes cada uno
 * recorría los arrays y construía los JSON-LD por su cuenta.
 */
export const getAnimeView = cache(async (slug: string) => {
  const stopData = timer();
  const anime = await getAnimeDetail(slug);
  perf("view.data", stopData(), slug); // ~0 ms si generateMetadata ya lo resolvió
  if (!anime) return null;

  const stopDerive = timer();
  const platforms = anime.platforms ?? [];
  const related = anime.related ?? [];
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/donde-ver/${anime.slug}`;

  // Una sola pasada: confirmadas en LATAM vs enlaces oficiales globales.
  const confirmed: PlatformAvailability[] = [];
  const official: PlatformAvailability[] = [];
  for (const platform of platforms) {
    if (platform.scope === "global") official.push(platform);
    else confirmed.push(platform);
  }

  // Se reutiliza el MISMO array en todos los `DubReportModal`: React Flight
  // serializa por identidad, así que se envía una vez y no tres.
  const platformNames = platforms.map((platform) => platform.platform_name);

  const altTitles: string[] = [];
  const seenTitles = new Set<string>([anime.title.toLowerCase()]);
  for (const candidate of [anime.title_romaji, anime.title_en]) {
    const clean = candidate?.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    altTitles.push(clean);
  }

  const synopsisText = (anime.synopsis_es || anime.synopsis || "").trim();
  const genres = anime.genres ?? [];
  const hasCover = isHttpUrl(anime.cover_image);
  const hasBanner = isHttpUrl(anime.banner_image);
  const status = statusLabel(anime.status);
  const year = formatYear(anime.release_year);
  const episodes = formatEpisodes(anime.episodes);

  // Una ficha es indexable si aporta datos útiles para el usuario.
  const useful = confirmed.length > 0 || official.length > 0 || synopsisText.length > 0;

  const confirmedNames = confirmed.map((platform) => platform.platform_name);
  const officialNames = official.map((platform) => platform.platform_name);

  const dubPart = anime.has_latam_dub ? "Doblaje latino disponible. " : "";
  const platformPart =
    confirmedNames.length > 0
      ? `Disponible en ${confirmedNames.join(", ")} en ${REGION_NAME}.`
      : officialNames.length > 0
        ? `Enlaces oficiales en ${officialNames.join(", ")}; la disponibilidad puede variar por país.`
        : `Aún sin plataformas confirmadas en ${REGION_NAME}. Consulta su estado de emisión y si tiene doblaje latino.`;
  const description =
    truncate(`${dubPart}${platformPart} ${synopsisText}`.trim(), 158) ||
    `Descubre dónde ver ${anime.title} online de forma legal en ${REGION_NAME} y si tiene doblaje latino.`;

  const dubSuffix = anime.has_latam_dub ? " con doblaje latino" : "";
  const title =
    confirmedNames.length > 0
      ? `Dónde ver ${anime.title} online${dubSuffix}`
      : officialNames.length > 0
        ? `Dónde ver ${anime.title}: plataformas oficiales`
        : `¿Dónde ver ${anime.title} en Latinoamérica?`;
  const ogTitle = `${anime.title} — dónde ver online en ${REGION_NAME}${dubSuffix}`;

  const updated = anime.updated_at ? new Date(anime.updated_at) : null;
  const dateModified =
    updated && !Number.isNaN(updated.getTime()) ? updated.toISOString() : undefined;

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

  perf("view.derive", stopDerive(), `${platforms.length}p ${related.length}r`);

  return {
    anime: anime as AnimeDetail,
    related,
    confirmed,
    official,
    platformNames,
    altTitles,
    genres,
    status,
    year,
    episodes,
    synopsisText,
    hasCover,
    hasBanner,
    useful,
    pageUrl,
    meta: {
      title,
      description,
      ogTitle,
      canonical: `/donde-ver/${anime.slug}`,
      image: hasCover ? anime.cover_image : undefined,
    },
    jsonLd: {
      series: jsonLd(seriesLd),
      breadcrumb: jsonLd(breadcrumbLd),
      related: relatedLd ? jsonLd(relatedLd) : null,
    },
  };
});

export type AnimeView = NonNullable<Awaited<ReturnType<typeof getAnimeView>>>;
