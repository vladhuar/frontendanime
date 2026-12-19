import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site";

// Revalida cada 5 minutos para que el Host y el Sitemap sigan a NEXT_PUBLIC_SITE_URL
// (p. ej. al pasar de *.workers.dev a un dominio propio) sin quedar fijos en R2.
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
