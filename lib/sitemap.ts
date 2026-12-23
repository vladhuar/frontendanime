import { LEGAL_LINKS, LEGAL_LAST_UPDATED_ISO } from "@/lib/legal";
import type { NewsSlugEntry, SlugEntry } from "@/lib/types";

export type SitemapSegment = "core" | "animes" | "noticias";

export interface SitemapEntry {
  url: string;
  lastModified?: Date;
  changeFrequency?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: number;
}

export interface SitemapIndexItem {
  loc: string;
  lastMod?: string;
}

export const SITEMAP_SEGMENTS: readonly SitemapSegment[] = ["core", "animes", "noticias"];

export function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function parseSitemapDate(value: string | undefined | null): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function coreEntries(
  base: string,
  latestContent: Date | undefined,
  latestNews: Date | undefined,
): SitemapEntry[] {
  const legalDate = parseSitemapDate(LEGAL_LAST_UPDATED_ISO);

  const entries: SitemapEntry[] = [
    {
      url: `${base}/`,
      lastModified: latestContent,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${base}/crear`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/crear-tierlist`,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${base}/top-9`,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${base}/noticias`,
      lastModified: latestNews,
      changeFrequency: "daily",
      priority: 0.85,
    },
  ];

  for (const link of LEGAL_LINKS) {
    entries.push({
      url: `${base}${link.href}`,
      lastModified: legalDate,
      changeFrequency: "yearly",
      priority: 0.3,
    });
  }

  return entries;
}

/**
 * Fichas de anime indexables. Se excluyen las que no aportan datos útiles
 * (sin plataformas, sin enlaces oficiales y sin sinopsis) y se priorizan las
 * que tienen plataformas confirmadas + sinopsis. Si la API aún no envía los
 * flags (despliegue mixto), no se excluye ninguna.
 */
export function animeEntries(base: string, slugs: SlugEntry[]): SitemapEntry[] {
  const entries: SitemapEntry[] = [];

  for (const item of slugs) {
    if (!item.slug) continue;

    const flagsKnown = typeof item.has_availability === "boolean";
    const hasAvailability = item.has_availability ?? false;
    const hasLinks = item.has_links ?? false;
    const hasSynopsis = item.has_synopsis ?? false;
    if (flagsKnown && !hasAvailability && !hasLinks && !hasSynopsis) continue;

    const confirmed = flagsKnown ? hasAvailability : true;
    const rich = confirmed && hasSynopsis;
    const withData = confirmed || hasLinks || hasSynopsis;
    entries.push({
      url: `${base}/donde-ver/${item.slug}`,
      lastModified: parseSitemapDate(item.updated_at),
      changeFrequency: withData ? "weekly" : "monthly",
      priority: rich ? 0.9 : withData ? 0.8 : 0.5,
    });
  }

  return entries;
}

export function newsEntries(base: string, news: NewsSlugEntry[]): SitemapEntry[] {
  return news
    .filter((item) => Boolean(item.slug) && item.is_indexable !== false)
    .map((item) => ({
      url: `${base}/noticias/${item.slug}`,
      lastModified:
        parseSitemapDate(item.updated_at) ?? parseSitemapDate(item.published_at),
      changeFrequency: "weekly",
      priority: 0.7,
    }));
}

export function renderUrlset(entries: SitemapEntry[]): string {
  // Concatenación en una sola pasada: evita arrays intermedios y el
  // `filter(Boolean)` por entrada del sitemap (hasta 50k URLs).
  const out: string[] = [
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n',
  ];
  for (const entry of entries) {
    out.push("  <url><loc>", xmlEscape(entry.url), "</loc>");
    if (entry.lastModified) out.push("<lastmod>", entry.lastModified.toISOString(), "</lastmod>");
    if (entry.changeFrequency) out.push("<changefreq>", entry.changeFrequency, "</changefreq>");
    if (typeof entry.priority === "number") out.push("<priority>", entry.priority.toFixed(1), "</priority>");
    out.push("</url>\n");
  }
  out.push("</urlset>\n");
  return out.join("");
}

export function renderSitemapIndex(items: SitemapIndexItem[]): string {
  const body = items
    .map(
      (item) =>
        `  <sitemap>\n    <loc>${xmlEscape(item.loc)}</loc>${
          item.lastMod ? `\n    <lastmod>${xmlEscape(item.lastMod)}</lastmod>` : ""
        }\n  </sitemap>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

/**
 * Índice fijo de sitemaps: no consulta la API ni calcula lastmod.
 *
 * Antes bajaba las ~50k fichas de animes para calcular un `lastmod` y lo hacía
 * en cada petición; ahora es una constante cacheable (0 CPU) y cada sitemap
 * hijo lleva su propio `lastmod` por URL.
 */
export function sitemapIndexItems(base: string): SitemapIndexItem[] {
  return [
    { loc: `${base}/sitemap/core.xml` },
    { loc: `${base}/sitemap/animes.xml` },
    { loc: `${base}/sitemap/noticias.xml` },
  ];
}
