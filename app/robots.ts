import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site";

// Revalida cada 5 minutos para que el Host y el Sitemap sigan a la URL canonical
// (SITE_URL en wrangler.jsonc / NEXT_PUBLIC_SITE_URL) sin quedar fijos en caché.
export const revalidate = 300;

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
