import { getNews } from "@/lib/api";
import { SITE_NAME, getSiteUrl } from "@/lib/site";

// Feed RSS 2.0 de las últimas noticias. Se renderiza en cada petición con la
// respuesta de getNews() cacheada 15 minutos: nunca queda un feed vacío si el
// build no tuvo acceso a la API (y el coste es mínimo: 30 items).
export const dynamic = "force-dynamic";

const FEED_TITLE = `${SITE_NAME} — Noticias de anime en Latinoamérica`;
const FEED_DESCRIPTION =
  "Estrenos, doblaje latino, nuevas temporadas y novedades de las plataformas de streaming en Latinoamérica.";

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(date: Date, fallback: Date): string {
  const safe = Number.isNaN(date.getTime()) ? fallback : date;
  return safe.toUTCString();
}

export async function GET() {
  const base = getSiteUrl();
  const items = await getNews(30, 900);
  const now = new Date();

  const itemsXml = items
    .map((item) => {
      const link = `${base}/noticias/${item.slug}`;
      const pubDate = toRfc822(new Date(item.published_at), now);
      const summary = item.excerpt?.trim() || "";

      return [
        "    <item>",
        `      <title>${xmlEscape(item.title)}</title>`,
        `      <link>${xmlEscape(link)}</link>`,
        `      <guid isPermaLink="true">${xmlEscape(link)}</guid>`,
        `      <pubDate>${xmlEscape(pubDate)}</pubDate>`,
        summary ? `      <description>${xmlEscape(summary)}</description>` : null,
        item.cover_image
          ? `      <enclosure url="${xmlEscape(item.cover_image)}" type="image/jpeg" length="0" />`
          : null,
        item.source_name ? `      <category>${xmlEscape(item.source_name)}</category>` : null,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const lastBuildDate = toRfc822(
    new Date(
      items.reduce((latest, item) => {
        const time = new Date(item.published_at).getTime();
        return Number.isNaN(time) ? latest : Math.max(latest, time);
      }, 0) || now.getTime(),
    ),
    now,
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(FEED_TITLE)}</title>
    <link>${xmlEscape(`${base}/noticias`)}</link>
    <atom:link href="${xmlEscape(`${base}/rss.xml`)}" rel="self" type="application/rss+xml" />
    <description>${xmlEscape(FEED_DESCRIPTION)}</description>
    <language>es-LA</language>
    <lastBuildDate>${xmlEscape(lastBuildDate)}</lastBuildDate>
    <generator>${xmlEscape(SITE_NAME)}</generator>
${itemsXml}
  </channel>
</rss>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
