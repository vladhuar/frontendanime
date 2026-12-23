import { getNews, getNewsSlugs, getSlugs } from "@/lib/api";
import {
  animeEntries,
  coreEntries,
  newsEntries,
  parseSitemapDate,
  renderUrlset,
  SITEMAP_SEGMENTS,
  type SitemapSegment,
} from "@/lib/sitemap";
import { getSiteUrl } from "@/lib/site";

// Segmentos del sitemap: /sitemap/core.xml, /sitemap/animes.xml y
// /sitemap/noticias.xml.
//
// ISR (antes force-dynamic): se genera una vez por hora y se sirve desde la
// caché en lugar de reconstruirse en cada visita de un bot. Los datos de la
// API siguen cacheados 1 hora (next.revalidate).
export const revalidate = 3600;

function isSegment(value: string): value is SitemapSegment {
  return (SITEMAP_SEGMENTS as readonly string[]).includes(value);
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const segment = id.replace(/\.xml$/i, "");
  if (!isSegment(segment)) {
    return new Response("Not Found", { status: 404 });
  }

  const base = getSiteUrl();
  let entries;

  if (segment === "animes") {
    entries = animeEntries(base, await getSlugs(3600));
  } else if (segment === "noticias") {
    entries = newsEntries(base, await getNewsSlugs(3600));
  } else {
    // El core solo necesita una señal de frescura: la última noticia publicada.
    // Antes se descargaban las ~50k fichas de animes solo para el lastmod.
    const latestNews = await getNews(1, 3600);
    const newsDate = parseSitemapDate(latestNews[0]?.published_at);
    entries = coreEntries(base, newsDate, newsDate);
  }

  return new Response(renderUrlset(entries), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=86400",
    },
  });
}
