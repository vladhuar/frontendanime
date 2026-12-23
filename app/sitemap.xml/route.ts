import { renderSitemapIndex, sitemapIndexItems } from "@/lib/sitemap";
import { getSiteUrl } from "@/lib/site";

// Índice de sitemaps. Los hijos viven en /sitemap/core.xml,
// /sitemap/animes.xml y /sitemap/noticias.xml (app/sitemap/[id]/route.ts).
//
// El índice es una constante: no consulta la API (antes descargaba ~50k fichas
// solo para calcular un lastmod en cada petición). Cada sitemap hijo lleva su
// propio `lastmod` por URL y se cachea en el borde.
export const revalidate = 3600;

export async function GET() {
  const xml = renderSitemapIndex(sitemapIndexItems(getSiteUrl()));

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=86400",
    },
  });
}
