import { getNewsSlugs, getSlugs } from "@/lib/api";
import { renderSitemapIndex, sitemapIndexItems } from "@/lib/sitemap";
import { getSiteUrl } from "@/lib/site";

// Índice de sitemaps. Los hijos viven en /sitemap/core.xml, /sitemap/animes.xml
// y /sitemap/noticias.xml (app/sitemap/[id]/route.ts). Se genera en cada
// petición con los datos de la API cacheados 1 hora: así nunca queda un
// sitemap vacío si el build no tiene acceso a la API.
export const dynamic = "force-dynamic";

export async function GET() {
  const base = getSiteUrl();
  const [slugs, news] = await Promise.all([getSlugs(3600), getNewsSlugs(3600)]);
  const xml = renderSitemapIndex(sitemapIndexItems(base, slugs, news));

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=86400",
    },
  });
}
