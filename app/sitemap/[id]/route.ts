import { getNewsSlugs, getSlugs } from "@/lib/api";
import {
  animeEntries,
  coreEntries,
  latestDate,
  newsEntries,
  parseSitemapDate,
  renderUrlset,
  SITEMAP_SEGMENTS,
  type SitemapSegment,
} from "@/lib/sitemap";
import { getSiteUrl } from "@/lib/site";

// Segmentos del sitemap: /sitemap/core.xml, /sitemap/animes.xml y
// /sitemap/noticias.xml. Datos de la API cacheados 1 hora (next.revalidate).
export const dynamic = "force-dynamic";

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
    const [slugs, news] = await Promise.all([getSlugs(3600), getNewsSlugs(3600)]);
    const latestAnime = latestDate(slugs.map((item) => parseSitemapDate(item.updated_at)));
    const latestNews = latestDate(
      news.map((item) => parseSitemapDate(item.updated_at) ?? parseSitemapDate(item.published_at)),
    );
    entries = coreEntries(base, latestDate([latestAnime, latestNews]), latestNews);
  }

  return new Response(renderUrlset(entries), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=86400",
    },
  });
}
